'use client'

import SmoothImg from './SmoothImg'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  plannedNote,
  series as seriesList,
  type Localized,
  type TimelineEntry,
  type TimelineImage,
  type TimelineMedia,
  type TimelineStatus,
  type TimelineVideoFile,
  type TimelineYouTube,
} from '@/timeline.config'
import { asset } from '@/lib/basePath'
import { FIGURE_SIZES, intrinsicSize, largestVariant, responsive } from '@/lib/images'
import { usePlaceholder } from '@/lib/usePlaceholder'
import { reviewPath, reviewYears } from '@/lib/review'
import { setTimelineTarget, useTimelineTarget } from '@/lib/timelineTarget'
import { useModalDialog } from '@/lib/useModalDialog'
import { FEED_PATH } from '@/lib/feed'
import { useI18n, type Locale } from '@/lib/i18n'
import type { Project } from '@/lib/types'
import { isNewSince } from '@/lib/lastVisit'
import { useLastVisit } from '@/lib/useLastVisit'
import { readFilters, writeFilters } from '@/lib/timelineFilters'
import { usePrefersReducedMotion } from '@/lib/useMotion'
import {
  ageRestriction,
  allTimelineEntries,
  entryHasPage,
  entryPath,
  formatTimelineDate,
  hasVideo,
  pick,
  seriesOf,
  sortTimeline,
  tagPages,
  tagPath,
} from '@/lib/timeline'
import { youtubeEmbedUrl, youtubeId, youtubeStart, youtubeWatchUrl } from '@/lib/video'
import { ArrowIcon, CheckIcon, ChevronIcon, CloseIcon, LinkIcon, PlayIcon } from './Icons'
import CompareFigure from './CompareFigure'
import HelpWanted from './HelpWanted'
import SiteLink from './SiteLink'
import ProjectIcon from './ProjectIcon'
import TagRow from './TagRow'

const ORDER: TimelineStatus[] = ['planned', 'now', 'done']

const STATUS_LABEL: Record<TimelineStatus, string> = {
  planned: 'Planned',
  now: 'In progress',
  done: 'Done',
}

/** How many done entries the unfiltered tab starts with, and how few more are not worth a button. */
const DONE_FIRST = 15
const DONE_SLACK = 5

export default function TimelinePane({
  projects,
  onOpenProject,
}: {
  projects: Project[]
  onOpenProject: (name: string) => void
}) {
  const { t, locale, labels, href } = useI18n()
  const [filter, setFilter] = useState<TimelineStatus | 'all' | 'video'>('all')
  const [project, setProject] = useState('all')
  const [year, setYear] = useState('all')
  const [series, setSeries] = useState('all')
  // The done list starts with its newest entries; the rest come on request.
  const [older, setOlder] = useState(false)
  const target = useTimelineTarget()
  // The enlarged picture and the pictures of its entry, to page through.
  const [zoomed, setZoomed] = useState<Zoomed | null>(null)

  // Hand-written entries plus the channel's videos, fetched at build time.
  const all = useMemo(() => allTimelineEntries(projects), [projects])
  const sorted = useMemo(() => sortTimeline(all), [all])
  // The most used tags, each a way to its page.
  const topics = useMemo(() => tagPages(all).slice(0, 14), [all])
  // Which part of which series each post is; a series counts from two posts on.
  const parts = useMemo(() => {
    const map = new Map<string, { key: string; title: Localized; n: number; total: number }>()
    for (const e of all) {
      const found = seriesOf(all, e)
      if (found) map.set(e.id, { key: found.key, title: found.title, n: found.index + 1, total: found.parts.length })
    }
    return map
  }, [all])
  const seriesOptions = useMemo(
    () => Object.keys(seriesList).filter((key) => [...parts.values()].some((p) => p.key === key)),
    [parts],
  )
  // Years with a review page, newest first.
  const reviews = useMemo(() => reviewYears(all), [all])
  const known = useMemo(() => new Set(projects.map((p) => p.name)), [projects])
  const icons = useMemo(() => new Map(projects.map((p) => [p.name, p])), [projects])
  const titles = useMemo(() => new Map(projects.map((p) => [p.name, p.title])), [projects])

  // Projects and years that actually appear, for the two dropdowns.
  const projectOptions = useMemo(() => {
    const names = [...new Set(all.map((e) => e.project).filter((n): n is string => !!n))]
    return names
      .map((name) => ({ name, label: titles.get(name) || name }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [all, titles])
  const years = useMemo(
    () => [...new Set(all.map((e) => e.date?.slice(0, 4)).filter((y): y is string => !!y))].sort().reverse(),
    [all],
  )

  // Project and year narrow everything; the status chips count what is left.
  const scoped = useMemo(
    () =>
      sorted.filter(
        (e) =>
          (project === 'all' || e.project === project) &&
          (year === 'all' || e.date?.startsWith(year)) &&
          (series === 'all' || parts.get(e.id)?.key === series),
      ),
    [sorted, project, year, series, parts],
  )
  const counts = useMemo(() => {
    const c: Record<TimelineStatus, number> = { planned: 0, now: 0, done: 0 }
    for (const e of scoped) c[e.status] += 1
    return c
  }, [scoped])
  const videoCount = useMemo(() => scoped.filter(hasVideo).length, [scoped])
  const narrowed = project !== 'all' || year !== 'all' || series !== 'all'
  const lastVisit = useLastVisit()
  const newCount = useMemo(
    () => all.filter((e) => e.status !== 'planned' && isNewSince(e.date, lastVisit)).length,
    [all, lastVisit],
  )

  // The filters live in the address too, so a filtered view can be shared.
  // Read once after mount (the prerendered HTML has no query string), then
  // written on every change with replaceState: filtering is not a step the
  // back button should walk through.
  const [restored, setRestored] = useState(false)
  useEffect(() => {
    if (restored) return
    const f = readFilters(location.search, projectOptions.map((p) => p.name), years, seriesOptions)
    setProject(f.project)
    setYear(f.year)
    setSeries(f.series)
    setFilter(f.status)
    setRestored(true)
  }, [restored, projectOptions, years, seriesOptions])
  useEffect(() => {
    if (!restored) return
    const search = writeFilters(location.search, { project, year, status: filter, series })
    const next = `${location.pathname}${search}${location.hash}`
    if (next !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(history.state, '', next)
  }, [restored, project, year, filter, series])

  const visible = filter === 'video' ? scoped.filter(hasVideo) : scoped
  const groups = ORDER.filter((s) => filter === 'all' || filter === 'video' || filter === s)
    .map((status) => ({ status, entries: visible.filter((e) => e.status === status) }))
    .filter((g) => g.entries.length > 0)

  // Everything that is done, in full, is sixty cards and their pictures and
  // growing. Unfiltered, the tab starts with the newest; a filter, the
  // button or a link to an older entry shows them all.
  const shown = (status: TimelineStatus, entries: TimelineEntry[]) => {
    if (status !== 'done' || older || narrowed || filter !== 'all') return entries
    if (entries.length <= DONE_FIRST + DONE_SLACK) return entries
    if (target && entries.findIndex((e) => e.id === target) >= DONE_FIRST) return entries
    return entries.slice(0, DONE_FIRST)
  }

  // A link to one entry (#tl-…, an overview card): scroll to it once it is
  // on the page. Done here and not by whoever set the target, because this
  // tab's code may arrive well after the click. The older entries stay
  // unfolded afterwards, so the entry does not vanish from under the reader.
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (!target || !restored) return
    const el = document.getElementById(`tl-${target}`)
    if (!el) return
    if (sorted.filter((e) => e.status === 'done').findIndex((e) => e.id === target) >= DONE_FIRST) setOlder(true)
    setTimelineTarget(null)
    // Not cancelled on cleanup: clearing the target re-runs this effect at once.
    requestAnimationFrame(() => el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }))
  }, [target, restored, reduced, sorted])

  // A status that no longer has entries (another project was picked) would
  // leave an empty list and no pressed chip to undo it with.
  useEffect(() => {
    if (!restored) return
    if ((filter === 'video' && videoCount === 0) || (filter !== 'all' && filter !== 'video' && counts[filter] === 0)) setFilter('all')
  }, [restored, filter, counts, videoCount])

  return (
    <div className="pane timeline">
      <div className="pane__head">
        <h1 className="pane__title">{labels.timeline}</h1>
        <p className="pane__lede">
          {t('TIMELINE_LEDE')}{' '}
          <a className="tl-feed" href={asset(FEED_PATH[locale])} type="application/atom+xml">
            {t('Follow it as a feed')}
          </a>
          {reviews[0] && (
            <>
              {' · '}
              <a className="tl-feed" href={href(reviewPath(reviews[0]))}>
                {t('{year} in review', { year: reviews[0] })}
              </a>
            </>
          )}
          {newCount > 0 && (
            <>
              {' '}
              <span className="new-badge new-badge--text">
                {newCount === 1 ? t('1 new since your last visit') : t('{n} new since your last visit', { n: newCount })}
              </span>
            </>
          )}
        </p>
      </div>

      {(projectOptions.length > 1 || years.length > 1) && (
        <div className="toolbar tl-toolbar">
          {projectOptions.length > 1 && (
            <select
              className="select"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              aria-label={t('Filter by project')}
            >
              <option value="all">{t('All projects')}</option>
              {projectOptions.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.label}
                </option>
              ))}
            </select>
          )}
          {years.length > 1 && (
            <select
              className="select"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              aria-label={t('Filter by year')}
            >
              <option value="all">{t('All years')}</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          )}
          {seriesOptions.length > 0 && (
            <select
              className="select"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              aria-label={t('Filter by series')}
            >
              <option value="all">{t('All series')}</option>
              {seriesOptions.map((key) => (
                <option key={key} value={key}>
                  {pick(seriesList[key].title, locale)}
                </option>
              ))}
            </select>
          )}
          {narrowed && (
            <button
              type="button"
              className="tl-link tl-toolbar__reset"
              onClick={() => {
                setProject('all')
                setYear('all')
                setSeries('all')
                setFilter('all')
              }}
            >
              <CloseIcon />
              {t('Reset filters')}
            </button>
          )}
        </div>
      )}

      <div className="chips" role="group" aria-label={t('Filter by status')}>
        <button
          type="button"
          className="chip"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          {t('All')}
          <span className="chip__n">{scoped.length}</span>
        </button>
        {ORDER.filter((s) => counts[s] > 0).map((status) => (
          <button
            key={status}
            type="button"
            className="chip"
            aria-pressed={filter === status}
            onClick={() => setFilter(filter === status ? 'all' : status)}
          >
            <span className={`tl-dot tl-dot--${status}`} aria-hidden />
            {t(STATUS_LABEL[status])}
            <span className="chip__n">{counts[status]}</span>
          </button>
        ))}
        {videoCount > 0 && (
          <button
            type="button"
            className="chip"
            aria-pressed={filter === 'video'}
            onClick={() => setFilter(filter === 'video' ? 'all' : 'video')}
          >
            <PlayIcon />
            {t('Videos')}
            <span className="chip__n">{videoCount}</span>
          </button>
        )}
      </div>

      {topics.length > 0 && (
        <nav className="tl-topics" aria-label={t('Tags')}>
          <span className="tl-topics__label">{t('Tags')}</span>
          <ul className="tagp__cloud">
            {topics.map(({ tag, count }) => (
              <li key={tag}>
                <a className="tagp__chip" href={href(tagPath(tag))}>
                  #{tag}
                  <span className="tagp__n">{count}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {groups.length === 0 && <p className="tl-empty">{t('No entries match these filters.')}</p>}

      {groups.map(({ status, entries }) => (
        <section key={status} className={`tl-group tl-group--${status}`}>
          <h2 className="tl-group__title">
            <span className={`tl-dot tl-dot--${status}`} aria-hidden />
            {t(STATUS_LABEL[status])}
          </h2>
          {status === 'planned' && pick(plannedNote, locale) && (
            <p className="tl-group__note">{pick(plannedNote, locale)}</p>
          )}

          <ol className="tl-list">
            {shown(status, entries).map((entry, i, entries) => {
              // Done entries span years; a marker where the year changes keeps
              // a long list scannable. The first year is the section itself.
              const year = entry.date?.slice(0, 4)
              const previous = entries[i - 1]?.date?.slice(0, 4)
              const marker = status === 'done' && i > 0 && year && previous && year !== previous
              return [
                marker ? (
                  <li key={`year-${year}`} className="tl-year">
                    <span className="tl-year__rail" aria-hidden />
                    {reviews.includes(year) ? (
                      <a className="tl-year__label" href={href(reviewPath(year))} title={t('{year} in review', { year })}>
                        {year}
                      </a>
                    ) : (
                      <span className="tl-year__label">{year}</span>
                    )}
                  </li>
                ) : null,
                <Entry
                  key={entry.id}
                  entry={entry}
                  index={i}
                  locale={locale}
                  canOpen={!!entry.project && known.has(entry.project)}
                  icon={entry.project ? (icons.get(entry.project)?.icon ?? null) : null}
                  iconDark={entry.project ? icons.get(entry.project)?.iconDark : undefined}
                  part={parts.get(entry.id)}
                  isNew={entry.status !== 'planned' && isNewSince(entry.date, lastVisit)}
                  onSeries={setSeries}
                  onOpenProject={onOpenProject}
                  onZoom={(image, set) => setZoomed({ image, set })}
                />,
              ]
            })}
          </ol>
          {shown(status, entries).length < entries.length && (
            <button type="button" className="btn tl-older" onClick={() => setOlder(true)}>
              {t('Show {n} older entries', { n: entries.length - shown(status, entries).length })}
            </button>
          )}
        </section>
      ))}

      {zoomed && (
        <Lightbox
          image={zoomed.image}
          images={zoomed.set}
          onShow={(image) => setZoomed({ image, set: zoomed.set })}
          locale={locale}
          onClose={() => setZoomed(null)}
        />
      )}
    </div>
  )
}

function Entry({
  entry,
  index,
  locale,
  canOpen,
  icon,
  iconDark,
  part,
  isNew,
  onSeries,
  onOpenProject,
  onZoom,
}: {
  entry: TimelineEntry
  index: number
  locale: Locale
  canOpen: boolean
  /** The linked project's icon, shown before the title. */
  icon: string | null
  iconDark?: string
  /** The series the entry is a part of, and which part. */
  part?: { key: string; title: Localized; n: number; total: number }
  /** Posted since the visitor's last visit. Plans carry future dates; only what happened can be new. */
  isNew: boolean
  /** Narrows the timeline to one series. */
  onSeries: (key: string) => void
  onOpenProject: (name: string) => void
  onZoom: (image: TimelineImage, set: TimelineImage[]) => void
}) {
  const { t, href } = useI18n()
  const images: TimelineMedia[] = entry.media ?? entry.images ?? []
  const pictures = images.filter((m): m is TimelineImage => 'src' in m)
  // A layout that needs pictures falls back to plain text without them.
  const layout = images.length === 0 ? 'text' : (entry.layout ?? 'image-right')
  const when = entry.when ? pick(entry.when, locale) : entry.date ? formatTimelineDate(entry.date, locale) : ''

  const figure = (item: TimelineMedia | undefined, slot: string) => {
    if (!item) return null
    if ('youtube' in item) return <YouTubeFigure key={slot} video={item} locale={locale} slot={slot} />
    if ('video' in item) return <VideoFigure key={slot} video={item} locale={locale} slot={slot} />
    return <Figure key={slot} image={item} locale={locale} slot={slot} onZoom={(image) => onZoom(image, pictures)} />
  }

  const body = (
    <div className="tl-body">
      <h3 className="tl-title">
        {icon && <ProjectIcon src={icon} dark={iconDark} className="tl-title__icon" size={28} lazy />}
        {pick(entry.title, locale)}
        {isNew && <span className="new-badge">{t('New')}</span>}
      </h3>
      {pick(entry.text, locale) && <p className="tl-text">{pick(entry.text, locale)}</p>}
      {part && (
        <p className="tl-series">
          <button type="button" className="tl-series__name" onClick={() => onSeries(part.key)} title={t('Show only this series')}>
            {t('Series')}: {pick(part.title, locale)}
          </button>
          <span className="tl-series__n">{t('Part {n} of {total}', { n: part.n, total: part.total })}</span>
        </p>
      )}
      {entry.help && <HelpWanted help={entry.help} locale={locale} />}
      {(entry.tags?.length || canOpen || entry.links?.length || entryHasPage(entry)) && (
        <div className="tl-foot">
          {entry.tags?.length ? (
            <TagRow tags={entry.tags} />
          ) : null}
          <span className="tl-actions">
            {entry.links?.map((link) => (
              <SiteLink key={link.href} className="tl-link" url={link.href}>
                <LinkIcon />
                {pick(link.label, locale)}
              </SiteLink>
            ))}
            {entryHasPage(entry) && (
              <a className="tl-link" href={href(entryPath(entry.id))}>
                {t('Read post')}
              </a>
            )}
            {canOpen && (
              <button type="button" className="tl-link" onClick={() => onOpenProject(entry.project!)}>
                {t('Open project')}
                <ArrowIcon />
              </button>
            )}
          </span>
        </div>
      )}
    </div>
  )

  let content: React.ReactNode
  switch (layout) {
    case 'image-left':
      content = [figure(images[0], 'a'), body]
      break
    case 'image-right':
      content = [body, figure(images[0], 'a')]
      break
    case 'images-sides':
      content = [figure(images[0], 'a'), body, figure(images[1] ?? images[0], 'b')]
      break
    case 'image-center':
      content = [
        body,
        figure(images[0], 'a'),
        <div key="aside" className="tl-body tl-body--aside">
          <p className="tl-text">{pick(entry.aside, locale)}</p>
        </div>,
      ]
      break
    case 'gallery':
      content = [
        body,
        <div key="gallery" className="tl-gallery" data-count={Math.min(images.length, 4)}>
          {images.slice(0, 4).map((image, i) => figure(image, `g${i}`))}
        </div>,
      ]
      break
    case 'compare': {
      const [before, after] = images.filter((m): m is TimelineImage => 'src' in m)
      content =
        before && after
          ? [
              body,
              <div key="compare" className="tl-compare">
                <CompareFigure before={before} after={after} locale={locale} />
              </div>,
            ]
          : body
      break
    }
    default:
      content = body
  }

  return (
    <li
      className={`tl-entry tl-entry--${entry.status}`}
      id={`tl-${entry.id}`}
      data-reveal
      style={{ '--i': index } as React.CSSProperties}
    >
      <div className="tl-rail" aria-hidden>
        <span className={`tl-node tl-node--${entry.status}`}>
          {entry.status === 'done' && <CheckIcon />}
        </span>
      </div>
      <div className="tl-main">
        {when && (
          <p className="tl-when">
            <time dateTime={entry.date}>{when}</time>
          </p>
        )}
        <article className={`tl-card tl-card--${layout}`}>{content}</article>
      </div>
    </li>
  )
}

export function Figure({
  image,
  locale,
  slot,
  onZoom,
  sizes = FIGURE_SIZES,
}: {
  image: TimelineImage
  locale: Locale
  slot: string
  onZoom: (image: TimelineImage) => void
  /** How wide the picture is shown, for the browser's pick of a smaller copy. */
  sizes?: string
}) {
  const { t } = useI18n()
  const alt = pick(image.alt, locale)
  const caption = pick(image.caption, locale)
  const fit = image.fit ?? 'cover'
  // Until the picture has loaded its frame shows a 16 px copy stretched to
  // fit (lib/usePlaceholder.ts), so a blurred hint of it is there at once; the picture then fades
  // in over it. Only marked as loading once the page runs, and only when it
  // has not arrived yet, so without script nothing is ever hidden.
  const blur = usePlaceholder(image.src, fit === 'cover')
  const [loading, setLoading] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (imgRef.current && !imgRef.current.complete) setLoading(true)
  }, [])
  // Pointing at a picture swaps in the original at full resolution, which
  // also has it ready when it is enlarged.
  const [full, setFull] = useState(false)
  const sharpen = () => setFull(true)
  const picture = full ? { src: asset(image.src) } : responsive(image.src, sizes)
  return (
    <figure className={slotClass(slot)} data-fit={fit}>
      <button
        type="button"
        className="tl-figure__zoom"
        onClick={() => onZoom(image)}
        onPointerEnter={sharpen}
        onFocus={sharpen}
        aria-label={t('Enlarge image: {alt}', { alt })}
        style={blur ? { backgroundImage: `url(${blur})` } : undefined}
      >
        <img
          ref={imgRef}
          {...picture}
          alt={alt}
          loading="lazy"
          decoding="async"
          data-loading={loading || undefined}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
        />
      </button>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

/** "Help wanted" box: the areas as chips and a button to offer help. */
const slotClass = (slot: string) => `tl-figure tl-figure--${slot.startsWith('g') ? 'g' : slot}`

/**
 * A YouTube video behind a click: until it is pressed the page makes no
 * request to YouTube at all — no thumbnail, no script — which is what the
 * privacy note promises. Pressing play swaps in the youtube-nocookie player.
 */
export function YouTubeFigure({ video, locale, slot }: { video: TimelineYouTube; locale: Locale; slot: string }) {
  const { t } = useI18n()
  const [playing, setPlaying] = useState(false)
  // An 18+ video's still stays blurred until the visitor asks to see it.
  const [revealed, setRevealed] = useState(false)
  const id = youtubeId(video.youtube)
  const start = youtubeStart(video.youtube)
  const title = pick(video.title, locale)
  const caption = pick(video.caption, locale)
  // YouTube refuses 18+ videos in an embedded player, so those link out.
  const restricted = ageRestriction(video)
  if (!id) return null
  const veiled = restricted !== null && !!video.poster && !revealed

  // The visible title and hint are the accessible name; the hidden prefix
  // says what pressing it does (WCAG 2.5.3: the name contains what is shown).
  const label = (
    <>
      <span className="sr-only">{restricted ? t('Watch on YouTube:') : t('Play video:')}</span>
      {video.poster && <SmoothImg src={video.poster} sizes={FIGURE_SIZES} alt="" />}
      {restricted && <span className="tl-video__age">18+</span>}
      <span className="tl-video__play" aria-hidden>
        <PlayIcon />
      </span>
      <span className="tl-video__label">
        <strong>{title}</strong>
        <span>{restricted ? t('Age-restricted: plays on YouTube') : t('Loads from YouTube when you press play')}</span>
      </span>
    </>
  )

  return (
    <figure className={`${slotClass(slot)} tl-video`} data-kind="youtube" data-age={restricted ? '18' : undefined}>
      <div className="tl-video__frame">
        {playing ? (
          <iframe
            // The button that was pressed is gone; focus goes on into the player.
            ref={(frame) => frame?.focus()}
            src={youtubeEmbedUrl(id, start)}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : veiled ? (
          <div className="tl-video__facade tl-video__veil">
            <img {...responsive(video.poster!, FIGURE_SIZES)} alt="" loading="lazy" decoding="async" data-sensitive />
            <span className="tl-video__age">18+</span>
            <span className="tl-video__veil-text">
              <strong>{pick(restricted!, locale)}</strong>
              <button type="button" className="btn btn--sm" onClick={() => setRevealed(true)}>
                {t('Show preview')}
              </button>
            </span>
          </div>
        ) : restricted ? (
          <a
            className="tl-video__facade"
            href={youtubeWatchUrl(id, start)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        ) : (
          <button
            type="button"
            className="tl-video__facade"
            onClick={() => setPlaying(true)}
          >
            {label}
          </button>
        )}
      </div>
      <figcaption className="tl-video__meta">
        {restricted ? <span>{pick(restricted, locale)}</span> : caption && <span>{caption}</span>}
        <a href={youtubeWatchUrl(id, start)} target="_blank" rel="noopener noreferrer">
          {t('Watch on YouTube')}
          <ArrowIcon />
        </a>
      </figcaption>
    </figure>
  )
}

/** A video file from this site. `loop` makes it a silent preview clip. */
export function VideoFigure({ video, locale, slot }: { video: TimelineVideoFile; locale: Locale; slot: string }) {
  const reduced = usePrefersReducedMotion()
  const title = pick(video.title, locale)
  const caption = pick(video.caption, locale)
  // A looping preview only plays by itself when motion is welcome; otherwise
  // it gets the normal controls and waits.
  const preview = video.loop && !reduced
  return (
    <figure className={`${slotClass(slot)} tl-video`} data-kind="file">
      <div className="tl-video__frame">
        <video
          src={asset(video.video)}
          poster={video.poster ? asset(video.poster) : undefined}
          title={title}
          aria-label={title}
          preload="metadata"
          playsInline
          controls={!preview}
          {...(preview ? { autoPlay: true, muted: true, loop: true } : {})}
        />
      </div>
      {caption && (
        <figcaption className="tl-video__meta">
          <span>{caption}</span>
        </figcaption>
      )}
    </figure>
  )
}

/** Full-size view of one picture. Escape, the button or the backdrop closes it. */
/** An enlarged picture together with the pictures it can be paged through. */
export interface Zoomed {
  image: TimelineImage
  set: TimelineImage[]
}

export function Lightbox({
  image,
  images = [],
  onShow,
  locale,
  onClose,
}: {
  image: TimelineImage
  /** The entry's pictures; with more than one, arrows, the arrow keys and a swipe move between them. */
  images?: TimelineImage[]
  onShow?: (image: TimelineImage) => void
  locale: Locale
  onClose: () => void
}) {
  const { t } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)
  const index = images.findIndex((i) => i.src === image.src)
  const paged = images.length > 1 && index >= 0 && !!onShow
  const step = (by: number) => {
    if (paged) onShow!(images[(index + by + images.length) % images.length])
  }
  // The key handler is bound once; it reads what is current through this.
  const latest = useRef({ onClose, step })
  latest.current = { onClose, step }
  const touchX = useRef<number | null>(null)

  const dialog = useModalDialog(() => latest.current.onClose())
  useEffect(() => closeRef.current?.focus(), [])

  // The pictures either side are fetched ahead, so paging shows them at once.
  useEffect(() => {
    if (!paged) return
    for (const by of [1, -1]) {
      const next = images[(index + by + images.length) % images.length]
      new Image().src = asset(next.src)
    }
  }, [paged, index, images])

  const alt = pick(image.alt, locale)
  const caption = pick(image.caption, locale)
  // The box takes the picture's shape at once, and shows the smaller copy
  // the page most likely has already, until the original has arrived.
  const size = intrinsicSize(image.src)
  const preview = largestVariant(image.src)
  // Portalled to <body>: the pane is animated, and a transformed ancestor
  // would pin a position: fixed overlay to the pane instead of the window.
  return createPortal(
    <dialog
      {...dialog}
      className="lightbox"
      aria-label={alt}
      // Anywhere beside the picture closes: the dialog fills the window.
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        else if (e.key === 'ArrowLeft') step(-1)
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const dx = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
      }}
    >
      <button ref={closeRef} type="button" className="iconbtn lightbox__close" aria-label={t('Close image')} onClick={onClose}>
        <CloseIcon />
      </button>
      {paged && (
        <>
          <button
            type="button"
            className="iconbtn lightbox__step lightbox__step--prev"
            aria-label={t('Previous image')}
            onClick={(e) => {
              e.stopPropagation()
              step(-1)
            }}
          >
            <ChevronIcon dir="left" />
          </button>
          <button
            type="button"
            className="iconbtn lightbox__step lightbox__step--next"
            aria-label={t('Next image')}
            onClick={(e) => {
              e.stopPropagation()
              step(1)
            }}
          >
            <ChevronIcon dir="right" />
          </button>
        </>
      )}
      <figure className="lightbox__figure" onClick={(e) => e.stopPropagation()}>
        {/* Keyed by the picture, so the next one does not show the last one's pixels while it loads. */}
        <img
          key={image.src}
          src={asset(image.src)}
          alt={alt}
          {...size}
          style={
            size
              ? ({
                  '--w': `${size.width}px`,
                  '--ratio': size.width / size.height,
                  ...(preview && { backgroundImage: `url(${asset(preview)})` }),
                } as React.CSSProperties)
              : undefined
          }
        />
        {(caption || alt || paged) && (
          <figcaption>
            {paged && (
              <span className="lightbox__count" aria-live="polite">
                {index + 1} / {images.length}
              </span>
            )}
            {caption || alt}
          </figcaption>
        )}
      </figure>
    </dialog>,
    document.body,
  )
}

export { HelpWanted }
