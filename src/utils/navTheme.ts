/**
 * Nav Theme
 *
 * The fixed Site Nav is cream (light text) for photos and dark sections.
 * Over light sections it switches to the dark text colour, and while a
 * section edge passes under the bar the switch happens exactly at that edge
 * (half light, half dark), in both scroll directions. Ported from the NGA
 * project (feedback F01).
 *
 * Technique: a fixed overlay holding a dark-coloured clone of the nav bar
 * sits over the real bar. A `mask-image` gradient, recomputed every
 * animation frame, reveals the clone only where the bar overlaps a light
 * background. The clone is aria-hidden, inert and ignores pointer events,
 * so the real nav keeps every click and keyboard interaction.
 *
 * Light areas are found automatically, so no Designer attributes are
 * needed:
 *   - a `section` whose background colour is light (luminance > 0.5)
 *     counts as light; one with a dark background counts as dark. A
 *     transparent section takes the colour of its nearest opaque ancestor
 *     (in the end the body);
 *   - a figure, video or loose image (not inside a figure, at least 120px,
 *     not an SVG) that reaches both page gutters counts as dark across the
 *     whole bar (a photo keeps the cream nav), using its visible clip-path area.
 *     Map artwork (any class containing "map") is not a photo;
 *   - any other photo (a split half, a card, a 2/3-width timeline photo)
 *     keeps the cream nav across its own width only, stretched to the bar
 *     edge when it starts in the gutter so the menu icon is never split (N42) (Stephen, 26 Nov: all photos white;
 *     replaces the P-E3 tone sampling);
 *   - except that over a light strip of a photo (median luminance above 0.25
 *     behind each nav item, read from a small tone grid of the picture and
 *     darkened by any see-through overlay on it) each nav item keeps the dark
 *     nav, judged by the strip right behind it; every item is one colour and
 *     goes wholly with whichever side of a photo edge covers most of it
 *     (Stephen, 30 Nov: "dark where light"; overrides his 26 Nov "all photos
 *     white");
 *   - `[data-header-theme="dark"]` forces the dark nav over an element and
 *     `[data-header-theme="white"]` forces the cream nav (NGA contract).
 * Darker areas are subtracted from lighter ones.
 *
 * When the header uses the Dark variant (dark text, as on /contact) the
 * roles swap (F51): the clone is cream and shows wherever the dark clone
 * would not, so the nav still turns cream over dark sections and photos. The
 * clone hides while the full-screen menu is open (`is-nav-open`) and snaps
 * back with a fresh mask when it closes, so it never flashes.
 */

const HEADER_SELECTOR = '[data-nav="header"]'
const BAR_SELECTOR = '.site-nav_bar'
const DARK_COLOR = 'var(--_primitives---colors--neutral-darkest, #262118)'
const LIGHT_COLOR = 'var(--_primitives---colors--neutral-lightest, #f4efdf)'
const OPEN_CLASS = 'is-nav-open'
const LIGHT_LUMINANCE = 0.5
/** A photo edge this close to the viewport edge (the page gutter) counts as touching it. */
const GUTTER_SNAP = 48
// Loose images (the scattered timeline photos) count too; icons are filtered by size and SVG.
const PHOTO_SELECTOR = 'figure, video, img:not(figure img)'
const LOOSE_IMAGE_MIN_SIZE = 120
const NOT_PHOTO_SELECTOR = '[class*="map"], [class*="map"] *'
/**
 * A photo strip brighter than this behind a nav group turns that group dark (Stephen, 30 Nov: "dark where light").
 * Cream text drops below 3:1 contrast above 0.25 (dark text there is about 4.6:1); the lower leave limit stops the colour flickering at the edge.
 */
const LIGHT_STRIP_ENTER = 0.25
const LIGHT_STRIP_LEAVE = 0.2
const GRID_COLUMNS = 48
const GRID_MAX_ROWS = 160
const SAMPLE_STEP = 6
/** The strip judged behind a nav group reaches this far above and below its text, so one detail never flips it. */
const STRIP_PADDING = 24
/** How long the mask keeps updating after the last scroll, input or animation start (ms); covers the 3s tab move. */
const ACTIVE_TAIL_MS = 3500
const WAKE_EVENTS = ['scroll', 'wheel', 'touchmove', 'keydown', 'pointerover', 'pointerdown', 'click'] as const
/**
 * An area whose cached band is further than this from the bar (in viewport
 * heights) is skipped without reading its rect. The margin covers reveal
 * transforms; anything pinned, sticky or fixed is always read live.
 */
const BAND_MARGIN = 1

interface Interval {
  start: number
  end: number
}

/** A narrow dark photo under the bar: the columns it spans and its vertical interval. */
interface DarkBlock {
  left: number
  right: number
  interval: Interval
}

type Rgba = { red: number; green: number; blue: number; alpha: number }

export const navTheme = () => {
  const header = document.querySelector<HTMLElement>(HEADER_SELECTOR)
  const bar = header?.querySelector<HTMLElement>(BAR_SELECTOR)
  if (!header || !bar) return
  // Dark variant: the clone is cream and fills the complement of the light areas.
  const darkBase = isDarkColor(getComputedStyle(header).color)

  const overlay = document.createElement('div')
  overlay.setAttribute('aria-hidden', 'true')
  overlay.inert = true
  Object.assign(overlay.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    right: '0',
    zIndex: '101',
    pointerEvents: 'none',
    color: darkBase ? LIGHT_COLOR : DARK_COLOR,
  })
  document.body.appendChild(overlay)

  const buildClone = () => {
    const clone = bar.cloneNode(true) as HTMLElement
    // The bar carries the inverse mask (F59); a clone that copied it would hide exactly where it should show.
    clearMask(clone)
    clone.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'))
    clone.querySelectorAll('[data-nav], [data-nav-mode]').forEach((element) => {
      element.removeAttribute('data-nav')
      element.removeAttribute('data-nav-mode')
    })
    clone.querySelectorAll<HTMLElement>('a, button, [tabindex], [role="button"]').forEach(
      (element) => element.setAttribute('tabindex', '-1'),
    )
    overlay.replaceChildren(clone)
  }
  buildClone()

  // Mirror state changes on the real bar (for example the day/night mode).
  new MutationObserver(() => {
    buildClone()
    lastGradient = ''
    wake()
  }).observe(bar, { attributes: true, attributeFilter: ['class'], subtree: true })

  let lightAreas: HTMLElement[] = []
  let darkAreas: HTMLElement[] = []
  let photos: Array<{ element: HTMLElement; clipHost: HTMLElement | null; overflowHosts: HTMLElement[] }> = []

  const classifyAreas = () => {
    lightAreas = []
    darkAreas = []
    document.querySelectorAll<HTMLElement>('section, [data-header-theme]').forEach((element) => {
      if (header.contains(element)) return
      const forced = element.dataset.headerTheme
      if (forced === 'dark') return void lightAreas.push(element)
      if (forced === 'white') return void darkAreas.push(element)
      const background = effectiveBackground(element)
      if (!background) return
      if (luminance(background) > LIGHT_LUMINANCE) lightAreas.push(element)
      else darkAreas.push(element)
    })
    photos = Array.from(document.querySelectorAll<HTMLElement>(PHOTO_SELECTOR))
      .filter(
        (element) =>
          !header.contains(element) &&
          !overlay.contains(element) &&
          !element.matches(NOT_PHOTO_SELECTOR) &&
          !(element instanceof HTMLImageElement && /\.svg(\?|$)/i.test(element.currentSrc || element.src)),
      )
      .map((element) => ({ element, clipHost: findClipHost(element), overflowHosts: findOverflowHosts(element) }))
    photos.forEach(({ element }) => tints.set(element, findTint(element)))
    measureBands()
  }
  // Each area's document band at the last measure; null means it moves with the viewport (pinned, sticky, fixed).
  const bands = new Map<HTMLElement, Interval | null>()
  const measureBands = () => {
    bands.clear()
    const liveCache = new Map<Element, boolean>()
    const movesWithViewport = (element: Element | null): boolean => {
      if (!element || element === document.body) return false
      const cached = liveCache.get(element)
      if (cached !== undefined) return cached
      const position = getComputedStyle(element).position
      const live =
        position === 'fixed' || position === 'sticky' || element.classList.contains('pin-spacer') || movesWithViewport(element.parentElement)
      liveCache.set(element, live)
      return live
    }
    const scrollY = window.scrollY
    ;[...lightAreas, ...darkAreas, ...photos.map(({ element }) => element)].forEach((element) => {
      if (movesWithViewport(element)) return void bands.set(element, null)
      const rect = element.getBoundingClientRect()
      // Not laid out yet (a closed tab, a hidden slide): it could appear anywhere, so keep reading it live.
      bands.set(element, rect.height ? { start: rect.top + scrollY, end: rect.bottom + scrollY } : null)
    })
  }
  /** False only for an area whose cached band is well clear of the bar, so its rect is not read this frame. */
  const mayBeUnderBar = (element: HTMLElement) => {
    const band = bands.get(element)
    if (!band) return true
    const margin = window.innerHeight * BAND_MARGIN
    const scrollY = window.scrollY
    return band.end > scrollY - margin && band.start < scrollY + navHeight + margin
  }

  classifyAreas()

  let navHeight = bar.offsetHeight
  // The bar's visible items (menu, day/night, logo, Book now; on phones the icons). Each takes one colour, judged by
  // the photo strip right behind it, so no item is ever split or mixed (Stephen, 30 Nov). Wrappers with no box are entered.
  let targets: DOMRect[] = []
  const measureTargets = () => {
    // Down to the controls and text themselves: a group box (the right-hand group is 430px wide around a 100px
    // "Book now") would judge the wrong part of the photo.
    const isItem = (element: Element) =>
      element.matches('a, button, [role="button"], svg, img') ||
      !Array.from(element.children).some((child) => child.getBoundingClientRect().width > 0)
    const collect = (element: Element): DOMRect[] =>
      Array.from(element.children).flatMap((child) => {
        const rect = child.getBoundingClientRect()
        if (!rect.width || !rect.height) return collect(child)
        return isItem(child) ? [rect] : collect(child)
      })
    targets = collect(bar)
  }
  measureTargets()
  let lastGradient = ''
  const bandInterval = (top: number, bottom: number): Interval | null => {
    const start = Math.max(0, Math.min(top, navHeight))
    const end = Math.max(0, Math.min(bottom, navHeight))
    return end > start ? { start, end } : null
  }

  const updateMask = () => {
    if (header.classList.contains(OPEN_CLASS)) return

    const light: Interval[] = []
    lightAreas.forEach((element) => {
      if (!mayBeUnderBar(element)) return
      const rect = element.getBoundingClientRect()
      const interval = bandInterval(rect.top, rect.bottom)
      if (interval) light.push(interval)
    })

    const dark: Interval[] = []
    darkAreas.forEach((element) => {
      if (!mayBeUnderBar(element)) return
      const rect = element.getBoundingClientRect()
      const interval = bandInterval(rect.top, rect.bottom)
      if (interval) dark.push(interval)
    })
    const barWidth = overlay.clientWidth
    const darkBlocks: DarkBlock[] = []
    // Light patches of photos: the dark nav shows there even over a dark section behind the photo (the /rooms quiz).
    const lightBlocks: DarkBlock[] = []
    photos.forEach(({ element, clipHost, overflowHosts }) => {
      if (!mayBeUnderBar(element)) return
      const rect = element.getBoundingClientRect()
      if (element instanceof HTMLImageElement && Math.min(rect.width, rect.height) < LOOSE_IMAGE_MIN_SIZE) return
      if (rect.top > navHeight || rect.bottom < 0) return
      let { top, bottom, left: photoLeft, right: photoRight } = rect
      // N40: a photo cut off by an overflow-hidden ancestor (the /gallery and /arts canvas, sliders) only counts where it shows.
      for (const host of overflowHosts) {
        const hostRect = host.getBoundingClientRect()
        top = Math.max(top, hostRect.top)
        bottom = Math.min(bottom, hostRect.bottom)
        photoLeft = Math.max(photoLeft, hostRect.left)
        photoRight = Math.min(photoRight, hostRect.right)
      }
      // The clip-path narrows the sides too: the /arts venue card grows from an inset frame, so it is not edge to edge yet.
      if (clipHost) {
        const clipped = visibleRange(clipHost, clipHost.getBoundingClientRect())
        if (!clipped) return
        top = Math.max(top, clipped.top)
        bottom = Math.min(bottom, clipped.bottom)
        photoLeft = Math.max(photoLeft, clipped.left)
        photoRight = Math.min(photoRight, clipped.right)
      }
      if (photoRight <= photoLeft || !isShown(element)) return
      // N42: only a photo reaching both gutters covers the whole bar; a 2/3-width photo left "book now" cream on cream.
      if (photoLeft <= GUTTER_SNAP) photoLeft = 0
      if (photoRight >= barWidth - GUTTER_SNAP) photoRight = barWidth
      const wide = photoLeft === 0 && photoRight === barWidth
      const interval = bandInterval(top, bottom)
      if (!interval) return
      // Whole pixels, so neighbouring columns never leave a seam.
      let left = Math.max(0, Math.round(photoLeft))
      let right = Math.min(barWidth, Math.round(photoRight))
      // At a photo's side edge an item goes wholly with whichever side covers most of it, so it is never split.
      targets.forEach((target) => {
        const itemLeft = Math.round(target.left)
        const itemRight = Math.round(target.right)
        const overlap = Math.min(right, itemRight) - Math.max(left, itemLeft)
        if (overlap <= 0 || (itemLeft >= left && itemRight <= right)) return
        if (overlap * 2 >= itemRight - itemLeft) {
          left = Math.min(left, itemLeft)
          right = Math.max(right, itemRight)
        } else if (itemLeft < left) left = itemRight
        else right = itemLeft
      })
      if (right <= left) return
      // Each item over a light strip of the photo keeps the dark nav (Stephen, 30 Nov: "dark where light").
      const lightCuts = targets.flatMap((target, index) => {
        const start = Math.max(left, Math.round(target.left))
        const end = Math.min(right, Math.round(target.right))
        if (end <= start) return []
        const covered = interval.start <= target.top + 1 && interval.end >= target.bottom - 1
        const rows = { start: Math.max(interval.start, target.top - STRIP_PADDING), end: Math.min(interval.end, target.bottom + STRIP_PADDING) }
        return isLightBehindNav(element, index, { start, end }, rows, covered, () => wake()) ? [{ start, end }] : []
      })
      if (wide && !lightCuts.length) {
        dark.push(interval)
        return
      }
      subtractIntervals([{ start: left, end: right }], lightCuts).forEach(({ start, end }) => darkBlocks.push({ left: start, right: end, interval }))
      lightCuts.forEach(({ start, end }) => lightBlocks.push({ left: start, right: end, interval }))
    })

    // One column per stretch between photo edges; a single full-width column when no narrow photo is under the bar.
    const edges = [...new Set([0, barWidth, ...[...darkBlocks, ...lightBlocks].flatMap(({ left, right }) => [left, right])])].sort(
      (first, second) => first - second,
    )
    const fullBar = [{ start: 0, end: navHeight }]
    const columns = edges.slice(1).map((right, index) => {
      const left = edges[index]
      const blocks = darkBlocks.filter((block) => block.left <= left && block.right >= right)
      const patches = lightBlocks.filter((block) => block.left <= left && block.right >= right).map(({ interval }) => interval)
      const lightVisible = [...subtractIntervals(light, [...dark, ...blocks.map(({ interval }) => interval)]), ...patches]
      const shown = darkBase ? subtractIntervals(fullBar, lightVisible) : lightVisible
      return { left, right, shown }
    })
    const mask = (inverse: boolean) =>
      columns
        .map(({ left, right, shown }) => {
          const gradient = buildMaskGradient(inverse ? subtractIntervals(fullBar, shown) : shown, navHeight)
          return `${gradient} ${left}px 0 / ${right - left}px 100% no-repeat`
        })
        .join(', ')
    const overlayMask = mask(false)
    if (overlayMask === lastGradient) return
    lastGradient = overlayMask
    setMask(overlay, overlayMask)
    // F59: hide the real bar where the clone shows, so its antialiased edges
    // never peek out around the clone as a faint outline.
    setMask(bar, mask(true))
  }

  // Hide the clone while the full-screen menu is open; on close, recompute
  // the mask before showing it again so its first frame is correct.
  new MutationObserver(() => {
    if (header.classList.contains(OPEN_CLASS)) {
      overlay.style.visibility = 'hidden'
      clearMask(bar)
      return
    }
    lastGradient = ''
    updateMask()
    overlay.style.visibility = ''
  }).observe(header, { attributes: true, attributeFilter: ['class'] })

  updateMask()

  // Only while something can move under the bar: a perpetual rAF loop that reads layout fights Lenis for the main
  // thread (docs/solutions/integration-issues/lenis-main-thread-jitter-2026-11-27.md). Every scroll, input or
  // animation start wakes it; it runs on for ACTIVE_TAIL_MS so eased reveals and tab moves (up to 3s) finish
  // with a correct mask, then stops until the next wake.
  let activeUntil = 0
  let running = false
  const tick = () => {
    updateMask()
    if (performance.now() < activeUntil) requestAnimationFrame(tick)
    else running = false
  }
  const wake = () => {
    activeUntil = performance.now() + ACTIVE_TAIL_MS
    if (running) return
    running = true
    requestAnimationFrame(tick)
  }
  wake()
  WAKE_EVENTS.forEach((type) => window.addEventListener(type, wake, { passive: true, capture: true }))

  // Cached document bands, refreshed whenever ScrollTrigger re-measures the page.
  ScrollTrigger.addEventListener('refresh', () => {
    measureBands()
    lastGradient = ''
    wake()
  })

  window.addEventListener(
    'resize',
    () => {
      navHeight = bar.offsetHeight
      classifyAreas()
      measureTargets()
      lastGradient = ''
      wake()
    },
    { passive: true },
  )
  // Content can change size or appear after load (CMS, Finsweet).
  window.addEventListener(
    'load',
    () => {
      classifyAreas()
      wake()
    },
    { once: true },
  )
}

const setMask = (element: HTMLElement, mask: string) => {
  element.style.setProperty('-webkit-mask', mask)
  element.style.setProperty('mask', mask)
}

const clearMask = (element: HTMLElement) => {
  element.style.removeProperty('-webkit-mask')
  element.style.removeProperty('mask')
}

/** Stacked tabs and hover images are in the layout but not on show. */
const isShown = (element: HTMLElement) =>
  element.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) ?? true

/** A picture's luminance on a small grid, row by row; NaN where it is see-through. */
interface ToneGrid {
  columns: number
  rows: number
  tones: Float32Array
}

const toneGrids = new Map<string, ToneGrid | null>()
const lightStrips = new WeakMap<HTMLElement, boolean[]>()
/** A see-through colour layer over a photo (a hero's dark overlay), as its luminance and opacity. */
const tints = new WeakMap<HTMLElement, { tone: number; alpha: number } | null>()

/** The picture's tone grid once loaded; null while loading, unreadable, or a video (the nav then stays cream). */
const photoTones = (element: HTMLElement, onRead: () => void): { grid: ToneGrid; image: HTMLImageElement } | null => {
  // A frame can stack several pictures (the /rooms quiz); read the one on show.
  const images = element instanceof HTMLImageElement ? [element] : Array.from(element.querySelectorAll('img'))
  const image = images.find((candidate) => isShown(candidate)) ?? images[0]
  if (!image) return null
  // The smallest srcset file is enough to read tones.
  const source = image.srcset.split(/\s+[\d.]+[wx]/)[0].trim() || image.currentSrc || image.src
  if (!source) return null
  if (!toneGrids.has(source)) {
    toneGrids.set(source, null)
    const sample = new Image()
    sample.crossOrigin = 'anonymous' // pixels are only readable over CORS, which Webflow's CDN allows
    sample.onload = () => {
      const columns = GRID_COLUMNS
      const rows = Math.max(1, Math.min(GRID_MAX_ROWS, Math.round((columns * sample.naturalHeight) / sample.naturalWidth)))
      const canvas = document.createElement('canvas')
      canvas.width = columns
      canvas.height = rows
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) return
      context.drawImage(sample, 0, 0, columns, rows)
      const { data } = context.getImageData(0, 0, columns, rows)
      const tones = new Float32Array(columns * rows)
      for (let cell = 0; cell < tones.length; cell++) {
        const pixel = cell * 4
        tones[cell] =
          data[pixel + 3] >= 128 ? luminance({ red: data[pixel], green: data[pixel + 1], blue: data[pixel + 2], alpha: 1 }) : NaN
      }
      toneGrids.set(source, { columns, rows, tones })
      onRead()
    }
    sample.src = source
  }
  const grid = toneGrids.get(source)
  return grid ? { grid, image } : null
}

/**
 * Whether the photo is light in the strip behind one nav group (columns and
 * rows already narrowed to the photo; covered when the photo spans the
 * group's full height). Reads the tone grid through the image's object-fit,
 * so it follows the strip under the bar as the page scrolls.
 */
const isLightBehindNav = (element: HTMLElement, key: number, columns: Interval, rows: Interval, covered: boolean, onRead: () => void) => {
  const tones = photoTones(element, onRead)
  if (!tones) return false
  const { grid, image } = tones
  const states = lightStrips.get(element) ?? []
  lightStrips.set(element, states)
  const last = states[key] ?? false
  // An item changes colour only while the photo covers it fully; at a photo edge it keeps the last one, so passing edges never flash.
  if (!covered) return last

  const rect = image.getBoundingClientRect()
  const style = getComputedStyle(image)
  const naturalWidth = image.naturalWidth || grid.columns
  const naturalHeight = image.naturalHeight || grid.rows
  let scaleX = rect.width / naturalWidth
  let scaleY = rect.height / naturalHeight
  if (style.objectFit === 'cover') scaleX = scaleY = Math.max(scaleX, scaleY)
  else if (style.objectFit === 'contain') scaleX = scaleY = Math.min(scaleX, scaleY)
  else if (style.objectFit === 'none') scaleX = scaleY = 1
  const drawnWidth = naturalWidth * scaleX
  const drawnHeight = naturalHeight * scaleY
  const [positionX, positionY = positionX] = style.objectPosition.split(/\s+(?![^(]*\))/)
  const originX = rect.left + resolveLength(positionX, rect.width - drawnWidth)
  const originY = rect.top + resolveLength(positionY, rect.height - drawnHeight)

  const samples: number[] = []
  for (let y = rows.start + SAMPLE_STEP / 2; y < rows.end; y += SAMPLE_STEP) {
    const row = Math.floor(((y - originY) / drawnHeight) * grid.rows)
    if (row < 0 || row >= grid.rows) continue
    for (let x = columns.start + SAMPLE_STEP / 2; x < columns.end; x += SAMPLE_STEP) {
      const column = Math.floor(((x - originX) / drawnWidth) * grid.columns)
      if (column < 0 || column >= grid.columns) continue
      const tone = grid.tones[row * grid.columns + column]
      if (!Number.isNaN(tone)) samples.push(tone)
    }
  }
  // The strip is outside the drawn picture: keep the last colour.
  if (!samples.length) return last
  samples.sort((first, second) => first - second)
  let median = samples[Math.floor(samples.length / 2)]
  // What the eye sees is the photo under its tint.
  const tint = tints.get(element)
  if (tint) median = median * (1 - tint.alpha) + tint.tone * tint.alpha
  const light = median > (last ? LIGHT_STRIP_LEAVE : LIGHT_STRIP_ENTER)
  states[key] = light
  return light
}

/** A see-through colour layer laid over the photo by a child of it, a sibling, or a sibling of its wrapper (a hero overlay), if any. */
const findTint = (element: HTMLElement) => {
  const photo = element.getBoundingClientRect()
  for (const host of [element, element.parentElement, element.parentElement?.parentElement]) {
    for (const layer of Array.from(host?.children ?? [])) {
      if (layer === element || layer.contains(element) || !(layer instanceof HTMLElement)) continue
      const color = parseColor(getComputedStyle(layer).backgroundColor)
      if (!color || color.alpha <= 0.05 || color.alpha >= 0.95) continue
      const rect = layer.getBoundingClientRect()
      const covers = rect.left <= photo.left + 1 && rect.right >= photo.right - 1 && rect.top <= photo.top + 1 && rect.bottom >= photo.bottom - 1
      if (covers) return { tone: luminance(color), alpha: color.alpha }
    }
  }
  return null
}

/** The first opaque background colour on the element or its ancestors. */
const effectiveBackground = (element: HTMLElement): Rgba | null => {
  let node: HTMLElement | null = element
  while (node) {
    const color = parseColor(getComputedStyle(node).backgroundColor)
    if (color && color.alpha >= 0.5) return color
    node = node.parentElement
  }
  return null
}

/** The element itself or its nearest ancestor that has a clip-path. */
const findClipHost = (element: HTMLElement): HTMLElement | null => {
  let node: HTMLElement | null = element
  while (node && node !== document.body) {
    if (getComputedStyle(node).clipPath !== 'none') return node
    node = node.parentElement
  }
  return null
}

/** Ancestors that cut off what overflows them (overflow other than visible), below the body. */
const findOverflowHosts = (element: HTMLElement): HTMLElement[] => {
  const hosts: HTMLElement[] = []
  let node = element.parentElement
  while (node && node !== document.body) {
    if (getComputedStyle(node).overflow !== 'visible') hosts.push(node)
    node = node.parentElement
  }
  return hosts
}

/**
 * The element's visible area in viewport coordinates, narrowed by an
 * `inset()` or `polygon()` clip-path (as used by the mask reveals).
 */
const visibleRange = (element: HTMLElement, rect: DOMRect) => {
  const full = { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
  const clipPath = getComputedStyle(element).clipPath
  if (!clipPath || clipPath === 'none') return full

  const inset = clipPath.match(/^inset\((.*)\)$/)?.[1]?.split(/\s+round\s+/)[0]
  if (inset) {
    const [top = '0', right = top, bottom = top, left = right] = inset.split(/\s+(?![^(]*\))/)
    return {
      top: rect.top + resolveLength(top, rect.height),
      bottom: rect.bottom - resolveLength(bottom, rect.height),
      left: rect.left + resolveLength(left, rect.width),
      right: rect.right - resolveLength(right, rect.width),
    }
  }

  const polygon = clipPath.match(/^polygon\((.*)\)$/)?.[1]
  if (polygon) {
    const points = polygon.split(',').map((point) => point.trim().split(/\s+(?![^(]*\))/))
    if (!points.length) return null
    const xs = points.map(([x]) => resolveLength(x, rect.width))
    const ys = points.map(([, y]) => resolveLength(y, rect.height))
    return { top: rect.top + Math.min(...ys), bottom: rect.top + Math.max(...ys), left: rect.left + Math.min(...xs), right: rect.left + Math.max(...xs) }
  }

  return full
}

/** Resolves `12px`, `50%` and `calc(100% - 12px)` against a length. */
const resolveLength = (value: string | undefined, length: number) => {
  if (!value) return 0
  // D1: a mask finishing its open writes tiny values in exponent form (7.5e-05px); missing them flashed the nav for a frame.
  const calc = value.match(/^calc\(\s*100%\s*-\s*([\d.eE+-]+)px\s*\)$/)
  if (calc) return length - parseFloat(calc[1])
  if (value.endsWith('%')) return (parseFloat(value) / 100) * length
  return parseFloat(value) || 0
}

const subtractIntervals = (bases: Interval[], cuts: Interval[]): Interval[] => {
  if (!cuts.length) return bases
  const result: Interval[] = []
  bases.forEach((base) => {
    let segments = [base]
    cuts.forEach((cut) => {
      const next: Interval[] = []
      segments.forEach((segment) => {
        if (cut.end <= segment.start || cut.start >= segment.end) {
          next.push(segment)
          return
        }
        if (cut.start > segment.start) next.push({ start: segment.start, end: cut.start })
        if (cut.end < segment.end) next.push({ start: cut.end, end: segment.end })
      })
      segments = next
    })
    result.push(...segments)
  })
  return result
}

const buildMaskGradient = (intervals: Interval[], navHeight: number) => {
  if (!intervals.length) return 'linear-gradient(transparent, transparent)'

  const sorted = [...intervals].sort((first, second) => first.start - second.start)
  const stops: string[] = []
  let cursor = 0
  sorted.forEach(({ start, end }) => {
    if (start > cursor) stops.push(`transparent ${cursor}px`, `transparent ${start}px`)
    stops.push(`black ${Math.max(start, cursor)}px`, `black ${end}px`)
    cursor = Math.max(cursor, end)
  })
  if (cursor < navHeight) stops.push(`transparent ${cursor}px`, `transparent ${navHeight}px`)
  return `linear-gradient(to bottom, ${stops.join(', ')})`
}

const parseColor = (value: string): Rgba | null => {
  const match = value.match(/rgba?\(([^)]+)\)/)
  if (!match) return null
  const [red, green, blue, alpha = 1] = match[1]
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number)
  return { red, green, blue, alpha }
}

const luminance = ({ red, green, blue }: Rgba) => {
  const channel = (value: number) => {
    const normalised = value / 255
    return normalised <= 0.03928 ? normalised / 12.92 : ((normalised + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

const isDarkColor = (value: string) => {
  const color = parseColor(value)
  return color ? luminance(color) <= LIGHT_LUMINANCE : false
}
