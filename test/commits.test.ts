import { test } from 'node:test'
import assert from 'node:assert/strict'
import { commitDays, commitSummary, heatLevel, weeksSince } from '../lib/commits.ts'

const weeks = [
  { week: '2026-08-30', commits: 4 },
  { week: '2026-09-06', commits: 10 },
  { week: '2026-09-13', commits: 0 },
  { week: '2026-09-20', commits: 7 },
]

test('weeks are cut at the start of the range', () => {
  assert.deepEqual(
    weeksSince(weeks, Date.parse('2026-09-01')).map((w) => w.week),
    ['2026-09-06', '2026-09-13', '2026-09-20'],
  )
})

test('summary: total, average per week to one decimal, and peak', () => {
  assert.deepEqual(commitSummary(weeks), { total: 21, perWeek: 5.3, peak: 10 })
  assert.deepEqual(commitSummary([]), { total: 0, perWeek: 0, peak: 0 })
})

test('daily counts become columns of dated days, stopping at today', () => {
  const cols = commitDays(
    [
      { week: '2026-11-22', commits: 3, days: [0, 1, 0, 2, 0, 0, 0] },
      { week: '2026-11-29', commits: 1, days: [0, 0, 0, 0, 0, 1, 0] },
    ],
    '2026-12-04',
  )
  assert.equal(cols[0].length, 7)
  assert.deepEqual(cols[0][1], { date: '2026-11-23', commits: 1 })
  assert.equal(cols[1].length, 6)
  assert.deepEqual(cols[1][5], { date: '2026-12-04', commits: 1 })
})

test('without daily counts there is no heatmap', () => {
  assert.deepEqual(commitDays(weeks), [])
})

test('heat levels: nothing is 0, any commit at least 1, the busiest day 4', () => {
  assert.equal(heatLevel(0, 20), 0)
  assert.equal(heatLevel(1, 20), 1)
  assert.equal(heatLevel(20, 20), 4)
  assert.equal(heatLevel(5, 0), 0)
})
