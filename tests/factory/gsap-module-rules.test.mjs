import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

// GSAP module rules (see src/utils/CLAUDE.md): never `mask: 'lines'`, never the `footer` tag for the site
// footer, and Lenis is timed by the frame timestamp, never GSAP's ticker time.

const ROOT = new URL('../..', import.meta.url).pathname

const listSourceFiles = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return listSourceFiles(path)
    return path.endsWith('.ts') ? [path] : []
  })

/** Code only: comments explain the rules and may name the forbidden text. */
const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

/** Lines of code (comments removed) that match a pattern, as "file:line". */
export const findOffenders = (files, pattern) =>
  files.flatMap(({ name, source }) =>
    stripComments(source)
      .split('\n')
      .flatMap((line, index) => (pattern.test(line) ? [`${name}:${index + 1}`] : [])),
  )

const sourceFiles = listSourceFiles(join(ROOT, 'src')).map((path) => ({
  name: relative(ROOT, path),
  source: readFileSync(path, 'utf8'),
}))

test('no SplitText uses mask: lines', () => {
  // MUTATION: adding `mask: 'lines'` to any SplitText call in src/ turns this red.
  assert.deepEqual(findOffenders(sourceFiles, /mask:\s*['"]lines['"]/), [])
})

test('the site footer is selected by class, never by the footer tag', () => {
  // MUTATION: adding document.querySelector('footer') to any module in src/ turns this red.
  assert.deepEqual(findOffenders(sourceFiles, /querySelector(All)?(<[^>]*>)?\(\s*['"]footer['"]\s*\)/), [])
})

test('Lenis is driven by the frame timestamp, not GSAP ticker time alone', () => {
  // MUTATION: replacing document.timeline.currentTime with `time * 1000` in lenisGsap.ts turns this red.
  const source = stripComments(readFileSync(join(ROOT, 'src/utils/lenisGsap.ts'), 'utf8'))
  assert.match(source, /\.raf\(\s*Number\(\s*document\.timeline\?*\.currentTime/)
})

test('the offender finder sees a planted mistake', () => {
  const planted = [{ name: 'planted.ts', source: "new SplitText(el, { mask: 'lines' })\n// mask: 'lines' in a comment" }]
  assert.deepEqual(findOffenders(planted, /mask:\s*['"]lines['"]/), ['planted.ts:1'])
})
