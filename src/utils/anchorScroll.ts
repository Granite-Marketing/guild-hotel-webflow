/**
 * Anchor Scroll (animation feedback, Trello "Subnav": make it global)
 *
 * Every same-page `#section` link scrolls with the calm eased jump the
 * subnav uses (anchorScrollOptions through the smooth scroll engine, clear of the
 * fixed nav), instead of Webflow.js's quick default. Capture phase on the
 * document, so Webflow's own anchor scroll never also runs. Links that name
 * a dialog are left to modals.ts (registered first, it marks the event
 * handled); sticky subnav bars keep their own handler and offset.
 *
 * A link to a section here written with its full address
 * (`/meetings#request-for-proposal` on /meetings) scrolls the same way, see
 * `$utils/sectionLink` (EV1). With a modifier key held it is kept from
 * Webflow.js, which would scroll this page instead of opening the new tab.
 * Links in the nav menu stay with Webflow.js: the menu closes itself on click
 * and holds the page scroll until it has.
 */

import { fullAddressSection, hashId, isPlainClick } from '$utils/sectionLink'
import { smoothScroll } from '$utils/smoothScroll'

const OWN_HANDLER = '[data-sticky-tabs="true"], [role="dialog"], [data-rooms-quiz-back], [data-rooms-quiz-restart]'

export const anchorScroll = () => {
  document.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented) return
      const origin = event.target as Element | null
      const section = fullAddressSection(event)
      if (section) {
        if (!isPlainClick(event)) {
          event.stopPropagation()
          return
        }
        if (origin?.closest(`${OWN_HANDLER}, [data-nav="menu"]`)) return
        event.preventDefault()
        event.stopPropagation()
        smoothScroll.scrollTo(section)
        return
      }
      const link = origin?.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link || link.closest(OWN_HANDLER)) return
      const href = link.getAttribute('href') ?? ''
      if (href.length < 2) return
      const target = document.getElementById(hashId(href))
      if (!target || target.getAttribute('role') === 'dialog') return
      event.preventDefault()
      event.stopPropagation()
      smoothScroll.scrollTo(target)
    },
    true,
  )
}
