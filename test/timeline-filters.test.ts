import assert from 'node:assert/strict'
import test from 'node:test'
import { readFilters, writeFilters } from '../lib/timelineFilters.ts'

test('filters are read from the query string, unknown values fall back to all', () => {
  assert.deepEqual(readFilters('?tab=timeline&project=Q&year=2026&status=done&series=s', ['Q'], ['2026'], ['s']), {
    project: 'Q',
    year: '2026',
    status: 'done',
    series: 's',
  })
  assert.deepEqual(readFilters('?tab=timeline&project=Gone&year=1999&status=nope&series=gone', ['Q'], ['2026'], ['s']), {
    project: 'all',
    year: 'all',
    status: 'all',
    series: 'all',
  })
})

test('filters are written next to the other parameters, "all" leaves them out', () => {
  assert.equal(
    writeFilters('?tab=timeline&year=2025', { project: 'Q', year: 'all', status: 'video', series: 'all' }),
    '?tab=timeline&project=Q&status=video',
  )
  assert.equal(writeFilters('?project=Q', { project: 'all', year: 'all', status: 'all', series: 'all' }), '')
  assert.equal(
    writeFilters('?tab=timeline', { project: 'all', year: 'all', status: 'all', series: 's' }),
    '?tab=timeline&series=s',
  )
})
