import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { hospitalFigure, medicalSections, medicalCases } from '../lib/qlinkMedical.ts'
import { medicalCaptures } from '../lib/qlinkMedicalCaptures.ts'

test('every Medical image has its original UTC capture time and provenance', () => {
  const figures = [hospitalFigure, ...medicalSections.flatMap(s => [...(s.figure ? [s.figure] : []), ...(s.gallery ?? [])])]
  assert.equal(new Set(figures.map(f => f.image)).size, figures.length)
  for (const figure of figures) {
    const capture = medicalCaptures[figure.image]
    assert.match(capture.renderedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/)
    assert.equal(new Date(capture.renderedAt).toISOString().replace('.000Z', 'Z'), capture.renderedAt)
    assert.match(capture.sourceSha256, /^[a-f0-9]{64}$/)
    assert.ok(existsSync(`public/medical/${figure.image}.webp`))
  }
  const component = readFileSync('components/QLinkMedicalPage.tsx', 'utf8')
  assert.match(component, /<time dateTime=\{medicalCaptures\[figure.image\].renderedAt\}/)
})

test('Medical documents the expanded Hospital and all authored patient cases', () => {
  assert.ok(medicalSections.find(s => s.id === 'hospital-life')?.gallery?.length)
  assert.equal(medicalCases.length, 22)
})
