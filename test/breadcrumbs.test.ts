import assert from 'node:assert/strict'
import { test } from 'node:test'
import { breadcrumbJsonLd } from '../lib/breadcrumbs'

test('a breadcrumb leads from the overview through the tab to the page, in the page language', () => {
  const data = breadcrumbJsonLd('timeline', { name: 'A post', path: '/timeline/a/' }, 'de')
  assert.deepEqual(
    data.itemListElement.map((s) => [s.position, s.name, s.item.replace(/^https?:\/\/[^/]+/, '')]),
    [
      [1, 'arn-c0de', '/de/'],
      [2, 'Zeitstrahl', '/de/?tab=timeline'],
      [3, 'A post', '/de/timeline/a/'],
    ],
  )
  const en = breadcrumbJsonLd('projects', { name: 'P', path: '/projects/p/' }, 'en')
  assert.deepEqual(en.itemListElement.map((s) => s.name), ['arn-c0de', 'Projects', 'P'])
})
