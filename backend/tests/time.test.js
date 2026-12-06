import test from 'node:test'
import assert from 'node:assert/strict'
import {
  hasTimeConflict,
  normalizeWeekday,
  parseTime,
  validateTimeRange,
} from '../src/utils/time.js'

test('normalizeWeekday accepts valid weekdays case-insensitively', () => {
  assert.equal(normalizeWeekday('monday'), 'Monday')
  assert.equal(normalizeWeekday('  FRIDAY '), 'Friday')
  assert.equal(normalizeWeekday('Sunday'), 'Sunday')
})

test('normalizeWeekday rejects invalid or empty weekdays', () => {
  assert.throws(() => normalizeWeekday(''), { statusCode: 400 })
  assert.throws(() => normalizeWeekday('Mon'), { statusCode: 400 })
  assert.throws(() => normalizeWeekday('Funday'), { statusCode: 400 })
})

test('parseTime parses HH:MM and HH:MM:SS formats', () => {
  assert.deepEqual(parseTime('09:30'), {
    seconds: 9 * 3600 + 30 * 60,
    formatted: '09:30:00',
  })
  assert.deepEqual(parseTime('14:05:15'), {
    seconds: 14 * 3600 + 5 * 60 + 15,
    formatted: '14:05:15',
  })
})

test('validateTimeRange rejects endTime <= startTime and invalid formats', () => {
  assert.throws(() => validateTimeRange('10:00', '10:00'), { statusCode: 400 })
  assert.throws(() => validateTimeRange('11:00', '10:00'), { statusCode: 400 })
  assert.throws(() => validateTimeRange('25:00', '26:00'), { statusCode: 400 })
})

test('hasTimeConflict detects overlapping intervals and ignores adjacent intervals', () => {
  // Overlapping
  assert.equal(hasTimeConflict('09:00', '11:00', '10:00', '12:00'), true)
  assert.equal(hasTimeConflict('09:00', '11:00', '09:30', '10:30'), true)
  assert.equal(hasTimeConflict('09:30', '10:30', '09:00', '11:00'), true)

  // Adjacent (boundary touching) - should NOT conflict
  assert.equal(hasTimeConflict('09:00', '10:00', '10:00', '11:00'), false)
  assert.equal(hasTimeConflict('10:00', '11:00', '09:00', '10:00'), false)

  // Disjoint
  assert.equal(hasTimeConflict('08:00', '09:00', '11:00', '12:00'), false)
})
