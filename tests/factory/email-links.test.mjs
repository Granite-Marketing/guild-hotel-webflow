import test from 'node:test'
import assert from 'node:assert/strict'
import {
  OUTREACH_ADDRESS,
  emailParts,
  isKeptForm,
  isMailtoHref,
  outreachHref,
  pageSubject,
  thanksText,
  visitUtms,
} from '../../src/utils/emailLinks.ts'

// F6, F12 (9 Dec): every address on the site is outreach@oramhotels.com, with the page's subject.
const CONTACT_HREF = 'mailto:outreach@oramhotels.com?subject=Guild%20Contact%20Email'
const PRESS_HREF = 'mailto:outreach@oramhotels.com?subject=Guild%20Press%20Inquiry'
const PHOTOSHOOT_HREF = 'mailto:outreach@oramhotels.com?subject=Guild%20Photoshoot%20Inquiry'

test('each page has its subject; every other page uses the contact subject', () => {
  assert.equal(pageSubject('/contact'), 'Guild Contact Email')
  assert.equal(pageSubject('/press'), 'Guild Press Inquiry')
  assert.equal(pageSubject('/press/'), 'Guild Press Inquiry')
  assert.equal(pageSubject('/guidelines'), 'Guild Photoshoot Inquiry')
  assert.equal(pageSubject('/legal-corporate/legal'), 'Guild Contact Email')
  assert.equal(pageSubject('/'), 'Guild Contact Email')
})

test('the outreach link carries the page subject, URL-encoded', () => {
  assert.equal(outreachHref('/contact'), CONTACT_HREF)
  assert.equal(outreachHref('/press'), PRESS_HREF)
  assert.equal(outreachHref('/guidelines'), PHOTOSHOOT_HREF)
  assert.equal(outreachHref('/legal-corporate/legal'), CONTACT_HREF)
})

test('a plain-text address becomes an outreach link with the page subject', () => {
  assert.deepEqual(emailParts('press@theguildhotel.com', '/press'), [
    { text: OUTREACH_ADDRESS, href: PRESS_HREF },
  ])
})

test('an address inside a sentence is linked and the words around it stay text', () => {
  assert.deepEqual(emailParts('Email: info@theguildhotel.com or call.', '/contact'), [
    { text: 'Email: ' },
    { text: OUTREACH_ADDRESS, href: CONTACT_HREF },
    { text: ' or call.' },
  ])
})

test('the outreach address itself gets the page subject too', () => {
  assert.deepEqual(emailParts('outreach@oramhotels.com', '/guidelines'), [
    { text: OUTREACH_ADDRESS, href: PHOTOSHOOT_HREF },
  ])
})

test('text without an address is left alone', () => {
  // MUTATION: dropping the ".domain" part of the address pattern turns this red.
  assert.equal(emailParts('Follow us @theguildhotel or ask ana@guild', '/contact'), null)
})

test('only the three kept forms get the helpers, never the newsletter or the legal form', () => {
  for (const name of ['Contact Request', 'Press Enquiry', 'Photoshoot Request', 'Guild Contact Email', 'Guild Press Inquiry', 'Guild Photoshoot Inquiry']) {
    assert.equal(isKeptForm(name), true, name)
  }
  // MUTATION: treating every form as kept turns this red.
  for (const name of ['Newsletter', 'Legal and Corporate Proposal Request', '']) {
    assert.equal(isKeptForm(name), false, name)
  }
})

const memoryStorage = () => {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  }
}

test('UTMs from the landing URL are kept and still fill on a later page of the visit', () => {
  const storage = memoryStorage()
  const landing = visitUtms('?utm_source=google&utm_medium=cpc&utm_campaign=winter', storage)
  assert.deepEqual(landing, { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'winter' })
  // MUTATION: reading only the current URL (no session storage) turns this red.
  assert.deepEqual(visitUtms('', storage), landing)
  assert.deepEqual(visitUtms('?ref=menu', storage), landing)
})

test('UTMs are empty when the visit had none', () => {
  assert.deepEqual(visitUtms('', memoryStorage()), { utm_source: '', utm_medium: '', utm_campaign: '' })
})

test('a new landing with UTMs replaces the stored ones; missing keys are empty', () => {
  const storage = memoryStorage()
  visitUtms('?utm_source=google&utm_medium=cpc&utm_campaign=winter', storage)
  assert.deepEqual(visitUtms('?utm_source=newsletter', storage), { utm_source: 'newsletter', utm_medium: '', utm_campaign: '' })
})

test('UTMs still fill when session storage is blocked', () => {
  const blocked = {
    getItem: () => { throw new Error('blocked') },
    setItem: () => { throw new Error('blocked') },
  }
  assert.deepEqual(visitUtms('?utm_source=google', blocked), { utm_source: 'google', utm_medium: '', utm_campaign: '' })
})

const TEMPLATE = "Thanks, [First name]. We'll reply within two business days."

test('the thank-you text shows the typed first name', () => {
  assert.equal(thanksText(TEMPLATE, '  Ana '), "Thanks, Ana. We'll reply within two business days.")
})

test('the thank-you text reads "Thanks." when the first name is empty', () => {
  assert.equal(thanksText(TEMPLATE, ''), "Thanks. We'll reply within two business days.")
  assert.equal(thanksText(TEMPLATE, '   '), "Thanks. We'll reply within two business days.")
})

test("Webflow's default success text is replaced with the client's sentence", () => {
  assert.equal(thanksText('Thank you! Your submission has been received!', 'Ana'), "Thanks, Ana. We'll reply within two business days.")
})

test('only mailto links get their address text rewritten; other links keep their label', () => {
  assert.equal(isMailtoHref('mailto:press@theguildhotel.com'), true)
  assert.equal(isMailtoHref('MAILTO:press@theguildhotel.com'), true)
  // MUTATION: treating every link as a mailto link turns these red.
  for (const href of ['https://www.instagram.com/press@theguildhotel.com', '/contact?to=mailto:x@y.com', '', '#']) {
    assert.equal(isMailtoHref(href), false, href)
  }
})
