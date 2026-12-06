import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.js'
import { HttpError } from '../src/utils/errors.js'

function startTestServer(serviceOverrides = {}) {
  const defaultService = {
    async checkDatabaseHealth() {
      return { connected: true }
    },
    async listLaboratories() {
      return []
    },
    async getLaboratoryById(id) {
      throw new HttpError(404, `Laboratory "${id}" not found.`)
    },
    async createLaboratory(payload) {
      return payload
    },
    async updateLaboratory() {
      return {}
    },
    async deleteLaboratory(id) {
      return { deleted: true, id }
    },
    async listSchedules() {
      return []
    },
    async createSchedule(payload) {
      return { id: 1, ...payload }
    },
    async deleteSchedule(id) {
      return { deleted: true, id }
    },
    async checkAvailability({ weekday, startTime, endTime }) {
      return {
        query: { weekday, startTime, endTime },
        summary: { totalLabs: 0, availableCount: 0, occupiedCount: 0 },
        labs: [],
      }
    },
    ...serviceOverrides,
  }

  const app = createApp({ service: defaultService })
  const server = app.listen(0)
  const { port } = server.address()
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise(resolve => server.close(resolve)),
  }
}

test('GET /api/health returns service and supabase health status', async () => {
  const { baseUrl, close } = startTestServer()
  try {
    const res = await fetch(`${baseUrl}/api/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.status, 'ok')
    assert.equal(body.supabase.connected, true)
  } finally {
    await close()
  }
})

test('GET /api/labs/availability validates query parameters and returns availability payload', async () => {
  const { baseUrl, close } = startTestServer({
    async checkAvailability({ weekday, startTime, endTime }) {
      return {
        query: { weekday, startTime, endTime },
        summary: { totalLabs: 1, availableCount: 1, occupiedCount: 0 },
        labs: [
          {
            id: 'LAB01',
            name: 'Computer Lab 1',
            block: 'Block A',
            status: 'Available',
            conflictingSchedules: [],
          },
        ],
      }
    },
  })

  try {
    const res = await fetch(
      `${baseUrl}/api/labs/availability?weekday=Monday&startTime=09:00&endTime=10:00`
    )
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.summary.availableCount, 1)
    assert.equal(body.labs[0].status, 'Available')
  } finally {
    await close()
  }
})

test('GET /api/labs/:id propagates 404 HttpError as JSON', async () => {
  const { baseUrl, close } = startTestServer()
  try {
    const res = await fetch(`${baseUrl}/api/labs/MISSING`)
    assert.equal(res.status, 404)
    const body = await res.json()
    assert.match(body.error, /not found/i)
  } finally {
    await close()
  }
})

test('Unknown routes return 404 JSON', async () => {
  const { baseUrl, close } = startTestServer()
  try {
    const res = await fetch(`${baseUrl}/api/does-not-exist`)
    assert.equal(res.status, 404)
    const body = await res.json()
    assert.match(body.error, /Route not found/i)
  } finally {
    await close()
  }
})
