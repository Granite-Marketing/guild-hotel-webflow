/**
 * Lottie On Scroll
 *
 * Webflow's native Lottie element set to play once (loop off, autoplay on)
 * starts when Webflow lazy loads it, up to 1.5 screens before it is visible,
 * so the home hotel drawing had finished before anyone saw it. This turns
 * autoplay off and plays it once when it reaches the same `top 90%` start as
 * the scroll reveals. With prefers-reduced-motion it shows the last frame,
 * no animation.
 *
 * DOM contract: Webflow's Lottie element, no extra attributes.
 *   <div data-animation-type="lottie" data-autoplay="1" data-loop="0" ...>
 */

interface LottieItem {
  wrapper: Element
  isLoaded: boolean
  totalFrames: number
  goToAndStop: (frame: number, isFrame: boolean) => void
  goToAndPlay: (frame: number, isFrame: boolean) => void
  addEventListener: (name: string, callback: () => void) => void
}

/** Frame to hold before the scroll start: blank, or finished under reduced motion. */
export const lottieRestFrame = (reducedMotion: boolean, totalFrames: number): number =>
  reducedMotion ? Math.max(totalFrames - 1, 0) : 0

export const lottieOnScroll = (): void => {
  const elements = document.querySelectorAll<HTMLElement>(
    '[data-animation-type="lottie"][data-autoplay="1"][data-loop="0"]',
  )
  if (!elements.length) return
  const lottie = (window.Webflow?.require?.('lottie') as { lottie?: { getRegisteredAnimations: () => LottieItem[] } })
    ?.lottie
  if (!lottie) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Webflow makes the animation only when it nears the screen: wait for its svg, then for its data.
  const whenLoaded = (element: HTMLElement, run: (item: LottieItem) => void): void => {
    const item = lottie.getRegisteredAnimations().find((animation) => animation.wrapper === element)
    if (item) {
      if (item.isLoaded) run(item)
      else item.addEventListener('DOMLoaded', () => run(item))
      return
    }
    const observer = new MutationObserver(() => {
      if (!lottie.getRegisteredAnimations().some((animation) => animation.wrapper === element)) return
      observer.disconnect()
      whenLoaded(element, run)
    })
    observer.observe(element, { childList: true })
  }

  elements.forEach((element) => {
    // Read by Webflow when it lazy loads the file: load paused, and skip its own frame reset, which
    // it defers while offscreen and replays on first view (it undid the reduced motion last frame).
    element.dataset.autoplay = '0'
    element.dataset.isIx2Target = '1'
    let played = false
    whenLoaded(element, (item) => {
      if (!played) item.goToAndStop(lottieRestFrame(reducedMotion, item.totalFrames), true)
    })
    if (reducedMotion) return
    ScrollTrigger.create({
      trigger: element,
      start: 'top 90%', // DEFAULT_REVEAL_START, inlined so the node test can import this file
      once: true,
      onEnter: () => {
        played = true
        whenLoaded(element, (item) => item.goToAndPlay(0, true))
      },
    })
  })
}
