import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// MUTATION: typing an em dash into docs/services/jsdelivr.md made "jsdelivr.md has no em dash"
// fail (red run, 9 Dec); removing the text brought it back to green. Oversize and a missing
// Match line fail the matching assertions the same way.
const servicesFolder = join(import.meta.dirname, '..', '..', 'docs', 'services')
const maximumBytes = 4000
const emDash = String.fromCharCode(0x2014)

const serviceNotes = readdirSync(servicesFolder)
  .filter((fileName) => fileName.endsWith('.md'))
  .map((fileName) => ({ fileName, text: readFileSync(join(servicesFolder, fileName), 'utf8') }))

test('service notes exist', () => {
  assert.ok(serviceNotes.length > 0)
})

for (const { fileName, text } of serviceNotes) {
  test(`${fileName} is at most ${maximumBytes} bytes`, () => {
    assert.ok(Buffer.byteLength(text) <= maximumBytes)
  })

  test(`${fileName} starts with a non-empty lowercase Match line`, () => {
    const firstLine = text.split('\n')[0]
    assert.match(firstLine, /^Match: \S/)
    assert.equal(firstLine, firstLine.toLowerCase().replace('match:', 'Match:'))
  })

  test(`${fileName} has no em dash`, () => {
    assert.ok(!text.includes(emDash))
  })
}

test('the Webflow notes name the MCP tool prefix and the Data API host', () => {
  const webflowNotes = serviceNotes.find((note) => note.fileName === 'webflow.md')
  assert.ok(webflowNotes)
  const matchLine = webflowNotes.text.split('\n')[0]
  assert.ok(matchLine.includes('mcp__claude_ai_webflow__'))
  assert.ok(matchLine.includes('api.webflow.com'))
})
