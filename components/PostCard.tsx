'use client'

import { asset } from '@/lib/basePath'
import { useI18n } from '@/lib/i18n'
import { ageRestriction, entryPath, entryVisual, formatTimelineDate, hasVideo, pick } from '@/lib/timeline'
import type { TimelineEntry } from '@/timeline.config'
import { PlayIcon } from './Icons'

/** A post as a card with its picture, date and title, linking to its page. Goes in a `.latest` grid. */
export default function PostCard({ entry }: { entry: TimelineEntry }) {
  const { locale, href } = useI18n()
  const visual = entryVisual(entry)
  const adult = entry.media?.some((m) => 'youtube' in m && ageRestriction(m))
  return (
    <a className="latest__item" href={href(entryPath(entry.id))}>
      <span className="latest__media" data-empty={!visual}>
        {adult && <span className="tl-video__age">18+</span>}
        {visual && (
          <img src={asset(visual.src)} alt="" loading="lazy" decoding="async" data-sensitive={visual.sensitive || undefined} />
        )}
        {hasVideo(entry) && (
          <span className="latest__badge" data-video>
            <PlayIcon />
          </span>
        )}
      </span>
      <span className="latest__meta">
        <span className={`tl-dot tl-dot--${entry.status}`} aria-hidden />
        {entry.date && formatTimelineDate(entry.date, locale)}
      </span>
      <span className="latest__title">{pick(entry.title, locale)}</span>
    </a>
  )
}
