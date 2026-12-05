'use client'

import { useMemo } from 'react'
import { snapshotProjects } from '@/lib/github'
import { useI18n } from '@/lib/i18n'
import { allTimelineEntries, tagPages, tagPath, tagSlug } from '@/lib/timeline'

let linked: Set<string> | null = null

/** Tags that have a page of their own, worked out once per page load. */
function linkedTags(): Set<string> {
  linked ??= new Set(tagPages(allTimelineEntries(snapshotProjects())).map((t) => t.tag))
  return linked
}

/**
 * A post's tags. A tag shared by enough posts to have a page links to it;
 * the rest stay plain text, so no link leads to a page with one post.
 */
export default function TagRow({ tags }: { tags: readonly string[] }) {
  const { href, t } = useI18n()
  const pages = useMemo(linkedTags, [])
  return (
    <span className="tagrow">
      {tags.map((tag) =>
        pages.has(tagSlug(tag)) ? (
          <a key={tag} className="tag tag--link" href={href(tagPath(tag))} title={t('All posts tagged')}>
            {tag}
          </a>
        ) : (
          <span key={tag} className="tag">
            {tag}
          </span>
        ),
      )}
    </span>
  )
}
