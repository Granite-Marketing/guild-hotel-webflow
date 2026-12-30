import test from 'node:test'
import assert from 'node:assert/strict'
import { schemaProblem } from '../../scripts/api/webflow/lib/schema-markup.mjs'

const schema = { name: "California's first Zuma \u201cnow open\u201d" }
const block = (text) => `<script type="application/ld+json">\n${text}\n</script>`

test('one block equal to its file passes', () => {
  assert.equal(schemaProblem(block(JSON.stringify(schema)), schema), null)
})

test('escaped quotes, as a plain text CMS field prints them, are caught', () => {
  assert.equal(schemaProblem(block(JSON.stringify(schema).replaceAll('"', '&quot;')), schema), 'schema does not parse')
})

test('a missing, doubled or different block is caught', () => {
  const text = JSON.stringify(schema)
  assert.equal(schemaProblem('<p>No schema</p>', schema), '0 schema blocks, expected 1')
  assert.equal(schemaProblem(block(text) + block(text), schema), '2 schema blocks, expected 1')
  assert.equal(schemaProblem(block('{"name":"Other"}'), schema), 'differs from its file')
})
