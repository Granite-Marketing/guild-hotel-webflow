/**
 * Room grid hover reveal (Q033, /rooms section 03): each room card shows
 * only its name until hovered or focused; then the guests and size line and
 * the "view more" pill fade up (Figma rooms-collection card 4).
 *
 * DOM contract (built in Webflow, no attributes needed):
 *   .rooms-collection-room-grid_card            hover and focus target (a link)
 *     .rooms-collection-room-grid_details       guests and size line
 *     footer                                    "view more" pill
 *
 * F72: at rest the name drops to the card's bottom inset (the space the
 * hidden details would take), so it sits as far from the bottom as from the
 * left; it rises back as the details fade up.
 *
 * F73: an optional `video[data-hover-video]` in the card (bound to the Rooms
 * "Hover video" field) loads on first hover, fades in over the image and
 * plays while hovered. An empty field removes it, so the image stays.
 *
 * Webflow shows the details by default, so without this module (or on touch
 * devices, where there is no hover) every card keeps its details visible.
 */

import { type EmbeddedVideo, embedVideo } from '$utils/embedVideo'

const CARD_SELECTOR = '.rooms-collection-room-grid_card'
const TARGET_SELECTOR = '.rooms-collection-room-grid_details, footer'
// The card name is found by its class first, so the SEO tag (h2, h3 or p) can change under it;
// h2 or h3 is the fallback, looked up only when no element has the class.
const NAME_SELECTOR = '.rooms-collection-room-grid_heading'
const NAME_FALLBACK_SELECTOR = 'h2, h3'
const DURATION = 0.45
// Optical nudge (px): the name's line box keeps descender room below the caps, so an
// exact 40px bottom inset reads as higher than the 40px left one.
const OPTICAL_NUDGE = 6

export const roomGridHoverReveal = () => {
  const cards = document.querySelectorAll<HTMLElement>(CARD_SELECTOR)
  if (!cards.length) return
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

  cards.forEach((card) => {
    const targets = card.querySelectorAll<HTMLElement>(TARGET_SELECTOR)
    if (!targets.length) return

    gsap.set(targets, { autoAlpha: 0, yPercent: 30 })

    const heading =
      card.querySelector<HTMLElement>(NAME_SELECTOR) ?? card.querySelector<HTMLElement>(NAME_FALLBACK_SELECTOR)
    const header = heading?.parentElement
    const content = header?.parentElement
    // Distance from the name to the content bottom, ignoring the current shift.
    const restShift = () =>
      heading && header && content
        ? content.getBoundingClientRect().bottom -
          (heading.getBoundingClientRect().bottom - Number(gsap.getProperty(header, 'y'))) +
          OPTICAL_NUDGE
        : 0
    // F73: the Webflow video is only a placeholder carrying the URL and the class;
    // embedVideo swaps in a file player or a YouTube/Vimeo iframe on first hover.
    const placeholder = card.querySelector<HTMLVideoElement>('video[data-hover-video]')
    const videoUrl = placeholder?.dataset.hoverVideo?.trim()
    let player: EmbeddedVideo | null = null
    if (placeholder && !videoUrl) placeholder.remove()
    const showVideo = () => {
      if (player && hovered) player.element.style.opacity = '1'
    }
    const playVideo = () => {
      if (!placeholder || !videoUrl || !placeholder.parentElement) {
        player?.play().catch(() => {})
        if (player) player.ready.then(showVideo)
        return
      }
      player = embedVideo(videoUrl, placeholder.parentElement)
      if (!player) return placeholder.remove()
      player.element.className = placeholder.className
      player.element.setAttribute('aria-hidden', 'true')
      placeholder.replaceWith(player.element)
      player.play().catch(() => {})
      player.ready.then(showVideo)
    }
    const stopVideo = () => {
      if (!player) return
      player.element.style.opacity = ''
      player.pause()
    }

    let hovered = false
    // Cards start hidden (quiz results), so measure whenever the card gets a size.
    if (header) {
      new ResizeObserver(() => {
        if (!hovered) gsap.set(header, { y: restShift })
      }).observe(card)
    }

    const reveal = () => {
      hovered = true
      playVideo()
      if (header) gsap.to(header, { y: 0, duration: DURATION, ease: 'power2.out', overwrite: true })
      gsap.to(targets, {
        autoAlpha: 1,
        yPercent: 0,
        duration: DURATION,
        stagger: 0.06,
        ease: 'power2.out',
        overwrite: true,
      })
    }

    const conceal = () => {
      hovered = false
      stopVideo()
      if (header) gsap.to(header, { y: restShift, duration: DURATION, ease: 'power2.inOut', overwrite: true })
      gsap.to(targets, {
        autoAlpha: 0,
        yPercent: 30,
        duration: DURATION,
        ease: 'power2.inOut',
        overwrite: true,
      })
    }

    // css-impossible: starts the card hover video, which CSS cannot play
    card.addEventListener('mouseenter', reveal)
    // css-impossible: pauses the card hover video
    card.addEventListener('mouseleave', conceal)
    card.addEventListener('focusin', reveal)
    card.addEventListener('focusout', conceal)
  })
}
