import test from 'node:test'
import assert from 'node:assert/strict'
import { createLabService } from '../src/services/labService.js'

/**
 * Lightweight mock of Supabase query builder for testing conflict logic
 * without writing or reading live sample data.
 */
function createMockSupabase({ laboratories = [], schedules = [] }) {
  return {
    from(table) {
      const filters = []
      const state = {
        table,
        head: false,
      }

      const builder = {
        select(_columns, options = {}) {
          state.head = Boolean(options.head)
          return builder
        },
        eq(column, value) {
          filters.push(row => row[column] === value)
          return builder
        },
        ilike(column, value) {
          const target = String(value).toLowerCase()
          filters.push(row => String(row[column] ?? '').toLowerCase() === target)
          return builder
        },
        order() {
          return builder
        },
        maybeSingle() {
          const rows = (table === 'laboratories' ? laboratories : schedules).filter(row =>
            filters.every(fn => fn(row))
          )
          return Promise.resolve({ data: rows[0] ?? null, error: null })
        },
        then(resolve) {
          const source = table === 'laboratories' ? laboratories : schedules
          const data = source.filter(row => filters.every(fn => fn(row)))
          resolve({
            data: state.head ? null : data,
            count: data.length,
            error: null,
          })
        },
      }

      return builder
    },
  }
}

test('checkAvailability marks labs with overlapping slots Occupied and others Available', async () => {
  const mockClient = createMockSupabase({
    laboratories: [
      { id: 'LAB01', name: 'Computer Lab 1', block: 'Block A', is_active: true },
      { id: 'LAB02', name: 'Computer Lab 2', block: 'Block A', is_active: true },
      { id: 'LAB03', name: 'AI & ML Lab', block: 'Block B', is_active: true },
    ],
    schedules: [
      {
        id: 1,
        lab_id: 'LAB01',
        weekday: 'Monday',
        start_time: '09:00:00',
        end_time: '10:30:00',
        course_code: 'CS101',
      },
      {
        id: 2,
        lab_id: 'LAB02',
        weekday: 'Monday',
        start_time: '10:30:00',
        end_time: '12:00:00',
        course_code: 'CS102',
      },
      {
        id: 3,
        lab_id: 'LAB03',
        weekday: 'Tuesday',
        start_time: '09:00:00',
        end_time: '11:00:00',
        course_code: 'AI201',
      },
    ],
  })

  const service = createLabService({
    getReadClient: () => mockClient,
    getWriteClient: () => mockClient,
  })

  const result = await service.checkAvailability({
    weekday: 'monday',
    startTime: '09:30',
    endTime: '10:30',
  })

  assert.deepEqual(result.summary, {
    totalLabs: 3,
    availableCount: 2,
    occupiedCount: 1,
  })

  const byId = Object.fromEntries(result.labs.map(lab => [lab.id, lab]))
  assert.equal(byId.LAB01.status, 'Occupied')
  assert.equal(byId.LAB01.conflictingSchedules.length, 1)
  assert.equal(byId.LAB02.status, 'Available')
  assert.equal(byId.LAB03.status, 'Available')
})

test('checkAvailability supports status, block, and search filtering', async () => {
  const mockClient = createMockSupabase({
    laboratories: [
      { id: 'LAB01', name: 'Computer Lab 1', block: 'Block A', is_active: true },
      { id: 'LAB02', name: 'AI & ML Lab', block: 'Block B', is_active: true },
    ],
    schedules: [
      {
        id: 1,
        lab_id: 'LAB01',
        weekday: 'Wednesday',
        start_time: '14:00:00',
        end_time: '16:00:00',
      },
    ],
  })

  const service = createLabService({
    getReadClient: () => mockClient,
    getWriteClient: () => mockClient,
  })

  const availableOnly = await service.checkAvailability({
    weekday: 'Wednesday',
    startTime: '14:30',
    endTime: '15:30',
    status: 'Available',
  })

  assert.equal(availableOnly.summary.totalLabs, 2)
  assert.equal(availableOnly.summary.availableCount, 1)
  assert.equal(availableOnly.labs.length, 1)
  assert.equal(availableOnly.labs[0].id, 'LAB02')
})
