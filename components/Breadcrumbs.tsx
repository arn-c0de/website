import { breadcrumbJsonLd, type BreadcrumbSection } from '@/lib/breadcrumbs'
import type { Locale } from '@/lib/i18n'

/** The breadcrumb as the script tag a route renders next to its own structured data. */
export default function Breadcrumbs(props: { section: BreadcrumbSection; name: string; path: string; locale: Locale }) {
  const data = breadcrumbJsonLd(props.section, { name: props.name, path: props.path }, props.locale)
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
  )
}
