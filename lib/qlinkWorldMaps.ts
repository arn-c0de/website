/** Public map gallery contract produced by QLink's world-maps.py generator. */
export const MAP_GALLERY = 'https://github.com/arn-c0de/QLink-preview/blob/main/docs/WORLD_MAPS.md'
export const MAP_RAW = 'https://raw.githubusercontent.com/arn-c0de/QLink-preview/main/media/world-maps/'
export const MAP_CATALOG_API = 'https://api.github.com/repos/arn-c0de/QLink-preview/contents/media/world-maps/catalog.json?ref=main'
export const MAP_REFRESH_MS = 5 * 60 * 1000

export type MapCapture = { file: string; hash: string; rendered: string; width: number; height: number }
export type WorldMap = { slug: string; name: string; category: string; summary: string; overview: MapCapture; detail: MapCapture }
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

function capture(value: unknown, slug: string, detail: boolean): MapCapture {
  if (!object(value)) throw new Error('Missing capture')
  const stem = slug + (detail ? '-detail' : '')
  const webp = typeof value.webp_file === 'string'
  const file = webp ? value.webp_file : value.file
  const hash = webp ? value.webp_sha256 : value.sha256
  if (file !== stem + (webp ? '.webp' : '.png') || typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash)) throw new Error('Invalid capture path or hash')
  if (typeof value.rendered_utc !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value.rendered_utc) || !Number.isFinite(Date.parse(value.rendered_utc))) throw new Error('Invalid render time')
  const { width, height } = value
  if (typeof width !== 'number' || typeof height !== 'number' || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 20000 || height > 20000) throw new Error('Invalid image dimensions')
  return { file: file as string, hash, rendered: value.rendered_utc, width, height }
}

export function parseWorldMaps(value: unknown): WorldMap[] {
  if (!object(value) || value.version !== 1 || !Array.isArray(value.catalog) || value.catalog.length > 1000 || !object(value.worlds)) throw new Error('Unsupported map gallery')
  const worlds: WorldMap[] = []
  const slugs = new Set<string>()
  for (const entry of value.catalog) {
    if (!object(entry) || typeof entry.slug !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(entry.slug) || slugs.has(entry.slug)) throw new Error('Invalid world')
    slugs.add(entry.slug)
    for (const field of ['name', 'category', 'summary']) if (typeof entry[field] !== 'string' || (entry[field] as string).length > 4000) throw new Error('Invalid world text')
    const record = value.worlds[entry.slug]
    if (record === undefined) continue // Registered worlds appear once their first capture pair is published.
    if (!object(record)) throw new Error('Invalid world captures')
    worlds.push({ slug: entry.slug, name: entry.name as string, category: entry.category as string, summary: entry.summary as string,
      overview: capture(record.overview, entry.slug, false), detail: capture(record.detail, entry.slug, true) })
  }
  return worlds
}

export const mapImageUrl = (image: MapCapture) => `${MAP_RAW}${image.file}?v=${image.hash}`

/** Revalidate the public manifest, independently of the website's static deploy. */
export async function fetchWorldMaps(signal?: AbortSignal, fetcher: typeof fetch = fetch, now = Date.now()): Promise<WorldMap[]> {
  const urls = [`${MAP_RAW}catalog.json?v=${Math.floor(now / 60000)}`, `${MAP_CATALOG_API}&v=${Math.floor(now / 60000)}`]
  for (const url of urls) {
    try {
      const response = await fetcher(url, { cache: 'no-store', credentials: 'omit', headers: { Accept: url.startsWith(MAP_RAW) ? 'application/json' : 'application/vnd.github.raw+json' }, signal })
      if (!response.ok) continue
      return parseWorldMaps(await response.json())
    } catch (error) {
      if (signal?.aborted) throw error
    }
  }
  throw new Error('Public map gallery is unavailable')
}
