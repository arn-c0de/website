import { asset } from './basePath'
import { PGP_PUBLIC_KEY } from './pgpKey'

/** Where the site publishes its key; replacing that file is all a key change needs. */
export const PUBLIC_KEY_PATH = '/arn-c0de.asc'

type Source = () => Promise<string>

/** The key as served right now, revalidated with the server on every page load. */
const fromSite: Source = async () => {
  const response = await fetch(asset(PUBLIC_KEY_PATH), { cache: 'no-cache' })
  if (!response.ok) throw new Error(`key ${response.status}`)
  return response.text()
}

let current: Promise<string> | null = null

/**
 * Encrypts a request in the visitor's browser to the public key the site
 * publishes at /arn-c0de.asc, so a new key there is used at once without a
 * rebuild. If that file cannot be loaded, or its key can no longer encrypt
 * (expired, revoked, damaged), the key bundled with this build is used. The
 * library is loaded on first use only (about 130 kB gzipped). The page never
 * sends the result; only the holder of the private key can read it.
 */
export async function encryptForArn(text: string, source: Source = fromSite): Promise<string> {
  const openpgp = await import('openpgp')

  async function usableKey(armoredKey: string) {
    const key = await openpgp.readKey({ armoredKey })
    await key.getEncryptionKey() // throws when the key cannot encrypt today
    return key
  }

  if (source !== fromSite || !current) current = source().catch(() => PGP_PUBLIC_KEY)
  let encryptionKeys
  try {
    encryptionKeys = await usableKey(await current)
  } catch {
    encryptionKeys = await usableKey(PGP_PUBLIC_KEY)
  }

  const message = await openpgp.createMessage({ text })
  return openpgp.encrypt({ message, encryptionKeys, format: 'armored' })
}

/** Warm up the library and the key while the visitor points at the switch. */
export function preloadEncryption(): void {
  import('openpgp').catch(() => {})
  current ??= fromSite().catch(() => PGP_PUBLIC_KEY)
}
