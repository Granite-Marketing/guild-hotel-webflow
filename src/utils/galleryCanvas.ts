/**
 * Gallery canvas: the /gallery and /arts photo grids become a 100vh window
 * onto a larger board of photos that the visitor drags and zooms (CONCEPTS.md
 * "Gallery canvas"). Rules: docs/reference/runtime-modules.md
 *
 * DOM contract (see docs/reference/runtime-modules.md):
 *   - Root:     `[data-gallery-canvas]` on the section (also `[data-gallery-filter]`)
 *   - Items:    `[data-gallery-filter-item]`; their common parent is the board,
 *               and the board's parent is the window (works for the static
 *               /gallery grid and the /arts Collection List alike)
 *   - Zoom:     `[data-gallery-canvas-zoom="out|reset|in"]` links; out and in
 *               show as minus and plus icons (CSS), the reset link reads
 *               "Zoom" and resets to Normal, and out/in get aria-disabled at the ends
 *   - Enter:    `[data-gallery-canvas-enter]` link ("Tap to enter gallery")
 *   - Exit:     `[data-gallery-canvas-exit]` link
 *   - Hint:     `[data-gallery-canvas-hint]` optional "click / drag" label
 *               (NEW-05), a sibling of the window so it never pans with the
 *               board. Mouse only; takes no pointer events and fades out for
 *               the page visit at the first drag, photo click, zoom or arrow key.
 *               No `data-reveal` on it: the reveal would show it again.
 *   - Room:     the fixed nav (`[data-nav="header"] .site-nav_bar`) and the
 *               `.gallery-all_controls` and `.gallery-all_tags-wrapper` bars are
 *               measured so the first and last rows can rest clear of them (V28)
 * Photos are moved into a fresh mixed order on every visit, no category more
 * than three in a row, before layout and before galleryLightbox reads them (V27).
 * Layout and window styles live in docs/reference/site-head/gallery-canvas.css.
 *
 * Mouse: drag pans with inertia; the wheel always scrolls the page. Zoom is
 * the three buttons only (wheel and pinch zoom were dropped as too fiddly).
 * Touch (Figma 19 Nov): the root gets `is-gated` and the board stays still so
 * a swipe scrolls the page. Tapping the window or the enter pill adds
 * `is-entered`: the window fills the screen, page scroll stops and a finger
 * drags the board; Exit or Escape returns to the page. Rows are brick rows of
 * a fixed height with each photo at its natural aspect ratio, centred, never
 * stretched; photos are never repeated.
 */

import { sharesCategory } from '$utils/galleryFilter'
import { smoothScroll } from '$utils/smoothScroll'

// V29: wide, overview, normal, close up. Rows are packed for the overview (#661),
// so the wide step only shows more of the same board.
const ZOOM_STEPS = [0.33, 0.5, 1, 1.6]
const ZOOM_LABELS = ['wide', 'overview', 'normal', 'close up']
const OVERVIEW_STEP = 1
const NORMAL_STEP = 2
const HIDDEN_CLASS = 'hide'
const GATED_CLASS = 'is-gated'
const ENTERED_CLASS = 'is-entered'
const FALLBACK_ASPECT = 4 / 3
const DRAG_CLICK_DISTANCE = 4
const DRAG_CLICK_WINDOW_MS = 300
const KEY_PAN_RATIO = 0.4

const rowMetrics = () => {
  const width = window.innerWidth
  // minWidthRatio: the board is never narrower than this many window widths,
  // so there is always something to drag sideways; phones need more because a
  // row there holds only one or two photos per screen.
  if (width >= 992) return { rowHeight: 414, gap: 24, minWidthRatio: 1.5 }
  if (width >= 768) return { rowHeight: 320, gap: 24, minWidthRatio: 1.5 }
  return { rowHeight: 224, gap: 12, minWidthRatio: 2.5 }
}

const imageAspect = (item: HTMLElement) => {
  const image = item.querySelector<HTMLImageElement>('img')
  if (!image) return FALLBACK_ASPECT
  if (image.complete && image.naturalWidth && image.naturalHeight) {
    return image.naturalWidth / image.naturalHeight
  }
  const width = Number(image.getAttribute('width'))
  const height = Number(image.getAttribute('height'))
  return width && height ? width / height : FALLBACK_ASPECT
}

// Brick rows of photo indexes in reading order: close a row where it lands
// nearest the target width. A lone photo looks stranded, so it joins its
// neighbour, or takes the previous row's last photo, whichever stays within
// maxWidth (taking can leave that row alone, which is then rebalanced in turn).
// When neither fits, the photo stays alone: the overview fitting the window
// wins over the look. Rows are not stretched, so a row may end up wider or
// narrower than the others, but a row only passes maxWidth when one photo
// alone is wider than it.
const packRows = (naturalWidths: number[], gap: number, targetWidth: number, maxWidth = Infinity) => {
  const rows: number[][] = [[]]
  let rowWidth = 0
  naturalWidths.forEach((width, index) => {
    const currentRow = rows[rows.length - 1]
    const withItem = rowWidth + (currentRow.length ? gap : 0) + width
    const overshoots = withItem - targetWidth > targetWidth - rowWidth || withItem > maxWidth
    if (currentRow.length && overshoots) {
      rows.push([index])
      rowWidth = width
    } else {
      currentRow.push(index)
      rowWidth = withItem
    }
  })
  const widthOf = (row: number[]) =>
    row.reduce((total, index) => total + naturalWidths[index], 0) + gap * (row.length - 1)
  for (let index = rows.length - 1; index >= 0 && rows.length > 1; index -= 1) {
    if (rows[index].length !== 1) continue
    const lone = rows[index]
    if (index > 0) {
      const previous = rows[index - 1]
      const borrowed = previous[previous.length - 1]
      if (previous.length >= 3 && widthOf([borrowed, ...lone]) <= maxWidth) lone.unshift(previous.pop()!)
      else if (widthOf([...previous, ...lone]) <= maxWidth) previous.push(...rows.splice(index, 1)[0])
      else if (previous.length >= 2 && widthOf([borrowed, ...lone]) <= maxWidth) lone.unshift(previous.pop()!)
    } else {
      const next = rows[1]
      if (widthOf([...lone, ...next]) <= maxWidth) next.unshift(...rows.splice(0, 1)[0])
      else if (next.length >= 3 && widthOf([...lone, next[0]]) <= maxWidth) lone.push(next.shift()!)
    }
  }
  return rows
}

// V27: a fresh mixed order on every visit, with no category more than
// MAX_CATEGORY_RUN photos in a row. Each pick is random among the photos left,
// skipping the category that has just run MAX_CATEGORY_RUN times; a run can
// still form at the very end when one category is all that is left, so a few
// attempts are made and the one with the shortest longest run wins.
const MAX_CATEGORY_RUN = 3
const SHUFFLE_ATTEMPTS = 12

const sameRun = (a: HTMLElement, b: HTMLElement) =>
  sharesCategory(a.getAttribute('data-gallery-filter-item'), b.getAttribute('data-gallery-filter-item'))

const longestRun = (order: HTMLElement[]) => {
  let longest = 0
  let run = 0
  order.forEach((item, index) => {
    run = index > 0 && sameRun(order[index - 1], item) ? run + 1 : 1
    longest = Math.max(longest, run)
  })
  return longest
}

const randomOrder = (items: HTMLElement[]) => {
  const remaining = [...items]
  const order: HTMLElement[] = []
  let previous: HTMLElement | null = null
  let runLength = 0
  while (remaining.length) {
    const last = previous
    const allowed = last && runLength >= MAX_CATEGORY_RUN
      ? remaining.filter((item) => !sameRun(last, item))
      : remaining
    const pool: HTMLElement[] = allowed.length ? allowed : remaining
    const picked: HTMLElement = pool[Math.floor(Math.random() * pool.length)]
    remaining.splice(remaining.indexOf(picked), 1)
    order.push(picked)
    runLength = previous && sameRun(previous, picked) ? runLength + 1 : 1
    previous = picked
  }
  return order
}

const mixedOrder = (items: HTMLElement[]) => {
  let best = randomOrder(items)
  for (let attempt = 1; attempt < SHUFFLE_ATTEMPTS && longestRun(best) > MAX_CATEGORY_RUN; attempt += 1) {
    const candidate = randomOrder(items)
    if (longestRun(candidate) < longestRun(best)) best = candidate
  }
  return best
}

type Camera = { x: number; y: number; scale: number }
type Bounds = { minX: number; maxX: number; minY: number; maxY: number }

export const galleryCanvas = () => {
  const roots = document.querySelectorAll<HTMLElement>('[data-gallery-canvas]')
  if (!roots.length) return

  gsap.registerPlugin(Draggable, InertiaPlugin)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  // shortcut: input mode is decided once at load; a hybrid device that switches mid-visit keeps the first mode.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  roots.forEach((root) => {
    const sourceItems = Array.from(root.querySelectorAll<HTMLElement>('[data-gallery-filter-item]'))
    const board = sourceItems[0]?.parentElement
    const windowElement = board?.parentElement
    if (!board || !windowElement) return

    // V27: move the photos into a mixed order in the page itself, so the rows
    // and the lightbox (galleryLightbox runs after this and follows page order)
    // both show it. The filter only hides photos, so tabs filter this order.
    const items = mixedOrder(sourceItems)
    items.forEach((item) => board.append(item))

    const zoomLinks = Array.from(root.querySelectorAll<HTMLElement>('[data-gallery-canvas-zoom]'))
    const enterLink = root.querySelector<HTMLElement>('[data-gallery-canvas-enter]')
    const exitLink = root.querySelector<HTMLElement>('[data-gallery-canvas-exit]')
    const gated = !finePointer && !!enterLink

    // NEW-05: "click / drag" shows until the visitor's first interaction, on a
    // mouse only (touch has "tap to enter gallery"). Nothing shows it again.
    const hint = root.querySelector<HTMLElement>('[data-gallery-canvas-hint]')
    let hintShowing = !!hint && finePointer
    if (hint) gsap.set(hint, finePointer ? { pointerEvents: 'none' } : { autoAlpha: 0 })

    const dismissHint = () => {
      if (!hintShowing) return
      hintShowing = false
      gsap.to(hint, { autoAlpha: 0, duration: reducedMotion.matches ? 0 : 0.4, ease: 'power2.out' })
    }

    board.addEventListener(
      'click',
      (event) => {
        if ((event.target as HTMLElement).closest('[data-gallery-filter-item]')) dismissHint()
      },
      true,
    )

    let boardWidth = 0
    let boardHeight = 0
    let zoomStep = NORMAL_STEP

    root.classList.add('is-canvas')
    windowElement.setAttribute('tabindex', '0')
    windowElement.setAttribute('role', 'region')
    windowElement.setAttribute(
      'aria-label',
      'Photo board. Arrow keys move, plus and minus zoom.',
    )

    // -- Layout ---------------------------------------------------------------

    const layout = (animate: boolean) => {
      const { rowHeight, gap, minWidthRatio } = rowMetrics()
      const visibleItems = items.filter((item) => !item.classList.contains(HIDDEN_CLASS))
      const naturalWidths = visibleItems.map((item) => imageAspect(item) * rowHeight)

      // Board width grows with the photo count: by default the board takes the
      // window's shape (rows and width grow together), never narrower than
      // minWidthRatio windows. `data-gallery-canvas-width="3"` on the root fixes
      // it at that many window widths instead.
      const windowWidth = windowElement.clientWidth
      const windowHeight = windowElement.clientHeight || window.innerHeight
      const fixedRatio = Number(root.getAttribute('data-gallery-canvas-width'))
      const totalArea = naturalWidths.reduce((total, width) => total + width + gap, 0) * (rowHeight + gap)
      const targetWidth = fixedRatio > 0
        ? windowWidth * fixedRatio
        : Math.max(windowWidth * minWidthRatio, Math.sqrt(totalArea * (windowWidth / windowHeight)))

      // Every photo keeps its natural width (Stephen, 9 Dec: stretching rows to
      // one shared width cropped photos); each row is centred on the board.
      // At the overview step the whole board fits the window across: no row
      // grows past that width when the target leaves room for it (#661).
      const overviewWidth = windowWidth / ZOOM_STEPS[OVERVIEW_STEP]
      const rows = packRows(naturalWidths, gap, targetWidth, targetWidth <= overviewWidth ? overviewWidth : Infinity)
      const rowWidths = rows.map(
        (row) => row.reduce((total, index) => total + naturalWidths[index], 0) + gap * (row.length - 1),
      )
      const widestRow = Math.max(0, ...rowWidths)
      const fullRowWidth = rows.length > 1 ? Math.max(targetWidth, widestRow) : widestRow
      const slots: Array<{ left: number; top: number; width: number; height: number }> = []
      rows.forEach((row, rowIndex) => {
        let left = (fullRowWidth - rowWidths[rowIndex]) / 2
        row.forEach((index) => {
          const width = Math.round(naturalWidths[index])
          slots[index] = { left: Math.round(left), top: rowIndex * (rowHeight + gap), width, height: rowHeight }
          left += naturalWidths[index] + gap
        })
      })

      boardWidth = Math.round(fullRowWidth)
      boardHeight = visibleItems.length ? rows.length * (rowHeight + gap) - gap : 0
      gsap.set(board, { width: boardWidth, height: boardHeight })

      visibleItems.forEach((item, index) => {
        if (animate && !reducedMotion.matches) {
          gsap.to(item, { ...slots[index], duration: 0.5, ease: 'power2.out' })
        } else {
          gsap.set(item, slots[index])
        }
      })
    }

    // -- Camera ---------------------------------------------------------------

    const camera = (): Camera => ({
      x: Number(gsap.getProperty(board, 'x')),
      y: Number(gsap.getProperty(board, 'y')),
      scale: Number(gsap.getProperty(board, 'scale')),
    })

    // V28: the fixed nav covers the top of the window and the zoom and
    // category bars its bottom. Both are read from the live elements on every
    // bounds check (their size differs per width, and the bars only show once
    // a phone enters the board), plus one row gap of breathing room.
    const navBar = () => {
      const header = document.querySelector<HTMLElement>('[data-nav="header"]')
      return header?.querySelector<HTMLElement>('.site-nav_bar') ?? header
    }
    const bars = Array.from(root.querySelectorAll<HTMLElement>('.gallery-all_controls, .gallery-all_tags-wrapper'))

    const verticalInsets = () => {
      const { gap } = rowMetrics()
      const navBox = navBar()?.getBoundingClientRect()
      // A nav slid up out of sight still comes back, so it keeps its full height.
      const windowBox = windowElement.getBoundingClientRect()
      // The nav's bottom is in page coordinates; the inset is from the window's
      // top, which sits above the screen when the page is scrolled past it.
      const navCover = navBox ? Math.max(0, Math.max(navBox.bottom, navBox.height) - windowBox.top) : 0
      const windowBottom = windowBox.bottom
      const barTops = bars
        .map((bar) => bar.getBoundingClientRect())
        .filter((box) => box.height > 0)
        .map((box) => box.top)
      const barsCover = barTops.length ? Math.max(0, windowBottom - Math.min(...barTops)) : 0
      return {
        top: navCover > 0 ? navCover + gap : 0,
        bottom: barsCover > 0 ? barsCover + gap : 0,
      }
    }

    const axisRange = (windowSize: number, boardSize: number, startInset = 0, endInset = 0) => {
      const overflow = windowSize - boardSize
      // Smaller than the window: centre and lock this axis.
      const [edgeMin, edgeMax] = overflow >= 0 ? [overflow / 2, overflow / 2] : [overflow, 0]
      // V28: the range also reaches far enough for the first photos to rest past
      // the start inset and the last ones before the end inset.
      return [Math.min(edgeMin, windowSize - endInset - boardSize), Math.max(edgeMax, startInset)]
    }

    const boundsFor = (scale: number): Bounds => {
      const insets = verticalInsets()
      const [minX, maxX] = axisRange(windowElement.clientWidth, boardWidth * scale)
      const [minY, maxY] = axisRange(windowElement.clientHeight, boardHeight * scale, insets.top, insets.bottom)
      return { minX, maxX, minY, maxY }
    }

    const clamp = ({ x, y, scale }: Camera): Camera => {
      const bounds = boundsFor(scale)
      return {
        x: gsap.utils.clamp(bounds.minX, bounds.maxX, x),
        y: gsap.utils.clamp(bounds.minY, bounds.maxY, y),
        scale,
      }
    }

    // The board's middle on the window's middle, kept within reach of the edges.
    const centred = (scale: number): Camera =>
      clamp({
        x: (windowElement.clientWidth - boardWidth * scale) / 2,
        y: (windowElement.clientHeight - boardHeight * scale) / 2,
        scale,
      })

    let boardDraggable: DraggableInstance | undefined

    const syncDraggable = (scale: number) => {
      if (!boardDraggable) return
      boardDraggable.applyBounds(boundsFor(scale))
      boardDraggable.update()
    }

    const stopMotion = () => {
      gsap.killTweensOf(board)
      boardDraggable?.tween?.kill()
    }

    const glideTo = (target: Camera, duration: number) => {
      stopMotion()
      const next = clamp(target)
      if (reducedMotion.matches || duration === 0) {
        gsap.set(board, next)
        syncDraggable(next.scale)
        return
      }
      gsap.to(board, {
        ...next,
        duration,
        ease: 'power3.out',
        onComplete: () => syncDraggable(next.scale),
      })
    }

    // -- Zoom -----------------------------------------------------------------

    // Minus and plus step one level; the middle "Zoom" link resets to Normal
    // and names the current level to screen readers. Minus and plus dim at the ends.
    const markZoomStep = () => {
      zoomLinks.forEach((link) => {
        const action = link.getAttribute('data-gallery-canvas-zoom')
        if (action === 'reset') link.setAttribute('aria-label', `Zoom: ${ZOOM_LABELS[zoomStep]}. Reset to normal`)
        else {
          const atEnd = action === 'out' ? zoomStep === 0 : zoomStep === ZOOM_STEPS.length - 1
          link.setAttribute('aria-disabled', String(atEnd))
        }
      })
    }

    const zoomTo = (step: number, anchorX?: number, anchorY?: number) => {
      const nextStep = gsap.utils.clamp(0, ZOOM_STEPS.length - 1, step)
      if (nextStep === zoomStep) return
      dismissHint()
      const current = camera()
      const nextScale = ZOOM_STEPS[nextStep]
      const anchorLeft = anchorX ?? windowElement.clientWidth / 2
      const anchorTop = anchorY ?? windowElement.clientHeight / 2
      const ratio = nextScale / current.scale
      zoomStep = nextStep
      markZoomStep()
      glideTo(
        {
          x: anchorLeft - (anchorLeft - current.x) * ratio,
          y: anchorTop - (anchorTop - current.y) * ratio,
          scale: nextScale,
        },
        0.45,
      )
    }

    zoomLinks.forEach((link) => {
      link.setAttribute('role', 'button')
      link.addEventListener('click', (event) => {
        event.preventDefault()
        const action = link.getAttribute('data-gallery-canvas-zoom')
        if (action === 'in') zoomTo(zoomStep + 1)
        else if (action === 'out') zoomTo(zoomStep - 1)
        else zoomTo(NORMAL_STEP)
      })
    })

    // -- Pan: mouse, or a finger once the gallery is entered --------------------

    let lastDragEnd = 0
    let lastDragDistance = 0
    let entered = false

    if (finePointer || gated) {
      boardDraggable = Draggable.create(board, {
        type: 'x,y',
        inertia: !reducedMotion.matches,
        bounds: boundsFor(ZOOM_STEPS[NORMAL_STEP]),
        edgeResistance: 0.8,
        overshootTolerance: 0.5,
        throwResistance: 2500,
        maxDuration: 1.2,
        minimumMovement: DRAG_CLICK_DISTANCE,
        dragClickables: true,
        zIndexBoost: false,
        cursor: 'grab',
        activeCursor: 'grabbing',
        allowContextMenu: true,
        onPress(this: DraggableInstance) {
          // Hybrid device: a finger scrolls the page, it never drags the board.
          if (!gated && (this.pointerEvent as PointerEvent | undefined)?.pointerType === 'touch') {
            this.endDrag(this.pointerEvent)
            return
          }
          gsap.killTweensOf(board)
          // The nav inset depends on where the window sits on screen, which changes
          // with page scroll after load, so the bounds are measured at each press.
          this.applyBounds(boundsFor(camera().scale))
        },
        onDragStart: dismissHint,
        onDragEnd(this: DraggableInstance) {
          lastDragEnd = performance.now()
          lastDragDistance = Math.hypot(this.endX - this.startX, this.endY - this.startY)
        },
      })[0]

      // A release after a drag is never a click (modals() listens on document).
      board.addEventListener(
        'click',
        (event) => {
          const justDragged = performance.now() - lastDragEnd < DRAG_CLICK_WINDOW_MS
          if (justDragged && lastDragDistance >= DRAG_CLICK_DISTANCE) {
            event.preventDefault()
            event.stopPropagation()
          }
        },
        true,
      )
    }

    // -- Touch: tap to enter, Exit to leave -----------------------------------

    if (gated && boardDraggable) {
      const draggable = boardDraggable
      root.classList.add(GATED_CLASS)
      // Not entered: the board is still and a swipe scrolls the page.
      draggable.disable()

      const setEntered = (next: boolean) => {
        if (next === entered) return
        entered = next
        root.classList.toggle(ENTERED_CLASS, next)
        // The bars show or move: re-read the room they take (V28).
        glideTo(camera(), 0)
        if (next) {
          draggable.enable()
          smoothScroll.stop()
          exitLink?.focus({ preventScroll: true })
        } else {
          stopMotion()
          draggable.disable()
          smoothScroll.start()
          enterLink?.focus({ preventScroll: true })
        }
      }

      enterLink?.setAttribute('role', 'button')
      exitLink?.setAttribute('role', 'button')
      enterLink?.addEventListener('click', (event) => {
        event.preventDefault()
        setEntered(true)
      })
      exitLink?.addEventListener('click', (event) => {
        event.preventDefault()
        setEntered(false)
      })
      // Before entering, a tap anywhere on the board enters instead of opening a photo.
      windowElement.addEventListener(
        'click',
        (event) => {
          if (entered) return
          event.preventDefault()
          event.stopPropagation()
          setEntered(true)
        },
        true,
      )
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && entered && !document.querySelector('.w-lightbox-backdrop:not([style*="none"])')) {
          setEntered(false)
        }
      })
    }

    // -- Keyboard and focus -----------------------------------------------------

    windowElement.addEventListener('keydown', (event) => {
      const current = camera()
      const stepX = windowElement.clientWidth * KEY_PAN_RATIO
      const stepY = windowElement.clientHeight * KEY_PAN_RATIO
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [stepX, 0],
        ArrowRight: [-stepX, 0],
        ArrowUp: [0, stepY],
        ArrowDown: [0, -stepY],
      }
      if (moves[event.key]) {
        event.preventDefault()
        dismissHint()
        const [moveX, moveY] = moves[event.key]
        glideTo({ ...current, x: current.x + moveX, y: current.y + moveY }, 0.35)
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        zoomTo(zoomStep + 1)
      } else if (event.key === '-') {
        event.preventDefault()
        zoomTo(zoomStep - 1)
      } else if (event.key === '0') {
        event.preventDefault()
        zoomTo(NORMAL_STEP)
      }
    })

    // Tabbing to a tile (or focus returning from its modal) brings it into view.
    windowElement.addEventListener('focusin', (event) => {
      const item = (event.target as HTMLElement).closest<HTMLElement>('[data-gallery-filter-item]')
      // Browsers scroll an overflow-hidden box to reveal focus; the camera owns position.
      windowElement.scrollLeft = 0
      windowElement.scrollTop = 0
      if (!item) return
      const current = camera()
      const left = Number(gsap.getProperty(item, 'left')) * current.scale + current.x
      const top = Number(gsap.getProperty(item, 'top')) * current.scale + current.y
      const width = item.offsetWidth * current.scale
      const height = item.offsetHeight * current.scale
      const viewWidth = windowElement.clientWidth
      const viewHeight = windowElement.clientHeight
      let nextX = current.x
      let nextY = current.y
      if (left < 0 || left + width > viewWidth) nextX += viewWidth / 2 - (left + width / 2)
      if (top < 0 || top + height > viewHeight) nextY += viewHeight / 2 - (top + height / 2)
      if (nextX !== current.x || nextY !== current.y) {
        glideTo({ ...current, x: nextX, y: nextY }, 0.45)
      }
    })

    // -- Filter, late images, resize -------------------------------------------

    root.addEventListener('gallery-filter:change', () => {
      layout(true)
      zoomStep = NORMAL_STEP
      markZoomStep()
      glideTo(centred(ZOOM_STEPS[NORMAL_STEP]), 0.7)
    })

    let relayoutFrame = 0
    const relayoutSoon = () => {
      cancelAnimationFrame(relayoutFrame)
      relayoutFrame = requestAnimationFrame(() => {
        // Keep the same spot of the board in the middle of the window.
        const before = camera()
        const focusX = boardWidth ? (windowElement.clientWidth / 2 - before.x) / (boardWidth * before.scale) : 0.5
        const focusY = boardHeight ? (windowElement.clientHeight / 2 - before.y) / (boardHeight * before.scale) : 0.5
        layout(false)
        glideTo(
          {
            x: windowElement.clientWidth / 2 - focusX * boardWidth * before.scale,
            y: windowElement.clientHeight / 2 - focusY * boardHeight * before.scale,
            scale: before.scale,
          },
          0,
        )
      })
    }

    // #180: CMS images carry no width or height, so a layout before they load
    // guesses every aspect ratio and the photos visibly resize as each one
    // arrives. Keep the window hidden until every photo has loaded (or
    // failed), lay out once with the real ratios, then fade in. The window
    // fades, not the board, because glideTo kills every tween on the board.
    const pendingImages = items
      .map((item) => item.querySelector<HTMLImageElement>('img'))
      .filter((image): image is HTMLImageElement => !!image && !image.complete)
    if (pendingImages.length) {
      gsap.set(windowElement, { autoAlpha: 0 })
      let remaining = pendingImages.length
      const settle = () => {
        remaining -= 1
        if (remaining) return
        relayoutSoon()
        gsap.to(windowElement, { autoAlpha: 1, duration: reducedMotion.matches ? 0 : 0.4, delay: 0.05 })
      }
      pendingImages.forEach((image) => {
        image.addEventListener('load', settle, { once: true })
        image.addEventListener('error', settle, { once: true })
      })
    }

    let lastWindowWidth = windowElement.clientWidth
    let lastWindowHeight = windowElement.clientHeight
    new ResizeObserver(() => {
      if (
        windowElement.clientWidth === lastWindowWidth &&
        windowElement.clientHeight === lastWindowHeight
      ) {
        return
      }
      const widthChanged = windowElement.clientWidth !== lastWindowWidth
      lastWindowWidth = windowElement.clientWidth
      lastWindowHeight = windowElement.clientHeight
      // Entering or leaving the full-screen view (or a phone's toolbar) only
      // changes the height: keep the rows and re-fit the camera, so photos never jump.
      if (widthChanged) relayoutSoon()
      else glideTo(camera(), 0)
    }).observe(windowElement)

    layout(false)
    gsap.set(board, centred(ZOOM_STEPS[NORMAL_STEP]))
    syncDraggable(ZOOM_STEPS[NORMAL_STEP])
    markZoomStep()
  })
}
