import QLinkArticlePage from '@/components/QLinkArticlePage'
import { zoneArticle } from '@/lib/qlinkZone'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(zoneArticle, 'en')

export default function Page() {
  return <QLinkArticlePage article={zoneArticle} locale="en" />
}
