import assert from 'node:assert/strict'
import test from 'node:test'
import type { TimelineEntry } from '../timeline.config.ts'
import { QLINK_FEED, buildAtomFeed, tagFeed, escapeXml, feedDate, feedEntries } from '../lib/feed.ts'

const entry = (id: string, status: TimelineEntry['status'], date?: string): TimelineEntry => ({
  id,
  status,
  date,
  title: { en: `Title ${id}`, de: `Titel ${id}` },
  text: 'Body',
})

test('only dated entries that are done or in progress make the feed, newest first', () => {
  const ids = feedEntries([
    entry('a', 'done', '2026-01'),
    entry('b', 'planned', '2027-01'),
    entry('c', 'now', '2026-05-02'),
    entry('d', 'done'),
  ]).map((e) => e.id)
  assert.deepEqual(ids, ['c', 'a'])
})

test('month-only dates become the first of the month in UTC', () => {
  assert.equal(feedDate('2026-07'), '2026-07-01T00:00:00Z')
  assert.equal(feedDate('2026-07-18'), '2026-07-18T00:00:00Z')
})

test('the feed is dated by its newest entry, not the build', () => {
  const xml = buildAtomFeed([entry('a', 'done', '2026-01'), entry('c', 'now', '2026-05-02')], 'en', 'https://x.test')
  assert.match(xml, /<feed[^>]*>[\s\S]*?<updated>2026-05-02T00:00:00Z<\/updated>/)
  assert.match(xml, /<id>https:\/\/x\.test\/\?tab=timeline#tl-c<\/id>/)
})

test('entries link to their own post page', () => {
  const xml = buildAtomFeed([entry('c', 'now', '2026-05-02')], 'en', 'https://x.test')
  assert.match(xml, /<link rel="alternate" type="text\/html" href="https:\/\/x\.test\/timeline\/c\/"\/>/)
})

test('text is escaped and the language is picked', () => {
  const e = { ...entry('a', 'done', '2026-01'), title: { en: 'A <b> & "c"', de: 'Deutsch' } }
  assert.match(buildAtomFeed([e], 'en', 'https://x.test'), /A &lt;b&gt; &amp; &quot;c&quot;/)
  assert.match(buildAtomFeed([e], 'de', 'https://x.test'), /<title>Deutsch<\/title>/)
  assert.equal(escapeXml(`'`), '&apos;')
})

test('a project feed has its own address, title and page', () => {
  const xml = buildAtomFeed([entry('q', 'done', '2026-05-02')], 'de', 'https://x.test', 30, QLINK_FEED)
  assert.match(xml, /<link rel="self" type="application\/atom\+xml" href="https:\/\/x\.test\/de\/qlink\/feed\.xml"\/>/)
  assert.match(xml, /<title>QLink — Entwicklungstagebuch<\/title>/)
  assert.match(xml, /<link rel="alternate" type="text\/html" href="https:\/\/x\.test\/de\/qlink\/"\/>/)
})

test("a post's picture goes in as an enclosure, an 18+ still never", () => {
  const withPicture = { ...entry('p', 'done', '2026-05-02'), media: [{ src: '/timeline/p.webp', alt: 'x' }] }
  assert.match(
    buildAtomFeed([withPicture], 'en', 'https://x.test'),
    /<link rel="enclosure" type="image\/webp" href="https:\/\/x\.test\/timeline\/p\.webp"\/>/,
  )
  assert.doesNotMatch(buildAtomFeed([entry('q', 'done', '2026-05-02')], 'en', 'https://x.test'), /enclosure/)
})

test('a tag feed lives at its tag page', () => {
  const xml = buildAtomFeed([entry('q', 'done', '2026-05-02')], 'en', 'https://x.test', 30, tagFeed('esp32'))
  assert.match(xml, /<id>https:\/\/x\.test\/timeline\/tag\/esp32\/feed\.xml<\/id>/)
  assert.match(xml, /<link rel="alternate" type="text\/html" href="https:\/\/x\.test\/timeline\/tag\/esp32\/"\/>/)
})
