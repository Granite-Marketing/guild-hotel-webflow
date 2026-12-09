#!/usr/bin/env node
// PreToolUse hook: hand a session the notes for a service the first time it touches it.
// Port of sightline-app's scripts/service-notes-hook.mjs.
//
// Each file in docs/services/ starts with `Match: term, term, ...` (lowercase substrings; a
// backticked term keeps its inner spaces). The hook lowercases the tool name plus the JSON of the
// tool input; a service matches when any of its terms is a substring. The first time a session
// matches a service, the whole notes file goes out as additionalContext. Later calls get nothing.
//
// Environment: SERVICE_NOTES_DIR (notes folder), CLAUDE_PROJECT_DIR (repo root),
// SERVICE_NOTES_STATE_DIR (served-record folder, default <tmp>/service-notes-hook).
// It never blocks: no permission decision, anything unreadable is skipped, and it exits 0.
import { appendFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptPath = fileURLToPath(import.meta.url)

function notesDirectory() {
  if (process.env.SERVICE_NOTES_DIR) return process.env.SERVICE_NOTES_DIR
  const repoRoot = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(scriptPath), '..')
  return path.join(repoRoot, 'docs', 'services')
}

function stateDirectory() {
  return process.env.SERVICE_NOTES_STATE_DIR || path.join(tmpdir(), 'service-notes-hook')
}

function parseTerm(rawTerm) {
  const trimmedTerm = rawTerm.trim()
  if (trimmedTerm.length >= 2 && trimmedTerm.startsWith('`') && trimmedTerm.endsWith('`')) {
    return trimmedTerm.slice(1, -1).toLowerCase()
  }
  return trimmedTerm.replace(/^`+|`+$/g, '').trim().toLowerCase()
}

export function parseMatchTerms(noteText) {
  const firstLine = noteText.split('\n', 1)[0]
  if (!firstLine.startsWith('Match:')) return []
  return firstLine
    .slice('Match:'.length)
    .split(',')
    .map(parseTerm)
    .filter((term) => term.trim() !== '')
}

function loadNotes(folder) {
  const notes = new Map()
  let fileNames
  try {
    fileNames = readdirSync(folder).filter((fileName) => fileName.endsWith('.md')).sort()
  } catch {
    return notes
  }
  for (const fileName of fileNames) {
    try {
      notes.set(fileName.slice(0, -3), readFileSync(path.join(folder, fileName), 'utf8'))
    } catch {
      continue
    }
  }
  return notes
}

function sessionFile(sessionId) {
  const safeName = String(sessionId).replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 100) || 'unknown'
  return path.join(stateDirectory(), safeName)
}

function readServed(sessionId) {
  try {
    return new Set(readFileSync(sessionFile(sessionId), 'utf8').split(/\s+/).filter(Boolean))
  } catch {
    return new Set()
  }
}

function recordServed(sessionId, serviceNames) {
  try {
    mkdirSync(stateDirectory(), { recursive: true })
    appendFileSync(sessionFile(sessionId), serviceNames.map((name) => `${name}\n`).join(''))
  } catch {
    // An unwritable record only means the notes may repeat; never block the step.
  }
}

function run() {
  const event = JSON.parse(readFileSync(0, 'utf8'))
  const haystack = (String(event.tool_name ?? '') + JSON.stringify(event.tool_input ?? {})).toLowerCase()
  const sessionId = event.session_id ?? ''
  const notes = loadNotes(notesDirectory())
  const served = readServed(sessionId)
  const serviceNames = [...notes.entries()]
    .filter(([name, text]) => !served.has(name) && parseMatchTerms(text).some((term) => haystack.includes(term)))
    .map(([name]) => name)
  if (serviceNames.length === 0) return
  recordServed(sessionId, serviceNames)
  const additionalContext = serviceNames.map((name) => notes.get(name)).join('\n\n')
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext } }) + '\n',
  )
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  try {
    run()
  } catch {
    // Never block a step.
  }
  process.exit(0)
}
