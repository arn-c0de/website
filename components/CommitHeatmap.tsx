'use client'

import { useMemo, useState } from 'react'
import { commitDays, commitsUntil, commitWeeks, heatLevel, type CommitDay } from '@/lib/commits'
import { useI18n } from '@/lib/i18n'

const CELL = 11
const GAP = 3
const LEFT = 26
const TOP = 16

/**
 * Commits per day across the public repositories over the last year, one
 * column per week like GitHub's contribution graph. Hidden until the deploy
 * has fetched daily counts (scripts/fetch-activity.mjs).
 */
export default function CommitHeatmap() {
  const { t, locale } = useI18n()
  const columns = useMemo(() => commitDays(commitWeeks(), commitsUntil()), [])
  const [hover, setHover] = useState<CommitDay | null>(null)
  if (columns.length === 0) return null

  const days = columns.flat()
  const max = Math.max(0, ...days.map((d) => d.commits))
  const total = days.reduce((sum, d) => sum + d.commits, 0)
  const active = days.filter((d) => d.commits > 0).length
  const lang = locale === 'de' ? 'de-DE' : 'en-GB'
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang, { ...opts, timeZone: 'UTC' })
  const describe = (d: CommitDay) =>
    `${t(d.commits === 1 ? '{n} commit' : '{n} commits', { n: d.commits })} · ${fmt(d.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`

  const width = LEFT + columns.length * (CELL + GAP)
  const height = TOP + 7 * (CELL + GAP)
  // A month label over the first column whose first day falls in a new month.
  const months = columns
    .map((col, i) => ({ i, m: col[0]?.date.slice(0, 7) }))
    .filter(({ i, m }) => m && (i === 0 || m !== columns[i - 1][0]?.date.slice(0, 7)))
    .slice(1)
  const weekday = (i: number) =>
    new Date(Date.UTC(2026, 10, 1 + i)).toLocaleDateString(lang, { weekday: 'short', timeZone: 'UTC' })

  const summary = t('{total} commits on {days} days in the last year', { total, days: active })

  return (
    <figure className="heat">
      {/* On a phone the year is wider than the page and scrolls sideways;
          focusable so the keyboard can scroll it too. */}
      <div className="heat__scroll" tabIndex={0} role="group" aria-label={t('Commits')}>
        <svg
          className="heat__svg"
          viewBox={`0 0 ${width} ${height}`}
          style={{ minWidth: width }}
          role="img"
          aria-label={summary}
          onMouseLeave={() => setHover(null)}
        >
          {months.map(({ i, m }) => (
            <text key={m} className="heat__label" x={LEFT + i * (CELL + GAP)} y={10}>
              {fmt(`${m}-01`, { month: 'short' })}
            </text>
          ))}
          {[1, 3, 5].map((i) => (
            <text key={i} className="heat__label" x={0} y={TOP + i * (CELL + GAP) + CELL - 2}>
              {weekday(i)}
            </text>
          ))}
          {columns.map((col, c) =>
            col.map((d, r) => (
              <rect
                key={d.date}
                className="heat__cell"
                data-level={heatLevel(d.commits, max)}
                x={LEFT + c * (CELL + GAP)}
                y={TOP + r * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={2.5}
                onMouseEnter={() => setHover(d)}
              >
                <title>{describe(d)}</title>
              </rect>
            )),
          )}
        </svg>
      </div>
      <figcaption className="heat__foot">
        <span className="heat__readout" aria-live="polite">
          {hover ? describe(hover) : summary}
        </span>
        <span className="heat__legend" aria-hidden>
          {t('Less')}
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="heat__swatch" data-level={l} />
          ))}
          {t('More')}
        </span>
      </figcaption>
    </figure>
  )
}
