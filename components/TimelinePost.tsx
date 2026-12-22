'use client'

import { useMemo, useState } from 'react'
import { POST_SIZES } from '@/lib/images'
import { snapshotProjects } from '@/lib/github'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import { hasLinkablePage, projectHref } from '@/lib/projectPages'
import { entryPath, formatTimelineDate, hasVideo, paragraphs, pick, seriesPath } from '@/lib/timelineEntry'
import type { PostData } from '@/lib/pageData'
import type { TimelineImage, TimelineMedia } from '@/timeline.config'
import { LinkIcon } from './Icons'
import CompareFigure from './CompareFigure'
import DataTable from './DataTable'
import PageChrome, { CopyPageLink } from './PageChrome'
import SiteLink from './SiteLink'
import { Figure, Lightbox, VideoFigure, YouTubeFigure } from './TimelineFigures'
import HelpWanted from './HelpWanted'
import PostCard from './PostCard'
import ProjectIcon from './ProjectIcon'
import TagRow, { LinkedTagsProvider } from './TagRow'

/**
 * A timeline entry as a post of its own: the short text, every picture and
 * video at full width, the longer write-up from `body`, and the way to the
 * older and newer posts.
 */
export default function TimelinePost({ data, locale }: { data: PostData; locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <LinkedTagsProvider tags={data.linkedTags}>
        <Content data={data} />
      </LinkedTagsProvider>
    </I18nProvider>
  )
}

/** The post, the posts beside it and its series come from the build (lib/pageData.ts). */
function Content({ data }: { data: PostData }) {
  const { t, locale, labels, href } = useI18n()
  const [zoomed, setZoomed] = useState<TimelineImage | null>(null)
  const projects = useMemo(() => snapshotProjects(), [])
  const { entry, newer, older, related, series: partOf } = data
  const project = entry.project ? projects.find((p) => p.name === entry.project) : undefined
  const media: TimelineMedia[] = entry.media ?? entry.images ?? []
  const pictures = media.filter((m): m is TimelineImage => 'src' in m)
  const compare = entry.layout === 'compare' && pictures.length >= 2 ? pictures : null
  const home = href('/')

  const figure = (item: TimelineMedia, slot: string) => {
    if ('youtube' in item) return <YouTubeFigure key={slot} video={item} locale={locale} slot={slot} />
    if ('video' in item) return <VideoFigure key={slot} video={item} locale={locale} slot={slot} />
    return <Figure key={slot} image={item} locale={locale} slot={slot} onZoom={setZoomed} sizes={POST_SIZES} />
  }

  return (
    <PageChrome back={{ href: `${home}?tab=timeline`, label: labels.timeline }}>
      <article className="pane post">
        <p className="post__meta">
          <span className={`tl-dot tl-dot--${entry.status}`} aria-hidden />
          <time dateTime={entry.date}>{formatTimelineDate(entry.date!, locale)}</time>
          <span aria-hidden>·</span>
          {entry.status === 'now' ? t('In progress') : t('Done')}
          {hasVideo(entry) && (
            <>
              <span aria-hidden>·</span>
              {t('Video')}
            </>
          )}
        </p>
        <h1 className="post__title">
          {project?.icon && <ProjectIcon src={project.icon} dark={project.iconDark} className="post__icon" size={36} />}
          {pick(entry.title, locale)}
        </h1>
        {pick(entry.text, locale) && <p className="post__lede">{pick(entry.text, locale)}</p>}

        {compare ? (
          <div className="post__media">
            <CompareFigure before={compare[0]} after={compare[1]} locale={locale} />
          </div>
        ) : (
          media.length > 0 && <div className="post__media">{media.map((item, i) => figure(item, `m${i}`))}</div>
        )}

        {[...paragraphs(entry.aside, locale), ...paragraphs(entry.body, locale)].map((p, i) => (
          <p key={i} className="post__p">
            {p}
          </p>
        ))}

        {entry.tables?.map((table, i) => <DataTable key={i} table={table} locale={locale} />)}

        {entry.help && <HelpWanted help={entry.help} locale={locale} />}

        {partOf && (
          <nav className="post__series" aria-label={t('Series')}>
            <p className="post__series-head">
              <span className="pp-label">{t('Series')}</span>
              <a className="post__series-title" href={href(seriesPath(partOf.key))}>
                {pick(partOf.title, locale)}
              </a>
              <span className="post__series-count">
                {t('Part {n} of {total}', { n: partOf.index + 1, total: partOf.parts.length })}
              </span>
            </p>
            <ol className="post__series-list">
              {partOf.parts.map((part) => (
                <li key={part.id}>
                  {part.id === entry.id ? (
                    <span aria-current="page">{pick(part.title, locale)}</span>
                  ) : (
                    <a href={href(entryPath(part.id))}>{pick(part.title, locale)}</a>
                  )}
                  <time dateTime={part.date}>{formatTimelineDate(part.date!, locale)}</time>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="post__foot">
          {entry.tags?.length ? (
            <TagRow tags={entry.tags} />
          ) : null}
          <div className="post__actions">
            {project && hasLinkablePage(project) && (
              <a className="btn" href={projectHref(project, locale)}>
                {t('Project page')}: {project.title}
              </a>
            )}
            {entry.links?.map((link) => (
              <SiteLink key={link.href} className="btn" url={link.href}>
                <LinkIcon />
                {pick(link.label, locale)}
              </SiteLink>
            ))}
            <CopyPageLink />
          </div>
        </div>

        {related.length > 0 && (
          <section className="post__related">
            <h2 className="pp-label">{t('Related posts')}</h2>
            <div className="latest">
              {related.map((e) => (
                <PostCard key={e.id} entry={e} />
              ))}
            </div>
          </section>
        )}

        {(older || newer) && (
          <nav className="post__nav" aria-label={labels.timeline}>
            {older ? (
              <a className="post__step" href={href(entryPath(older.id))}>
                <span className="post__step-k">{t('Older post')}</span>
                <span className="post__step-t">{pick(older.title, locale)}</span>
              </a>
            ) : (
              <span />
            )}
            {newer && (
              <a className="post__step post__step--newer" href={href(entryPath(newer.id))}>
                <span className="post__step-k">{t('Newer post')}</span>
                <span className="post__step-t">{pick(newer.title, locale)}</span>
              </a>
            )}
          </nav>
        )}
      </article>
      {zoomed && <Lightbox image={zoomed} images={pictures} onShow={setZoomed} locale={locale} onClose={() => setZoomed(null)} />}
    </PageChrome>
  )
}
