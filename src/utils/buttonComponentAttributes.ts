/**
 * Button component attributes
 *
 * The Global > Button component binds its hook attributes (data-reveal, data-reveal-delay,
 * data-cms-link-path, data-cms-link-slug, data-night-text, data-night-href, data-modal-open, data-modal-close,
 * aria-haspopup, aria-expanded) to text props. Webflow
 * publishes an empty prop as an empty attribute, and an empty data-reveal or data-night-text
 * still matches every module's [attr] selector. This drops the empty ones so an instance
 * carries only the hooks its props set.
 *
 * Runs first inside Webflow.push, before dayNight, scrollReveal and cmsItemLinks.
 */
const BUTTON_PROP_ATTRIBUTES = [
  'data-reveal',
  'data-reveal-delay',
  'data-cms-link-path',
  'data-cms-link-slug',
  'data-night-text',
  'data-night-href',
  'data-modal-open',
  'data-modal-close',
  'aria-haspopup',
  'aria-expanded',
]

export const buttonComponentAttributes = () => {
  document.querySelectorAll<HTMLElement>('[data-wf--button--variant]').forEach((button) => {
    BUTTON_PROP_ATTRIBUTES.forEach((name) => {
      if (button.getAttribute(name) === '') button.removeAttribute(name)
    })
  })
}
