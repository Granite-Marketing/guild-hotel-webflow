/**
 * Gallery canvas: the /gallery and /arts photo grids become a 100vh window
 * onto a larger board of photos that the visitor drags and zooms (CONCEPTS.md
 * "Gallery canvas"). Plan: docs/plans/2026-11-10-001-feat-gallery-canvas-plan.md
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
 * Layout and window styles live in docs/reference/site-head/gallery-canvas.css.
 *
 * Mouse: drag pans with inertia; the wheel always scrolls the page. Zoom is
 * the three buttons only (wheel and pinch zoom were dropped as too fiddly).
 * Touch (Figma 19 Nov): the root gets `is-gated` and the board stays still so
 * a swipe scrolls the page. Tapping the window or the enter pill adds
 * `is-entered`: the window fills the screen, page scroll stops and a finger
 * drags the board; Exit or Escape returns to the page. Rows are brick rows of
 * a fixed height with each photo at its natural aspect ratio; photos are never
 * repeated.
 */

import { smoothScroll } from '$utils/smoothScroll'

const ZOOM_STEPS = [0.5, 1, 1.6]
const NORMAL_STEP = 1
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

const MAX_LAST_ROW_STRETCH = 1.15

// Greedy brick rows: close a row where it lands nearest the target width.
const greedyRows = (naturalWidths: number[], gap: number, targetWidth: number) => {
  const rows: number[][] = [[]]
  let rowWidth = 0
  naturalWidths.forEach((width, index) => {
    const currentRow = rows[rows.length - 1]
    const withItem = rowWidth + (currentRow.length ? gap : 0) + width
    if (currentRow.length && withItem - targetWidth > targetWidth - rowWidth) {
      rows.push([index])
      rowWidth = width
    } else {
      currentRow.push(index)
      rowWidth = withItem
    }
  })
  return rows
}

const MAX_ROW_DISTORTION = 0.15
const WIDTH_STEP = 0.05
const WIDTH_STEPS = 8

// Cheapest rows of two or more photos for one flush row width: a row costs the
// squared log of how far it must stretch to reach that width, so every row stays
// as close to its natural shape as the constraint allows. The last row is never
// charged for more than the largest stretch it would still take (it then keeps
// its natural width and is centred).
const cheapestRows = (naturalWidths: number[], gap: number, rowWidth: number) => {
  const count = naturalWidths.length
  const rowCost = (from: number, to: number) => {
    const content = naturalWidths.slice(from, to).reduce((total, width) => total + width, 0)
    const stretch = (rowWidth - gap * (to - from - 1)) / content
    return Math.log(to === count ? Math.min(stretch, MAX_LAST_ROW_STRETCH) : stretch) ** 2
  }

  // best[end]: cheapest cost of packing photos [0, end) into rows of 2 or more.
  const best: number[] = [0]
  const previousBreak: number[] = []
  for (let end = 2; end <= count; end += 1) {
    best[end] = Infinity
    for (let from = 0; from <= end - 2; from += 1) {
      if (best[from] === undefined || best[from] === Infinity) continue
      const cost = best[from] + rowCost(from, end)
      if (cost < best[end]) {
        best[end] = cost
        previousBreak[end] = from
      }
    }
  }

  const rows: number[][] = []
  for (let end = count; end > 0; end = previousBreak[end]) {
    const from = previousBreak[end]
    rows.unshift(Array.from({ length: end - from }, (_, offset) => from + offset))
  }
  return { rows, cost: best[count] }
}

// The largest stretch away from natural shape among the rows that are really
// stretched: a single row and a last row left natural (stretch past 1.15) count 0.
const worstDistortion = (rows: number[][], naturalWidths: number[], gap: number, rowWidth: number) =>
  rows.length < 2
    ? 0
    : Math.max(
        ...rows.map((row, rowIndex) => {
          const content = row.reduce((total, index) => total + naturalWidths[index], 0)
          const stretch = (rowWidth - gap * (row.length - 1)) / content
          if (rowIndex === rows.length - 1 && stretch > MAX_LAST_ROW_STRETCH) return 0
          return Math.abs(stretch - 1)
        }),
      )

// Rows of photo indexes in reading order, plus the width full rows stretch to.
// No row holds a single photo while two or more are shown (a lone photo, usually
// the last, looks stranded). When the greedy rows leave one, repack with the
// cheapest breaks at the target width. Only if that leaves a row more than 15%
// off its natural shape, try flush widths up to 40% either way (never below
// `minRowWidth`, the board's minimum width) and take one only if it lowers the
// worst distortion. `fixedWidth` (the page fixes the board width) keeps the target.
export const packRows = (
  naturalWidths: number[],
  gap: number,
  targetWidth: number,
  minRowWidth: number,
  fixedWidth: boolean,
) => {
  const greedy = greedyRows(naturalWidths, gap, targetWidth)
  if (naturalWidths.length < 2 || greedy.every((row) => row.length >= 2)) {
    return { rows: greedy, rowWidth: targetWidth }
  }
  const { rows: targetRows } = cheapestRows(naturalWidths, gap, targetWidth)
  let chosen = {
    rows: targetRows,
    rowWidth: targetWidth,
    worst: worstDistortion(targetRows, naturalWidths, gap, targetWidth),
  }
  for (let step = -WIDTH_STEPS; !fixedWidth && chosen.worst > MAX_ROW_DISTORTION && step <= WIDTH_STEPS; step += 1) {
    const rowWidth = targetWidth * (1 + WIDTH_STEP * step)
    if (rowWidth < minRowWidth) continue
    const { rows } = cheapestRows(naturalWidths, gap, rowWidth)
    const worst = worstDistortion(rows, naturalWidths, gap, rowWidth)
    if (worst < chosen.worst) chosen = { rows, rowWidth, worst }
  }
  return { rows: chosen.rows, rowWidth: chosen.rowWidth }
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
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-gallery-filter-item]'))
    const board = items[0]?.parentElement
    const windowElement = board?.parentElement
    if (!board || !windowElement) return

    const zoomLinks = Array.from(root.querySelectorAll<HTMLElement>('[data-gallery-canvas-zoom]'))
    const enterLink = root.querySelector<HTMLElement>('[data-gallery-canvas-enter]')
    const exitLink = root.querySelector<HTMLElement>('[data-gallery-canvas-exit]')
    const gated = !finePointer && !!enterLink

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

      // Pack natural widths into rows, closing a row where it lands nearest the
      // target width, then stretch each full row flush (object-fit crops the
      // few percent) so both edges line up like the Figma rows.
      const { rows, rowWidth: flushWidth } = packRows(
        naturalWidths,
        gap,
        targetWidth,
        windowWidth * minWidthRatio,
        fixedRatio > 0,
      )

      const singleRowWidth =
        naturalWidths.reduce((total, width) => total + width, 0) + gap * Math.max(naturalWidths.length - 1, 0)
      const fullRowWidth = rows.length > 1 ? flushWidth : singleRowWidth
      const slots: Array<{ left: number; top: number; width: number; height: number }> = []
      rows.forEach((row, rowIndex) => {
        const contentWidth = row.reduce((total, index) => total + naturalWidths[index], 0)
        const gaps = gap * (row.length - 1)
        const isLastRow = rowIndex === rows.length - 1
        // The last row keeps natural widths unless stretching it is a small change.
        const stretch = (fullRowWidth - gaps) / contentWidth
        const rowScale = isLastRow && rows.length > 1 && stretch > 1.15 ? 1 : stretch
        let left = isLastRow && rowScale === 1 ? (fullRowWidth - contentWidth - gaps) / 2 : 0
        row.forEach((index) => {
          const width = Math.round(naturalWidths[index] * rowScale)
          slots[index] = { left: Math.round(left), top: rowIndex * (rowHeight + gap), width, height: rowHeight }
          left += width + gap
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

    const axisRange = (windowSize: number, boardSize: number) => {
      const overflow = windowSize - boardSize
      // Smaller than the window: centre and lock this axis.
      return overflow >= 0 ? [overflow / 2, overflow / 2] : [overflow, 0]
    }

    const boundsFor = (scale: number): Bounds => {
      const [minX, maxX] = axisRange(windowElement.clientWidth, boardWidth * scale)
      const [minY, maxY] = axisRange(windowElement.clientHeight, boardHeight * scale)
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

    const centred = (scale: number): Camera => {
      const bounds = boundsFor(scale)
      return { x: (bounds.minX + bounds.maxX) / 2, y: (bounds.minY + bounds.maxY) / 2, scale }
    }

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
    const ZOOM_LABELS = ['overview', 'normal', 'close up']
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
        },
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
