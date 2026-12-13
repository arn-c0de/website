import assert from 'node:assert/strict'
import test from 'node:test'
import type { TimelineEntry } from '../timeline.config.ts'
import { QLINK_FEED, buildAtomFeed, seriesFeed, tagFeed, escapeXml, feedDate, feedEntries } from '../lib/feed.ts'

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
  assert.match(xml, /<link rel="alternate" type="text\/html" href="https:\/\/x\.test\/de\/projects\/qlink\/"\/>/)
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

test('the whole post goes in as escaped HTML: summary, picture, write-up', () => {
  const e = {
    ...entry('a', 'done', '2026-01'),
    text: 'Short <text>',
    body: { en: 'First paragraph.\n\nSecond & last.', de: 'Erster Absatz.' },
    media: [{ src: '/timeline/a.webp', alt: 'x' }],
  }
  const xml = buildAtomFeed([e], 'en', 'https://x.test')
  const content = xml.match(/<content type="html">([\s\S]*?)<\/content>/)?.[1] ?? ''
  const html = content.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  assert.equal(
    html,
    '<p>Short &lt;text&gt;</p><p><img src="https://x.test/timeline/a.webp" alt="Title a"/></p><p>First paragraph.</p><p>Second &amp; last.</p>',
  )
  assert.match(xml, /<summary type="text">Short &lt;text&gt;<\/summary>/)
})

test('a series feed sits at the series page and is named after it', () => {
  const xml = buildAtomFeed([entry('q', 'done', '2026-05-02')], 'de', 'https://x.test', 30, seriesFeed('s', { en: 'S en', de: 'S de' }))
  assert.match(xml, /href="https:\/\/x\.test\/de\/timeline\/series\/s\/feed\.xml"/)
  assert.match(xml, /<title>arn-c0de — S de<\/title>/)
  assert.match(xml, /<link rel="alternate" type="text\/html" href="https:\/\/x\.test\/de\/timeline\/series\/s\/"\/>/)
})
