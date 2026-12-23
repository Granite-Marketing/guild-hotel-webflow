import test from 'node:test'
import assert from 'node:assert/strict'
import { openPrivacySettings } from '../../src/utils/privacyChoices.ts'

// PC1 (#832): the opt-out button on /your-privacy-choices opens the Usercentrics settings layer.
test('the opt-out button opens the Usercentrics second layer when the banner has loaded', () => {
  let opened = 0
  assert.equal(openPrivacySettings({ showSecondLayer: () => opened++ }), true)
  assert.equal(opened, 1)
})

test('before Usercentrics loads the click does nothing and reports it', () => {
  assert.equal(openPrivacySettings(undefined), false)
  assert.equal(openPrivacySettings({}), false)
})
