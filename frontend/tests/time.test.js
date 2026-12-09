import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeLabAvailability,
  formatTimeShort,
  hasTimeConflict,
  toMinutes,
} from '../src/utils/time.js'

test('toMinutes parses HH:MM and HH:MM:SS and rejects invalid times', () => {
  assert.equal(toMinutes('09:30'), 570)
  assert.equal(toMinutes('14:00:00'), 840)
  assert.equal(toMinutes('invalid'), null)
})

test('formatTimeShort strips seconds cleanly', () => {
  assert.equal(formatTimeShort('09:00:00'), '09:00')
  assert.equal(formatTimeShort('10:30'), '10:30')
})

test('hasTimeConflict detects overlapping slots and allows adjacent slots', () => {
  assert.equal(hasTimeConflict('09:00', '10:00', '09:30', '10:30'), true)
  assert.equal(hasTimeConflict('09:00', '10:00', '10:00', '11:00'), false)
})

test('computeLabAvailability marks occupied vs available labs accurately', () => {
  const labs = [
    { id: 'LAB01', name: 'Computer Lab 1', block: 'Block A' },
    { id: 'LAB02', name: 'Computer Lab 2', block: 'Block A' },
  ]
  const schedules = [
    {
      id: 1,
      lab_id: 'LAB01',
      weekday: 'Monday',
      start_time: '09:00:00',
      end_time: '10:00:00',
      subject_name: 'C Programming',
    },
    {
      id: 2,
      lab_id: 'LAB02',
      weekday: 'Monday',
      start_time: '10:00:00',
      end_time: '11:00:00',
      subject_name: 'Python Programming',
    },
  ]

  const result = computeLabAvailability(labs, schedules, '09:00', '10:00')
  assert.equal(result.isValidRange, true)
  assert.equal(result.availableCount, 1)
  assert.equal(result.occupiedCount, 1)
  assert.equal(result.labs[0].status, 'Occupied')
  assert.equal(result.labs[1].status, 'Available')
})
