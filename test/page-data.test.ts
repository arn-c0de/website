import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allEntries, cardEntry, linkedTags, postData, projectEntries } from '../lib/pageData.ts'
import { overviewTimeline } from '../lib/overviewTimeline.ts'
import { ageRestriction, entryHasPage, entryVisual, hasVideo, latestEntries } from '../lib/timelineEntry.ts'
import type { TimelineEntry } from '../timeline.config.ts'

const entry = (extra: Partial<TimelineEntry>): TimelineEntry => ({ id: 'x', status: 'done', date: '2026-01-01', title: 'X', text: 'long text', ...extra })

test('a card keeps what a card shows: the first picture, that there is a video, and 18+', () => {
  const picture = { src: '/timeline/a.webp', alt: 'A picture of something' }
  const second = { src: '/timeline/b.webp', alt: 'Another picture' }
  const video = { youtube: 'ugbmEdZKVCA', title: 'V', ageRestricted: true, ageNote: 'why' }
  const full = entry({ media: [picture, second, video], body: 'much more' })
  const card = cardEntry(full)
  assert.deepEqual(card.media, [picture, video])
  assert.equal('text' in card, false)
  assert.deepEqual(entryVisual(card), entryVisual(full))
  assert.equal(hasVideo(card), true)
  assert.equal(card.media!.some((m) => 'youtube' in m && ageRestriction(m) !== null), true)
  assert.equal(cardEntry(entry({})).media, undefined)
})

test('every post gets its page data, with the same neighbours the list has', () => {
  const posts = latestEntries(allEntries(), Infinity).filter(entryHasPage)
  assert.ok(posts.length > 3)
  for (const [i, post] of posts.entries()) {
    const data = postData(post.id)
    assert.ok(data, post.id)
    assert.equal(data.entry.id, post.id)
    assert.equal(data.newer?.id, posts[i - 1]?.id)
    assert.equal(data.older?.id, posts[i + 1]?.id)
    assert.ok(data.related.every((r) => r.id !== post.id && r.id !== data.newer?.id && r.id !== data.older?.id))
    if (data.series) assert.equal(data.series.parts[data.series.index].id, post.id)
    assert.deepEqual(data.linkedTags, linkedTags(post.tags))
  }
  assert.equal(postData('no-such-post'), null)
})

test('the 18+ rules of the config are resolved onto every video', () => {
  for (const e of allEntries()) {
    for (const m of e.media ?? []) {
      if ('youtube' in m) assert.equal(!!m.ageRestricted, m.ageNote !== undefined, e.id)
    }
  }
})

test('the overview and the project pages are handed entries that exist', () => {
  const ids = new Set(allEntries().map((e) => e.id))
  const overview = overviewTimeline()
  assert.equal(overview.latest.length, 3)
  assert.ok(overview.latest.every((p) => ids.has(p.id)))
  assert.equal(overview.counts.planned + overview.counts.now + overview.counts.done, ids.size)
  assert.ok(projectEntries('QLink-preview').length > 0)
  assert.deepEqual(projectEntries('no-such-project'), [])
})
