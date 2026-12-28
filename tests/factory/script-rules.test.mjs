// Webflow script rules (Stephen, 6 Dec 2026). Scans the bundle source in src/ and fails on:
//   1. style.display assignments: toggle a class instead.
//   2. document.readyState or onLayoutReady: modules already run once the page is ready (startWhenReady).
//   3. hover listeners (mouseenter, mouseleave, mouseover, mouseout, pointerenter, pointerleave, :hover in JS):
//      use CSS :hover, unless the same line or the line above has a "css-impossible: <reason>" comment.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = new URL('../..', import.meta.url).pathname
const SOURCE_DIRECTORY = join(ROOT, 'src')

// Existing code kept as it is for now. Each entry matches one line by file and text; the note says why.
const ALLOWLIST = [
  { file: 'src/utils/imageHoverScale.ts', text: "addEventListener('mouseenter'", note: 'Plain image scale on hover, which CSS can do; moving it needs CSS for the per-image data-hover-scale values and a check of the live easing, so it stays until that is done.' },
  { file: 'src/utils/imageHoverScale.ts', text: "addEventListener('mouseleave'", note: 'Same module as above.' },
  { file: 'src/utils/startWhenReady.ts', text: 'document.readyState', note: 'The one page-ready check every module relies on: libraries can be in while the page is still being parsed.' },
  { file: 'src/utils/lineMaskReveal.ts', text: 'document.readyState', note: 'Waits for window load (not page ready) before idle text splitting; load can still be pending inside Webflow.push.' },
  { file: 'src/utils/modals.ts', text: 'document.readyState', note: 'Waits for window load before scrolling to a deep-linked section; load can still be pending inside Webflow.push.' },
  { file: 'src/utils/map.ts', text: 'document.readyState', note: 'Warms the Maps API after window load; load can still be pending inside Webflow.push.' },
  { file: 'src/utils/lenisGsap.ts', text: 'document.readyState', note: 'Guards the visitor\'s place only until window load; load can still be pending when modules start.' },
  { file: 'src/utils/lineMaskReveal.ts', text: 'clip.style.display', note: 'Sets the layout (block or inline-block) of a clip wrapper the script creates; it never hides or shows anything.' },
  { file: 'src/utils/stickyCta.ts', text: "holder.style.display = 'contents'", note: 'Takes the docked button holder out of the layout on phones; it never hides the button.' },
]

const HOVER_EVENTS = ['mouseenter', 'mouseleave', 'mouseover', 'mouseout', 'pointerenter', 'pointerleave']

const RULES = [
  {
    name: 'style.display',
    pattern: /\.style\.display\s*=(?!=)/,
    fix: 'toggle a class instead of setting style.display',
  },
  {
    name: 'readyState / onLayoutReady',
    pattern: /\bdocument\.readyState\b|\bonLayoutReady\b/,
    fix: 'remove the page-ready check; modules already run once the page is ready (startWhenReady)',
  },
  {
    name: 'hover listener',
    pattern: new RegExp(`['"\`](${HOVER_EVENTS.join('|')})['"\`]|\\bon(${HOVER_EVENTS.join('|')})\\b|:hover\\b`),
    skip: (line) => line.includes('removeEventListener'),
    exempt: (line, previous) => [line, previous].some((text) => /(\/\/|\/\*|\*)\s*css-impossible:\s*\S/.test(text)),
    fix: 'use CSS :hover, or add a "// css-impossible: <reason>" comment on this line or the line above',
  },
]

// Drops comments so prose like "no readyState checks" never counts. shortcut: a " //" inside a string is cut too.
const codeOf = (line) => {
  const trimmed = line.trim()
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return ''
  return line.replace(/\/\*.*?\*\//g, '').replace(/(^|[\s;,)}])\/\/.*$/, '$1')
}

export const scanSource = (file, source) => {
  const lines = source.split('\n')
  const findings = []
  lines.forEach((line, index) => {
    const code = codeOf(line)
    for (const rule of RULES) {
      if (!rule.pattern.test(code)) continue
      if (rule.skip?.(code)) continue
      if (rule.exempt?.(line, lines[index - 1] ?? '')) continue
      findings.push({ file, line: index + 1, text: line, rule: rule.name, fix: rule.fix })
    }
  })
  return findings
}

const sourceFiles = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.(ts|js|mjs)$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : []
  })

const allFindings = sourceFiles(SOURCE_DIRECTORY).flatMap((path) =>
  scanSource(relative(ROOT, path), readFileSync(path, 'utf8')),
)
const allowed = (finding) =>
  ALLOWLIST.some((entry) => entry.file === finding.file && finding.text.includes(entry.text))

test('scripts toggle classes, skip page-ready checks and leave hover to CSS', () => {
  const failures = allFindings.filter((finding) => !allowed(finding))
  assert.deepEqual(
    failures.map((finding) => `${finding.file}:${finding.line} ${finding.rule}: ${finding.fix}`),
    [],
  )
})

test('every allowlist entry still matches a line', () => {
  const stale = ALLOWLIST.filter(
    (entry) => !allFindings.some((finding) => finding.file === entry.file && finding.text.includes(entry.text)),
  )
  assert.deepEqual(stale.map((entry) => `${entry.file}: ${entry.text}`), [])
})

test('the scanner flags each rule and honours css-impossible comments', () => {
  const sample = [
    "el.style.display = 'none'",
    "if (el.style.display === 'none') return",
    "if (document.readyState === 'complete') run()",
    'Webflow.onLayoutReady(run)',
    "card.addEventListener('mouseenter', show)",
    "card.removeEventListener('mouseleave', hide)",
    '// css-impossible: the hover drives a photo elsewhere on the page',
    "card.addEventListener('pointerenter', show)",
    "if (el.matches(':hover')) show()",
    "card.addEventListener('mouseout', hide) // css-impossible: pauses a timer",
    '// no readyState checks and no mouseenter here',
  ].join('\n')
  assert.deepEqual(
    scanSource('sample.ts', sample).map((finding) => `${finding.line} ${finding.rule}`),
    ['1 style.display', '3 readyState / onLayoutReady', '4 readyState / onLayoutReady', '5 hover listener', '9 hover listener'],
  )
})
