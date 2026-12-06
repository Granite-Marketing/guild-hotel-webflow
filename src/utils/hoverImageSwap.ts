/**
 * Hover image swap (feedback F25, F40): on each /rooms quiz step, hovering
 * or focusing an option crossfades the right-hand photo to the one keyed to
 * that option. Leaving the options restores the default.
 *
 * DOM contract (built in Webflow, see docs/reference/runtime-modules.md):
 *   - Root:    `[data-hover-swap]` (each quiz step panel). One swap per root.
 *   - List:    `[data-hover-swap-list]`, optional, the options wrapper.
 *              Leaving it restores the default image. Falls back to the root.
 *   - Trigger: `[data-hover-swap-trigger="{key}"]` on each option.
 *   - Media:   `[data-hover-swap-media="{key}"]` on each stacked image, all
 *              absolutely positioned in one figure. The one keyed `default`
 *              is the resting image; without one, the first media is used.
 *
 * Optional `data-hover-swap-keep` on the root: leaving the list (or focus)
 * keeps the last photo instead of restoring the default (Book a table).
 *
 * Book a table pop-up (N35): the dialog `#book-table` has one static photo
 * on the left and a venue list whose rows each carry that venue's photo.
 * `prepareVenueSwap` builds the contract from that markup at runtime (clones
 * each row photo into the left figure), so no Designer work is needed.
 *
 * Non-default media carry a Designer combo (`is-swap`: opacity 0, visibility
 * hidden), so without JS only the default shows. This module never touches
 * the option links' classes, aria-pressed or clicks: quiz selection (F26)
 * owns those.
 */

const ROOT_SELECTOR = '[data-hover-swap]'
const ACTIVE_CLASS = 'is-active'
const DEFAULT_KEY = 'default'
const FADE_DURATION = 0.6
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const VENUE_DIALOG_SELECTOR = '#book-table'
const VENUE_ITEM_SELECTOR = '.overlay-detail-panel-modal_item'
const VENUE_FIGURE_SELECTOR = '.overlay-detail-panel-modal_figure'
const VENUE_LIST_SELECTOR = '.overlay-detail-panel-modal_list'

/** Whether leaving the options restores the default photo. */
export const restoresDefaultOnLeave = (root: { dataset: { hoverSwapKeep?: string } }) =>
  root.dataset.hoverSwapKeep === undefined

/**
 * Turns the Book a table pop-up into a hover swap root: the static left photo
 * becomes the `default` media, each venue row's photo is cloned into the
 * left figure as stacked media, and each row becomes a trigger.
 */
export const prepareVenueSwap = () => {
  const dialog = document.querySelector<HTMLElement>(VENUE_DIALOG_SELECTOR)
  const figure = dialog?.querySelector<HTMLElement>(VENUE_FIGURE_SELECTOR)
  const defaultImage = figure?.querySelector<HTMLImageElement>('img')
  if (!dialog || !figure || !defaultImage || dialog.hasAttribute('data-hover-swap')) return
  const rows = Array.from(dialog.querySelectorAll<HTMLElement>(VENUE_ITEM_SELECTOR))
  const rowImages = rows.map((row) => row.querySelector<HTMLImageElement>('img'))
  if (!rowImages.some(Boolean)) return

  defaultImage.dataset.hoverSwapMedia = DEFAULT_KEY
  rows.forEach((row, index) => {
    const rowImage = rowImages[index]
    if (!rowImage) return
    const key = `venue-${index}`
    const clone = document.createElement('img')
    clone.src = rowImage.currentSrc || rowImage.src
    clone.alt = rowImage.alt
    clone.loading = 'eager'
    clone.className = defaultImage.className
    clone.dataset.hoverSwapMedia = key
    Object.assign(clone.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      opacity: '0',
      visibility: 'hidden',
    })
    figure.appendChild(clone)
    row.dataset.hoverSwapTrigger = key
  })

  dialog.querySelector<HTMLElement>(VENUE_LIST_SELECTOR)?.setAttribute('data-hover-swap-list', '')
  dialog.setAttribute('data-hover-swap-keep', '')
  dialog.setAttribute('data-hover-swap', '')
}

const setupSwap = (root: HTMLElement) => {
  const triggers = Array.from(root.querySelectorAll<HTMLElement>('[data-hover-swap-trigger]'))
  const media = Array.from(root.querySelectorAll<HTMLElement>('[data-hover-swap-media]'))
  if (!triggers.length || !media.length) return

  const fallback = media.find((item) => item.dataset.hoverSwapMedia === DEFAULT_KEY) ?? media[0]
  let current = fallback
  fallback.classList.add(ACTIVE_CLASS)

  const hoverQuery = window.matchMedia(HOVER_QUERY)
  const reducedMotionQuery = window.matchMedia(REDUCED_MOTION)

  const show = (key: string) => {
    const next = media.find((item) => item.dataset.hoverSwapMedia === key) ?? fallback
    if (next === current) return
    const previous = current
    current = next

    media.forEach((item) => item.classList.toggle(ACTIVE_CLASS, item === next))

    gsap.killTweensOf(media)
    media.forEach((item) => {
      if (item !== next && item !== previous) gsap.set(item, { autoAlpha: 0, zIndex: 0 })
    })
    gsap.set(previous, { zIndex: 1 })
    gsap.set(next, { zIndex: 2 })

    if (reducedMotionQuery.matches) {
      gsap.set(next, { autoAlpha: 1 })
      gsap.set(previous, { autoAlpha: 0 })
      return
    }

    // Tween from the current computed state, so an interrupted fade carries
    // on instead of jumping back to transparent.
    gsap.to(next, {
      autoAlpha: 1,
      duration: FADE_DURATION,
      ease: 'power2.out',
      onComplete: () => {
        gsap.set(previous, { autoAlpha: 0 })
      },
    })
  }

  triggers.forEach((trigger) => {
    const key = trigger.dataset.hoverSwapTrigger ?? ''
    // css-impossible: crossfades a separate photo elsewhere in the step
    trigger.addEventListener('mouseenter', () => {
      if (hoverQuery.matches) show(key)
    })
    trigger.addEventListener('focus', () => show(key))
  })

  const list = root.querySelector<HTMLElement>('[data-hover-swap-list]') ?? root
  const restoreOnLeave = restoresDefaultOnLeave(root)
  // css-impossible: restores the default photo in a separate figure
  list.addEventListener('mouseleave', () => {
    if (restoreOnLeave) show(DEFAULT_KEY)
  })

  // roomsQuiz fires this when it hides a quiz panel, so a hovered photo is
  // not left showing when the visitor comes back to that step.
  root.addEventListener('hover-swap:reset', () => show(DEFAULT_KEY))

  root.addEventListener('focusout', (event) => {
    const nextFocus = event.relatedTarget
    const staysOnTrigger =
      nextFocus instanceof Element &&
      root.contains(nextFocus) &&
      nextFocus.closest('[data-hover-swap-trigger]') !== null
    if (!staysOnTrigger && restoreOnLeave) show(DEFAULT_KEY)
  })
}

export const hoverImageSwap = () => {
  prepareVenueSwap()
  const roots = document.querySelectorAll<HTMLElement>(ROOT_SELECTOR)
  if (!roots.length) return
  roots.forEach(setupSwap)
}
