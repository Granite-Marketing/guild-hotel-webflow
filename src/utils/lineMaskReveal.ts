/**
 * Line Mask Reveal (helper, not wired in index.ts)
 *
 * Prepares a container for a line mask-in. The targets are its headings,
 * paragraphs, figures (logos), `.button`s and any `[data-line-mask]`
 * element, in DOM order, skipping targets nested in another target. Text is
 * split into lines and words: lines get overflow hidden and each line's
 * words rise into place, line after line. A link's underline draws in just
 * after the words of its line. Non-text elements (a button, or the logo)
 * rise from behind a clip of their own.
 *
 * Two entry points share one paused timeline:
 *   - `createLineMaskTimeline(container)` returns `play()` and `reverse()`
 *     for a reveal that can run forward and back as often as needed. Used
 *     by scrollEnlargeSnap (F03, F15, F28).
 *   - `prepareLineMaskReveal(container)` returns a one-shot `play()`. Used
 *     by historyStickyYear's landmark gallery (F09).
 *
 * An element counts as text when it is a heading or paragraph, or has the
 * `data-line-mask="text"` attribute. Under prefers-reduced-motion nothing
 * is hidden and both calls are no-ops.
 *
 * Splitting is the expensive part (every split measures layout, and
 * autoSplit re-splits on each font load or resize), so text is split only
 * when it matters (src/utils/CLAUDE.md):
 *   - text in the first screen (or one viewport below it) is split in one
 *     batch right after the calling module returns, before the first paint;
 *   - text further down is split when it comes within one viewport of the
 *     screen, or the moment its reveal is played or reversed;
 *   - text that is not rendered (a closed dialog, an inactive slide) is split
 *     when it first plays, or when it first becomes visible.
 * Unsplit text is plain, readable text, so nothing hidden can be missed.
 */

import { isScript } from '$utils/scriptReveal'
import { trackSplit } from '$utils/splitRegistry'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const TEXT_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P'])
const DURATION = 0.9
const LINE_STAGGER = 0.08
const ELEMENT_STAGGER = 0.12
/** How long a caption number leads its words (taste). */
const INDEX_LEAD = 0.35
/** Reverse runs faster than the reveal so a leaving panel clears quickly. */
const REVERSE_SPEED = 1.6
const HIDDEN = { yPercent: 110 }
const SHOWN = { yPercent: 0, duration: DURATION, ease: 'power3.out' }
const WORD_SHOWN = { ...SHOWN, y: 0 }
/**
 * An underline is the background of a span round the words (underlineHover), so it stayed put and showed before them
 * (LA1, Stephen 2026-12-10). It draws in from the left, as on hover, this many seconds after its line's words start.
 */
const UNDERLINE_DELAY = 0.2
const UNDERLINE_SELECTOR = '[data-underline]'
// The hover redraw is a CSS animation, which beats these inline styles: off until the line is in, then back to the stylesheet's.
const UNDERLINE_HIDDEN = { backgroundSize: '0% 1px', backgroundPositionX: '0%', animationName: 'none' }
const UNDERLINE_SHOWN = { backgroundSize: '100% 1px', backgroundPositionX: '0%', animationName: 'revert-layer', ease: 'power3.out' }

/**
 * Extra drop (px) a word needs beyond yPercent 110 to clear its line's clip.
 * Zero for ordinary words. A superscript (the mosaic caption number, Stephen
 * 2026-11-17) has a collapsed line height, so its box is far shorter than its
 * glyph (zero tall in the caption) and 110% of it barely moves: the number sat
 * visible while its caption was hidden. Such a word drops by a full font size
 * past the line's bottom edge instead.
 */
const extraDrop = (word: HTMLElement, line: HTMLElement) => {
  const height = word.offsetHeight
  const fontSize = parseFloat(getComputedStyle(word).fontSize)
  if (height >= fontSize) return 0
  // Resting top: undo any transform a rebuild finds mid-tween.
  const shift = Number(gsap.getProperty(word, 'y')) + (Number(gsap.getProperty(word, 'yPercent')) * height) / 100
  const restingTop = word.getBoundingClientRect().top - shift
  return Math.max(0, line.getBoundingClientRect().bottom - restingTop + fontSize - height * 1.1)
}

/**
 * The mosaic caption number is an empty span whose digit is a CSS counter
 * (`::before`), so SplitText never makes a word of it: it stayed put while the
 * caption's words rose, showing the number before its caption (N16, Omar
 * 2026-11-28). Empty index spans on a line rise and drop with that line's words.
 */
const CAPTION_INDEX_SELECTOR = '[class*="caption-index"]:empty'

const TARGET_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, figure, .button, [data-line-mask]'

interface TextPart {
  kind: 'text'
  element: HTMLElement
  /** Each line's words; the words, not the line's children, rise (inline spans ignore transforms). */
  lineWords: HTMLElement[][]
  /** The split lines, index-matched to lineWords (each clips its words). */
  lines: HTMLElement[]
  split: boolean
  /** Creates the SplitText once; later calls do nothing. */
  ensureSplit: () => void
}

interface ElementPart {
  kind: 'element'
  element: HTMLElement
}

type RevealPart = TextPart | ElementPart

export interface LineMaskTimeline {
  /** `onShown` runs once every line has finished moving. */
  play: (onShown?: () => void) => void
  reverse: () => void
  /** Snaps the copy to its hidden start state at once, with no outro (splitting it first if needed). */
  reset: () => void
}

/** Text within this many viewport heights of the screen is split ahead of its reveal. */
const SPLIT_AHEAD = 1

let splitQueue: Array<{ element: HTMLElement; split: () => void }> = []
let splitObserver: IntersectionObserver | null = null

/**
 * Text that comes near while the page scrolls splits one block per frame: a whole row of blocks (the
 * gallery mosaic captions) splitting in one observer callback froze a frame for each, and under Lenis a
 * frozen frame jumps the whole page. The observer fires a viewport ahead, so the spread costs nothing.
 */
const nearQueue: Element[] = []
const splitNextNear = () => {
  const next = nearQueue.shift()
  if (next) splitNow(next)
  if (nearQueue.length) requestAnimationFrame(splitNextNear)
}
const splitWhenNear = (entries: IntersectionObserverEntry[]) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return
    splitObserver?.unobserve(entry.target)
    if (nearQueue.push(entry.target) === 1) requestAnimationFrame(splitNextNear)
  })
}
const splitCallbacks = new WeakMap<Element, () => void>()

const splitNow = (element: Element) => {
  splitObserver?.unobserve(element)
  const split = splitCallbacks.get(element)
  splitCallbacks.delete(element)
  split?.()
}

/**
 * Text still waiting on the observer is split ahead of time while the page is
 * idle after load, one block per idle moment and never while scrolling, so
 * no split lands mid-scroll (the gallery mosaic captions did). One block at a
 * time keeps the load-time freeze from coming back
 * (src/utils/CLAUDE.md).
 * The observer stays as the fallback for anything not reached yet.
 */
const IDLE_MIN_MS = 10
const SCROLL_QUIET_MS = 250
// N37: a wheel, touch or key press comes a frame before the first scroll event; a split there hitched the scroll start.
const SCROLL_INTENT_EVENTS = ['scroll', 'wheel', 'touchstart', 'touchmove', 'keydown'] as const
const idleQueue: Element[] = []
let idleStarted = false
let lastScroll = 0

const whenIdle = (callback: (deadline?: IdleDeadline) => void) =>
  'requestIdleCallback' in window ? requestIdleCallback(callback, { timeout: 2000 }) : setTimeout(callback, 200)

const splitNextWhenIdle = (deadline?: IdleDeadline) => {
  const quiet = performance.now() - lastScroll > SCROLL_QUIET_MS
  const roomy = !deadline || deadline.didTimeout || deadline.timeRemaining() >= IDLE_MIN_MS
  if (quiet && roomy) {
    // Skip anything already split, and anything not rendered (a closed dialog), which splits on first show or play.
    let next = idleQueue.shift()
    while (next && (!splitCallbacks.has(next) || !next.getClientRects().length)) next = idleQueue.shift()
    if (next) splitNow(next)
  }
  if (idleQueue.length) whenIdle(splitNextWhenIdle)
}

const queueIdleSplit = (element: Element) => {
  idleQueue.push(element)
  if (idleStarted) return
  idleStarted = true
  const noteScroll = () => (lastScroll = performance.now())
  SCROLL_INTENT_EVENTS.forEach((type) => window.addEventListener(type, noteScroll, { passive: true, capture: true }))
  const start = () => whenIdle(splitNextWhenIdle)
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}

/**
 * Splits the queued text that is in or near the first screen, all in one
 * pass (rects first, so no split interleaves with a measurement), and hands
 * the rest to one shared observer.
 */
const flushSplitQueue = () => {
  const queue = splitQueue
  splitQueue = []
  const viewport = window.innerHeight
  const near = queue.map(({ element }) => {
    const rect = element.getBoundingClientRect()
    // Off to the side (an inactive slide) counts as far away too.
    const onScreenAcross = rect.right > 0 && rect.left < window.innerWidth
    return (
      rect.height > 0 && onScreenAcross && rect.bottom > -viewport * SPLIT_AHEAD && rect.top < viewport * (1 + SPLIT_AHEAD)
    )
  })
  queue.forEach(({ element, split }, index) => {
    if (near[index]) {
      split()
      return
    }
    splitObserver ||= new IntersectionObserver(splitWhenNear, { rootMargin: `${SPLIT_AHEAD * 100}% 0px` })
    splitCallbacks.set(element, split)
    splitObserver.observe(element)
    queueIdleSplit(element)
  })
}

const scheduleSplit = (element: HTMLElement, split: () => void) => {
  if (!splitQueue.length) queueMicrotask(flushSplitQueue)
  splitQueue.push({ element, split })
}

const findTargets = (container: HTMLElement, exclude?: string) => {
  // Script headings write themselves in (scriptReveal), so they are never masked here, tagged or not.
  // Elements a variant hides (display: none) take no stagger slot: the Book menu's hidden figures and texts held its rows back by seconds (Stephen 18 Nov).
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(TARGET_SELECTOR)).filter(
    (candidate) =>
      !isScript(candidate) &&
      !(exclude && candidate.matches(exclude)) &&
      getComputedStyle(candidate).display !== 'none' &&
      !isEmptyText(candidate),
  )
  // A bare paragraph or heading passed as the container is its own target.
  if (!candidates.length && container.matches(TARGET_SELECTOR) && !isScript(container) && !isEmptyText(container)) return [container]
  return candidates.filter(
    (candidate) =>
      !candidates.some((other) => other !== candidate && other.contains(candidate)),
  )
}

const isText = (element: HTMLElement) =>
  element.dataset.lineMask === 'text' || TEXT_TAGS.has(element.tagName)

// An empty caption has nothing to reveal; splitting it wrapped the gallery number and showed a stray "1" (24 Dec).
const isEmptyText = (element: HTMLElement) => isText(element) && !element.textContent?.trim()

/**
 * Builds a paused, reversible reveal for `container`. The timeline is
 * rebuilt whenever SplitText re-splits (font swap, resize), keeping its
 * progress and the last requested direction.
 */
export const createLineMaskTimeline = (
  container: HTMLElement,
  speed = 1,
  exclude?: string,
): LineMaskTimeline => {
  const elements = findTargets(container, exclude)
  if (!elements.length || window.matchMedia(REDUCED_MOTION).matches) {
    return { play: () => undefined, reverse: () => undefined, reset: () => undefined }
  }

  const timeline = gsap.timeline({ paused: true })
  let direction: 'forward' | 'reverse' | null = null
  const parts: RevealPart[] = []

  const runDirection = () => {
    if (direction === 'forward') timeline.timeScale(speed).play()
    else if (direction === 'reverse') timeline.timeScale(REVERSE_SPEED).reverse()
  }

  let builtParts = 0
  let rebuildQueued = false
  const rebuild = () => {
    const splitParts = parts.filter((part) => part.kind === 'element' || part.split)
    // Keep the playhead through a re-split (same parts, so progress holds). A
    // part that joined late keeps the time instead, so what already played stays shown.
    const progress = timeline.progress()
    const time = timeline.time()
    const joined = splitParts.length !== builtParts
    builtParts = splitParts.length
    // Every word is measured before any tween writes: measuring inside each tween's start (a read after the
    // previous word's write) forced one page layout per word, a scroll hitch each time text split mid-scroll.
    const drops = new Map<HTMLElement, number>()
    splitParts.forEach((part) => {
      if (part.kind !== 'text') return
      part.lineWords.forEach((words, lineIndex) => {
        const line = part.lines[lineIndex]
        words.forEach((word) => drops.set(word, line ? extraDrop(word, line) : 0))
      })
    })
    // Real seconds whatever the speed, ending with the words so the timeline keeps its length.
    const underlineDelay = UNDERLINE_DELAY * speed
    const dropOf = (_index: number, word: HTMLElement) => drops.get(word) ?? 0
    timeline.clear()
    splitParts.forEach((part) => {
      const offset = parts.indexOf(part) * ELEMENT_STAGGER
      if (part.kind === 'text') {
        // The caption number rises first and every line of its words follows (N16, Omar 28 Nov; Stephen 3 Dec: "the text is still coming in first").
        const isIndex = (word: HTMLElement) => word.matches(CAPTION_INDEX_SELECTOR)
        const lead = part.lineWords.some((words) => words.some(isIndex)) ? INDEX_LEAD : 0
        part.lineWords.forEach((words, lineIndex) => {
          const start = offset + lineIndex * LINE_STAGGER
          const indexes = words.filter(isIndex)
          const rest = words.filter((word) => !isIndex(word))
          // Pixels only: the number's box is zero tall, so GSAP folded a mixed yPercent + y tween to nothing and the number popped in (Stephen 3 Dec).
          if (indexes.length) timeline.fromTo(indexes, { yPercent: 0, y: dropOf }, { ...SHOWN, y: 0 }, start)
          if (rest.length) timeline.fromTo(rest, { ...HIDDEN, y: dropOf }, WORD_SHOWN, start + lead)
          const underlines = part.lines[lineIndex].querySelectorAll<HTMLElement>(UNDERLINE_SELECTOR)
          if (underlines.length) {
            const shown = { ...UNDERLINE_SHOWN, duration: DURATION - underlineDelay }
            timeline.fromTo(underlines, UNDERLINE_HIDDEN, shown, start + lead + underlineDelay)
          }
        })
        return
      }
      timeline.fromTo(part.element, HIDDEN, SHOWN, offset)
    })
    if (joined) timeline.time(time)
    else timeline.progress(progress)
    runDirection()
  }

  /** Re-splits of many elements land together (a font loads); rebuild once per batch. */
  const queueRebuild = () => {
    if (rebuildQueued) return
    rebuildQueued = true
    queueMicrotask(() => {
      rebuildQueued = false
      rebuild()
    })
  }

  elements.forEach((element) => {
    if (isText(element)) {
      let splitStarted = false
      const part: TextPart = {
        kind: 'text',
        element,
        lineWords: [],
        lines: [],
        split: false,
        ensureSplit: () => {
          if (splitStarted) return
          splitStarted = true
          trackSplit(element, {
            type: 'lines,words',
            autoSplit: true,
            onSplit: (self) => {
              // Clip on the lines themselves, never `mask: 'lines'` (see the GSAP
              // module conventions, rule 7). The timeline is owned here, so
              // nothing is returned for SplitText to revert.
              const lines = self.lines ?? []
              // An empty paragraph splits into no lines, and GSAP warns about an empty target.
              if (lines.length) gsap.set(lines, { overflow: 'hidden' })
              const words = self.words ?? []
              part.lineWords = lines.map((line) => {
                // Inline spans ignore transforms; inline-block lets the number move with the words.
                const indexes = Array.from(line.querySelectorAll<HTMLElement>(CAPTION_INDEX_SELECTOR))
                if (indexes.length) gsap.set(indexes, { display: 'inline-block' })
                return [...indexes, ...words.filter((word) => line.contains(word))]
              })
              part.lines = lines as HTMLElement[]
              part.split = true
              queueRebuild()
            },
          })
        },
      }
      parts.push(part)
      scheduleSplit(element, part.ensureSplit)
      return
    }
    wrapInClip(element)
    parts.push({ kind: 'element', element })
  })
  // Element-only containers have nothing to wait for.
  if (parts.every((part) => part.kind === 'element')) rebuild()

  /** A reveal that is about to run needs its text split, whether or not it was near. */
  const ensureAllSplit = () => {
    parts.forEach((part) => {
      if (part.kind === 'text') part.ensureSplit()
    })
  }

  return {
    play: (onShown) => {
      if (direction === 'forward') return
      direction = 'forward'
      timeline.eventCallback('onComplete', onShown ?? null)
      ensureAllSplit()
      runDirection()
    },
    reverse: () => {
      if (direction === 'reverse') return
      direction = 'reverse'
      ensureAllSplit()
      runDirection()
    },
    reset: () => {
      direction = null
      // Split now, so text that was never shown starts hidden instead of jumping when it plays.
      ensureAllSplit()
      timeline.pause().progress(0)
    },
  }
}

/** One-shot reveal: `play()` runs the mask-in once; later calls do nothing. `speed` above 1 plays it faster. */
export const prepareLineMaskReveal = (container: HTMLElement, speed = 1) => {
  const reveal = createLineMaskTimeline(container, speed)
  let played = false
  return {
    play: () => {
      if (played) return
      played = true
      reveal.play()
    },
  }
}

/**
 * Puts a non-text element inside a block that clips it. A wrapper (not
 * overflow on the element itself) keeps a chamfered button's own shape
 * intact.
 */
const wrapInClip = (element: HTMLElement) => {
  const parent = element.parentElement
  if (!parent || parent.dataset.lineMaskClip !== undefined) return
  const clip = document.createElement('div')
  clip.dataset.lineMaskClip = ''
  const display = getComputedStyle(element).display
  clip.style.display = display.startsWith('inline') ? 'inline-block' : 'block'
  clip.style.overflow = 'hidden'
  // 1px of room on every side: overflow snaps its edge to whole pixels and shaved a chamfer button's right outline (3 Dec,
  // uneven buttons). Overflow, not clip-path, so a fixed child (the sticky CTA) is never clipped.
  clip.style.padding = '1px'
  clip.style.margin = '-1px'
  parent.insertBefore(clip, element)
  clip.appendChild(element)
}
