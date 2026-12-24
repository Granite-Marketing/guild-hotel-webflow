import test from 'node:test'
import assert from 'node:assert/strict'
import { joinLastTwoWords, ORPHAN_SELECTOR, isWideTracked, firstFamily, splitLastTwoWords, laysOutChildrenAsItems } from '../../src/utils/removeOrphans.ts'

// V37: no line of copy ends on a single word. The last two words are joined by a no-break space.
const NBSP = ' '

test('a plain sentence joins its last two words', () => {
  assert.equal(
    joinLastTwoWords('Spacious rooms with refined layouts and luxe details.'),
    `Spacious rooms with refined layouts and luxe${NBSP}details.`,
  )
})

test('heading text joins its last two words', () => {
  assert.equal(joinLastTwoWords('Group dining for up to 200 guests'), `Group dining for up to 200${NBSP}guests`)
  assert.equal(joinLastTwoWords('Garden Terrace'), `Garden${NBSP}Terrace`)
})

test('one-word, empty and whitespace-only text is untouched', () => {
  assert.equal(joinLastTwoWords('Dining'), 'Dining')
  assert.equal(joinLastTwoWords('  Dining  '), '  Dining  ')
  assert.equal(joinLastTwoWords(''), '')
  assert.equal(joinLastTwoWords('   '), '   ')
})

test('text with < and & stays literal text', () => {
  assert.equal(joinLastTwoWords('Fish & <b>chips</b>'), `Fish &${NBSP}<b>chips</b>`)
  assert.equal(joinLastTwoWords('Rooms &amp; suites'), `Rooms &amp;${NBSP}suites`)
})

test('a second run changes nothing', () => {
  const once = joinLastTwoWords('Book your stay in one booking.')
  assert.equal(once, `Book your stay in one${NBSP}booking.`)
  assert.equal(joinLastTwoWords(once), once)
  // Two words already joined count as one word, so nothing further is joined.
  assert.equal(joinLastTwoWords(`luxe${NBSP}details.`), `luxe${NBSP}details.`)
})

test('leading and trailing whitespace is kept', () => {
  assert.equal(joinLastTwoWords('\n  Luxe details.\n  '), `\n  Luxe${NBSP}details.\n  `)
  assert.equal(joinLastTwoWords('in one   booking. '), `in one${NBSP}booking. `)
})

test('the entry calls removeOrphans once, after dayNight and before every module that wraps or splits text', async () => {
  const { readFile } = await import('node:fs/promises')
  const entry = await readFile(new URL('../../src/index.ts', import.meta.url), 'utf8')
  const calls = entry.match(/^\s*removeOrphans\(\)/gm) ?? []
  assert.equal(calls.length, 1, 'one removeOrphans() call')
  const position = (call) => entry.search(new RegExp(`^\\s*${call}\\(`, 'm'))
  const orphans = position('removeOrphans')
  assert.ok(orphans > position('dayNight'), 'after dayNight, so night copy is final')
  for (const later of ['buttonHover', 'opticalAlign', 'swiperSliders', 'offersSliderSplit', 'scriptReveal', 'scrollReveal', 'scrollEnlargeSnap', 'hoverFollowImage', 'historyStickyYear']) {
    assert.ok(orphans < position(later), `before ${later}`)
  }
})

test('headings and paragraphs are both covered (headings take the nowrap span path)', () => {
  for (const tag of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p']) assert.match(ORPHAN_SELECTOR, new RegExp(`\\b${tag}\\b`))
})

test('wide-tracked text is skipped: paragraphs styled as display headings show the no-break space as a double gap', () => {
  assert.equal(isWideTracked('normal'), false)
  assert.equal(isWideTracked('0.5px'), false)
  assert.equal(isWideTracked('4.8px'), true)
})

test('text in the heading font is recognised whatever the quoting: its no-break space shows as a double gap', () => {
  assert.equal(firstFamily('"Sackers Gothic", sans-serif'), 'sackers gothic')
  assert.equal(firstFamily(" 'Sackers Gothic' "), 'sackers gothic')
  assert.equal(firstFamily(''), '')
})

test('heading-font text keeps a normal space: the last two words go in a nowrap span instead of a no-break space', () => {
  assert.deepEqual(splitLastTwoWords('Guild City Level Loft'), { head: 'Guild City ', tail: 'Level Loft', trailing: '' })
  assert.deepEqual(splitLastTwoWords('\n  Fly-in & unwind\n'), { head: '\n  Fly-in ', tail: '& unwind', trailing: '\n' })
  assert.deepEqual(splitLastTwoWords('Garden Terrace'), { head: '', tail: 'Garden Terrace', trailing: '' })
  assert.equal(splitLastTwoWords('Dining'), null)
  assert.equal(splitLastTwoWords('  '), null)
})

test('flex and grid text is left alone: a nowrap span there becomes its own column and the space before it collapses', () => {
  for (const display of ['flex', 'inline-flex', 'grid', 'inline-grid']) assert.equal(laysOutChildrenAsItems(display), true, display)
  for (const display of ['block', 'inline', 'inline-block', 'list-item']) assert.equal(laysOutChildrenAsItems(display), false, display)
})
