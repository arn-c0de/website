import { SITE_URL } from '@/lib/basePath'
import { buildAtomFeed, tagFeed } from '@/lib/feed'
import { snapshotProjects } from '@/lib/github'
import { allTimelineEntries, entriesWithTag, tagPages } from '@/lib/timeline'

// One feed per tag page, written at build time.
export const dynamic = 'force-static'
export const dynamicParams = false
export function generateStaticParams() {
  return tagPages(allTimelineEntries(snapshotProjects())).map(({ tag }) => ({ tag }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params
  const entries = entriesWithTag(allTimelineEntries(snapshotProjects()), tag)
  return new Response(buildAtomFeed(entries, 'en', SITE_URL, 30, tagFeed(tag)), {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  })
}
