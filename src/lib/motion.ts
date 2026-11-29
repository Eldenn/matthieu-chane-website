// The page's motion runtime, dependency-free (docs/design/home/motion.md §6 to §9):
// - the pause state (data-motion="paused" on <html>, remembered in localStorage) shared by both
//   pause controls,
// - in-view flags that stop off-screen streaks and start the diagram loop, registered by each
//   observed element once React owns it (observeInView, observeDiagram),
// - the glitch scheduler (one event at a time, at least 3 s apart),
// - the end of the load sequence.
// Everything that moves is CSS; this file only flips attributes and runs two WAAPI glitches.
// The page is complete without it.
import * as React from 'react'

const STORAGE_KEY = 'mc-motion'
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Runs in <head> before the first paint: restores a stored pause, so a paused visitor never sees
 * one frame of motion. It does not open the motion gate: that is data-motion-ready, set by the
 * hydrated runtime (startMotionRuntime), so a page whose bundle never runs has no loop and no
 * dead pause control. Keep in sync with STORAGE_KEY. A Content Security Policy would need this
 * script's hash.
 */
export const motionHeadScript = `(function(){try{if(localStorage.getItem('${STORAGE_KEY}')==='paused')document.documentElement.setAttribute('data-motion','paused')}catch(e){}})()`

// --- Pause state -------------------------------------------------------------------------------

const listeners = new Set<() => void>()

function readPaused(): boolean {
  return document.documentElement.dataset.motion === 'paused'
}

export function setMotionPaused(paused: boolean) {
  const root = document.documentElement
  if (paused) root.dataset.motion = 'paused'
  else delete root.dataset.motion
  try {
    localStorage.setItem(STORAGE_KEY, paused ? 'paused' : 'running')
  } catch {
    // Storage disabled (private mode, policy): the choice lasts for this visit only.
  }
  listeners.forEach((listener) => listener())
}

function subscribePaused(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Whether animations are paused. The prerendered HTML and hydration see `false`. */
export function useMotionPaused(): boolean {
  return React.useSyncExternalStore(subscribePaused, readPaused, () => false)
}

/** One MediaQueryList for the whole page (null on the server, where there is no window). */
const reducedQuery = typeof window === 'undefined' ? null : window.matchMedia(REDUCED_QUERY)

function subscribeReduced(listener: () => void) {
  reducedQuery?.addEventListener('change', listener)
  return () => reducedQuery?.removeEventListener('change', listener)
}

/** Whether the visitor asked the system for reduced motion. */
export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => reducedQuery?.matches ?? false,
    () => false,
  )
}

/** True while continuous motion may run: scripts loaded, not paused, no reduced-motion request. */
export function useMotionRunning(): boolean {
  const paused = useMotionPaused()
  const reduced = useReducedMotion()
  const [hydrated, setHydrated] = React.useState(false)
  React.useEffect(() => {
    setHydrated(true)
  }, [])
  return hydrated && !paused && !reduced
}

// --- In-view flags -----------------------------------------------------------------------------
// Each observed element registers itself through a ref callback, i.e. once React has hydrated
// (or mounted) that very node. A page-wide querySelectorAll at start-up would also reach
// prerendered nodes React has not hydrated yet (the route component is a lazy chunk, hydrated in
// time slices after the shell's effects ran): the attribute written there no longer matches the
// server HTML, and a node React later replaces would stay observed while detached.

/** Streak blocks at least 20% visible: the only ones the glitch scheduler may pick. */
const visibleStreaks = new Set<HTMLElement>()

/** Streak block heights, px, measured once per resize (never per frame), for the §8 guards. */
const blockHeights = new WeakMap<Element, number>()

let inViewObserver: IntersectionObserver | undefined
let diagramObserver: IntersectionObserver | undefined
let sizeObserver: ResizeObserver | undefined

/**
 * Streak blocks and the magenta rule: data-inview="false" pauses their continuous motion (CSS);
 * the glitch scheduler only picks a streak block at least 20% visible.
 */
function getInViewObserver(): IntersectionObserver {
  inViewObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const block = entry.target as HTMLElement
        block.dataset.inview = String(entry.isIntersecting)
        if (!block.classList.contains('streaks')) continue
        if (entry.intersectionRatio >= 0.2) visibleStreaks.add(block)
        else visibleStreaks.delete(block)
      }
    },
    { threshold: [0, 0.2] },
  )
  return inViewObserver
}

function getSizeObserver(): ResizeObserver {
  sizeObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) blockHeights.set(entry.target, entry.contentRect.height)
  })
  return sizeObserver
}

/** Diagram: its loop runs from 60% visible until it leaves the screen (data-playing). */
function getDiagramObserver(): IntersectionObserver {
  diagramObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const panel = entry.target as HTMLElement
        if (entry.intersectionRatio >= 0.6) panel.dataset.playing = ''
        else if (!entry.isIntersecting) delete panel.dataset.playing
      }
    },
    { threshold: [0, 0.6] },
  )
  return diagramObserver
}

/**
 * Ref callback for a streak block or the magenta rule: sets data-inview (motion.md §9); a streak
 * block is also measured for the glitch guards (§8).
 */
export function observeInView(element: HTMLElement | null) {
  if (!element) return
  const streaks = element.classList.contains('streaks')
  getInViewObserver().observe(element)
  if (streaks) getSizeObserver().observe(element)
  return () => {
    getInViewObserver().unobserve(element)
    visibleStreaks.delete(element)
    if (streaks) getSizeObserver().unobserve(element)
  }
}

/** Ref callback for the diagram panel: sets data-playing for the C6 loop (motion.md §2). */
export function observeDiagram(element: HTMLElement | null) {
  if (!element) return
  getDiagramObserver().observe(element)
  return () => getDiagramObserver().unobserve(element)
}

// --- Runtime -----------------------------------------------------------------------------------

const INTRO_END_MS = 1100
const FIRST_GLITCH_MS = INTRO_END_MS + 2500
const GLITCH_FLOOR_MS = 3000
const CYAN_SLIPS = [-12, -8, -6, 6, 8, 12] as const
const MAGENTA_SLIPS = [-6, -4, 4, 6] as const
const TEAR_SHIFTS = [-10, 10] as const
/** Flash budget (motion.md §8): above this height a magenta slip would change too much area. */
const MAGENTA_MAX_BLOCK_HEIGHT = 1090
/** Flash budget (motion.md §8): the tear band never exceeds this height, px. */
const TEAR_MAX_BAND = 240

/** A random element; only a list that may be empty can give `undefined`. */
function pick<T>(values: readonly [T, ...T[]]): T
function pick<T>(values: readonly T[]): T | undefined
function pick<T>(values: readonly T[]): T | undefined {
  return values[Math.floor(Math.random() * values.length)]
}
const between = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Starts the glitch scheduler and the end of the load sequence, and opens the gate of the
 * continuous effects and of the pause controls (data-motion-ready on <html>). The in-view flags it
 * relies on are registered by each element (observeInView, observeDiagram).
 * Call once on the client, after hydration; returns the cleanup, which closes the gate again.
 */
export function startMotionRuntime(): () => void {
  const root = document.documentElement
  const reduced = reducedQuery ?? window.matchMedia(REDUCED_QUERY)
  const cleanups: (() => void)[] = []

  root.dataset.motionReady = ''
  cleanups.push(() => {
    delete root.dataset.motionReady
  })

  // The load sequence plays once: after it, pausing and resuming must not replay it.
  const introTimer = window.setTimeout(
    () => {
      root.dataset.intro = 'done'
    },
    Math.max(0, INTRO_END_MS + 100 - performance.now()),
  )
  cleanups.push(() => window.clearTimeout(introTimer))

  // Glitch scheduler: one event at a time, page-wide, never while paused, reduced or hidden.
  let timer: number | undefined
  let running: Animation | undefined
  let lastStart = Number.NEGATIVE_INFINITY

  const allowed = () => !readPaused() && !reduced.matches && !document.hidden

  const stop = () => {
    window.clearTimeout(timer)
    timer = undefined
    running?.cancel()
    running = undefined
  }

  const schedule = (delay: number) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(fire, delay)
  }

  const fire = () => {
    timer = undefined
    if (!allowed()) return
    const sinceLast = performance.now() - lastStart
    if (sinceLast < GLITCH_FLOOR_MS) {
      schedule(GLITCH_FLOOR_MS - sinceLast)
      return
    }
    const block = pick([...visibleStreaks])
    if (!block) {
      schedule(between(5000, 11000))
      return
    }
    const roll = Math.random()
    const blockHeight = blockHeights.get(block) ?? 0
    // Slip cyan 35%, slip magenta 25%, tear 40%; on a block too tall for a magenta slip's area,
    // its share goes to the tear (motion.md §8).
    const cyan = roll < 0.35
    const magenta = !cyan && roll < 0.6 && blockHeight <= MAGENTA_MAX_BLOCK_HEIGHT
    let target: HTMLElement | null
    let keyframe: Keyframe
    let duration: number
    if (cyan || magenta) {
      target = block.querySelector<HTMLElement>(
        cyan ? '.streaks__slip--cyan' : '.streaks__slip--magenta',
      )
      keyframe = { transform: `translateX(${pick(cyan ? CYAN_SLIPS : MAGENTA_SLIPS)}px)` }
      duration = 90
    } else {
      target = block.querySelector<HTMLElement>('.streaks__tear')
      if (target) {
        // The band is chosen while the layer is invisible: only opacity and transform change
        // during the event. 3 to 10% of the block, never more than TEAR_MAX_BAND px.
        const cap = blockHeight > 0 ? (TEAR_MAX_BAND / blockHeight) * 100 : 10
        const height = Math.min(between(3, 10), cap)
        const top = between(10, 85 - height)
        target.style.clipPath = `inset(${top.toFixed(1)}% 0 ${(100 - top - height).toFixed(1)}% 0)`
      }
      keyframe = { opacity: 1, transform: `translateX(${pick(TEAR_SHIFTS)}px)` }
      duration = 110
    }
    if (!target) {
      schedule(between(5000, 11000))
      return
    }
    lastStart = performance.now()
    const kind = target.classList.contains('streaks__tear') ? 'tear' : 'slip'
    // Test hook (motion.md §8): the block carries data-glitch while the event runs, and
    // document receives an "mc:glitch" event at its start.
    block.dataset.glitch = kind
    document.dispatchEvent(
      new CustomEvent('mc:glitch', {
        detail: { kind, target: target.className, duration, keyframe },
      }),
    )
    // Two identical keyframes and no fill: the offset appears at once, holds, and is removed at
    // once (a stepped change, one flash at most).
    const animation = target.animate([keyframe, keyframe], { duration })
    running = animation
    animation.oncancel = () => {
      delete block.dataset.glitch
    }
    animation.onfinish = () => {
      delete block.dataset.glitch
      running = undefined
      schedule(between(5000, 11000))
    }
  }

  const resume = () => {
    if (!allowed()) {
      stop()
      return
    }
    if (timer === undefined && !running) {
      const sinceStart = performance.now()
      schedule(sinceStart < FIRST_GLITCH_MS ? FIRST_GLITCH_MS - sinceStart : between(5000, 11000))
    }
  }

  resume()
  cleanups.push(subscribePaused(resume))
  reduced.addEventListener('change', resume)
  cleanups.push(() => reduced.removeEventListener('change', resume))
  document.addEventListener('visibilitychange', resume)
  cleanups.push(() => document.removeEventListener('visibilitychange', resume))
  cleanups.push(stop)

  return () => cleanups.forEach((cleanup) => cleanup())
}
