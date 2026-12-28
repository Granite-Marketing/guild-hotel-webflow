import test from 'node:test'
import assert from 'node:assert/strict'
import {
  OUTREACH_ADDRESS,
  emailParts,
  isKeptForm,
  isMailtoHref,
  outreachHref,
  pageSubject,
  thanksScrollTarget,
  thanksText,
  utmCookieStorage,
  visitUtms,
} from '../../src/utils/emailLinks.ts'

// F6, F12 (9 Dec): every address on the site is outreach@oramhotels.com, with the page's subject.
const CONTACT_HREF = 'mailto:outreach@oramhotels.com?subject=Guild%20Contact%20Email%20(San%20Diego)'
const PRESS_HREF = 'mailto:outreach@oramhotels.com?subject=Guild%20Press%20Inquiry%20(San%20Diego)'
const PHOTOSHOOT_HREF = 'mailto:outreach@oramhotels.com?subject=Guild%20Photoshoot%20Inquiry%20(San%20Diego)'

// 28 Dec 2026: "Guild" first and "(San Diego)" last on every subject.
test('each page has its subject; every other page uses the contact subject', () => {
  const subjects = {
    '/contact': 'Guild Contact Email (San Diego)',
    '/accessibility': 'Guild Privacy Email (San Diego)',
    '/': 'Guild Contact Email (San Diego)',
    '/rooms/any-room': 'Guild Contact Email (San Diego)',
    '/press': 'Guild Press Inquiry (San Diego)',
    '/press/': 'Guild Press Inquiry (San Diego)',
    '/guidelines': 'Guild Photoshoot Inquiry (San Diego)',
    '/your-privacy-choices': 'Guild Privacy Email (San Diego)',
    '/privacy-policy': 'Guild Privacy Email (San Diego)',
    '/meetings': 'Guild Event Inquiry (San Diego)',
    '/legal-corporate/legal': 'Guild Trial Team Inquiry (San Diego)',
    '/legal-corporate/corporate': 'Guild Event Inquiry (San Diego)',
  }
  for (const [path, subject] of Object.entries(subjects)) assert.equal(pageSubject(path), subject, path)
})

test('the outreach link carries the page subject, URL-encoded', () => {
  assert.equal(outreachHref('/contact'), CONTACT_HREF)
  assert.equal(outreachHref('/press'), PRESS_HREF)
  assert.equal(outreachHref('/guidelines'), PHOTOSHOOT_HREF)
  assert.equal(outreachHref('/dining'), CONTACT_HREF)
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

test('only the kept forms get the helpers, never the newsletter or the legal form', () => {
  // PC1 (#832): the privacy request form on /your-privacy-choices is kept too.
  for (const name of ['Contact Request', 'Press Enquiry', 'Photoshoot Request', 'Guild Contact Email', 'Guild Press Inquiry', 'Guild Photoshoot Inquiry', 'Guild Privacy Request', 'Guild Privacy Email',
    // Briefly live on 28 Dec 2026; accepted so a rename to match the subjects breaks nothing.
    'Guild Contact Email (San Diego)', 'Guild Press Inquiry (San Diego)', 'Guild Photoshoot Inquiry (San Diego)', 'Guild Privacy Email (San Diego)']) {
    assert.equal(isKeptForm(name), true, name)
  }
  // MUTATION: treating every form as kept turns this red.
  for (const name of ['Newsletter', 'Guild Event Inquiry (San Diego)', 'Legal and Corporate Proposal Request', '']) {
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
  // MUTATION: reading only the current URL (nothing stored) turns this red.
  assert.deepEqual(visitUtms('', storage), landing)
  assert.deepEqual(visitUtms('?ref=menu', storage), landing)
})

test('UTMs are empty when the visit had none', () => {
  assert.deepEqual(visitUtms('', memoryStorage()), { utm_source: '', utm_medium: '', utm_campaign: '' })
})

test('a newer tagged landing replaces the stored UTMs; missing keys are empty (as RacketPro)', () => {
  const storage = memoryStorage()
  visitUtms('?utm_source=google&utm_medium=cpc&utm_campaign=winter', storage)
  assert.deepEqual(visitUtms('?utm_source=newsletter', storage), { utm_source: 'newsletter', utm_medium: '', utm_campaign: '' })
  assert.deepEqual(visitUtms('', storage), { utm_source: 'newsletter', utm_medium: '', utm_campaign: '' })
})

// Stephen, 9 Dec (PR #704): keep UTMs like RacketPro, in a 90-day first-party cookie.
const fakeDocument = () => {
  const jar = new Map()
  const writes = []
  return {
    writes,
    get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join('; ') },
    set cookie(line) {
      writes.push(line)
      const [pair] = line.split(';')
      const i = pair.indexOf('=')
      jar.set(pair.slice(0, i).trim(), pair.slice(i + 1))
    },
  }
}

test('UTMs are kept in a 90-day, site-wide cookie that later visits read back', () => {
  const doc = fakeDocument()
  const landing = visitUtms('?utm_source=meta&utm_medium=paid_social&utm_campaign=spring', utmCookieStorage(doc))
  assert.match(doc.writes[0], /; path=\/; max-age=7776000; SameSite=Lax$/)
  // A later visit (new page load, no tags) still reads the stored campaign.
  assert.deepEqual(visitUtms('', utmCookieStorage(doc)), landing)
})

test('the cookie reader ignores other cookies and survives odd characters', () => {
  const doc = fakeDocument()
  doc.cookie = 'other=1; path=/'
  visitUtms('?utm_source=a%3Bb&utm_campaign=x%3Dy', utmCookieStorage(doc))
  assert.deepEqual(visitUtms('', utmCookieStorage(doc)), { utm_source: 'a;b', utm_medium: '', utm_campaign: 'x=y' })
})

test('UTMs still fill when cookies are blocked', () => {
  const blocked = {
    getItem: () => { throw new Error('blocked') },
    setItem: () => { throw new Error('blocked') },
  }
  assert.deepEqual(visitUtms('?utm_source=google', blocked), { utm_source: 'google', utm_medium: '', utm_campaign: '' })
})

const TEMPLATE = "Thanks, [First name]. We'll reply within one business day."

test('the thank-you text shows the typed first name', () => {
  assert.equal(thanksText(TEMPLATE, '  Ana '), "Thanks, Ana. We'll reply within one business day.")
})

test('the thank-you text reads "Thanks." when the first name is empty', () => {
  assert.equal(thanksText(TEMPLATE, ''), "Thanks. We'll reply within one business day.")
  assert.equal(thanksText(TEMPLATE, '   '), "Thanks. We'll reply within one business day.")
})

test("Webflow's default success text is replaced with the client's sentence", () => {
  assert.equal(thanksText('Thank you! Your submission has been received!', 'Ana'), "Thanks, Ana. We'll reply within one business day.")
})

test('only mailto links get their address text rewritten; other links keep their label', () => {
  assert.equal(isMailtoHref('mailto:press@theguildhotel.com'), true)
  assert.equal(isMailtoHref('MAILTO:press@theguildhotel.com'), true)
  // MUTATION: treating every link as a mailto link turns these red.
  for (const href of ['https://www.instagram.com/press@theguildhotel.com', '/contact?to=mailto:x@y.com', '', '#']) {
    assert.equal(isMailtoHref(href), false, href)
  }
})

// Stephen 9 Dec: after sending, the form collapses and the thank-you landed above the screen.
test('the thank-you is scrolled to the middle of the space below the nav', () => {
  // Message 679px above the viewport, 75px tall, 900px viewport, 100px nav: centred in the 800px below the nav.
  assert.equal(thanksScrollTarget({ top: -679, height: 75 }, 6120, 900, 100), 6120 - 679 - (100 + (800 - 75) / 2))
})

test('the thank-you scroll never goes above the top of the page', () => {
  assert.equal(thanksScrollTarget({ top: 50, height: 75 }, 0, 900, 100), 0)
})
