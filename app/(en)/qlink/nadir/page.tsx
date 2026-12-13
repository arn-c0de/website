import QLinkArticlePage from '@/components/QLinkArticlePage'
import { nadirArticle } from '@/lib/qlinkNadir'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(nadirArticle, 'en')

export default function Page() {
  return <QLinkArticlePage article={nadirArticle} locale="en" />
}
