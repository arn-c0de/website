import assert from 'node:assert/strict'
import test from 'node:test'
import {
  INQUIRY_EMAIL,
  INQUIRY_TYPES,
  MAILTO_LIMIT,
  QLINK_ASSET_AREAS,
  SERVICE_AREAS,
  TIMELINES,
  areaTitles,
  buildBody,
  buildMailto,
  buildSubject,
  looksLikeEmail,
  looksLikeGitHubUser,
  typeOf,
  type RequestDraft,
} from '../lib/request.ts'
import type { Project } from '../lib/types.ts'

function project(name: string): Project {
  return {
    name,
    full_name: `arn-c0de/${name}`,
    description: null,
    html_url: `https://github.com/arn-c0de/${name}`,
    homepage: null,
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    topics: [],
    fork: false,
    archived: false,
    pushed_at: '2026-01-01T00:00:00Z',
    created_at: '2026-01-01T00:00:00Z',
    license: null,
    title: name,
    category: 'Tools',
    featured: false,
    links: [],
    icon: null,
    status: 'active',
    isPrivate: false,
  }
}

function draft(partial: Partial<RequestDraft> = {}): RequestDraft {
  return {
    name: 'Alex',
    email: 'alex@example.com',
    type: 'build',
    areas: [],
    timeline: TIMELINES[0],
    message: 'Hello',
    projects: [],
    ...partial,
  }
}

test('the catalogue has no duplicate ids', () => {
  const ids = SERVICE_AREAS.map((a) => a.id)
  assert.equal(new Set(ids).size, ids.length)

  const types = INQUIRY_TYPES.map((t) => t.id)
  assert.equal(new Set(types).size, types.length)
})

test('test access and VR inquiry options are available', () => {
  assert.ok(INQUIRY_TYPES.some((type) => type.id === 'access'))
  for (const id of ['questlink', 'vrsimulation', 'qlinktester', 'privateaccess']) {
    assert.ok(SERVICE_AREAS.some((area) => area.id === id), id)
  }
})

test('every area carries a title and something to search on', () => {
  for (const area of SERVICE_AREAS) {
    assert.ok(area.title.trim().length > 0, area.id)
    assert.ok(area.keywords.trim().length > 0, area.id)
  }
})

test('a tool can be requested for licensing or sublicensing', () => {
  assert.ok(INQUIRY_TYPES.some((type) => type.id === 'licensing'))
  assert.ok(SERVICE_AREAS.some((area) => area.id === 'licensing'))
})

test('an unknown type falls back rather than throwing', () => {
  assert.equal(typeOf('question').label, 'Question about a project')
  // @ts-expect-error — deliberately not one of the ids.
  assert.equal(typeOf('nonsense'), INQUIRY_TYPES[0])
})

test('area titles come back in catalogue order, not selection order', () => {
  const [first, second] = SERVICE_AREAS
  assert.deepEqual(areaTitles([second.id, first.id]), [first.title, second.title])
})

test('the subject names one focus, and counts the rest', () => {
  const type = typeOf('build').label

  assert.equal(buildSubject(draft()), type)
  assert.equal(buildSubject(draft({ projects: [project('Crawllama')] })), `${type} — Crawllama`)
  assert.equal(
    buildSubject(draft({ projects: [project('Crawllama'), project('Hashkrieg')] })),
    `${type} — Crawllama +1 more`,
  )
})

test('projects win over areas in the subject, and "not sure" is not a focus', () => {
  const areas = draft({ areas: ['unsure', 'llm'] })
  assert.equal(buildSubject(areas), `${typeOf('build').label} — Local LLMs & RAG`)

  const both = draft({ areas: ['llm'], projects: [project('Crawllama')] })
  assert.equal(buildSubject(both), `${typeOf('build').label} — Crawllama`)

  assert.equal(buildSubject(draft({ areas: ['unsure'] })), typeOf('build').label)
})

test('the body carries the message, the picks and the contact details', () => {
  const body = buildBody(
    draft({ areas: ['llm', 'databases'], projects: [project('Crawllama')], message: '  Need help  ' }),
  )

  assert.match(body, /^Hello arn-c0de,/)
  assert.match(body, /Need help/)
  assert.doesNotMatch(body, / {2}Need help/)
  assert.match(body, /Areas: {5}Local LLMs & RAG/)
  assert.match(body, /\n {11}Databases & storage/)
  assert.match(body, /Projects: {2}Crawllama — https:\/\/github\.com\/arn-c0de\/Crawllama/)
  assert.match(body, /Timeline: {2}No fixed date/)
  assert.match(body, /Name: {6}Alex/)
  assert.match(body, /Email: {5}alex@example\.com/)
})

test('an empty draft still produces a readable mail', () => {
  const body = buildBody(draft({ message: '   ', name: ' ', email: '' }))
  assert.match(body, /\(no message\)/)
  assert.match(body, /Name: {6}\(not given\)/)
  assert.match(body, /Email: {5}\(not given\)/)
  // Nothing was picked, so neither block is printed at all.
  assert.doesNotMatch(body, /Areas:|Projects:/)
})

test('the mailto goes to the inquiry address and encodes spaces properly', () => {
  const url = buildMailto(draft({ message: 'two words' }))
  assert.ok(url.startsWith(`mailto:${INQUIRY_EMAIL}?`))
  // URLSearchParams writes "+" for a space, which mail clients show literally.
  assert.doesNotMatch(url, /\+/)
  assert.match(url, /two%20words/)
})

test('the mailto limit leaves room for a real message', () => {
  const body = buildBody(draft({ message: 'x'.repeat(200) }))
  assert.ok(body.length < MAILTO_LIMIT)
})

test('email check accepts the ordinary and rejects the obvious', () => {
  for (const ok of ['a@b.de', 'first.last+tag@sub.example.com', ' padded@example.org ']) {
    assert.ok(looksLikeEmail(ok), ok)
  }
  for (const bad of ['', 'nope', 'a@b', 'a@b.c', 'two words@example.com', 'a@@b.com']) {
    assert.ok(!looksLikeEmail(bad), bad)
  }
})

test('with a German translator the whole draft reads German and stays aligned', async () => {
  const { DE } = await import('../lib/i18n-de.ts')
  const de = (text: string, vars?: Record<string, string | number>) =>
    (DE[text] ?? text).replace(/\{(\w+)\}/g, (m, k: string) => (vars && k in vars ? String(vars[k]) : m))

  const body = buildBody(draft({ areas: ['llm'], name: '', timeline: 'Within a month' }), de)
  assert.match(body, /^Hallo arn-c0de,/)
  assert.match(body, /— Anfrage —/)
  assert.match(body, /Art: {7}Etwas, das gebaut werden soll/)
  assert.match(body, /Bereiche: {2}Lokale LLMs & RAG/)
  // "Zeitrahmen:" is exactly the column width, so it still gets its space.
  assert.match(body, /Zeitrahmen: Innerhalb eines Monats/)
  assert.match(body, /Name: {6}\(nicht angegeben\)/)

  const subject = buildSubject(draft({ type: 'question', projects: [project('A'), project('B')] }), de)
  assert.equal(subject, 'Frage zu einem Projekt — A +1 weitere')
})

test('every QLink asset area can be picked in the dialog and has a German title', async () => {
  const { DE } = await import('../lib/i18n-de.ts')
  const ids = SERVICE_AREAS.map((a) => a.id as string)
  for (const area of QLINK_ASSET_AREAS) {
    assert.ok(ids.includes(area.id), area.id)
    for (const text of [area.title, area.short, area.text]) assert.ok(text in DE, text)
  }
})

test('an asset request names the areas, including Content Packs, and the GitHub account to invite', () => {
  const d = draft({ type: 'assets', areas: ['qlink-weapons', 'qlink-packs'], github: '@octo-cat' })
  assert.equal(buildSubject(d), 'Contribute assets to QLink — QLink assets: Weapons +1 more')
  const body = buildBody(d)
  assert.match(body, /Areas: {5}QLink assets: Weapons\n {11}QLink assets: Content Packs/)
  assert.match(body, /GitHub: {4}octo-cat — https:\/\/github\.com\/octo-cat/)
  assert.doesNotMatch(buildBody(draft()), /GitHub:/)
})

test('GitHub usernames follow GitHub’s own rule', () => {
  for (const ok of ['octocat', 'octo-cat', '@octocat', 'a', 'A1-b2']) assert.ok(looksLikeGitHubUser(ok), ok)
  for (const bad of ['', '-octo', 'octo-', 'octo--cat', 'octo cat', 'octo_cat', 'a'.repeat(40)])
    assert.ok(!looksLikeGitHubUser(bad), bad)
})
