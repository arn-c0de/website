import MovedPage, { movedMetadata } from '@/components/MovedPage'

export const metadata = movedMetadata('/de/projects/qlink/medical/')

export default function Page() {
  return <MovedPage to="/de/projects/qlink/medical/" />
}
