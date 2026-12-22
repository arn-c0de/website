'use client'

import { useMemo, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { changeOver, metricsOf, seriesOf, type HistoryMetric, type HistoryPoint } from '@/lib/history'

/**
 * A project's numbers over time on its page: one metric at a time, chosen
 * above the chart, drawn as a step line (a number holds until it changes).
 * Same reading aids as the charts on the stack tab: crosshair and tooltip on
 * hover or arrow keys, and every point in a table.
 */

const LABEL: Record<HistoryMetric, string> = {
  stars: 'Stars',
  forks: 'Forks',
  commits: 'Commits',
  watchers: 'Watchers',
  issues: 'Open issues',
}

const H = { w: 720, h: 190, left: 40, right: 14, top: 20, bottom: 26 }
const PLOT_W = H.w - H.left - H.right
const PLOT_H = H.h - H.top - H.bottom
const DAY = 86_400_000

const ms = (date: string) => Date.parse(`${date}T00:00:00Z`)

/** Month ticks a few steps apart, so there are at most about seven. */
function monthTicks(from: number, to: number): number[] {
  const span = (to - from) / (30 * DAY)
  const step = [1, 2, 3, 6, 12, 24, 60].find((s) => span / s <= 7) ?? 120
  const d = new Date(from)
  let tick = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)
  const ticks: number[] = []
  while (tick <= to) {
    const t = new Date(tick)
    if ((t.getUTCFullYear() * 12 + t.getUTCMonth()) % step === 0) ticks.push(tick)
    tick = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 1)
  }
  return ticks
}

export default function HistoryChart({ points, until }: { points: HistoryPoint[]; until: string | null }) {
  const { t, locale } = useI18n()
  const metrics = useMemo(() => metricsOf(points), [points])
  const [metric, setMetric] = useState<HistoryMetric>('stars')
  const [hover, setHover] = useState<number | null>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  if (points.length === 0 || metrics.length === 0) return null

  const active = metrics.includes(metric) ? metric : metrics[0]
  const series = seriesOf(points, active)
  const fmt = (date: string, withDay = true) =>
    new Date(ms(date)).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-GB', {
      ...(withDay ? { day: 'numeric' } : {}),
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })

  const start = ms(series[0].date)
  // The line runs on to the day of the last snapshot, so a quiet number still
  // reaches "now" as the data knows it.
  const end = Math.max(ms(series.at(-1)!.date), until ? ms(until) : 0, start + DAY)
  const max = Math.max(1, ...series.map((p) => p.value))
  const x = (time: number) => H.left + (PLOT_W * (time - start)) / (end - start)
  const y = (value: number) => H.top + PLOT_H * (1 - value / max)
  const base = H.top + PLOT_H

  let line = `M${x(start)},${y(series[0].value)}`
  for (let i = 1; i < series.length; i++) {
    line += ` H${x(ms(series[i].date))} V${y(series[i].value)}`
  }
  line += ` H${x(end)}`
  const area = `${line} V${base} H${x(start)} Z`

  const last = series.at(-1)!
  const recent = changeOver(series, 30, until)
  const shown = hover !== null ? series[hover] : null

  function nearest(clientX: number) {
    const box = plotRef.current?.getBoundingClientRect()
    if (!box || box.width === 0) return
    const time = start + ((((clientX - box.left) / box.width) * H.w - H.left) / PLOT_W) * (end - start)
    // The point in force at that moment: the last change on or before it.
    let index = 0
    for (let i = 0; i < series.length; i++) if (ms(series[i].date) <= time) index = i
    setHover(index)
  }

  function onKey(e: React.KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const lastIndex = series.length - 1
    setHover((h) => {
      if (e.key === 'Home') return 0
      if (e.key === 'End') return lastIndex
      const from = h ?? (e.key === 'ArrowLeft' ? lastIndex + 1 : -1)
      return Math.min(lastIndex, Math.max(0, from + (e.key === 'ArrowLeft' ? -1 : 1)))
    })
  }

  const yTicks = [...new Set([0, Math.round(max / 2), max])]

  return (
    <section className="pp-history">
      <div className="pp-history__head">
        <h2 className="pp-label">{t('History')}</h2>
        {metrics.length > 1 && (
          <div className="viewtoggle" role="group" aria-label={t('Metric')}>
            {metrics.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={active === m}
                onClick={() => {
                  setMetric(m)
                  setHover(null)
                }}
              >
                {t(LABEL[m])}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="pp-history__sum">
        <b>{last.value}</b> {t(LABEL[active])}
        <span aria-hidden>·</span>
        {t('{n} in the last 30 days', { n: recent > 0 ? `+${recent}` : String(recent) })}
        <span aria-hidden>·</span>
        {t('since {date}', { date: fmt(series[0].date, false) })}
      </p>

      <figure className="chart">
        <div className="chart__scroll">
          <div
            ref={plotRef}
            className="chart__plot"
            tabIndex={0}
            role="group"
            aria-label={t('{metric} over time', { metric: t(LABEL[active]) })}
            onKeyDown={onKey}
            onBlur={() => setHover(null)}
            onPointerDown={(e) => nearest(e.clientX)}
            onPointerMove={(e) => nearest(e.clientX)}
            // A finger lifting is not the pointer leaving: the value stays until the next tap or blur.
            onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
          >
            <svg viewBox={`0 0 ${H.w} ${H.h}`} aria-hidden>
              {yTicks.map((value) => (
                <g key={value}>
                  <line className="chart__grid" x1={H.left} x2={H.w - H.right} y1={y(value)} y2={y(value)} />
                  <text className="chart__tick" x={H.left - 7} y={y(value) + 3} textAnchor="end">
                    {value}
                  </text>
                </g>
              ))}

              {monthTicks(start, end).map((tick) => (
                <text key={tick} className="chart__tick" x={x(tick)} y={H.h - 8} textAnchor="middle">
                  {new Date(tick).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-GB', {
                    month: 'short',
                    year: '2-digit',
                    timeZone: 'UTC',
                  })}
                </text>
              ))}

              <path key={`a-${active}`} className="chart__area" d={area} />
              <path key={`l-${active}`} className="chart__line" d={line} pathLength={1} />

              {shown && (
                <>
                  <line
                    className="chart__cross"
                    x1={x(ms(shown.date))}
                    x2={x(ms(shown.date))}
                    y1={H.top}
                    y2={base}
                  />
                  <circle className="chart__dot" cx={x(ms(shown.date))} cy={y(shown.value)} r={4} />
                </>
              )}
              {!shown && <circle className="chart__dot" cx={x(end)} cy={y(last.value)} r={3.5} />}
            </svg>

            {shown && (
              <div
                className="chart__tip"
                role="status"
                data-side={x(ms(shown.date)) > H.w * 0.6 ? 'left' : 'right'}
                style={{ left: `${(x(ms(shown.date)) / H.w) * 100}%` }}
              >
                <span className="chart__tip-title">{fmt(shown.date)}</span>
                <span className="chart__tip-row">
                  <i className="chart__swatch chart__swatch--area" aria-hidden />
                  {t(LABEL[active])}
                  <b>{shown.value}</b>
                </span>
              </div>
            )}
          </div>
        </div>

        <details className="chart__table">
          <summary>{t('Show as table')}</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">{t('Date')}</th>
                <th scope="col">{t(LABEL[active])}</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((p) => (
                <tr key={p.date}>
                  <th scope="row">{fmt(p.date)}</th>
                  <td>{p.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </figure>
    </section>
  )
}
