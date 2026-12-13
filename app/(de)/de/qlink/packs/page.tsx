import MovedPage, { movedMetadata } from '@/components/MovedPage'

export const metadata = movedMetadata('/de/projects/qlink/packs/')

export default function Page() {
  return <MovedPage to="/de/projects/qlink/packs/" />
}
