/**
 * Fixture entry for footer-floating-buttons.html: the module, plus stand-ins
 * for both services copied from their live DOM on staging (26 Dec 2026).
 * The spec adds each one when it wants to, so either can be late or missing.
 */

import { footerFloatingButtons } from '../../../src/utils/footerFloatingButtons'

type PrivacyView = 'banner' | 'button' | 'settings'

const PRIVACY_VIEWS: Record<PrivacyView, string> = {
  banner:
    '<div class="cmp-wrapper cmp first"><div id="uc-main-dialog" class="cmp first" role="dialog" tabindex="0">Privacy banner <button id="accept">Accept</button></div></div>',
  button:
    '<div id="uc-main-dialog" class="privacyButton right"><button class="fingerprint" id="uc-privacy-button" aria-label="Privacy Settings"></button></div>',
  settings:
    '<div class="cmp-wrapper cmp second"><div id="uc-main-dialog" class="cmp second" role="dialog" tabindex="0">Settings <button id="uc-close-button">Close</button></div></div>',
}

/** Usercentrics: one host for all three views, its content replaced each time, a dialog focused as it is drawn. */
const showPrivacy = (view: PrivacyView) => {
  let host = document.querySelector('#usercentrics-cmp-ui')
  if (!host) {
    host = document.createElement('aside')
    host.id = 'usercentrics-cmp-ui'
    host.attachShadow({ mode: 'open' })
    document.body.append(host)
  }
  const root = host.shadowRoot!
  root.innerHTML = `<style>
    .cmp-wrapper { position: fixed; z-index: 2147483646; left: 0; right: 0; bottom: 0; height: 200px; background: #fff; }
    .cmp-wrapper.second { inset: 100px; height: auto; }
    .privacyButton { position: fixed; z-index: 2147483640; right: 40px; bottom: 40px; width: 64px; height: 64px; display: flex; }
    .privacyButton > button { flex-grow: 1; border-radius: 50%; }
  </style>${PRIVACY_VIEWS[view]}`
  root.querySelector('#accept')?.addEventListener('click', () => showPrivacy('button'))
  root.querySelector('#uc-privacy-button')?.addEventListener('click', () => showPrivacy('settings'))
  root.querySelector('#uc-close-button')?.addEventListener('click', () => showPrivacy('button'))
  root.querySelector<HTMLElement>('[role="dialog"]')?.focus()
}

/** Elfsight locks its hosts against every outside style. */
const elfsightRoot = (portal: Element) => {
  const host = document.createElement('div')
  portal.append(host)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<style>:host { display: block !important; opacity: initial !important; visibility: initial !important; }</style>'
  return root
}

/** Elfsight: a portal on the body, the button in one shadow host and its open menu in another. */
const addAccessibility = () => {
  const portal = document.createElement('div')
  portal.id = '__EAAPS_PORTAL'
  portal.className = 'es-portal-root eapps-accessibility-62c920e1-custom-css-root'
  const root = elfsightRoot(portal)
  const container = document.createElement('div')
  container.className = 'es-floating-button-container'
  container.style.cssText = 'position: fixed; z-index: 99999999; left: 0; bottom: 0; margin: 16px;'
  container.innerHTML = '<button aria-label="Open accessibility settings" style="display: block; width: 40px; height: 40px"></button>'
  root.append(container)

  const setOpen = (open: boolean) => {
    container.style.visibility = open ? 'hidden' : 'visible'
    container.style.opacity = open ? '0' : '1'
    if (!open) {
      portal.children[1]?.remove()
      return
    }
    const panel = elfsightRoot(portal)
    panel.innerHTML +=
      '<div id="accessibility-panel" role="dialog" style="position: fixed; z-index: 99999999; left: 16px; bottom: 16px; width: 300px; height: 400px; background: #fff"><button aria-label="Close panel">Close</button></div>'
    panel.querySelector('button')!.addEventListener('click', () => setOpen(false))
  }
  container.querySelector('button')!.addEventListener('click', () => setOpen(true))
  setOpen(false)
  document.body.append(portal)
}

Object.assign(window, { showPrivacy, addAccessibility })
footerFloatingButtons()
