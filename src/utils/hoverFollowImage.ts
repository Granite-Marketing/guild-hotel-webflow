/**
 * Hover follow image (legal/04 "why teams choose the guild", V21 and V22):
 * hovering an item in a grid shows that item's own photo in a frame that
 * follows the pointer across the zone, and hides it when the pointer leaves
 * the items.
 *
 * DOM contract (built in Webflow, see docs/reference/runtime-modules.md):
 *   [data-hover-image]                 zone (the list or grid wrapper)
 *     [data-hover-image-item]          each hover target; its first <img>
 *                                      (the phone photo under the item, or
 *                                      the V20 component's Photo prop) is
 *                                      the photo its hover shows
 *
 * The module creates the floating frame itself (figure
 * [data-hover-image-frame], 377 x 486, dark tint), so nothing extra sits in
 * the Designer. Typed data-hover-image-src and data-hover-image-alt
 * attributes are no longer read. An old shared [data-hover-image-media]
 * figure left in the markup is removed, never shown. Skipped on touch
 * devices and with reduced motion: no frame, the grid reads as plain text.
 * Below 768px the frame never shows; the phone photos show under their
 * items as the Designer sets them.
 */

import { splitDefaults } from '$utils/splitRegistry'

const ACTIVE_CLASS = 'is-active'
const DURATION = 0.5
// F109: the photo shows in front of the grid text and dividers, at full strength.
const HOVER_OPACITY = 1
// The hovered item's text eases out first (no hard cut), then masks back in line by line.
const FADE_DURATION = 0.25
const LINE_STAGGER = 0.08
const LINE_DURATION = 0.8

type LineMask = { targets: HTMLElement[]; splits: SplitTypeInstance[]; timeline: GsapTimeline }
const lineMasks = new Map<HTMLElement, LineMask>()

// Each line rises from behind its own edge: SplitText lines, each wrapped in a clipping block.
// Split fresh on every hover, so the lines always match the current width and font.
const maskInLines = (item: HTMLElement) => {
  restoreLines(item)
  const targets = Array.from(item.children) as HTMLElement[]
  if (!targets.length) return
  const splits = targets.map((target) => new SplitText(target, { ...splitDefaults(target), type: 'lines' }))
  const lines = splits.flatMap((split) => split.lines ?? [])
  lines.forEach((line) => {
    const clip = document.createElement('div')
    Object.assign(clip.style, { overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em' })
    line.before(clip)
    clip.append(line)
  })
  const timeline = gsap.timeline()
  timeline.to(targets, { autoAlpha: 0, duration: FADE_DURATION, ease: 'power1.inOut' })
  timeline.set(lines, { yPercent: 110 })
  timeline.set(targets, { autoAlpha: 1 })
  lines.forEach((line, index) => {
    timeline.to(line, { yPercent: 0, duration: LINE_DURATION, ease: 'power3.out' }, FADE_DURATION + index * LINE_STAGGER)
  })
  lineMasks.set(item, { targets, splits, timeline })
}

// Back to plain text (the clips sit inside the split elements, so revert removes them too).
const restoreLines = (item: HTMLElement) => {
  const mask = lineMasks.get(item)
  if (!mask) return
  mask.timeline.kill()
  mask.splits.forEach((split) => split.revert())
  gsap.set(mask.targets, { clearProps: 'opacity,visibility' })
  lineMasks.delete(item)
}

// The frame matches the old Designer figure (Figma 377 x 486) and its 50% dark tint (card 8).
const FRAME_WIDTH = '23.5625rem'
const FRAME_ASPECT_RATIO = '377 / 486'
const FRAME_SIZES = '377px'
const FRAME_TINT = 'rgba(0, 0, 0, 0.5)'
// Below 768px the phone photos show under their items (Designer), so nothing follows the pointer.
const FRAME_QUERY = '(min-width: 768px)'

const createFrame = (zone: HTMLElement) => {
  const frame = document.createElement('figure')
  frame.setAttribute('data-hover-image-frame', '')
  frame.setAttribute('aria-hidden', 'true')
  const image = document.createElement('img')
  image.alt = ''
  image.loading = 'eager'
  Object.assign(image.style, { display: 'block', width: '100%', height: '100%', objectFit: 'cover' })
  const tint = document.createElement('span')
  Object.assign(tint.style, { position: 'absolute', inset: '0px', background: FRAME_TINT, pointerEvents: 'none' })
  frame.append(image, tint)
  zone.append(frame)
  gsap.set(frame, {
    position: 'absolute',
    top: 0,
    left: 0,
    width: FRAME_WIDTH,
    aspectRatio: FRAME_ASPECT_RATIO,
    margin: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: 10,
    xPercent: -50,
    yPercent: -50,
    autoAlpha: 0,
  })
  return { frame, image }
}

// The hovered item's own photo: its first image, read on every hover so a replaced photo shows at once.
const itemPhoto = (item: HTMLElement) => item.querySelector<HTMLImageElement>('img')

const showPhoto = (frameImage: HTMLImageElement, photo: HTMLImageElement) => {
  const source = photo.getAttribute('src') ?? ''
  const sourceSet = photo.getAttribute('srcset') ?? ''
  // sizes before srcset, so the browser picks a file for the 377px frame, not the phone width.
  frameImage.sizes = FRAME_SIZES
  if (frameImage.getAttribute('srcset') !== sourceSet) {
    if (sourceSet) frameImage.srcset = sourceSet
    else frameImage.removeAttribute('srcset')
  }
  if (frameImage.getAttribute('src') !== source) frameImage.src = source
  frameImage.alt = photo.alt
}

export const hoverFollowImage = () => {
  const zones = document.querySelectorAll<HTMLElement>('[data-hover-image]')
  if (!zones.length) return

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  zones.forEach((zone) => {
    // V22: the old shared figure is replaced by the frame made below; it never shows.
    zone.querySelectorAll('[data-hover-image-media]').forEach((legacyFigure) => legacyFigure.remove())
    const items = zone.querySelectorAll<HTMLElement>('[data-hover-image-item]')
    if (!items.length || !canHover || reducedMotion) return

    if (getComputedStyle(zone).position === 'static') gsap.set(zone, { position: 'relative' })
    const { frame, image } = createFrame(zone)

    const moveX = gsap.quickTo(frame, 'x', { duration: 0.8, ease: 'power3.out' })
    const moveY = gsap.quickTo(frame, 'y', { duration: 0.8, ease: 'power3.out' })

    const follow = (event: PointerEvent) => {
      const rect = zone.getBoundingClientRect()
      moveX(event.clientX - rect.left)
      moveY(event.clientY - rect.top)
    }

    const frameWidth = window.matchMedia(FRAME_QUERY)

    const show = (item: HTMLElement, event: PointerEvent) => {
      const photo = itemPhoto(item)
      if (!photo || !frameWidth.matches) return
      showPhoto(image, photo)
      if (!item.classList.contains(ACTIVE_CLASS)) {
        items.forEach((other) => {
          if (other !== item) restoreLines(other)
        })
        maskInLines(item)
      }
      items.forEach((other) => other.classList.toggle(ACTIVE_CLASS, other === item))
      if (!frame.classList.contains(ACTIVE_CLASS)) {
        const rect = zone.getBoundingClientRect()
        gsap.set(frame, { x: event.clientX - rect.left, y: event.clientY - rect.top })
      }
      frame.classList.add(ACTIVE_CLASS)
      gsap.to(frame, { autoAlpha: HOVER_OPACITY, duration: DURATION, ease: 'power3.out', overwrite: 'auto' })
    }

    const hide = () => {
      items.forEach((item) => {
        restoreLines(item)
        item.classList.remove(ACTIVE_CLASS)
      })
      frame.classList.remove(ACTIVE_CLASS)
      gsap.to(frame, { autoAlpha: 0, duration: DURATION, ease: 'power2.inOut', overwrite: 'auto' })
    }

    items.forEach((item) => {
      // css-impossible: shows the item's photo in a frame elsewhere in the zone and moves it with the pointer
      item.addEventListener('pointerenter', (event) => show(item, event))
      // css-impossible: hides the frame only when the pointer leaves every item
      item.addEventListener('pointerleave', (event) => {
        const next = event.relatedTarget
        if (next instanceof Element && next.closest('[data-hover-image-item]')) return
        hide()
      })
    })
    zone.addEventListener('pointermove', follow)

    // Preload every item photo at the frame size once, so the first hover never flashes the previous one.
    zone.addEventListener(
      // css-impossible: preloads the item photos on first entry
      'pointerenter',
      () => {
        items.forEach((item) => {
          const photo = itemPhoto(item)
          if (!photo) return
          showPhoto(new Image(), photo)
        })
      },
      { once: true },
    )
  })
}
