import { PrivacyRoute, privacyMetadata } from '@/lib/routes/privacy'

export const metadata = privacyMetadata('en')

export default function Page() {
  return <PrivacyRoute locale="en" />
}
