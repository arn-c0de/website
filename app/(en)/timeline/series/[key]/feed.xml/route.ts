import { SITE_URL } from '@/lib/basePath'
import { buildAtomFeed } from '@/lib/feed'
import { seriesFeedOf, seriesParams } from '@/lib/routes/series'

// One feed per series page, written at build time.
export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = seriesParams

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { parts, feed } = seriesFeedOf((await params).key)!
  return new Response(buildAtomFeed(parts, 'en', SITE_URL, 30, feed), {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  })
}
