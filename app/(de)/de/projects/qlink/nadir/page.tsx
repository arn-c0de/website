import QLinkArticlePage from '@/components/QLinkArticlePage'
import { nadirArticle } from '@/lib/qlinkNadir'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(nadirArticle, 'de')

export default function Page() {
  return <QLinkArticlePage article={nadirArticle} locale="de" />
}
