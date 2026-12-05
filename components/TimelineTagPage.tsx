'use client'

import { useMemo } from 'react'
import { asset } from '@/lib/basePath'
import { tagFeed } from '@/lib/feed'
import { snapshotProjects } from '@/lib/github'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import { allTimelineEntries, entriesWithTag, tagPages, tagPath } from '@/lib/timeline'
import { FeedIcon } from './Icons'
import PageChrome, { CopyPageLink } from './PageChrome'
import PostCard from './PostCard'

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
            <a className="btn" href={asset(tagFeed(tag).path[locale])} type="application/atom+xml">
              <FeedIcon />
              {t('Follow as a feed')}
            </a>
            <CopyPageLink />
          </div>
        </header>

        <div className="latest tagp__list">
          {posts.map((entry) => (
            <PostCard key={entry.id} entry={entry} />
          ))}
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
