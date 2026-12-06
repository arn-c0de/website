import { test } from 'node:test'
import assert from 'node:assert/strict'
import { siteLink } from '../lib/localePath'

test('own-site links stay in the visitor language and tab', () => {
  assert.deepEqual(siteLink('https://arn-c0de.de/qlink/#contribute', 'de'), {
    href: '/de/qlink/#contribute',
    external: false,
  })
  assert.deepEqual(siteLink('https://arn-c0de.de/qlink/#contribute', 'en'), {
    href: '/qlink/#contribute',
    external: false,
  })
  assert.deepEqual(siteLink('https://arn-c0de.de/de/qlink/?x=1', 'en'), { href: '/qlink/?x=1', external: false })
  assert.deepEqual(siteLink('https://arn-c0de.de', 'de'), { href: '/de/', external: false })
})

test('the base path is added to own-site links only', () => {
  const base = (p: string) => `/website${p}`
  assert.equal(siteLink('https://arn-c0de.de/qlink/#contribute', 'de', base).href, '/website/de/qlink/#contribute')
  assert.equal(siteLink('https://github.com/arn-c0de', 'de', base).href, 'https://github.com/arn-c0de')
})

test('other hosts are external', () => {
  assert.equal(siteLink('https://github.com/arn-c0de/QLink-preview/discussions', 'de').external, true)
  assert.equal(siteLink('https://arn-c0de.de.evil.example/', 'de').external, true)
})
