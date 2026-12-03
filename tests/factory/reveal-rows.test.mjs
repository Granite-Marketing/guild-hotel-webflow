import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// D1 (room amenity rows fade in) and D9 (newsletter form keeps its height while it fades in).

const readSource = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const readRules = (path) => readSource(path).replace(/\/\*[\s\S]*?\*\//g, '')

test('room page numbered rows are staggered fade-only reveals grouped by their list', () => {
  // MUTATION: removing the `.rooms-individual-description_list li` entry from STAGGERED_REVEALS, or changing its mode away from fade-only, turns this red.
  const source = readSource('src/utils/scrollReveal.ts')
  const entry = source.match(/\{\s*mode: '([\w-]+)',\s*selector: '\.rooms-individual-description_list li',\s*group: '([^']+)'\s*\}/)
  assert.ok(entry, 'a STAGGERED_REVEALS entry targets the list rows')
  assert.equal(entry[1], 'fade-only')
  assert.equal(entry[2], '.rooms-individual-description_list')
})

test('the Turnstile container is taken out of the newsletter form flow', () => {
  // MUTATION: dropping the absolute position on the form's child div (or the css import in site.css) turns this red.
  const rules = readRules('docs/reference/site-head/newsletter-turnstile.css')
  // #558 P3 #9: only the bare (classless) Turnstile div leaves the flow, never a Designer-built child.
  assert.match(rules, /\.cta-booking-newsletter_form\s*>\s*div:not\(\[class\]\)\s*\{[^}]*position:\s*absolute/)
  assert.doesNotMatch(rules, /\.cta-booking-newsletter_form\s*>\s*div\s*\{/)
  assert.match(rules, /\.cta-booking-newsletter_form\s*\{[^}]*position:\s*relative/)
  assert.match(readSource('src/site.css'), /@import '\.\.\/docs\/reference\/site-head\/newsletter-turnstile\.css';/)
})
