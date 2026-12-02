import test from 'node:test'
import assert from 'node:assert/strict'
import { bookingTarget } from '../../src/utils/bookingLinks.ts'

const PAGE = 'https://site.test/dining/dining-lobbybar'

test('an external link opens in a new tab', () => {
  assert.deepEqual(bookingTarget('#', ' https://www.opentable.com/r/zuma-san-diego ', PAGE, true), { href: 'https://www.opentable.com/r/zuma-san-diego', newTab: true })
})
test('the venue page hero goes to its booking section', () => {
  assert.deepEqual(bookingTarget('#', '', PAGE, true), { href: '#booking', newTab: false })
})
test('the listing goes to the venue page booking section', () => {
  assert.deepEqual(bookingTarget('/dining/dining-gardenterrace', '', 'https://site.test/dining', false), { href: 'https://site.test/dining/dining-gardenterrace#booking', newTab: false })
})
test('a hero on a page with no booking section is left alone', () => {
  assert.equal(bookingTarget('#', '', 'https://site.test/history', false), null)
})
