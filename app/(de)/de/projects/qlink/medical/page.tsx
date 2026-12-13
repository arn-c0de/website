import { QLinkMedicalRoute, qlinkMedicalMetadata } from '@/lib/routes/qlinkMedical'

export const metadata = qlinkMedicalMetadata('de')

export default function Page() {
  return <QLinkMedicalRoute locale="de" />
}
