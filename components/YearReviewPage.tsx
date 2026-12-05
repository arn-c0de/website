'use client'

import { useMemo } from 'react'
import { commitWeeks } from '@/lib/commits'
import { snapshotProjects } from '@/lib/github'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import { hasLinkablePage, hasPage, projectHref } from '@/lib/projectPages'
import { reviewPath, reviewYears, yearReview } from '@/lib/review'
import { allTimelineEntries, entryPath, formatTimelineDate, hasVideo, pick, tagPath } from '@/lib/timeline'
import PageChrome, { CopyPageLink } from './PageChrome'
import { PlayIcon } from './Icons'

/**
 * A year of the timeline on one page: the figures, how the posts spread
 * over the months, which projects and topics it was about, and every post
 * in the order it happened. Nothing here is written by hand — it is counted
 * from the timeline, the repository list and the commit activity at build.
 */
export default function YearReviewPage({ year, locale }: { year: string; locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <Content year={year} />
    </I18nProvider>
  )
}

function Content({ year }: { year: string }) {
  const { t, locale, labels, href } = useI18n()
  const projects = useMemo(() => snapshotProjects(), [])
  const entries = useMemo(() => allTimelineEntries(projects), [projects])
  const review = useMemo(() => yearReview(entries, projects, commitWeeks(), year), [entries, projects, year])
  const others = useMemo(() => reviewYears(entries).filter((y) => y !== year), [entries, year])

  const peak = Math.max(1, ...review.months)
  const monthName = (m: number, style: 'short' | 'long') =>
    new Date(Date.UTC(2000, m, 1)).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-GB', { month: style, timeZone: 'UTC' })

  const figures = [
    { value: review.posts.length, label: t('Posts') },
    { value: review.projects.length, label: t('Projects written about') },
    { value: review.videos, label: t('Videos') },
    { value: review.started.length, label: t('Repositories started') },
    { value: review.commits, label: t('Commits') },
  ].filter((f) => f.value > 0)

  // Posts grouped by month, in the order the year went.
  const byMonth = review.months
    .map((_, m) => ({ m, posts: review.posts.filter((e) => Number(e.date!.slice(5, 7)) - 1 === m) }))
    .filter((g) => g.posts.length > 0)

  return (
    <PageChrome back={{ href: `${href('/')}?tab=timeline`, label: labels.timeline }}>
      <article className="pane rv">
        <header className="rv__head">
          <p className="pp-head__kicker">{t('Year in review')}</p>
          <h1 className="post__title">{year}</h1>
          <p className="post__lede">
            {t('{posts} posts on {projects} projects, counted from the timeline.', {
              posts: review.posts.length,
              projects: review.projects.length,
            })}
          </p>
          <div className="pp-actions">
            <CopyPageLink />
          </div>
        </header>

        <dl className="rv__figures">
          {figures.map((f) => (
            <div key={f.label} className="rv__figure">
              <dd>{f.value.toLocaleString(locale === 'de' ? 'de-DE' : 'en-GB')}</dd>
              <dt>{f.label}</dt>
            </div>
          ))}
        </dl>

        <section className="rv__section">
          <h2 className="pp-label">{t('Posts per month')}</h2>
          <ol className="rv__months">
            {review.months.map((n, m) => (
              <li key={m} className="rv__month" data-empty={n === 0 || undefined}>
                <span className="rv__month-n">{n > 0 ? n : ''}</span>
                <span className="rv__month-bar" style={{ height: `${(n / peak) * 100}%` }} aria-hidden />
                <abbr className="rv__month-k" title={monthName(m, 'long')}>
                  {monthName(m, 'short')}
                </abbr>
              </li>
            ))}
          </ol>
        </section>

        {review.projects.length > 0 && (
          <section className="rv__section">
            <h2 className="pp-label">{t('Projects of the year')}</h2>
            <ol className="rv__ranks">
              {review.projects.map(({ name, project, count }) => (
                <li key={name}>
                  {project && hasLinkablePage(project) ? (
                    <a href={projectHref(project, locale)}>{project.title}</a>
                  ) : (
                    <span>{project?.title ?? name}</span>
                  )}
                  <span className="rv__rank-bar" aria-hidden>
                    <span style={{ width: `${(count / review.projects[0].count) * 100}%` }} />
                  </span>
                  <span className="rv__rank-n">{t(count === 1 ? '{n} post' : '{n} posts', { n: count })}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {review.tags.length > 0 && (
          <section className="rv__section">
            <h2 className="pp-label">{t('Topics')}</h2>
            <ul className="tagp__cloud">
              {review.tags.map((o) => (
                <li key={o.tag}>
                  <a className="tagp__chip" href={href(tagPath(o.tag))}>
                    #{o.tag}
                    <span className="tagp__n">{o.count}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {review.started.length > 0 && (
          <section className="rv__section">
            <h2 className="pp-label">{t('Repositories started')}</h2>
            <ul className="rv__started">
              {review.started.map((p) => (
                <li key={p.name}>
                  {hasPage(p) ? <a href={projectHref(p, locale)}>{p.title}</a> : p.title}
                  <time dateTime={p.created_at.slice(0, 10)}>{formatTimelineDate(p.created_at.slice(0, 7), locale)}</time>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="rv__section">
          <h2 className="pp-label">{t('The year, post by post')}</h2>
          {byMonth.map(({ m, posts }) => (
            <div key={m} className="rv__group">
              <h3 className="rv__group-k">{monthName(m, 'long')}</h3>
              <ul className="rv__posts">
                {posts.map((e) => (
                  <li key={e.id}>
                    <time dateTime={e.date}>{e.date!.length > 7 ? Number(e.date!.slice(8, 10)) : ''}</time>
                    <a href={href(entryPath(e.id))}>
                      {pick(e.title, locale)}
                      {hasVideo(e) && <PlayIcon />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {others.length > 0 && (
          <nav className="rv__section" aria-label={t('Other years')}>
            <h2 className="pp-label">{t('Other years')}</h2>
            <ul className="tagp__cloud">
              {others.map((y) => (
                <li key={y}>
                  <a className="tagp__chip" href={href(reviewPath(y))}>
                    {y}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
    </PageChrome>
  )
}
