'use client'

import { useMemo } from 'react'
import { asset } from '@/lib/basePath'
import { snapshotProjects } from '@/lib/github'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import {
  ageRestriction,
  allTimelineEntries,
  entriesWithTag,
  entryPath,
  entryVisual,
  formatTimelineDate,
  hasVideo,
  pick,
  tagPages,
  tagPath,
} from '@/lib/timeline'
import { PlayIcon } from './Icons'
import PageChrome, { CopyPageLink } from './PageChrome'

/**
 * Every post with one tag, newest first, and the other tags to move on to.
 * Built at deploy from the timeline config like the post pages.
 */
export default function TimelineTagPage({ tag, locale }: { tag: string; locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <Content tag={tag} />
    </I18nProvider>
  )
}

function Content({ tag }: { tag: string }) {
  const { t, locale, labels, href } = useI18n()
  const all = useMemo(() => allTimelineEntries(snapshotProjects()), [])
  const posts = useMemo(() => entriesWithTag(all, tag), [all, tag])
  const others = useMemo(() => tagPages(all).filter((p) => p.tag !== tag), [all, tag])

  return (
    <PageChrome back={{ href: `${href('/')}?tab=timeline`, label: labels.timeline }}>
      <article className="pane tagp">
        <header className="tagp__head">
          <p className="pp-head__kicker">{t('Tag')}</p>
          <h1 className="post__title">#{tag}</h1>
          <p className="post__lede">
            {t(posts.length === 1 ? '{n} post' : '{n} posts', { n: posts.length })}
          </p>
          <div className="pp-actions">
            <CopyPageLink />
          </div>
        </header>

        <div className="latest tagp__list">
          {posts.map((entry) => {
            const visual = entryVisual(entry)
            const video = hasVideo(entry)
            const adult = entry.media?.some((m) => 'youtube' in m && ageRestriction(m))
            return (
              <a key={entry.id} className="latest__item" href={href(entryPath(entry.id))}>
                <span className="latest__media" data-empty={!visual}>
                  {adult && <span className="tl-video__age">18+</span>}
                  {visual && (
                    <img
                      src={asset(visual.src)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      data-sensitive={visual.sensitive || undefined}
                    />
                  )}
                  {video && (
                    <span className="latest__badge" data-video>
                      <PlayIcon />
                    </span>
                  )}
                </span>
                <span className="latest__meta">
                  <span className={`tl-dot tl-dot--${entry.status}`} aria-hidden />
                  {formatTimelineDate(entry.date!, locale)}
                </span>
                <span className="latest__title">{pick(entry.title, locale)}</span>
              </a>
            )
          })}
        </div>

        {others.length > 0 && (
          <nav className="tagp__others" aria-label={t('Other tags')}>
            <h2 className="pp-label">{t('Other tags')}</h2>
            <ul className="tagp__cloud">
              {others.map((o) => (
                <li key={o.tag}>
                  <a className="tagp__chip" href={href(tagPath(o.tag))}>
                    #{o.tag}
                    <span className="tagp__n">{o.count}</span>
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
