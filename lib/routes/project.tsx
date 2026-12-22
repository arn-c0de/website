import { projectEntries } from '@/lib/pageData'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProjectPage from '@/components/ProjectPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { QLINK_REPO } from '@/lib/qlinkPath'
import { pageProjects, projectSlug } from '@/lib/projectPages'
import { bakedDocs, bakedReadme, ProjectFrame, projectHistory, today } from '@/lib/routes/projectFrame'

export function projectParams() {
  // QLink has a route of its own (app/…/projects/qlink), so its code stays off the other project pages.
  return pageProjects().filter((p) => p.name !== QLINK_REPO).map((p) => ({ slug: projectSlug(p) }))
}

function find(slug: string) {
  return pageProjects().find((p) => projectSlug(p) === slug)
}

export function projectMetadata(slugParam: string, locale: Locale): Metadata {
  const project = find(slugParam)
  if (!project) return {}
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

  return (
    <ProjectFrame project={project} locale={locale}>
      <ProjectPage
        name={project.name}
        readme={bakedReadme(project.name)}
        docs={bakedDocs(project.name)}
        history={projectHistory(project.name)}
        historyUntil={today()}
        entries={projectEntries(project.name)}
        locale={locale}
      />
    </ProjectFrame>
  )
}
