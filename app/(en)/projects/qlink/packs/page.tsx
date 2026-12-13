import QLinkArticlePage from '@/components/QLinkArticlePage'
import { packsArticle } from '@/lib/qlinkPacks'
import { articleMetadata } from '@/lib/routes/qlinkArticle'

export const metadata = articleMetadata(packsArticle, 'en')

export default function Page() {
  return <QLinkArticlePage article={packsArticle} locale="en" />
}
