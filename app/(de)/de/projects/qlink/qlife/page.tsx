import QLinkArticlePage from '@/components/QLinkArticlePage'
import { qlifeArticle } from '@/lib/qlinkQlife'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(qlifeArticle, 'de')

export default function Page() {
  return <QLinkArticlePage article={qlifeArticle} locale="de" />
}
