import MovedPage, { movedMetadata } from '@/components/MovedPage'

export const metadata = movedMetadata('/projects/qlink/medical/')

export default function Page() {
  return <MovedPage to="/projects/qlink/medical/" />
}
