import { RootDocument, rootMetadata, rootViewport } from '@/lib/rootLayout'

export const metadata = rootMetadata
export const viewport = rootViewport

/** Root layout of the English pages; see lib/rootLayout.tsx. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="en" followLanguage>{children}</RootDocument>
}
