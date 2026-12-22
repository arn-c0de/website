import GermanDictionary from '@/lib/i18n-german'
import { RootDocument, rootMetadata, rootViewport } from '@/lib/rootLayout'

export const metadata = rootMetadata
export const viewport = rootViewport

/** Root layout of the German pages; see lib/rootLayout.tsx. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="de" followLanguage>
      <GermanDictionary>{children}</GermanDictionary>
    </RootDocument>
  )
}
