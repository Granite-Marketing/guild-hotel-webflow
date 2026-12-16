/**
 * Booking links (feedback D12, 2 Dec)
 *
 * A dining venue with an external booking link in the CMS (Zuma's OpenTable,
 * Pool Lounge's ResortPass) opens it in a new tab; a venue without one goes
 * to the booking section (`#booking`, the OpenTable embed) on its own page.
 * Webflow cannot switch a link like that, so the Designer puts the CMS link
 * in `data-booking-link` and this module picks the target.
 *
 * DOM contract: `a[data-booking-link]`. Its own href is the fallback page
 * ("#" on the venue page hero, the venue page on the listing). An empty
 * attribute on a page with no booking section and a same-page href (every
 * other page using the shared hero) is left alone.
 */

const BOOKING_ID = 'booking'
const DEFAULT_LABEL = 'learn more'

/** Target for one link, or null to leave it as the Designer set it. */
export const bookingTarget = (href: string, external: string, pageUrl: string, pageHasBooking: boolean) => {
  if (external.trim()) return { href: external.trim(), newTab: true }
  const url = new URL(href, pageUrl)
  const samePage = url.pathname === new URL(pageUrl).pathname
  if (samePage && !pageHasBooking) return null
  url.hash = BOOKING_ID
  return { href: samePage ? `#${BOOKING_ID}` : url.href, newTab: false }
}

export const bookingLinks = () => {
  const links = document.querySelectorAll<HTMLAnchorElement>('a[data-booking-link]')
  if (!links.length) return
  const pageHasBooking = !!document.getElementById(BOOKING_ID)
  links.forEach((link) => {
    const target = bookingTarget(link.getAttribute('href') || '#', link.dataset.bookingLink || '', location.href, pageHasBooking)
    if (!target) return
    link.href = target.href
    if (target.newTab) {
      link.target = '_blank'
      link.rel = 'noopener'
    }
  })
}

/**
 * An external button whose CMS wording is empty says "learn more": Webflow
 * hides an empty text binding (`w-dyn-bind-empty`), so a link alone showed no
 * button. Runs before the modules that split or animate button text.
 */
export const bookingLabels = () => {
  document.querySelectorAll<HTMLAnchorElement>('a[data-booking-link].w-dyn-bind-empty').forEach((link) => {
    if (!link.dataset.bookingLink?.trim()) return
    link.textContent = DEFAULT_LABEL
    link.classList.remove('w-dyn-bind-empty')
  })
}
