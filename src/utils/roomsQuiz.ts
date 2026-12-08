/**
 * Rooms quiz (feedback F26): the /rooms quiz shows one step at a time.
 * Clicking an option records it, marks it selected and moves to the next
 * step; after step 3 the results show the client's main room for the three
 * answers, then its alternate (#634), from the table in `roomsQuizResults`.
 *
 * DOM contract (built in Webflow, see docs/reference/runtime-modules.md):
 *   - Root:     `[data-rooms-quiz]`, the quiz section.
 *   - Panel:    `[data-rooms-quiz-step="1|2|3"]`; the visible one carries
 *               `is-active` (step 1 in the Designer, so it shows without JS).
 *   - Option:   `[data-rooms-quiz-option="{slug}"]` inside a panel.
 *   - Back:     `[data-rooms-quiz-back]` inside panels 2 and 3.
 *   - Results:  `[data-rooms-quiz-results]`, one or more sections, hidden by
 *               an `is-hidden` combo until the quiz is finished.
 *   - Group:    `[data-rooms-quiz-group]`, the room block line in the
 *               recommendations intro, hidden by `is-hidden`; shown only when
 *               the guest answer is 5+. Its link URL is set in the Designer.
 *   - Old lines: `[data-rooms-quiz-closest]`, `-empty`, `-loading` are kept
 *               hidden; results no longer produce them.
 *   Hidden items use `is-hidden` (visibility, not display:none) so search
 *   engines still read them; inactive steps are hidden the same way in CSS
 *   (docs/reference/site-head/rooms-quiz-crossfade.css). Both are `inert`.
 *   - Restart:  `[data-rooms-quiz-restart]` clears answers, back to step 1.
 *   - Scroll:   `data-scroll-flush` on the root and the first results section
 *               lands them at the viewport top, under the transparent nav.
 *   - Cards:    each item of the `[fs-cmsnest-element="list"]` room list is a
 *               room card, identified by the room page it links to
 *               (`/rooms/{slug}`). The table's cards show in its order (main
 *               room first) and the rest are hidden. With an odd number of
 *               cards the last gets `is-wide` and spans the row.
 *   - Count:    `[data-rooms-quiz-count]`, one per card, hidden by
 *               `is-hidden`; the quiz writes the card's box text ("2x Rooms",
 *               "High floor") and shows it only on cards that have one.
 *   CMS Nest and the room tags are left in place but no longer read.
 */

import { roomsQuizPicks } from '$utils/roomsQuizResults'
import { smoothScroll } from '$utils/smoothScroll'

// Found by class first, so the SEO tag (h2, h3 or p) can change under it; h2 or h3 is the fallback,
// looked up only when no element has the class.
const HEADING_SELECTOR = '.rooms-collection-quiz_heading'
const HEADING_FALLBACK_SELECTOR = 'h2, h3'
const panelHeading = (panel: HTMLElement | undefined) =>
  panel?.querySelector<HTMLElement>(HEADING_SELECTOR) ?? panel?.querySelector<HTMLElement>(HEADING_FALLBACK_SELECTOR) ?? null
const ACTIVE_CLASS = 'is-active'
const WIDE_CLASS = 'is-wide'
const HIDDEN_CLASS = 'is-hidden'
// The Designer used to hide results and lines with `hide` (display:none).
const LEGACY_HIDDEN_CLASS = 'hide'
const STEPS = 3
const CROSSFADE = 0.6
const ENTERING_CLASS = 'is-entering'
const GROUP_GUESTS = '5-plus-guests'
// hoverImageSwap listens for this to put a panel back on its resting photo.
const SWAP_RESET_EVENT = 'hover-swap:reset'

const setHidden = (element: HTMLElement | null, hidden: boolean) => {
  if (!element) return
  element.classList.toggle(HIDDEN_CLASS, hidden)
  element.inert = hidden
}

export const roomsQuiz = () => {
  const root = document.querySelector<HTMLElement>('[data-rooms-quiz]')
  if (!root) return

  const panels = new Map<number, HTMLElement>()
  root.querySelectorAll<HTMLElement>('[data-rooms-quiz-step]').forEach((panel) => {
    panels.set(Number(panel.dataset.roomsQuizStep), panel)
  })
  if (panels.size !== STEPS) return

  const resultSections = Array.from(document.querySelectorAll<HTMLElement>('[data-rooms-quiz-results]'))
  const oldLines = Array.from(
    document.querySelectorAll<HTMLElement>('[data-rooms-quiz-closest], [data-rooms-quiz-empty], [data-rooms-quiz-loading]'),
  )
  const groupLine = document.querySelector<HTMLElement>('[data-rooms-quiz-group]')
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>('[fs-cmsnest-element="list"] > .w-dyn-items > .w-dyn-item'),
  )

  for (const element of resultSections) {
    if (element.classList.replace(LEGACY_HIDDEN_CLASS, HIDDEN_CLASS)) element.inert = true
  }

  const answers = new Map<number, string>()

  const panelOptions = (step: number) =>
    Array.from(panels.get(step)?.querySelectorAll<HTMLElement>('[data-rooms-quiz-option]') ?? [])

  panels.forEach((panel) => {
    const heading = panelHeading(panel)
    if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  })

  panels.forEach((panel) => {
    panel.inert = !panel.classList.contains(ACTIVE_CLASS)
  })

  const swapStep = (step: number) =>
    panels.forEach((panel, panelStep) => {
      const isCurrent = panelStep === step
      if (!isCurrent && panel.classList.contains(ACTIVE_CLASS)) {
        panel.dispatchEvent(new Event(SWAP_RESET_EVENT))
      }
      panel.classList.toggle(ACTIVE_CLASS, isCurrent)
      panel.inert = !isCurrent
    })

  // Desktop feedback: the next question crossfades in over the current one, which
  // stays fully visible underneath (CSS stacks the steps in one grid cell), so
  // nothing behind the quiz ever shows through.
  const showStep = (step: number, moveFocus: boolean) => {
    const next = panels.get(step)
    const current = Array.from(panels.values()).find((panel) => panel.classList.contains(ACTIVE_CLASS))
    const focusHeading = () => {
      if (moveFocus) panelHeading(next)?.focus({ preventScroll: true })
    }
    gsap.killTweensOf(Array.from(panels.values()))
    panels.forEach((panel) => panel.classList.remove(ENTERING_CLASS))
    gsap.set(Array.from(panels.values()), { clearProps: 'opacity,visibility,zIndex' })
    if (!moveFocus || !current || !next || current === next) {
      swapStep(step)
      focusHeading()
      return
    }
    next.classList.add(ENTERING_CLASS)
    next.inert = false
    // Focus waits for the fade: autoAlpha starts the panel at visibility:hidden, which drops focus.
    gsap.fromTo(
      next,
      { autoAlpha: 0, zIndex: 1 },
      {
        autoAlpha: 1,
        duration: CROSSFADE,
        ease: 'power1.inOut',
        onComplete: () => {
          swapStep(step)
          next.classList.remove(ENTERING_CLASS)
          gsap.set(next, { clearProps: 'opacity,visibility,zIndex' })
          focusHeading()
        },
      },
    )
  }

  const markSelected = (step: number, slug: string | undefined) => {
    panelOptions(step).forEach((option) => {
      const isSelected = option.dataset.roomsQuizOption === slug
      option.classList.toggle(ACTIVE_CLASS, isSelected)
      option.setAttribute('aria-pressed', String(isSelected))
    })
  }

  const cardRoom = (card: HTMLElement) =>
    card.querySelector<HTMLAnchorElement>('a[href*="/rooms/"]')?.pathname.split('/').filter(Boolean).pop()

  const setCountBox = (card: HTMLElement, text: string | undefined) => {
    const countBox = card.querySelector<HTMLElement>('[data-rooms-quiz-count]')
    if (!countBox) return
    countBox.textContent = text ?? ''
    setHidden(countBox, !text)
  }

  const clearPicks = () => {
    cards.forEach((card) => {
      setHidden(card, true)
      card.classList.remove(WIDE_CLASS)
      setCountBox(card, undefined)
    })
    setHidden(groupLine, true)
    oldLines.forEach((line) => setHidden(line, true))
  }

  const showPicks = () => {
    clearPicks()
    const [guests = '', stay = '', priority = ''] = Array.from({ length: STEPS }, (_, index) => answers.get(index + 1))
    const shown = roomsQuizPicks(guests, stay, priority).flatMap((pick) => {
      const card = cards.find((candidate) => cardRoom(candidate) === pick.room)
      return card ? [{ card, box: pick.box }] : []
    })
    shown.forEach(({ card, box }) => {
      // Moved to the end of the list in table order, so the main room leads whatever the CMS sort.
      card.parentElement?.append(card)
      setHidden(card, false)
      setCountBox(card, box)
    })
    if (shown.length % 2 === 1) shown[shown.length - 1].card.classList.add(WIDE_CLASS)
    setHidden(groupLine, guests !== GROUP_GUESTS)
    ScrollTrigger.refresh(true)
  }

  const revealResults = () => {
    resultSections.forEach((section) => setHidden(section, false))
    showPicks()
    if (resultSections[0]) smoothScroll.scrollTo(resultSections[0])
  }

  const hideResults = () => {
    resultSections.forEach((section) => setHidden(section, true))
    clearPicks()
    ScrollTrigger.refresh(true)
  }

  clearPicks()

  const choose = (option: HTMLElement) => {
    const step = Number(option.closest<HTMLElement>('[data-rooms-quiz-step]')?.dataset.roomsQuizStep)
    const slug = option.dataset.roomsQuizOption
    if (!step || !slug) return

    answers.set(step, slug)
    markSelected(step, slug)
    if (step < STEPS) showStep(step + 1, true)
    else revealResults()
  }

  root.addEventListener('click', (event) => {
    const target = event.target as Element
    const option = target.closest<HTMLElement>('[data-rooms-quiz-option]')
    if (option) {
      event.preventDefault()
      choose(option)
      return
    }
    const back = target.closest<HTMLElement>('[data-rooms-quiz-back]')
    if (back) {
      event.preventDefault()
      // F69: land flush with the viewport top; Webflow.js would stop clear of the nav.
      event.stopPropagation()
      const step = Number(back.closest<HTMLElement>('[data-rooms-quiz-step]')?.dataset.roomsQuizStep)
      if (step > 1) showStep(step - 1, true)
      smoothScroll.scrollTo(root)
    }
  })

  // Options are links with role="button": Enter clicks natively, Space does not.
  root.addEventListener('keydown', (event) => {
    if (event.key !== ' ') return
    const option = (event.target as Element).closest<HTMLElement>('[data-rooms-quiz-option]')
    if (!option) return
    event.preventDefault()
    choose(option)
  })

  document.querySelectorAll<HTMLElement>('[data-rooms-quiz-restart]').forEach((restart) => {
    restart.addEventListener('click', (event) => {
      event.preventDefault()
      // Webflow.js scrolls `#rooms-quiz` links itself, clear of the nav, after
      // this scroll settles; keep the click from reaching its document handler.
      event.stopPropagation()
      answers.clear()
      panels.forEach((_, step) => markSelected(step, undefined))
      hideResults()
      showStep(1, false)
      smoothScroll.scrollTo(root)
      // Hiding the results refreshes ScrollTrigger once the scroll settles, which can
      // move the quiz; land on its top again if it ended up off.
      const settle = () => {
        ScrollTrigger.removeEventListener('scrollEnd', settle)
        if (Math.abs(root.getBoundingClientRect().top) > 2) smoothScroll.scrollTo(root)
      }
      ScrollTrigger.addEventListener('scrollEnd', settle)
      panelHeading(panels.get(1))?.focus({ preventScroll: true })
    })
  })
}
