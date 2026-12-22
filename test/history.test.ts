import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  addSnapshot,
  changeOver,
  metricsOf,
  rebuildPast,
  seriesOf,
  serializeHistory,
  type HistoryFile,
} from '../lib/history.ts'

test('rebuild: one point per day with a change, counted up to that day', () => {
  const points = rebuildPast({
    created: '2026-01-01T10:00:00Z',
    stars: ['2026-01-05T08:00:00Z', '2026-01-05T20:00:00Z', '2026-02-01T00:00:00Z'],
    forks: ['2026-01-20T00:00:00Z'],
    commits: ['2026-01-01T11:00:00Z', '2026-01-01T12:00:00Z', '2026-01-20T09:00:00Z'],
    commitTotal: 3,
  })
  assert.deepEqual(points, [
    { date: '2026-01-01', stars: 0, forks: 0, commits: 2 },
    { date: '2026-01-05', stars: 2, forks: 0, commits: 2 },
    { date: '2026-01-20', stars: 2, forks: 1, commits: 3 },
    { date: '2026-02-01', stars: 3, forks: 1, commits: 3 },
  ])
})

test('rebuild: a cut-short commit list starts at its oldest commit, not at zero', () => {
  const points = rebuildPast({
    created: '2025-01-01T00:00:00Z',
    stars: ['2025-03-01T00:00:00Z'],
    forks: [],
    commits: ['2026-01-10T00:00:00Z', '2026-01-12T00:00:00Z'],
    commitTotal: 50,
  })
  assert.equal(points[0].date, '2026-01-10')
  assert.deepEqual(points[0], { date: '2026-01-10', stars: 1, forks: 0, commits: 49 })
  assert.equal(points.at(-1)!.commits, 50)
})

test('rebuild: a refused list of stars leaves stars out of the rebuilt days', () => {
  const points = rebuildPast({
    created: '2026-01-01T00:00:00Z',
    stars: null,
    forks: ['2026-01-03T00:00:00Z'],
    commits: ['2026-01-01T00:00:00Z', '2026-01-02T00:00:00Z'],
    commitTotal: 2,
  })
  assert.deepEqual(points, [
    { date: '2026-01-01', forks: 0, commits: 1 },
    { date: '2026-01-02', forks: 0, commits: 2 },
    { date: '2026-01-03', forks: 1, commits: 2 },
  ])
  assert.deepEqual(metricsOf(points), ['forks', 'commits'])
})

test('snapshot: added when a number changed, skipped when not, replaced on the same day', () => {
  const start = [{ date: '2026-01-01', stars: 1, forks: 0, commits: 5, watchers: 1, issues: 0 }]
  const same = addSnapshot(start, { ...start[0], date: '2026-01-02' })
  assert.deepEqual(same, start)
  const more = addSnapshot(start, { ...start[0], date: '2026-01-02', stars: 2 })
  assert.equal(more.length, 2)
  const again = addSnapshot(more, { ...start[0], date: '2026-01-02', stars: 3 })
  assert.equal(again.length, 2)
  assert.equal(again[1].stars, 3)
  // Back to the day before's numbers on the same day: that day's point goes.
  assert.deepEqual(addSnapshot(more, { ...start[0], date: '2026-01-02' }), start)
})

test('series and metrics: watchers and issues only once snapshots carry them', () => {
  const points = [
    { date: '2026-01-01', stars: 1, forks: 0, commits: 5 },
    { date: '2026-02-01', stars: 4, forks: 1, commits: 9, watchers: 2, issues: 1 },
  ]
  assert.deepEqual(metricsOf(points), ['stars', 'forks', 'commits', 'watchers', 'issues'])
  assert.deepEqual(seriesOf(points, 'watchers'), [{ date: '2026-02-01', value: 2 }])
  assert.equal(changeOver(seriesOf(points, 'stars')), 3)
  assert.equal(changeOver(seriesOf(points, 'stars'), 30), 3)
  assert.equal(changeOver(seriesOf(points, 'stars'), 10), 3)
  assert.equal(changeOver([{ date: '2026-01-01', value: 4 }, { date: '2026-03-01', value: 4 }], 10), 0)
  // A record that starts inside the window did not start at zero.
  assert.equal(changeOver([{ date: '2026-12-06', value: 108 }, { date: '2026-12-16', value: 107 }], 30), -1)
  assert.equal(changeOver([{ date: '2026-12-06', value: 8 }], 30), 0)
  // The window ends at the last snapshot, not at the last change.
  const old = [{ date: '2024-01-01', value: 0 }, { date: '2024-02-01', value: 5 }]
  assert.equal(changeOver(old, 30), 5)
  assert.equal(changeOver(old, 30, '2026-12-22'), 0)
})

test('serialized file is valid JSON with one point per line', () => {
  const file: HistoryFile = {
    updatedAt: '2026-02-01',
    repos: {
      b: { points: [] },
      a: { backfilled: '2026-02-01', points: [{ date: '2026-01-01', stars: 1, forks: 0, commits: 5 }] },
    },
  }
  const text = serializeHistory(file)
  assert.deepEqual(JSON.parse(text), file)
  assert.ok(text.includes('        {"date":"2026-01-01","stars":1,"forks":0,"commits":5}\n'))
  assert.deepEqual(JSON.parse(serializeHistory({ updatedAt: null, repos: {} })), { updatedAt: null, repos: {} })
})

test('committed history file parses and every series runs forward in time', () => {
  const file = JSON.parse(readFileSync(new URL('../data/repo-history.json', import.meta.url), 'utf8')) as HistoryFile
  for (const [repo, { points }] of Object.entries(file.repos)) {
    for (let i = 1; i < points.length; i++) {
      assert.ok(points[i - 1].date < points[i].date, `${repo}: ${points[i].date} out of order`)
    }
  }
})
