/**
 * Email links and kept-form helpers (F6, F7, F12, 9 Dec)
 *
 * Every email address in page content routes to the client's one inbox,
 * outreach@oramhotels.com, with the page's subject line so their filter can
 * sort it. Plain-text addresses become links; every mailto link is rewritten.
 * Links made here carry data-email-link (underline, site-head press.css) and
 * the site's text-style-link class.
 *
 * The kept forms (Contact, Press, Photoshoot, Privacy Request) also get hidden
 * "Page URL" and utm_source / utm_medium / utm_campaign inputs, and their
 * success text shows the visitor's first name. The footer newsletter and any
 * other form are left alone.
 */

export const OUTREACH_ADDRESS = 'outreach@oramhotels.com'

// Client list, 28 Dec 2026: "Guild" first and "(San Diego)" last, always. Form names in Webflow do not carry "(San Diego)".
const CONTACT_SUBJECT = 'Guild Contact Email (San Diego)'
const EVENT_SUBJECT = 'Guild Event Inquiry (San Diego)'
const PRIVACY_SUBJECT = 'Guild Privacy Email (San Diego)'
const SUBJECTS: Record<string, string> = {
  '/press': 'Guild Press Inquiry (San Diego)',
  '/guidelines': 'Guild Photoshoot Inquiry (San Diego)',
  '/your-privacy-choices': PRIVACY_SUBJECT,
  '/privacy-policy': PRIVACY_SUBJECT,
  '/accessibility': PRIVACY_SUBJECT,
  '/meetings': EVENT_SUBJECT,
  '/legal-corporate/legal': 'Guild Trial Team Inquiry (San Diego)',
  '/legal-corporate/corporate': EVENT_SUBJECT,
}
// Webflow form names, old and current. A form renamed in Webflow must be added here,
// or it loses its hidden fields and the first name in its thank-you.
const KEPT_FORM_NAMES = new Set([
  'Contact Request',
  'Press Enquiry',
  'Photoshoot Request',
  'Guild Contact Email',
  'Guild Press Inquiry',
  'Guild Photoshoot Inquiry',
  'Guild Privacy Request', // /your-privacy-choices (#832) until 28 Dec 2026
  'Guild Privacy Email',
  // Accepted too, so the forms keep working if they are ever renamed to match the subjects
  'Guild Contact Email (San Diego)',
  'Guild Press Inquiry (San Diego)',
  'Guild Photoshoot Inquiry (San Diego)',
  'Guild Privacy Email (San Diego)',
])
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const
const UTM_STORAGE_KEY = 'guild-visit-utms'
const UTM_COOKIE_MAX_AGE = 90 * 24 * 60 * 60 // 90 days, as RacketPro
const PAGE_URL_FIELD = 'Page URL'
const FIRST_NAME_TOKEN = /\[first name\]/i
const DEFAULT_THANKS = "Thanks, [First name]. We'll reply within one business day."
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
const FIRST_NAME_FIELD = /^first[\s_-]?name$/i
const SKIPPED_TEXT_PARENTS = 'script, style, noscript, textarea, template'

type Utms = Record<(typeof UTM_KEYS)[number], string>
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
export type EmailPart = { text: string; href?: string }

export const pageSubject = (pathname: string) =>
  SUBJECTS[pathname.replace(/\/+$/, '')] ?? CONTACT_SUBJECT

export const outreachHref = (pathname: string) =>
  `mailto:${OUTREACH_ADDRESS}?subject=${encodeURIComponent(pageSubject(pathname))}`

/** Splits text around its email addresses; each address becomes an outreach link. Null when there is none. */
export const emailParts = (text: string, pathname: string): EmailPart[] | null => {
  const parts: EmailPart[] = []
  let lastIndex = 0
  for (const match of text.matchAll(EMAIL)) {
    const start = match.index ?? 0
    if (start > lastIndex) parts.push({ text: text.slice(lastIndex, start) })
    parts.push({ text: OUTREACH_ADDRESS, href: outreachHref(pathname) })
    lastIndex = start + match[0].length
  }
  if (!parts.length) return null
  if (lastIndex < text.length) parts.push({ text: text.slice(lastIndex) })
  return parts
}

/** Same test as the a[href^="mailto:" i] rewrite below: only these links point at the outreach inbox. */
export const isMailtoHref = (href: string) => /^mailto:/i.test(href)

export const isKeptForm = (formName: string) => KEPT_FORM_NAMES.has(formName)

/** UTMs of the newest tagged landing (as RacketPro): a URL carrying any utm_ value replaces the stored set; untagged pages read it back. */
export const visitUtms = (search: string, storage: StorageLike): Utms => {
  const params = new URLSearchParams(search)
  const fromUrl = Object.fromEntries(UTM_KEYS.map((key) => [key, params.get(key) ?? ''])) as Utms
  try {
    if (UTM_KEYS.some((key) => fromUrl[key])) {
      storage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl))
      return fromUrl
    }
    const stored = JSON.parse(storage.getItem(UTM_STORAGE_KEY) ?? 'null') as Partial<Utms> | null
    if (stored) return Object.fromEntries(UTM_KEYS.map((key) => [key, stored[key] ?? ''])) as Utms
  } catch {
    // Storage blocked (privacy mode) or unreadable: this page's own values still fill.
  }
  return fromUrl
}

/** The success sentence with the first name, or "Thanks." when it is empty. */
export const thanksText = (successText: string, firstName: string) => {
  const template = FIRST_NAME_TOKEN.test(successText) ? successText : DEFAULT_THANKS
  const name = firstName.trim()
  return name
    ? template.replace(FIRST_NAME_TOKEN, name)
    : template.replace(/,?\s*\[first name\]/i, '')
}

const linkAddresses = (pathname: string) => {
  const textNodes: Text[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (!node.parentElement?.closest(SKIPPED_TEXT_PARENTS)) textNodes.push(node)
  }

  textNodes.forEach((node) => {
    const parts = emailParts(node.data, pathname)
    if (!parts) return
    // Inside a mailto link only the visible address changes (its href is rewritten below);
    // inside any other link the text stays, so the label matches where the link goes.
    const link = node.parentElement?.closest('a')
    if (link) {
      if (isMailtoHref(link.getAttribute('href') ?? '')) node.data = parts.map((part) => part.text).join('')
      return
    }
    const fragment = document.createDocumentFragment()
    parts.forEach((part) => {
      if (!part.href) return fragment.append(part.text)
      const link = document.createElement('a')
      link.href = part.href
      link.textContent = part.text
      link.className = 'text-style-link'
      link.dataset.emailLink = ''
      fragment.append(link)
    })
    node.replaceWith(fragment)
  })

  document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:" i]').forEach((link) => {
    link.href = outreachHref(pathname)
  })
}

const setField = (form: HTMLFormElement, name: string, value: string) => {
  let input = form.querySelector<HTMLInputElement>(`input[name="${name}"]`)
  if (!input) {
    input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.dataset.name = name // Webflow names submitted fields by data-name
    form.append(input)
  }
  input.value = value
}

const firstNameValue = (form: HTMLFormElement) =>
  [...form.querySelectorAll<HTMLInputElement>('input')].find((input) =>
    FIRST_NAME_FIELD.test(input.dataset.name || input.name),
  )?.value ?? ''

/**
 * Where to scroll once the form collapses into its thank-you (Stephen 9 Dec: the message landed off screen):
 * the message centred in the space below the fixed nav, never above the page top.
 */
export const thanksScrollTarget = (
  message: { top: number; height: number },
  scrollY: number,
  viewportHeight: number,
  navHeight: number,
) => Math.max(0, scrollY + message.top - (navHeight + (viewportHeight - navHeight - message.height) / 2))

const fixedNavHeight = () => {
  const bar = document.querySelector<HTMLElement>('[data-nav="header"] .site-nav_bar')
  return bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0
}

/** A first-party cookie kept 90 days site-wide, read and written through the Storage shape visitUtms uses. */
export const utmCookieStorage = (doc: Pick<Document, 'cookie'>): StorageLike => ({
  getItem: (key) => {
    const entry = doc.cookie.split('; ').find((pair) => pair.startsWith(`${key}=`))
    return entry ? decodeURIComponent(entry.slice(key.length + 1)) : null
  },
  setItem: (key, value) => {
    doc.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=${UTM_COOKIE_MAX_AGE}; SameSite=Lax`
  },
})

const keptForms = () => {
  // Runs on every page, so a tagged landing on a page without a form is still kept for the form page later.
  const utms = visitUtms(window.location.search, utmCookieStorage(document))

  const forms = [...document.querySelectorAll<HTMLFormElement>('form')].filter((form) =>
    isKeptForm(form.dataset.name ?? ''),
  )
  if (!forms.length) return

  forms.forEach((form) => {
    setField(form, PAGE_URL_FIELD, window.location.href)
    UTM_KEYS.forEach((key) => setField(form, key, utms[key]))

    const doneMessage = form.parentElement?.querySelector<HTMLElement>('.w-form-done')
    if (!doneMessage) return
    // The first block inside the message holds the sentence; keep its original text for repeat sends.
    const textElement = doneMessage.querySelector<HTMLElement>('div, p') ?? doneMessage
    const successText = textElement.textContent?.trim() ?? ''
    form.addEventListener('submit', () => {
      textElement.textContent = thanksText(successText, firstNameValue(form))
    })
    // Webflow shows the message by setting its inline display once the send succeeds.
    new MutationObserver(() => {
      if (getComputedStyle(doneMessage).display === 'none') return
      const { top, height } = doneMessage.getBoundingClientRect()
      const target = thanksScrollTarget({ top, height }, window.scrollY, window.innerHeight, fixedNavHeight())
      window.scrollTo({ top: target, behavior: 'instant' })
    }).observe(doneMessage, { attributes: true, attributeFilter: ['style'] })
  })
}

export const emailLinks = () => {
  linkAddresses(window.location.pathname)
  keptForms()
}
