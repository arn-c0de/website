import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasContent, parseDraft } from '../lib/requestDraft'

const now = Date.UTC(2026, 11, 6)
const base = {
  name: 'Max',
  email: 'max@example.com',
  github: '',
  type: 'assets',
  areas: ['qlink-weapons', 'nope'],
  timeline: 'Within a month',
  message: 'Hello',
  encrypt: true,
  savedAt: now - 1000,
}

test('a saved draft comes back with known values only', () => {
  const d = parseDraft(JSON.stringify(base), now)
  assert.ok(d)
  assert.equal(d.type, 'assets')
  assert.deepEqual(d.areas, ['qlink-weapons'])
  assert.equal(d.timeline, 'Within a month')
  assert.equal(d.encrypt, true)
})

test('unknown type and timing fall back to the defaults', () => {
  const d = parseDraft(JSON.stringify({ ...base, type: 'x', timeline: 'never' }), now)
  assert.equal(d?.type, 'question')
  assert.equal(d?.timeline, 'No fixed date')
})

test('stale, empty or broken drafts count as none', () => {
  assert.equal(parseDraft(JSON.stringify({ ...base, savedAt: now - 31 * 24 * 3600 * 1000 }), now), null)
  assert.equal(parseDraft(JSON.stringify({ ...base, name: '', email: '', message: ' ' }), now), null)
  assert.equal(parseDraft('{not json', now), null)
  assert.equal(parseDraft('null', now), null)
  assert.equal(parseDraft(null, now), null)
})

test('only typed text makes a draft worth keeping', () => {
  assert.equal(hasContent({ name: '', email: '', github: '', message: '' }), false)
  assert.equal(hasContent({ name: '', email: '', github: 'octocat', message: '' }), true)
})
