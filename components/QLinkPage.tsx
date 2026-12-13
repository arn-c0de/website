'use client'

import SmoothImg from './SmoothImg'
import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import { asset } from '@/lib/basePath'
import { CARD_SIZES } from '@/lib/images'
import { QLINK_ASSET_AREAS, type QLinkAssetAreaId } from '@/lib/request'
import { QLINK_FEED } from '@/lib/feed'
import { MEDICAL_PATH, MEDICAL_TITLE } from '@/lib/qlinkMedicalLink'
import { NADIR_PATH, NADIR_TITLE, PACKS_PATH, PACKS_TITLE, QLIFE_PATH, QLIFE_TITLE } from '@/lib/qlinkArticle'
import { snapshotProjects } from '@/lib/github'
import { QLINK_REPO } from '@/lib/qlinkPath'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import { languageHue, formatMonth } from '@/lib/format'
import type { PreparedReadme } from '@/lib/readmeHtml'
import type { RepoDoc } from '@/lib/repoDocs'
import type { HistoryPoint } from '@/lib/history'
import { latestRelease } from '@/lib/releases'
import { YOUTUBE } from '@/lib/socials'
import type { Project } from '@/lib/types'
import {
  ageRestriction,
  allTimelineEntries,
  entryHasPage,
  entryPath,
  entryVisual,
  formatTimelineDate,
  hasVideo,
  latestEntries,
  pick,
} from '@/lib/timeline'
import { plannedNote, type TimelineEntry, type TimelineYouTube } from '@/timeline.config'
import {
  ArrowIcon,
  CheckIcon,
  FeedIcon,
  GitHubIcon,
  PlayIcon,
  RequestIcon,
  TimelineIcon,
  YouTubeIcon,
  IndieDbIcon,
} from './Icons'
import PageChrome, { CopyPageLink } from './PageChrome'
import HistoryChart from './HistoryChart'
import { ReleaseSection, RepoDocSection } from './ProjectPage'
import Readme from './Readme'
import RelativeTime from './RelativeTime'
import { YouTubeFigure } from './TimelinePane'

const loadRequest = () => import('./RequestModal')
const RequestModal = dynamic(loadRequest)
const QLinkWorldMaps = dynamic(() => import('./QLinkWorldMaps'))

/**
 * QLink in one place: what it is, the newest video, where it stands on the
 * roadmap, every video so far, and how to help. Everything comes from the
 * timeline config, so a new entry there shows up here without touching this.
 */
export default function QLinkPage({ locale, ...repo }: { locale: Locale } & RepoData) {
  return (
    <I18nProvider locale={locale}>
      <Content {...repo} />
    </I18nProvider>
  )
}

/** What the build read from the repository, as every project page shows it. */
interface RepoData {
  readme: PreparedReadme | null
  docs: RepoDoc[]
  history: HistoryPoint[]
  historyUntil: string | null
}

function Content({ readme, docs, history, historyUntil }: RepoData) {
  const { t, locale, labels, href } = useI18n()
  const projects = useMemo(() => snapshotProjects(), [])
  const project = projects.find((p) => p.name === QLINK_REPO)
  const home = href('/')

  const entries = useMemo(
    () => allTimelineEntries(projects).filter((e) => e.project === QLINK_REPO),
    [projects],
  )
  // Newest first for what happened; soonest first for what is planned.
  const done = useMemo(() => latestEntries(entries, Infinity).filter((e) => e.status === 'done'), [entries])
  const now = entries.filter((e) => e.status === 'now')
  const planned = entries
    .filter((e) => e.status === 'planned')
    .sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'))
  const videos = done.filter(hasVideo)
  const newest = videos[0]
  const newestVideo = newest?.media?.find((m): m is TimelineYouTube => 'youtube' in m)

  const highlights = [
    { id: 'qlink-a-new-river-fluid-system-for-the', imageIndex: 0 },
    { id: 'qlink-buildings-break-apart-in-explosions', imageIndex: 1 },
    { id: 'qlink-infirmary-medical-care', imageIndex: 0 },
  ].flatMap(({ id, imageIndex }) => {
    const entry = entries.find((e) => e.id === id)
    return entry ? [{ entry, imageIndex }] : []
  })
  const systemTests = [
    'brief-e0fe61fcf0b04af3bbc227500443ccd4',
    'brief-6e7e1060a4a24cd3a220fde0680b7f67',
    'qlink-rain-puddle-reflections',
  ].flatMap((id) => {
    const entry = entries.find((e) => e.id === id)
    return entry ? [entry] : []
  })

  const when = (e: TimelineEntry) => (e.when ? pick(e.when, locale) : e.date ? formatTimelineDate(e.date, locale) : '')

  return (
    <PageChrome back={{ href: home, label: labels.overview }}>
      <article className="pane qlp">
        <header className="pp-head">
          {project?.icon ? (
            <img className="pp-head__icon" src={project.icon} alt="" width={56} height={56} />
          ) : null}
          <div className="pp-head__text">
            <p className="pp-head__kicker">{t('Currently building')}</p>
            <h1 className="pp-head__title">QLink</h1>
            <p className="pp-head__lede">{t('QLINK_TEXT')}</p>
          </div>
        </header>

        <div className="pp-actions">
          {project?.html_url && (
            <a className="btn" href={project.html_url} target="_blank" rel="noopener noreferrer">
              <GitHubIcon size={14} />
              {t('Repository')}
            </a>
          )}
          <a className="btn btn--youtube" href={YOUTUBE.href} target="_blank" rel="me noopener noreferrer">
            <YouTubeIcon />
            {t('YouTube channel')}
          </a>
          <a className="btn" href="https://www.indiedb.com/engines/qlink-engine" target="_blank" rel="noopener noreferrer">
            <IndieDbIcon />
            IndieDB
          </a>
          <a className="btn" href={asset(QLINK_FEED.path[locale])} type="application/atom+xml">
            <FeedIcon />
            {t('Follow QLink as a feed')}
          </a>
          <a className="btn" href={href(MEDICAL_PATH)}>
            {MEDICAL_TITLE}
            <ArrowIcon />
          </a>
          <a className="btn" href={href(NADIR_PATH)}>
            {NADIR_TITLE}
            <ArrowIcon />
          </a>
          <a className="btn" href={href(QLIFE_PATH)}>
            {QLIFE_TITLE}
            <ArrowIcon />
          </a>
          <a className="btn" href={href(PACKS_PATH)}>
            {PACKS_TITLE}
            <ArrowIcon />
          </a>
          <CopyPageLink />
        </div>

        <dl className="qlp__facts">
          {[
            [t('Status'), t('Early version')],
            [t('Written in'), 'Rust'],
            [t('Platform'), 'Linux'],
            ['VR', t('Experimental PCVR, Quest 3')],
            [t('Test builds'), t('On request')],
            [t('Release and beta'), 'TBA'],
          ].map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <nav className="qlp__jump" aria-label={t('On this page')}>
          {[
            highlights.length > 0 && ['development', t('Recent development')],
            ['current-state', t('QLink today')],
            ['vision', t('World vision')],
            newest && newestVideo && ['latest-video', t('Latest video')],
            ['roadmap', t('Roadmap')],
            ['world-maps', t('2D world maps')],
            ['contribute', t('Contribute assets')],
            ['repository', t('Repository')],
          ].map((item) => item && (
            <a key={item[0]} href={`#${item[0]}`}>{item[1]}</a>
          ))}
        </nav>

        {highlights.length > 0 && (
          <section className="qlp__section" id="development" aria-labelledby="development-title">
            <h2 className="pp-label" id="development-title">{t('Recent development')}</h2>
            <p className="qlp__help-text">{t('Early tests of water, building destruction and patient care. Each post describes what the current preview shows.')}</p>
            <div className="qlp__highlights">
              {highlights.map(({ entry, imageIndex }) => {
                const image = entry.media?.[imageIndex]
                return (
                  <article className="qlp__highlight" key={entry.id}>
                    {image && 'src' in image && (
                      <a className="qlp__highlight-image" href={href(entryPath(entry.id))}>
                        <SmoothImg src={image.src} sizes="(max-width: 860px) 100vw, 33vw" alt={pick(image.alt, locale)} />
                      </a>
                    )}
                    <div className="qlp__feature-text">
                      <p className="post__meta">{when(entry)}</p>
                      <h3 className="qlp__feature-title">
                        <a href={href(entryPath(entry.id))}>{pick(entry.title, locale)}</a>
                      </h3>
                      <p className="qlp__feature-lede">{pick(entry.text, locale)}</p>
                      <a className="tl-link" href={href(entryPath(entry.id))}>{t('Read post')}</a>
                      {entry.id === 'qlink-infirmary-medical-care' && (
                        <a className="tl-link" href={href(MEDICAL_PATH)}>{MEDICAL_TITLE}</a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
            {systemTests.length > 0 && (
              <div className="qlp__col">
                <h3 className="qlp__col-title">{t('Smoke, rain and reflections')}</h3>
                <ol className="qlp__list">
                  {systemTests.map((entry) => (
                    <li key={entry.id}>
                      <a className="qlp__row" href={href(entryPath(entry.id))}>
                        <span className="qlp__when">{when(entry)}</span>
                        <span className="qlp__name">{pick(entry.title, locale)}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )}

        <section className="qlp__section" id="current-state" aria-labelledby="current-state-title">
          <h2 className="pp-label" id="current-state-title">{t('QLink today')}</h2>
          <p className="post__meta">{t('Development snapshot: 10 December 2026')}</p>
          <div className="qlp__cards">
            <div className="qlp__card">
              <h3 className="qlp__col-title">{t('Desktop scenes')}</h3>
              <p className="qlp__help-text">{t('QLINK_DESKTOP_SCENES')}</p>
              <a className="tl-link" href={href(entryPath('qlink-arena-biomes-no-mans-land'))}>{t('Explore the scenes')}</a>
            </div>
            <div className="qlp__card">
              <h3 className="qlp__col-title">{t('Patient care')}</h3>
              <p className="qlp__help-text">{t('QLINK_PATIENT_CARE')}</p>
              <a className="tl-link" href={href(MEDICAL_PATH)}>{MEDICAL_TITLE}</a>
            </div>
            <div className="qlp__card">
              <h3 className="qlp__col-title">{t('Recent sandbox work')}</h3>
              <p className="qlp__help-text">{t('QLINK_SANDBOX_WORK')}</p>
            </div>
            <div className="qlp__card">
              <h3 className="qlp__col-title">{t('Experimental Linux PCVR')}</h3>
              <p className="qlp__help-text">{t('QLINK_VR_STATUS')}</p>
            </div>
            <div className="qlp__card qlp__card--wide">
              <h3 className="qlp__col-title">{t('Trying QLink')}</h3>
              <p className="qlp__help-text">{t('QLINK_TEST_ACCESS')}</p>
              <a className="tl-link" href="https://github.com/arn-c0de/QLink-preview/issues/new?template=tester-interest.yml" target="_blank" rel="noopener noreferrer">{t('Register interest in testing')}</a>
            </div>
          </div>
        </section>

        <section className="qlp__section" id="vision" aria-labelledby="vision-title">
          <h2 className="pp-label" id="vision-title">{t('World vision')}</h2>
          <div className="qlp__cards">
            <div className="qlp__card">
              <h3 className="qlp__col-title">{t('Shared persistent world')}</h3>
              <p className="qlp__help-text">{t('QLINK_VISION_WORLD')}</p>
            </div>
            <div className="qlp__card">
              <h3 className="qlp__col-title">{t('Adventurers’ guild')}</h3>
              <p className="qlp__help-text">{t('QLINK_VISION_GUILD')}</p>
            </div>
          </div>
          <p className="qlp__help-text qlp__callout">{t('QLINK_VISION_BOUNDARY')}</p>
          <a className="tl-link" href={href(entryPath('qlink-shared-world-vision'))}>{t('Read the vision update')}</a>
        </section>

        {newest && newestVideo && (
          <section className="qlp__section" id="latest-video">
            <h2 className="pp-label">{t('Latest video')}</h2>
            <div className="qlp__feature">
              <YouTubeFigure video={newestVideo} locale={locale} slot="a" />
              <div className="qlp__feature-text">
                <p className="post__meta">
                  <span className="tl-dot tl-dot--done" aria-hidden />
                  {when(newest)}
                </p>
                <h3 className="qlp__feature-title">{pick(newest.title, locale)}</h3>
                <p className="qlp__feature-lede">{pick(newest.text, locale)}</p>
                <a className="tl-link" href={href(entryPath(newest.id))}>
                  {t('Read post')}
                  <ArrowIcon />
                </a>
              </div>
            </div>
          </section>
        )}

        <section className="qlp__section" id="roadmap">
          <h2 className="pp-label">{t('Roadmap')}</h2>
          <p className="qlp__help-text">{pick(plannedNote, locale)}</p>
          <div className="qlp__road">
            <RoadColumn title={t('In progress')} status="now" entries={now} when={when} />
            <RoadColumn title={t('Planned')} status="planned" entries={planned} when={when} />
            <RoadColumn title={t('Done')} status="done" entries={done.slice(0, 6)} when={when} />
          </div>
          <a className="tl-link qlp__more" href={`${home}?tab=timeline`}>
            {t('The whole timeline')}
            <ArrowIcon />
          </a>
        </section>

        {videos.length > 1 && (
          <section className="qlp__section">
            <h2 className="pp-label">{t('All videos')}</h2>
            <div className="latest">
              {videos.map((entry) => {
                const visual = entryVisual(entry)
                const adult = entry.media?.some((m) => 'youtube' in m && ageRestriction(m))
                return (
                  <a key={entry.id} className="latest__item" href={href(entryPath(entry.id))}>
                    <span className="latest__media" data-empty={!visual}>
                      {adult && <span className="tl-video__age">18+</span>}
                      {visual && (
                        <SmoothImg src={visual.src} sizes={CARD_SIZES} alt="" sensitive={visual.sensitive} />
                      )}
                      <span className="latest__badge" data-video>
                        <PlayIcon />
                      </span>
                    </span>
                    <span className="latest__meta">
                      <span className="tl-dot tl-dot--done" aria-hidden />
                      {when(entry)}
                    </span>
                    <span className="latest__title">{pick(entry.title, locale)}</span>
                  </a>
                )
              })}
            </div>
          </section>
        )}

        <QLinkWorldMaps />

        <ContributeAssets home={home} projects={projects} />

        {project && <RepositorySection project={project} readme={readme} docs={docs} history={history} historyUntil={historyUntil} />}
      </article>
    </PageChrome>
  )
}

/** The repository's numbers, releases and files, folded below the curated page. */
function RepositorySection({ project, readme, docs, history, historyUntil }: RepoData & { project: Project }) {
  const { t, locale } = useI18n()
  const release = latestRelease(project.name)
  return (
    <section className="qlp__section" id="repository" aria-labelledby="repository-title">
      <h2 className="pp-label" id="repository-title">{t('Repository')}</h2>
      <div className="metrics pp-metrics">
        <div className="metric">
          <div className="metric__v">{project.stargazers_count}</div>
          <div className="metric__k">{t('Stars')}</div>
        </div>
        <div className="metric">
          <div className="metric__v">{project.forks_count}</div>
          <div className="metric__k">{t('Forks')}</div>
        </div>
        <div className="metric">
          <div className="metric__v metric__v--text">{formatMonth(project.created_at, locale)}</div>
          <div className="metric__k">{t('Created')}</div>
        </div>
        <div className="metric">
          <div className="metric__v metric__v--text"><RelativeTime iso={project.pushed_at} locale={locale} /></div>
          <div className="metric__k">{t('Last push')}</div>
        </div>
      </div>
      {project.language && (
        <p className="post__meta">
          <span className="lang" style={{ '--hue': languageHue(project.language) } as React.CSSProperties}>
            <span className="lang__dot" />
            {project.language}
          </span>
        </p>
      )}
      <HistoryChart points={history} until={historyUntil} />
      {release && <ReleaseSection release={release} />}
      <div className="pp-readme">
        <details>
          <summary className="pp-doc__summary">
            <h3 className="pp-label">{t('Readme')}</h3>
          </summary>
          <Readme project={project} prerendered={readme} />
        </details>
        {docs.map((doc) => (
          <RepoDocSection key={doc.path} doc={doc} repoUrl={project.html_url} />
        ))}
      </div>
    </section>
  )
}

/**
 * Asset contributors: pick the areas, then the request dialog on the overview
 * opens with the type and areas filled in and asks for a GitHub username.
 * Nothing is sent from the page; the visitor's own mail app sends the request.
 */
function ContributeAssets({ home, projects }: { home: string; projects: Project[] }) {
  const { t } = useI18n()
  const [picked, setPicked] = useState<QLinkAssetAreaId[]>([])
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (id: QLinkAssetAreaId) =>
    setPicked((current) => (current.includes(id) ? current.filter((a) => a !== id) : [...current, id]))

  // The link still works without script or in a new tab: the overview opens
  // the same dialog from it. A plain click opens it right here instead.
  const params = new URLSearchParams({ request: '1', type: 'assets' })
  if (picked.length) params.set('areas', picked.join(','))
  const requestHref = `${home}?${params.toString()}`

  return (
    <section className="qlp__section qlp-contrib" id="contribute" aria-labelledby="contribute-title">
      <h2 className="pp-label" id="contribute-title">
        {t('Contribute assets')}
      </h2>
      <p className="qlp__help-text">{t('QLINK_ASSETS_TEXT')}</p>

      <ol className="qlp-contrib__steps">
        <li>
          <span className="qlp-contrib__n" aria-hidden>1</span>
          {t('Pick the areas you would like to work on.')}
        </li>
        <li>
          <span className="qlp-contrib__n" aria-hidden>2</span>
          {t('Send the request from your mail app, with your GitHub username.')}
        </li>
        <li>
          <span className="qlp-contrib__n" aria-hidden>3</span>
          {t('You get an invitation to those private repositories; two-factor authentication is required.')}
        </li>
      </ol>

      <div className="qlp__areas" role="group" aria-label={t('Asset areas')}>
        {QLINK_ASSET_AREAS.map((area) => {
          const on = picked.includes(area.id)
          return (
            <button
              key={area.id}
              type="button"
              className="qlp__area"
              aria-pressed={on}
              onClick={() => toggle(area.id)}
              onPointerEnter={() => void loadRequest().catch(() => {})}
            >
              <span className="qlp__area-check" aria-hidden>
                {on && <CheckIcon />}
              </span>
              <span className="qlp__area-name">{t(area.short)}</span>
              <span className="qlp__area-text">{t(area.text)}</span>
            </button>
          )
        })}
      </div>

      <div className="qlp-contrib__bar">
        <span className="qlp-contrib__count" aria-live="polite">
          {picked.length === 0
            ? t('No area picked yet')
            : t('{n} selected', { n: picked.length })}
          {picked.length > 0 && (
            <button type="button" className="qlp-contrib__clear" onClick={() => setPicked([])}>
              {t('Clear')}
            </button>
          )}
        </span>
        <a
          className="btn btn--request"
          href={requestHref}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
            e.preventDefault()
            setOpen(true)
          }}
        >
          <RequestIcon />
          {picked.length === 0
            ? t('Request access')
            : picked.length === 1
              ? t('Request access to 1 area')
              : t('Request access to {n} areas', { n: picked.length })}
        </a>
      </div>
      <p className="qlp__note qlp-contrib__note">{t('Nothing is sent from here. You send it from your own mail app.')}</p>

      <h3 className="qlp__col-title">{t('Content Packs')}</h3>
      <p className="qlp__help-text">{t('QLINK_CONTENT_PACKS_TEXT')}</p>
      <a className="tl-link" href="https://github.com/QLink-Engine/packs" target="_blank" rel="noopener noreferrer">
        {t('Content Packs on GitHub (private)')}
      </a>

      {open && (
        <RequestModal
          projects={projects}
          selected={selected}
          onSelectedChange={setSelected}
          onClose={() => setOpen(false)}
          preset={{ type: 'assets', areas: picked }}
        />
      )}
    </section>
  )
}

function RoadColumn({
  title,
  status,
  entries,
  when,
}: {
  title: string
  status: TimelineEntry['status']
  entries: TimelineEntry[]
  when: (e: TimelineEntry) => string
}) {
  const { locale, href } = useI18n()
  if (entries.length === 0) return null
  return (
    <div className="qlp__col">
      <h3 className="qlp__col-title">
        <span className={`tl-dot tl-dot--${status}`} aria-hidden />
        {title}
      </h3>
      <ol className="qlp__list">
        {entries.map((e) => {
          const body = (
            <>
              <span className="qlp__when">{when(e)}</span>
              <span className="qlp__name">{pick(e.title, locale).replace(/^QLink:\s*/, '')}</span>
            </>
          )
          return (
            <li key={e.id}>
              {entryHasPage(e) ? (
                <a className="qlp__row" href={href(entryPath(e.id))}>
                  {body}
                  {status === 'done' ? <CheckIcon /> : <TimelineIcon />}
                </a>
              ) : (
                <span className="qlp__row">{body}</span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
