/**
 * Privacy choices (PC1, #832): the opt-out button on /your-privacy-choices
 * opens the Usercentrics settings layer, where the visitor turns off the sale
 * or sharing of their data. Usercentrics v3 exposes `window.__ucCmp`.
 *
 * DOM contract: `[data-privacy-settings]`, a button built in the Designer.
 */

type UsercentricsCmp = { showSecondLayer?: () => unknown }

/** Opens the settings layer; false while Usercentrics has not loaded yet. */
export const openPrivacySettings = (cmp: UsercentricsCmp | undefined) => {
  if (!cmp?.showSecondLayer) return false
  cmp.showSecondLayer()
  return true
}

export const privacyChoices = () => {
  const buttons = document.querySelectorAll<HTMLElement>('[data-privacy-settings]')
  if (!buttons.length) return
  buttons.forEach((button) =>
    button.addEventListener('click', (event) => {
      event.preventDefault()
      openPrivacySettings((window as Window & { __ucCmp?: UsercentricsCmp }).__ucCmp)
    }),
  )
}
