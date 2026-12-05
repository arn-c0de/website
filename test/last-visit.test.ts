import assert from 'node:assert/strict'
import test from 'node:test'
import { isNewSince, visitStamp } from '../lib/lastVisit.ts'

test('a post is new only when it is dated after the last visit', () => {
  assert.equal(isNewSince('2026-12-04', '2026-12-01T10:00'), true)
  assert.equal(isNewSince('2026-12-01T11:00', '2026-12-01T10:00'), true)
  assert.equal(isNewSince('2026-11-30', '2026-12-01T10:00'), false)
  assert.equal(isNewSince('2026-12', '2026-12-01T10:00'), false)
  assert.equal(isNewSince('2026-12-04', null), false)
  assert.equal(isNewSince(undefined, '2026-12-01T10:00'), false)
})

test('the visit stamp is UTC to the minute, like timeline dates', () => {
  assert.equal(visitStamp(new Date(Date.UTC(2026, 11, 5, 9, 7, 30))), '2026-12-05T09:07')
})
