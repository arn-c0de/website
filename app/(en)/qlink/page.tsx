import MovedPage, { movedMetadata } from '@/components/MovedPage'

export const metadata = movedMetadata('/projects/qlink/')

export default function Page() {
  return <MovedPage to="/projects/qlink/" />
}
