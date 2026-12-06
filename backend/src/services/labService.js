import { getSupabaseClient, getSupabaseWriteClient } from '../config/supabase.js'
import { HttpError } from '../utils/errors.js'
import {
  hasTimeConflict,
  normalizeWeekday,
  validateTimeRange,
} from '../utils/time.js'

function throwIfSupabaseError(error, contextMessage) {
  if (!error) return
  if (error.code === '23505') {
    throw new HttpError(409, `${contextMessage}: record already exists.`, error.message)
  }
  if (error.code === '23503') {
    throw new HttpError(400, `${contextMessage}: referenced record does not exist.`, error.message)
  }
  if (error.code === '42501') {
    throw new HttpError(
      403,
      `${contextMessage}: permission denied by Row Level Security. Configure SUPABASE_SERVICE_ROLE_KEY or RLS write policies.`,
      error.message
    )
  }
  if (error.code === 'PGRST205') {
    throw new HttpError(
      503,
      'Supabase tables have not been created yet. Run backend/sql/schema.sql in the Supabase SQL Editor first.',
      error.message
    )
  }
  throw new HttpError(502, `${contextMessage}: ${error.message}`)
}

function matchesSearchFilter(lab, search) {
  if (!search) return true
  const query = search.trim().toLowerCase()
  if (!query) return true
  return (
    lab.id.toLowerCase().includes(query) ||
    lab.name.toLowerCase().includes(query) ||
    lab.block.toLowerCase().includes(query)
  )
}

/**
 * Creates a lab service bound to a Supabase client factory (injectable for unit testing).
 */
export function createLabService({
  getReadClient = getSupabaseClient,
  getWriteClient = getSupabaseWriteClient,
} = {}) {
  async function checkDatabaseHealth() {
    const supabase = getReadClient()
    const { error } = await supabase
      .from('laboratories')
      .select('id', { head: true, count: 'exact' })

    if (error) {
      throwIfSupabaseError(error, 'Database health check failed')
    }
    return { connected: true }
  }

  async function listLaboratories({ search = '', block = '', activeOnly = true } = {}) {
    const supabase = getReadClient()
    let query = supabase
      .from('laboratories')
      .select('id, name, block, floor, capacity, is_active, created_at')
      .order('id', { ascending: true })

    if (activeOnly) {
      query = query.eq('is_active', true)
    }
    if (block && block.trim()) {
      query = query.ilike('block', block.trim())
    }

    const { data, error } = await query
    throwIfSupabaseError(error, 'Failed to fetch laboratories')

    return (data ?? []).filter(lab => matchesSearchFilter(lab, search))
  }

  async function getLaboratoryById(id) {
    if (!id || !id.trim()) {
      throw new HttpError(400, 'Laboratory id is required.')
    }

    const supabase = getReadClient()
    const { data, error } = await supabase
      .from('laboratories')
      .select('id, name, block, floor, capacity, is_active, created_at')
      .eq('id', id.trim())
      .maybeSingle()

    throwIfSupabaseError(error, 'Failed to fetch laboratory')
    if (!data) {
      throw new HttpError(404, `Laboratory "${id.trim()}" not found.`)
    }
    return data
  }

  async function createLaboratory(payload) {
    const id = typeof payload?.id === 'string' ? payload.id.trim() : ''
    const name = typeof payload?.name === 'string' ? payload.name.trim() : ''
    const block = typeof payload?.block === 'string' ? payload.block.trim() : ''

    if (!id || !name || !block) {
      throw new HttpError(400, 'id, name, and block are required to create a laboratory.')
    }

    const record = {
      id,
      name,
      block,
      floor: payload.floor ?? null,
      capacity: payload.capacity ?? null,
      is_active: payload.is_active ?? true,
    }

    const supabase = getWriteClient()
    const { data, error } = await supabase
      .from('laboratories')
      .insert(record)
      .select()
      .single()

    throwIfSupabaseError(error, 'Failed to create laboratory')
    return data
  }

  async function updateLaboratory(id, payload) {
    if (!id || !id.trim()) {
      throw new HttpError(400, 'Laboratory id is required.')
    }

    const allowedFields = ['name', 'block', 'floor', 'capacity', 'is_active']
    const updates = {}
    for (const field of allowedFields) {
      if (payload?.[field] !== undefined) {
        updates[field] = payload[field]
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new HttpError(400, 'No valid fields provided for update.')
    }

    const supabase = getWriteClient()
    const { data, error } = await supabase
      .from('laboratories')
      .update(updates)
      .eq('id', id.trim())
      .select()
      .maybeSingle()

    throwIfSupabaseError(error, 'Failed to update laboratory')
    if (!data) {
      throw new HttpError(404, `Laboratory "${id.trim()}" not found.`)
    }
    return data
  }

  async function deleteLaboratory(id) {
    if (!id || !id.trim()) {
      throw new HttpError(400, 'Laboratory id is required.')
    }

    const supabase = getWriteClient()
    const { data, error } = await supabase
      .from('laboratories')
      .delete()
      .eq('id', id.trim())
      .select('id')
      .maybeSingle()

    throwIfSupabaseError(error, 'Failed to delete laboratory')
    if (!data) {
      throw new HttpError(404, `Laboratory "${id.trim()}" not found.`)
    }
    return { deleted: true, id: data.id }
  }

  async function listSchedules({ weekday, labId } = {}) {
    const supabase = getReadClient()
    let query = supabase
      .from('lab_schedules')
      .select(
        'id, lab_id, weekday, start_time, end_time, course_code, subject_name, instructor, batch, created_at'
      )
      .order('weekday', { ascending: true })
      .order('start_time', { ascending: true })

    if (weekday) {
      query = query.eq('weekday', normalizeWeekday(weekday))
    }
    if (labId && labId.trim()) {
      query = query.eq('lab_id', labId.trim())
    }

    const { data, error } = await query
    throwIfSupabaseError(error, 'Failed to fetch lab schedules')
    return data ?? []
  }

  async function createSchedule(payload) {
    const labId = typeof payload?.lab_id === 'string' ? payload.lab_id.trim() : ''
    if (!labId) {
      throw new HttpError(400, 'lab_id is required.')
    }

    const weekday = normalizeWeekday(payload?.weekday)
    const { start, end } = validateTimeRange(payload?.start_time, payload?.end_time)

    // Ensure target lab exists and check for overlapping slots on the same weekday
    await getLaboratoryById(labId)
    const existingSchedules = await listSchedules({ weekday, labId })
    const conflicting = existingSchedules.filter(slot =>
      hasTimeConflict(start.seconds, end.seconds, slot.start_time, slot.end_time)
    )

    if (conflicting.length > 0) {
      throw new HttpError(
        409,
        `Schedule conflict detected for ${labId} on ${weekday} between ${start.formatted} and ${end.formatted}.`,
        { conflictingSchedules: conflicting }
      )
    }

    const record = {
      lab_id: labId,
      weekday,
      start_time: start.formatted,
      end_time: end.formatted,
      course_code: payload.course_code ?? null,
      subject_name: payload.subject_name ?? null,
      instructor: payload.instructor ?? null,
      batch: payload.batch ?? null,
    }

    const supabase = getWriteClient()
    const { data, error } = await supabase
      .from('lab_schedules')
      .insert(record)
      .select()
      .single()

    throwIfSupabaseError(error, 'Failed to create schedule')
    return data
  }

  async function deleteSchedule(id) {
    if (id === undefined || id === null || String(id).trim() === '') {
      throw new HttpError(400, 'Schedule id is required.')
    }

    const supabase = getWriteClient()
    const { data, error } = await supabase
      .from('lab_schedules')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle()

    throwIfSupabaseError(error, 'Failed to delete schedule')
    if (!data) {
      throw new HttpError(404, `Schedule "${id}" not found.`)
    }
    return { deleted: true, id: data.id }
  }

  /**
   * Retrieves laboratories and weekday schedules from Supabase, evaluates interval conflicts
   * against [startTime, endTime), and returns available/occupied status for each laboratory.
   */
  async function checkAvailability({
    weekday,
    startTime,
    endTime,
    search = '',
    block = '',
    status = 'All',
  }) {
    const normalizedWeekday = normalizeWeekday(weekday)
    const { start, end } = validateTimeRange(startTime, endTime)

    const [labs, schedules] = await Promise.all([
      listLaboratories({ search, block, activeOnly: true }),
      listSchedules({ weekday: normalizedWeekday }),
    ])

    const conflictsByLab = new Map()
    for (const slot of schedules) {
      if (hasTimeConflict(start.seconds, end.seconds, slot.start_time, slot.end_time)) {
        const list = conflictsByLab.get(slot.lab_id) ?? []
        list.push(slot)
        conflictsByLab.set(slot.lab_id, list)
      }
    }

    const evaluatedLabs = labs.map(lab => {
      const conflictingSchedules = conflictsByLab.get(lab.id) ?? []
      return {
        ...lab,
        status: conflictingSchedules.length > 0 ? 'Occupied' : 'Available',
        conflictingSchedules,
      }
    })

    const availableCount = evaluatedLabs.filter(l => l.status === 'Available').length
    const occupiedCount = evaluatedLabs.length - availableCount

    const normalizedStatus = status ? status.trim().toLowerCase() : 'all'
    const filteredLabs =
      normalizedStatus === 'available' || normalizedStatus === 'occupied'
        ? evaluatedLabs.filter(l => l.status.toLowerCase() === normalizedStatus)
        : evaluatedLabs

    return {
      query: {
        weekday: normalizedWeekday,
        startTime: start.formatted,
        endTime: end.formatted,
      },
      summary: {
        totalLabs: evaluatedLabs.length,
        availableCount,
        occupiedCount,
      },
      labs: filteredLabs,
    }
  }

  return {
    checkDatabaseHealth,
    listLaboratories,
    getLaboratoryById,
    createLaboratory,
    updateLaboratory,
    deleteLaboratory,
    listSchedules,
    createSchedule,
    deleteSchedule,
    checkAvailability,
  }
}

export const labService = createLabService()
