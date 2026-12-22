'use client'

import { createContext, useContext, useMemo } from 'react'
import { useI18n } from '@/lib/i18n'
import { tagPath, tagSlug } from '@/lib/timelineEntry'

/**
 * The tags that have a page of their own, as slugs. Each page says which of
 * the tags it shows do (worked out at build time, lib/pageData.ts) — the
 * timeline tab from the entries it has anyway — so a tag row does not need
 * the whole timeline to decide what to link.
 */
const LinkedTags = createContext<readonly string[]>([])

export function LinkedTagsProvider({ tags, children }: { tags: readonly string[]; children: React.ReactNode }) {
  return <LinkedTags.Provider value={tags}>{children}</LinkedTags.Provider>
}

/**
 * A post's tags. A tag shared by enough posts to have a page links to it;
 * the rest stay plain text, so no link leads to a page with one post.
 */
export default function TagRow({ tags }: { tags: readonly string[] }) {
  const { href, t } = useI18n()
  const linked = useContext(LinkedTags)
  const pages = useMemo(() => new Set(linked), [linked])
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
