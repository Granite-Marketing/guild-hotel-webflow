/**
 * Global CDN type declarations.
 *
 * GSAP, ScrollTrigger, Lenis, SplitText, and Swiper are loaded via CDN in
 * Webflow's Site Settings footer and are therefore ambient globals by the
 * time this bundle's `Webflow.push` callback runs. These declarations keep
 * the modules typed without requiring npm installs.
 */

// -- GSAP --

interface GsapTimeline {
  to: (
    target: unknown,
    vars: Record<string, unknown>,
    position?: number | string,
  ) => GsapTimeline;
  fromTo: (
    target: unknown,
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>,
    position?: number | string,
  ) => GsapTimeline;
  set: (
    target: unknown,
    vars: Record<string, unknown>,
    position?: number | string,
  ) => GsapTimeline;
  play: (from?: number | string) => GsapTimeline;
  reverse: (from?: number | string) => GsapTimeline;
  call: (callback: () => void, params?: unknown[], position?: number | string) => GsapTimeline;
  clear: (labels?: boolean) => GsapTimeline;
  eventCallback: (type: string, callback: (() => void) | null) => GsapTimeline;
  duration: () => number;
  tweenTo: (position: number | string, vars?: Record<string, unknown>) => GsapTimeline;
  timeScale: {
    (): number;
    (value: number): GsapTimeline;
  };
  progress: {
    (): number;
    (value: number): GsapTimeline;
  };
  time: {
    (): number;
    (value: number): GsapTimeline;
  };
  kill: () => void;
  pause: () => GsapTimeline;
  scrollTrigger?: ScrollTriggerInstance;
}

interface GsapMatchMediaContext {
  conditions: Record<string, boolean>;
}

interface GsapMatchMedia {
  add: (
    conditions: string | Record<string, string>,
    callback: (context: GsapMatchMediaContext) => void | (() => void),
  ) => void;
}

interface GsapDelayedCall {
  pause: () => GsapDelayedCall;
  restart: (includeDelay?: boolean) => GsapDelayedCall;
  kill: () => void;
}

interface GsapInstance {
  registerPlugin: (...plugins: unknown[]) => void;
  from: (target: Element | string, vars: Record<string, unknown>) => void;
  fromTo: (
    target: unknown,
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>,
  ) => void;
  to: (
    target: unknown,
    vars: Record<string, unknown>,
    position?: number | string,
  ) => void;
  set: (target: unknown, vars: Record<string, unknown>) => void;
  killTweensOf: (target: unknown) => void;
  getProperty: (target: unknown, property: string, unit?: string) => number | string;
  timeline: (vars?: Record<string, unknown>) => GsapTimeline;
  matchMedia: () => GsapMatchMedia;
  delayedCall: (delay: number, callback: () => void) => GsapDelayedCall;
  quickTo: (
    target: unknown,
    property: string,
    vars?: Record<string, unknown>,
  ) => (value: number) => void;
  ticker: {
    add: (fn: (time: number) => void) => void;
    remove: (fn: (time: number) => void) => void;
    lagSmoothing: (threshold: number) => void;
  };
  utils: {
    clamp: (min: number, max: number, value: number) => number;
  };
}

interface ScrollTriggerConfig {
  ignoreMobileResize?: boolean;
  autoRefreshEvents?: string;
  limitCallbacks?: boolean;
  syncInterval?: number;
}

interface ScrollTriggerInstance {
  vars: Record<string, unknown>;
  trigger?: HTMLElement | string | null;
  pin?: HTMLElement | null;
  start: number;
  end: number;
  progress: number;
  isActive: boolean;
  /** 1 while scrolling forward, -1 while scrolling back. */
  direction: number;
  scroll: () => number;
  getVelocity: () => number;
  refresh: () => void;
  kill: (reset?: boolean) => void;
}

interface ScrollTriggerStatic {
  update: () => void;
  refresh: (safe?: boolean) => void;
  sort: (
    func?: (a: ScrollTriggerInstance, b: ScrollTriggerInstance) => number,
  ) => ScrollTriggerInstance[];
  config: (options: ScrollTriggerConfig) => void;
  defaults: (vars: Record<string, unknown>) => void;
  normalizeScroll: (enabled: boolean) => void;
  batch: (target: string, vars: Record<string, unknown>) => void;
  create: (vars: Record<string, unknown>) => ScrollTriggerInstance;
  /** GSAP Observer, bundled inside ScrollTrigger (no separate plugin). */
  observe: (vars: Record<string, unknown>) => { enable: () => void; disable: () => void; kill: () => void };
  getAll: () => ScrollTriggerInstance[];
  isInViewport: (trigger: unknown) => boolean;
  isTouch: number;
  isScrolling: () => boolean;
  isRefreshing: boolean;
  clearScrollMemory: (scrollRestoration?: ScrollRestoration) => void;
  addEventListener: (
    type: 'refresh' | 'refreshInit' | 'scrollStart' | 'scrollEnd' | 'matchMedia' | 'revert',
    callback: () => void,
  ) => void;
  removeEventListener: (type: string, callback: () => void) => void;
}

declare const gsap: GsapInstance;
declare const ScrollTrigger: ScrollTriggerStatic;

// -- Draggable + InertiaPlugin (GSAP plugins, enabled in Webflow site settings) --

interface DraggableInstance {
  x: number;
  y: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  isDragging: boolean;
  isPressed: boolean;
  isThrowing: boolean;
  pointerEvent: Event | undefined;
  tween?: { kill: () => void };
  update: (applyBounds?: boolean) => DraggableInstance;
  applyBounds: (bounds: Record<string, number> | Element) => DraggableInstance;
  endDrag: (event?: Event) => void;
  enable: () => DraggableInstance;
  disable: () => DraggableInstance;
  kill: () => void;
}

interface DraggableStatic {
  create: (target: Element | string, vars: Record<string, unknown>) => DraggableInstance[];
}

declare const Draggable: DraggableStatic;
declare const InertiaPlugin: unknown;

// -- Lenis (default smooth-scroll; loaded via CDN) --

interface LenisInstance {
  on: (event: string, callback: () => void) => void;
  raf: (time: number) => void;
  resize: () => void;
  stop: () => void;
  start: () => void;
  destroy: () => void;
  scrollTo: (target: number | string | HTMLElement, options?: Record<string, unknown>) => void;
  scroll: number;
  targetScroll: number;
  animatedScroll: number;
  velocity: number;
  isScrolling: boolean;
  isStopped: boolean;
  limit: number;
  /** Rewrites the root class from the scroll state; replaced by quietLenisRootClass. */
  updateClassName: () => void;
  /** Set from `scrollTo({ userData })` until that scroll completes. */
  userData?: Record<string, unknown>;
}

interface LenisConstructor {
  new (options: Record<string, unknown>): LenisInstance;
}

declare const Lenis: LenisConstructor;

// -- ScrollSmoother (GSAP) --

interface ScrollSmootherInstance {
  paused: (paused?: boolean) => boolean;
  scrollTop: (value?: number) => number;
  scrollTo: (target: unknown, smooth?: boolean) => void;
  refresh: (safe?: boolean) => void;
  kill: () => void;
  getVelocity: () => number;
  offset: (target?: HTMLElement | string) => number;
  progress: number;
  smooth: (value?: number) => number;
}

interface ScrollSmootherStatic {
  create: (vars?: Record<string, unknown>) => ScrollSmootherInstance;
  get: () => ScrollSmootherInstance | undefined;
  refresh: () => void;
}

declare const ScrollSmoother: ScrollSmootherStatic;

// -- SplitText (GSAP 3.13+) --

interface SplitTypeInstance {
  words: HTMLElement[] | null;
  lines: HTMLElement[] | null;
  chars: HTMLElement[] | null;
  /** True while the element holds the split markup. */
  isSplit: boolean;
  /** Re-splits from the stored markup (SplitText reverts, calls onRevert, then reads the element again). */
  split: (config?: SplitTextOptions) => SplitTypeInstance;
  /** Restores the original markup (never call it on an autoSplit instance). */
  revert: () => void;
}

interface SplitTextOptions {
  type?: string;
  aria?: 'auto' | 'hidden' | 'none';
  mask?: string;
  autoSplit?: boolean;
  wordsClass?: string;
  linesClass?: string;
  charsClass?: string;
  reduceWhiteSpace?: boolean;
  onSplit?: (self: SplitTypeInstance) => unknown;
  onRevert?: (self: SplitTypeInstance) => unknown;
}

interface SplitTypeConstructor {
  new (
    target: HTMLElement | Element,
    options: SplitTextOptions,
  ): SplitTypeInstance;
}

declare const SplitText: SplitTypeConstructor;
declare const SplitType: SplitTypeConstructor;

// -- Swiper --

interface SwiperSlide extends HTMLElement {}

interface SwiperInstance {
  slides: SwiperSlide[];
  activeIndex: number;
  previousIndex: number;
  isEnd: boolean;
  params: { loop?: boolean };
  slideTo(index: number, speed?: number): void;
  slideNext(speed?: number): void;
  on(event: string, handler: () => void): void;
  destroy(deleteInstance?: boolean, cleanStyles?: boolean): void;
}

interface SwiperConstructor {
  new (el: HTMLElement, options: Record<string, unknown>): SwiperInstance;
}

declare const Swiper: SwiperConstructor;
