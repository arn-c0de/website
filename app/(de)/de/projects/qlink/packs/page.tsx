import QLinkArticlePage from '@/components/QLinkArticlePage'
import { packsArticle } from '@/lib/qlinkPacks'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(packsArticle, 'de')

export default function Page() {
  return <QLinkArticlePage article={packsArticle} locale="de" />
}
