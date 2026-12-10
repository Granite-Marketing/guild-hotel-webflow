import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseMatchTerms } from '../../scripts/service-notes-hook.mjs'

const repoRoot = join(import.meta.dirname, '..', '..')
const hookPath = join(repoRoot, 'scripts', 'service-notes-hook.mjs')
const realServicesFolder = join(repoRoot, 'docs', 'services')

function runHook(inputText, { servicesFolder = realServicesFolder, stateFolder }) {
  return spawnSync('node', [hookPath], {
    input: inputText,
    encoding: 'utf8',
    env: {
      ...process.env,
      SERVICE_NOTES_DIR: servicesFolder,
      SERVICE_NOTES_STATE_DIR: stateFolder,
    },
  })
}

function freshStateFolder() {
  return mkdtempSync(join(tmpdir(), 'service-notes-state-'))
}

function stepPayload(sessionId, toolName, toolInput) {
  return JSON.stringify({ session_id: sessionId, tool_name: toolName, tool_input: toolInput })
}

const webflowCall = (sessionId) =>
  stepPayload(sessionId, 'mcp__claude_ai_Webflow__data_cms_tool', { action: 'list' })

test('a Webflow MCP call gets the Webflow notes in full', () => {
  const stateFolder = freshStateFolder()
  const result = runHook(webflowCall('session-a'), { stateFolder })
  assert.equal(result.status, 0)
  const output = JSON.parse(result.stdout)
  assert.equal(output.hookSpecificOutput.hookEventName, 'PreToolUse')
  const webflowNotes = readFileSync(join(realServicesFolder, 'webflow.md'), 'utf8')
  assert.ok(output.hookSpecificOutput.additionalContext.includes(webflowNotes))
})

test('the same call again in the same session gets nothing', () => {
  // MUTATION: making recordServed a no-op turned this red (second run printed the notes again).
  const stateFolder = freshStateFolder()
  assert.notEqual(runHook(webflowCall('session-b'), { stateFolder }).stdout, '')
  const second = runHook(webflowCall('session-b'), { stateFolder })
  assert.equal(second.status, 0)
  assert.equal(second.stdout, '')
})

test('a different session gets the notes again', () => {
  const stateFolder = freshStateFolder()
  runHook(webflowCall('session-c'), { stateFolder })
  assert.notEqual(runHook(webflowCall('session-d'), { stateFolder }).stdout, '')
})

test('an unrelated Bash command gets nothing', () => {
  // MUTATION: making the hook match every step turned this red.
  const result = runHook(stepPayload('session-e', 'Bash', { command: 'ls -la' }), {
    stateFolder: freshStateFolder(),
  })
  assert.equal(result.status, 0)
  assert.equal(result.stdout, '')
})

test('unreadable input exits 0 with no output', () => {
  for (const badInput of ['', 'not json {', '[1,']) {
    const result = runHook(badInput, { stateFolder: freshStateFolder() })
    assert.equal(result.status, 0)
    assert.equal(result.stdout, '')
  }
})

test('a broken notes file does not block and the good notes still arrive', () => {
  // MUTATION: removing the try/catch around the whole run made the unreadable-folder case exit 1.
  const servicesFolder = mkdtempSync(join(tmpdir(), 'service-notes-services-'))
  writeFileSync(join(servicesFolder, 'broken.md'), '\u0000\u0001 no match line here')
  mkdirSync(join(servicesFolder, 'folder-named.md'))
  writeFileSync(join(servicesFolder, 'good.md'), 'Match: thirdparty\n# Good notes\n')
  const stateFolder = freshStateFolder()
  const result = runHook(stepPayload('session-f', 'Bash', { command: 'curl thirdparty.example' }), {
    servicesFolder,
    stateFolder,
  })
  assert.equal(result.status, 0)
  assert.ok(JSON.parse(result.stdout).hookSpecificOutput.additionalContext.includes('# Good notes'))

  const missing = runHook(webflowCall('session-g'), {
    servicesFolder: join(servicesFolder, 'does-not-exist'),
    stateFolder,
  })
  assert.equal(missing.status, 0)
  assert.equal(missing.stdout, '')
})

test('a backticked term keeps its inner spaces', () => {
  assert.deepEqual(parseMatchTerms('Match: Alpha, `two words`, beta\n'), ['alpha', 'two words', 'beta'])
})

for (const fileName of readdirSync(realServicesFolder).filter((name) => name.endsWith('.md'))) {
  test(`${fileName} has a non-empty match list`, () => {
    // MUTATION: replacing a Match line with "Match:" made this red.
    const terms = parseMatchTerms(readFileSync(join(realServicesFolder, fileName), 'utf8'))
    assert.ok(terms.length > 0)
  })
}
