'use client'

import { formatMonth, languageHue } from '@/lib/format'
import { useI18n } from '@/lib/i18n'
import { latestRelease } from '@/lib/releases'
import type { Project } from '@/lib/types'
import HistoryChart from './HistoryChart'
import { ReleaseSection, RepoDocSection } from './ProjectPage'
import type { RepoData } from './QLinkPage'
import Readme from './Readme'
import RelativeTime from './RelativeTime'

/** The repository's numbers, releases and files, folded below the curated page. */
export default function QLinkRepository({ project, readme, docs, history, historyUntil }: RepoData & { project: Project }) {
  const { t, locale } = useI18n()
  const release = latestRelease(project.name)
  return (
    <section className="qlp__section" aria-labelledby="repository-title">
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
