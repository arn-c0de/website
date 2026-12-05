'use client'

import { useMemo } from 'react'
import { asset } from '@/lib/basePath'
import { seriesFeed } from '@/lib/feed'
import { snapshotProjects } from '@/lib/github'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import { allTimelineEntries, pick, seriesPages, seriesPath } from '@/lib/timeline'
import { FeedIcon } from './Icons'
import PageChrome, { CopyPageLink } from './PageChrome'
import PostCard from './PostCard'

/**
 * A series on one page: every part in the order it happened, first post
 * first, and the other series to move on to. Built at deploy from the
 * timeline config like the post and tag pages.
 */
export default function TimelineSeriesPage({ seriesKey, locale }: { seriesKey: string; locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <Content seriesKey={seriesKey} />
    </I18nProvider>
  )
}

function Content({ seriesKey }: { seriesKey: string }) {
  const { t, locale, labels, href } = useI18n()
  const all = useMemo(() => seriesPages(allTimelineEntries(snapshotProjects())), [])
  const current = all.find((s) => s.key === seriesKey)!
  const others = all.filter((s) => s.key !== seriesKey)
  const feed = seriesFeed(seriesKey, { en: pick(current.title, 'en'), de: pick(current.title, 'de') })

  return (
    <PageChrome back={{ href: `${href('/')}?tab=timeline`, label: labels.timeline }}>
      <article className="pane tagp">
        <header className="tagp__head">
          <p className="pp-head__kicker">{t('Series')}</p>
          <h1 className="post__title">{pick(current.title, locale)}</h1>
          <p className="post__lede">{t('{n} parts, the first one first.', { n: current.parts.length })}</p>
          <div className="pp-actions">
            <a className="btn" href={asset(feed.path[locale])} type="application/atom+xml">
              <FeedIcon />
              {t('Follow as a feed')}
            </a>
            <CopyPageLink />
          </div>
        </header>

        <ol className="latest tagp__list seriesp__list">
          {current.parts.map((entry, i) => (
            <li key={entry.id} className="seriesp__part">
              <span className="seriesp__n">{t('Part {n} of {total}', { n: i + 1, total: current.parts.length })}</span>
              <PostCard entry={entry} />
            </li>
          ))}
        </ol>

        {others.length > 0 && (
          <nav className="tagp__others" aria-label={t('Other series')}>
            <h2 className="pp-label">{t('Other series')}</h2>
            <ul className="tagp__cloud">
              {others.map((o) => (
                <li key={o.key}>
                  <a className="tagp__chip" href={href(seriesPath(o.key))}>
                    {pick(o.title, locale)}
                    <span className="tagp__n">{o.parts.length}</span>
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
