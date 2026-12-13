import Breadcrumbs from '@/components/Breadcrumbs'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProjectPage from '@/components/ProjectPage'
import QLinkPage from '@/components/QLinkPage'
import { QLINK_REPO } from '@/lib/qlinkPath'
import { qlinkMetadata } from '@/lib/routes/qlink'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { pageProjects, projectSlug } from '@/lib/projectPages'
import type { PreparedReadme } from '@/lib/readmeHtml'
import type { RepoDoc } from '@/lib/repoDocs'
import historyData from '@/data/repo-history.json'
import { historyOf, type HistoryFile } from '@/lib/history'

export function projectParams() {
  return pageProjects().map((p) => ({ slug: projectSlug(p) }))
}

/** Written by scripts/fetch-readmes.mjs before the build; absent locally. */
function bakedReadme(repo: string): PreparedReadme | null {
  const file = join(process.cwd(), 'data', 'readmes', `${repo}.json`)
  if (!existsSync(file)) return null
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as PreparedReadme
  } catch {
    return null
  }
}

/** Roadmap, changelog and the like, written by scripts/fetch-readmes.mjs; absent locally. */
function bakedDocs(repo: string): RepoDoc[] {
  const file = join(process.cwd(), 'data', 'docs', `${repo}.json`)
  if (!existsSync(file)) return []
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as RepoDoc[]
  } catch {
    return []
  }
}

function find(slug: string) {
  return pageProjects().find((p) => projectSlug(p) === slug)
}

export function projectMetadata(slugParam: string, locale: Locale): Metadata {
  const project = find(slugParam)
  if (!project) return {}
  if (project.name === QLINK_REPO) return qlinkMetadata(locale)
  const slug = projectSlug(project)
  const path = `/projects/${slug}/`
  const url = `${SITE_URL}${localePath(path, locale)}`
  const title = `${project.title} — arn-c0de`
  const description =
    project.description ??
    (locale === 'de'
      ? `${project.title}, ein Open-Source-Projekt von arn-c0de.`
      : `${project.title}, an open-source project by arn-c0de.`)
  // The project's own card from scripts/generate-og.mjs; a project added
  // since the cards were last drawn falls back to the site's.
  const image = existsSync(join(process.cwd(), 'public', 'og', `${slug}.png`))
    ? { ...OG_IMAGE, url: `${SITE_URL}/og/${slug}.png`, alt: `${project.title} — arn-c0de` }
    : OG_IMAGE
  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    // Spelled out in full: a page's openGraph replaces the layout's, image and all.
    openGraph: { title, description, url, siteName: 'arn-c0de', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export function ProjectRoute({ slug, locale }: { slug: string; locale: Locale }) {
  const project = find(slug)
  if (!project) notFound()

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
      {project.name === QLINK_REPO ? (
        <QLinkPage
          readme={bakedReadme(project.name)}
          docs={bakedDocs(project.name)}
          history={historyOf(historyData as HistoryFile, project.name)}
          historyUntil={new Date().toISOString().slice(0, 10)}
          locale={locale}
        />
      ) : (
      <ProjectPage
        name={project.name}
        readme={bakedReadme(project.name)}
        docs={bakedDocs(project.name)}
        history={historyOf(historyData as HistoryFile, project.name)}
        // The build's day: the lines run on to it, as nothing changed since their last point.
        historyUntil={new Date().toISOString().slice(0, 10)}
        locale={locale}
      />
      )}
    </>
  )
}
