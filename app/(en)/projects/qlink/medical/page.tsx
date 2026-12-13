import { QLinkMedicalRoute, qlinkMedicalMetadata } from '@/lib/routes/qlinkMedical'

export const metadata = qlinkMedicalMetadata('en')

export default function Page() {
  return <QLinkMedicalRoute locale="en" />
}
