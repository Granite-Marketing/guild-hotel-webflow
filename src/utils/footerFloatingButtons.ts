/**
 * Footer floating buttons (SW-05, #941)
 *
 * The accessibility button (Elfsight, bottom left) and the round privacy button
 * (Usercentrics, bottom right) covered footer links. Both leave while the site
 * footer is on screen and return above it.
 *
 * Both are third-party widgets in open shadow roots, added to <body> at any
 * time or never. The button element inside is hidden, never its host:
 *   - Usercentrics draws the first-visit banner, the settings window and the
 *     round button in one host, replacing the shadow root's children each time,
 *     and focuses a window as it draws it, which fails inside a hidden host.
 *   - Elfsight locks its hosts with `:host { ... !important }`, which beats any
 *     style from outside. Its open menu is a separate element and stays.
 *
 * Hidden by a held Web Animation, not autoAlpha: Elfsight writes its own inline
 * opacity and visibility on the button, and an animation outranks both without
 * touching them. `inert` makes the button unusable from the first frame.
 *
 * L-06 (#958): the privacy button sits as far from its corner as the
 * accessibility button does from its own. Its service offers no such setting.
 */

import { FOOTER_SELECTOR } from '$utils/stickyCta'

const PRIVACY_HOST_SELECTOR = '#usercentrics-cmp-ui'
const PRIVACY_BUTTON_SELECTOR = '.privacyButton'
const ACCESSIBILITY_PORTAL_SELECTOR = '.es-portal-root[class*="eapps-accessibility"]'
const ACCESSIBILITY_BUTTON_SELECTOR = '.es-floating-button-container'
/** Same fade as the other floating buttons (stickyCta), in ms. */
const FADE = 300
/** The accessibility button's own distance from the side and the bottom, at every width. */
const EDGE = '16px'

export const footerFloatingButtons = () => {
  const footer = document.querySelector<HTMLElement>(FOOTER_SELECTOR)
  if (!footer) return

  let atFooter = false
  /** Hidden buttons, each with the animation holding it hidden. */
  const hidden = new Map<HTMLElement, Animation>()

  const hide = (button: HTMLElement, duration: number) => {
    button.inert = true
    hidden.set(button, button.animate([{}, { opacity: 0, visibility: 'hidden' }], { duration, fill: 'forwards' }))
  }

  const show = (button: HTMLElement) => {
    hidden.get(button)?.cancel()
    hidden.delete(button)
    button.inert = false
    button.animate([{ opacity: 0 }, {}], { duration: FADE })
  }

  const sync = (duration: number) => {
    const portal = document.querySelector(ACCESSIBILITY_PORTAL_SELECTOR)
    const hosts = [document.querySelector(PRIVACY_HOST_SELECTOR), ...Array.from(portal?.children ?? [])]
    const roots = hosts.flatMap((host) => host?.shadowRoot ?? [])

    // Direct children only, so nothing fires while the page scrolls or a menu is used. Observing a node twice is a no-op.
    if (portal) observer.observe(portal, { childList: true })
    roots.forEach((root) => observer.observe(root, { childList: true }))

    // Redrawn by its service: the old element is gone, the new one is handled below.
    hidden.forEach((_, button) => !button.isConnected && hidden.delete(button))
    roots.forEach((root) => {
      const button = root.querySelector<HTMLElement>(PRIVACY_BUTTON_SELECTOR)
      if (button) Object.assign(button.style, { right: EDGE, bottom: EDGE })
    })
    if (!atFooter) {
      hidden.forEach((_, button) => show(button))
      return
    }
    roots
      .flatMap((root) => Array.from(root.querySelectorAll<HTMLElement>(`${PRIVACY_BUTTON_SELECTOR}, ${ACCESSIBILITY_BUTTON_SELECTOR}`)))
      .filter((button) => !hidden.has(button))
      .forEach((button) => hide(button, duration))
  }

  // A button drawn while the footer is on screen is hidden before it paints, so it never flashes over the links.
  const observer = new MutationObserver(() => sync(0))
  observer.observe(document.body, { childList: true })

  new IntersectionObserver((entries) => {
    atFooter = entries[entries.length - 1].isIntersecting
    sync(FADE)
  }).observe(footer)
}
