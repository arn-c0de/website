import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import Breadcrumbs from '@/components/Breadcrumbs'
import { SITE_URL } from '@/lib/basePath'
import { historyOf, type HistoryFile } from '@/lib/history'
import type { Locale } from '@/lib/i18n'
import { localePath } from '@/lib/localeRoutes'
import { projectSlug } from '@/lib/projectPages'
import type { PreparedReadme } from '@/lib/readmeHtml'
import type { RepoDoc } from '@/lib/repoDocs'
import type { Project } from '@/lib/types'
import historyData from '@/data/repo-history.json'

// Shared by every project route. It must not import a page component: that
// would ship the component's script with every route that uses these.

/** Written by scripts/fetch-readmes.mjs before the build; absent locally. */
export function bakedReadme(repo: string): PreparedReadme | null {
  const file = join(process.cwd(), 'data', 'readmes', `${repo}.json`)
  if (!existsSync(file)) return null
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as PreparedReadme
  } catch {
    return null
  }
}

/** Roadmap, changelog and the like, written by scripts/fetch-readmes.mjs; absent locally. */
export function bakedDocs(repo: string): RepoDoc[] {
  const file = join(process.cwd(), 'data', 'docs', `${repo}.json`)
  if (!existsSync(file)) return []
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as RepoDoc[]
  } catch {
    return []
  }
}

export function projectHistory(repo: string) {
  return historyOf(historyData as HistoryFile, repo)
}

/** The build's day: the history lines run on to it, as nothing changed since their last point. */
export function today(): string {
  return new Date().toISOString().slice(0, 10)
}

/** What every project address carries around its page: structured data and breadcrumbs. */
export function ProjectFrame({ project, locale, children }: { project: Project; locale: Locale; children: ReactNode }) {
  // Lets search engines read the page as a code project, not just a web page.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.title,
    description: project.description ?? undefined,
    url: `${SITE_URL}${localePath(`/projects/${projectSlug(project)}/`, locale)}`,
    inLanguage: locale,
    codeRepository: project.html_url || undefined,
    programmingLanguage: project.language ?? undefined,
    license: project.license && project.license !== 'NOASSERTION' ? project.license : undefined,
    keywords: project.topics.length ? project.topics.join(', ') : undefined,
    dateCreated: project.created_at || undefined,
    dateModified: project.pushed_at || undefined,
    author: { '@type': 'Person', name: 'arn-c0de', url: SITE_URL },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Breadcrumbs section="projects" name={project.title} path={`/projects/${projectSlug(project)}/`} locale={locale} />
      {children}
    </>
  )
}
