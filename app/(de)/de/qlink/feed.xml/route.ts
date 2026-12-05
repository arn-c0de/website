import { SITE_URL } from '@/lib/basePath'
import { QLINK_FEED, buildAtomFeed } from '@/lib/feed'
import { snapshotProjects } from '@/lib/github'
import { allTimelineEntries } from '@/lib/timeline'

// Written once at build time, like the main feed.
export const dynamic = 'force-static'

export function GET() {
  const entries = allTimelineEntries(snapshotProjects()).filter((e) => e.project === QLINK_FEED.project)
  return new Response(buildAtomFeed(entries, 'de', SITE_URL, 30, QLINK_FEED), {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  })
}
