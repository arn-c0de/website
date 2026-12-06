import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as openpgp from 'openpgp'
import { encryptForArn } from '../lib/encrypt'
import { PGP_PUBLIC_KEY } from '../lib/pgpKey'

const published = readFileSync(new URL('../public/arn-c0de.asc', import.meta.url), 'utf8')

async function recipients(armored: string) {
  const message = await openpgp.readMessage({ armoredMessage: armored })
  return message.getEncryptionKeyIDs().map((id) => id.toHex())
}

async function subkeyOf(armoredKey: string) {
  const key = await openpgp.readKey({ armoredKey })
  return (await key.getEncryptionKey()).getKeyID().toHex()
}

test('the bundled fallback key is the published one', () => {
  assert.equal(PGP_PUBLIC_KEY, published)
})

test('a request is encrypted to the key the site publishes', async () => {
  const armored = await encryptForArn('Hello arn-c0de,\n\nsecret request', async () => published)
  assert.match(armored, /^-----BEGIN PGP MESSAGE-----/)
  assert.doesNotMatch(armored, /secret request/)
  assert.deepEqual(await recipients(armored), [await subkeyOf(published)])
})

test('a newly published key is used without a rebuild', async () => {
  const { publicKey } = await openpgp.generateKey({
    type: 'curve25519',
    userIDs: [{ name: 'next key' }],
    format: 'armored',
  })
  const armored = await encryptForArn('hi', async () => publicKey)
  assert.deepEqual(await recipients(armored), [await subkeyOf(publicKey)])
})

test('an unreachable or broken published key falls back to the bundled one', async () => {
  const expected = [await subkeyOf(PGP_PUBLIC_KEY)]
  assert.deepEqual(await recipients(await encryptForArn('hi', async () => { throw new Error('offline') })), expected)
  assert.deepEqual(await recipients(await encryptForArn('hi', async () => '<html>404</html>')), expected)
})

test('the published key can still encrypt for at least half a year', async () => {
  const key = await openpgp.readKey({ armoredKey: published })
  const halfYear = new Date(Date.now() + 182 * 24 * 3600 * 1000)
  await assert.doesNotReject(key.getEncryptionKey(undefined, halfYear))
})
