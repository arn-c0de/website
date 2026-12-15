import { PrivacyRoute, privacyMetadata } from '@/lib/routes/privacy'

export const metadata = privacyMetadata('de')

export default function Page() {
  return <PrivacyRoute locale="de" />
}
