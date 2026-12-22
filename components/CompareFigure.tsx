'use client'

import { useState } from 'react'
import { POST_SIZES, responsive } from '@/lib/images'
import { useI18n, type Locale } from '@/lib/i18n'
import { pick } from '@/lib/timelineEntry'
import type { TimelineImage } from '@/timeline.config'

/**
 * Before and after, one over the other, split by a handle. The handle is a
 * range input laid over the pictures, so it works by mouse, touch and
 * keyboard (arrow keys, Home, End) without any code of its own.
 */
export default function CompareFigure({
  before,
  after,
  locale,
}: {
  before: TimelineImage
  after: TimelineImage
  locale: Locale
}) {
  const { t } = useI18n()
  const [split, setSplit] = useState(50)
  const beforeLabel = pick(before.caption, locale) || t('Before')
  const afterLabel = pick(after.caption, locale) || t('After')
  return (
    <figure className="compare" style={{ '--split': `${split}%` } as React.CSSProperties}>
      <div className="compare__frame">
        <img className="compare__img" {...responsive(after.src, POST_SIZES)} alt={pick(after.alt, locale)} loading="lazy" decoding="async" />
        <img
          className="compare__img compare__img--before"
          {...responsive(before.src, POST_SIZES)}
          alt={pick(before.alt, locale)}
          loading="lazy"
          decoding="async"
        />
        <span className="compare__line" aria-hidden />
        <span className="compare__tag compare__tag--before" aria-hidden>
          {beforeLabel}
        </span>
        <span className="compare__tag compare__tag--after" aria-hidden>
          {afterLabel}
        </span>
        <input
          className="compare__range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label={t('Compare: {before} and {after}', { before: beforeLabel, after: afterLabel })}
          aria-valuetext={`${beforeLabel} ${split}% · ${afterLabel} ${100 - split}%`}
        />
      </div>
    </figure>
  )
}
