import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reviewYears, yearReview } from '../lib/review'
import type { Project } from '../lib/types'
import type { TimelineEntry } from '../timeline.config'

const post = (id: string, date: string, extra: Partial<TimelineEntry> = {}): TimelineEntry => ({
  id,
  status: 'done',
  date,
  title: id,
  text: '',
  ...extra,
})

const entries: TimelineEntry[] = [
  post('a', '2026-01-10', { project: 'One', tags: ['rust', 'solo'] }),
  post('b', '2026-03', { project: 'One', tags: ['Rust'] }),
  post('c', '2026-03-20', { project: 'Two', media: [{ youtube: 'dQw4w9WgXcQ', title: 'v' }] }),
  post('d', '2025-12-01', { project: 'One' }),
  post('p', '2026-06', { status: 'planned', project: 'Two' }),
]

const project = (name: string, created_at: string, extra: Partial<Project> = {}) =>
  ({ name, title: name, created_at, isPrivate: false, ...extra }) as Project

test('a year gets a review from three posts on; planned ones do not count', () => {
  assert.deepEqual(reviewYears(entries), ['2026'])
  assert.deepEqual(reviewYears(entries, 1), ['2026', '2025'])
})

test('a review counts the year only: posts oldest first, per month, per project, videos, tags', () => {
  const projects = [project('One', '2025-11-02'), project('Two', '2026-02-01'), project('Hidden', '2026-05-01', { isPrivate: true })]
  const weeks = [
    { week: '2025-12-28', commits: 5 },
    { week: '2026-01-04', commits: 7 },
    { week: '2026-03-01', commits: 3 },
  ]
  const review = yearReview(entries, projects, weeks, '2026')
  assert.deepEqual(review.posts.map((e) => e.id), ['a', 'b', 'c'])
  assert.deepEqual(review.months, [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  assert.equal(review.videos, 1)
  assert.deepEqual(review.projects.map((p) => [p.name, p.count]), [['One', 2], ['Two', 1]])
  assert.equal(review.projects[0].project?.name, 'One')
  // 'solo' is on one post only, so it has no page to link to.
  assert.deepEqual(review.tags, [{ tag: 'rust', count: 2 }])
  assert.deepEqual(review.started.map((p) => p.name), ['Two'])
  assert.equal(review.commits, 10)
})
