import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchWorldMaps, mapImageUrl, parseWorldMaps, MAP_RAW, MAP_CATALOG_API } from '../lib/qlinkWorldMaps.ts'

const sample = () => ({ version: 1, catalog: [{ id: 12, slug: 'hospital', name: 'Hospital', category: 'Environment', summary: 'Hospital rooms.' }], worlds: { hospital: {
  overview: { file: 'hospital.png', sha256: 'a'.repeat(64), webp_file: 'hospital.webp', webp_sha256: 'b'.repeat(64), rendered_utc: '2026-12-11T12:00:00Z', width: 1080, height: 1000 },
  detail: { file: 'hospital-detail.png', sha256: 'c'.repeat(64), rendered_utc: '2026-12-11T12:00:01Z', width: 1080, height: 1000 },
} } })

test('map gallery preserves actual render times and uses content-versioned WebP images', () => {
  const [map] = parseWorldMaps(sample())
  assert.equal(map.overview.rendered, '2026-12-11T12:00:00Z')
  assert.equal(map.overview.file, 'hospital.webp')
  assert.equal(map.detail.file, 'hospital-detail.png')
  assert.equal(mapImageUrl(map.overview), `${MAP_RAW}hospital.webp?v=${'b'.repeat(64)}`)
})

test('new worlds are discovered from the catalog without a website-side map list', () => {
  const value = sample()
  value.catalog.push({ id: 99, slug: 'new-world', name: 'New world', category: 'Environment', summary: 'New source.' })
  assert.equal(parseWorldMaps(value).length, 1)
  const next = { ...value, worlds: { ...value.worlds, 'new-world': {
    overview: { ...value.worlds.hospital.overview, file: 'new-world.png', webp_file: 'new-world.webp' },
    detail: { ...value.worlds.hospital.detail, file: 'new-world-detail.png' },
  } } }
  assert.equal(parseWorldMaps(next).length, 2)
})

test('malformed paths and timestamps do not become image URLs', () => {
  const value = sample()
  value.worlds.hospital.overview.webp_file = '../secret.webp'
  assert.throws(() => parseWorldMaps(value))
  const invalid = sample()
  invalid.worlds.hospital.detail.rendered_utc = 'not a capture time'
  assert.throws(() => parseWorldMaps(invalid))
})

test('refresh reads GitHub without credentials or a static-export cache', async () => {
  let url = ''
  let options: RequestInit | undefined
  const fetcher: typeof fetch = async (input, init) => { url = String(input); options = init; return new Response(JSON.stringify(sample()), { status: 200 }) }
  const maps = await fetchWorldMaps(undefined, fetcher, 120000)
  assert.equal(maps.length, 1)
  assert.equal(url, `${MAP_RAW}catalog.json?v=2`)
  assert.equal(options?.cache, 'no-store')
  assert.equal(options?.credentials, 'omit')
})

test('a content CDN failure can use the API while API quotas do not affect the primary source', async () => {
  const calls: string[] = []
  const fetcher: typeof fetch = async input => {
    calls.push(String(input))
    return calls.length === 1 ? new Response('', { status: 503 }) : new Response(JSON.stringify(sample()), { status: 200 })
  }
  assert.equal((await fetchWorldMaps(undefined, fetcher, 120000)).length, 1)
  assert.deepEqual(calls, [`${MAP_RAW}catalog.json?v=2`, `${MAP_CATALOG_API}&v=2`])
})
