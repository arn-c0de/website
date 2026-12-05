import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import timeline, { series, type Localized } from '../timeline.config.ts'
import { youtubeId } from '../lib/video.ts'

const STATUSES = ['planned', 'now', 'done']
const LAYOUTS = ['text', 'image-left', 'image-right', 'images-sides', 'image-center', 'gallery', 'compare']

function bothLanguages(value: Localized | undefined, where: string) {
  if (value === undefined || typeof value === 'string') return
  assert.ok(value.en?.trim(), `${where}: English text missing`)
  assert.ok(value.de?.trim(), `${where}: German text missing`)
}

test('timeline entries have unique ids and known statuses and layouts', () => {
  const ids = timeline.map((e) => e.id)
  assert.equal(new Set(ids).size, ids.length, 'duplicate id')
  for (const e of timeline) {
    assert.ok(/^[a-z0-9-]+$/.test(e.id), `${e.id}: id should be lowercase-with-dashes`)
    assert.ok(STATUSES.includes(e.status), `${e.id}: unknown status ${e.status}`)
    if (e.layout) assert.ok(LAYOUTS.includes(e.layout), `${e.id}: unknown layout ${e.layout}`)
    if (e.layout === 'compare') {
      const pictures = (e.media ?? e.images ?? []).filter((m) => 'src' in m)
      assert.equal(pictures.length, 2, `${e.id}: 'compare' needs exactly two pictures, before and after`)
    }
  }
})

test('timeline dates are YYYY-MM, YYYY-MM-DD or YYYY-MM-DDTHH:MM, and past entries have one', () => {
  for (const e of timeline) {
    if (e.date) assert.match(e.date, /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01])(T([01]\d|2[0-3]):[0-5]\d)?)?$/, e.id)
    if (e.status !== 'planned') assert.ok(e.date || e.when, `${e.id}: needs a date or "when"`)
  }
})

test('every timeline text is complete in both languages', () => {
  for (const e of timeline) {
    for (const key of ['title', 'text', 'aside', 'when'] as const) bothLanguages(e[key], `${e.id}.${key}`)
    if (e.help) {
      assert.ok(e.help.areas.length > 0, `${e.id}: help needs at least one area`)
      e.help.areas.forEach((area, i) => bothLanguages(area, `${e.id}.help.areas[${i}]`))
      assert.match(e.help.href, /^https:\/\//, `${e.id}: help link should be https`)
    }
    ;[...(e.media ?? []), ...(e.images ?? [])].forEach((item, i) => {
      if ('alt' in item) bothLanguages(item.alt, `${e.id}.media[${i}].alt`)
      if ('title' in item) bothLanguages(item.title, `${e.id}.media[${i}].title`)
      bothLanguages(item.caption, `${e.id}.media[${i}].caption`)
    })
  }
})

test('timeline pictures and videos exist and layouts get what they need', () => {
  const exists = (path: string) => existsSync(new URL(`../public${path}`, import.meta.url))
  for (const e of timeline) {
    const media = [...(e.media ?? []), ...(e.images ?? [])]
    for (const item of media) {
      const files =
        'src' in item ? [item.src] : 'video' in item ? [item.video, item.poster] : [item.poster]
      for (const file of files) {
        if (!file) continue
        assert.ok(file.startsWith('/'), `${e.id}: path should start with / (${file})`)
        assert.ok(exists(file), `${e.id}: missing public${file}`)
      }
      if ('youtube' in item) assert.ok(youtubeId(item.youtube), `${e.id}: not a YouTube link: ${item.youtube}`)
      if ('video' in item) assert.match(item.video, /\.(mp4|webm)$/, `${e.id}: use MP4 or WebM`)
    }
    if (e.layout && e.layout !== 'text') assert.ok(media.length > 0, `${e.id}: layout ${e.layout} needs a picture or video`)
    if (e.layout === 'images-sides') assert.equal(media.length, 2, `${e.id}: images-sides takes two items`)
    if (e.layout === 'image-center') assert.ok(e.aside, `${e.id}: image-center needs an aside text`)
  }
})

test('a time after the day orders entries of one day and is not shown', async () => {
  const { formatTimelineDate, latestEntries } = await import('../lib/timeline.ts')
  assert.equal(formatTimelineDate('2026-10-11T20:00', 'en'), formatTimelineDate('2026-10-11', 'en'))
  const e = (id: string, date: string) => ({ id, status: 'done' as const, date, title: id, text: '' })
  assert.deepEqual(
    latestEntries([e('a', '2026-10-11T12:00'), e('b', '2026-10-11T20:00'), e('c', '2026-10-11')], 3).map((x) => x.id),
    ['b', 'a', 'c'],
  )
})

test('every table row has one cell per column', () => {
  for (const entry of timeline) {
    for (const table of entry.tables ?? []) {
      for (const row of table.rows) {
        assert.equal(row.length, table.columns.length, `${entry.id}: a row of "${table.columns.length}" columns has ${row.length} cells`)
      }
    }
  }
})

test('tags get a page once two posts share them, and the page lists exactly those posts', async () => {
  const { entriesWithTag, tagPages, tagPath } = await import('../lib/timeline.ts')
  const e = (id: string, tags: string[], status: 'done' | 'planned' = 'done', date = '2026-05-01') =>
    ({ id, status, date, title: id, tags }) as never
  const entries = [e('a', ['Rust', 'gpu']), e('b', ['rust']), e('c', ['gpu', 'gpu']), e('d', ['rust'], 'planned')]
  assert.deepEqual(tagPages(entries), [
    { tag: 'gpu', count: 2 },
    { tag: 'rust', count: 2 },
  ])
  assert.deepEqual(entriesWithTag(entries, 'rust').map((x: { id: string }) => x.id), ['a', 'b'])
  assert.equal(tagPath('M1'), '/timeline/tag/m1/')
})

test('related posts: same project and shared tags, closest first, never the post itself', async () => {
  const { relatedEntries } = await import('../lib/timeline.ts')
  const e = (id: string, date: string, tags: string[], project?: string) =>
    ({ id, status: 'done', date, title: id, tags, project }) as never
  const post = e('p', '2026-05-10', ['rust', 'gpu'], 'Q')
  const entries = [
    post,
    e('same-project', '2026-05-01', [], 'Q'),
    e('two-tags', '2026-05-02', ['Rust', 'gpu']),
    e('one-tag-new', '2026-05-09', ['rust']),
    e('one-tag-old', '2026-01-01', ['gpu']),
    e('nothing', '2026-05-11', ['other']),
  ]
  assert.deepEqual(relatedEntries(entries, post).map((x: { id: string }) => x.id), ['two-tags', 'same-project', 'one-tag-new'])
})

test('every series is named in both languages and every post names a known one', () => {
  for (const [key, value] of Object.entries(series)) {
    assert.ok(/^[a-z0-9-]+$/.test(key), `${key}: series key should be lowercase-with-dashes`)
    bothLanguages(value.title, `series.${key}.title`)
    assert.ok(timeline.some((e) => e.series === key), `series '${key}' has no post`)
  }
  for (const e of timeline) if (e.series) assert.ok(series[e.series], `${e.id}: unknown series '${e.series}'`)
})

test('a series orders its parts oldest first and needs a second part to show', async () => {
  const { seriesOf } = await import('../lib/timeline.ts')
  const known = { s: { title: 'S' } }
  const post = (id: string, date: string, extra = {}) =>
    ({ id, status: 'done' as const, date, title: id, text: '', series: 's', ...extra })
  const a = post('a', '2026-01-10')
  const b = post('b', '2026-03-01')
  const c = post('c', '2026-02')
  const planned = { ...post('p', '2027-01'), status: 'planned' as const }
  const found = seriesOf([b, planned, a, c], c, known)
  assert.deepEqual(found?.parts.map((e) => e.id), ['a', 'c', 'b'])
  assert.equal(found?.index, 1)
  assert.equal(seriesOf([a, planned], a, known), null, 'one part with a page is not a series yet')
  assert.equal(seriesOf([a, b], { ...a, series: 'unknown' }, known), null)
  assert.equal(seriesOf([a, b], { ...a, series: undefined }, known), null)
})
