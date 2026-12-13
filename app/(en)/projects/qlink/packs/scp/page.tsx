import QLinkArticlePage from '@/components/QLinkArticlePage'
import { scpPackArticle } from '@/lib/qlinkPacks'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(scpPackArticle, 'en')

export default function Page() {
  return <QLinkArticlePage article={scpPackArticle} locale="en" />
}
