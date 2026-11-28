// Shared helpers for the homepage tests: navigation, the glitch recorder and animation probes.
import { expect, type Page } from '@playwright/test'

/**
 * The brand colours (BRAND §3), as `r,g,b`. BRAND announces eleven but its palette block lists
 * these ten; the ten are the reference.
 */
export const BRAND_COLOURS = {
  signal: '247,230,0',
  cyan: '25,227,230',
  magenta: '255,46,158',
  nuit: '6,18,26',
  petrole: '11,26,34',
  petroleClair: '17,38,47',
  petroleTrait: '30,57,69',
  os: '233,238,240',
  platine: '197,205,209',
  acier: '126,150,163',
} as const satisfies Record<string, string>

export const BRAND_FONTS = ['Big Shoulders Display', 'Chakra Petch', 'JetBrains Mono']

/** The decorative motifs that must be hidden from assistive technologies. */
export const DECORATIVE_SELECTORS = [
  '.streaks',
  '.rule',
  '.caret',
  '.out-link__arrow',
  '.motion-toggle__box',
]

/**
 * Opens the homepage and waits for the motion runtime: it marks the end of the load sequence
 * with data-intro="done" on <html> about 1.2 s after navigation (src/lib/motion.ts).
 */
export async function openHome(page: Page, path = '/') {
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
}

/** Pauses through the nav control, waits for the shared state and the toggle's own transitions. */
export async function pauseMotion(page: Page) {
  await page.locator('.motion-toggle--nav').click()
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused')
  // H5: the toggle's 160 ms colour feedback is user-driven and allowed; let it end.
  await page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some((a) => a instanceof CSSTransition && a.playState === 'running'),
  )
}

export interface GlitchEvent {
  /** performance.now() at the call, in ms since navigation start. */
  at: number
  target: string
  duration: number
  keyframes: string
}

/**
 * Records every Web Animations API call (`Element.animate`), which is how the glitch scheduler
 * plays G1 and G2 (motion.md §8). The page exposes no test hook, so the test wraps the method
 * before any page script runs. CSS animations do not go through `animate()`.
 */
export async function recordGlitches(page: Page) {
  await page.addInitScript(() => {
    const events: unknown[] = []
    ;(window as unknown as { __glitches: unknown[] }).__glitches = events
    const original = Element.prototype.animate
    Element.prototype.animate = function (keyframes, options) {
      events.push({
        at: performance.now(),
        target: typeof this.className === 'string' ? this.className : '',
        duration: typeof options === 'number' ? options : Number(options?.duration ?? 0),
        keyframes: JSON.stringify(keyframes),
      })
      return original.call(this, keyframes, options)
    }
  })
}

export function readGlitches(page: Page): Promise<GlitchEvent[]> {
  return page.evaluate(() => (window as unknown as { __glitches?: GlitchEvent[] }).__glitches ?? [])
}

export interface AnimationInfo {
  kind: 'css-animation' | 'transition' | 'waapi'
  name: string
  target: string
  playState: string
  iterations: number | null
  duration: number | null
  finished: boolean
}

/** Every animation of the document (CSS animations, transitions and WAAPI), described. */
export function listAnimations(page: Page): Promise<AnimationInfo[]> {
  return page.evaluate(() =>
    document.getAnimations().map((animation) => {
      const effect = animation.effect as KeyframeEffect | null
      const timing = effect?.getComputedTiming()
      const target = effect?.target as Element | null | undefined
      const name =
        (animation as CSSAnimation).animationName ??
        (animation as CSSTransition).transitionProperty ??
        animation.id
      const iterations = timing?.iterations ?? null
      const progress = timing?.progress
      return {
        kind:
          typeof CSSTransition !== 'undefined' && animation instanceof CSSTransition
            ? ('transition' as const)
            : typeof CSSAnimation !== 'undefined' && animation instanceof CSSAnimation
              ? ('css-animation' as const)
              : ('waapi' as const),
        name: name || '(waapi)',
        target: target
          ? `${target.tagName.toLowerCase()}.${String(target.getAttribute('class') ?? '')}${effect?.pseudoElement ?? ''}`
          : '(none)',
        playState: animation.playState,
        iterations: iterations === Infinity ? -1 : iterations,
        duration: typeof timing?.duration === 'number' ? timing.duration : null,
        finished: animation.playState === 'finished' || progress === null,
      }
    }),
  )
}

/** Animations that are playing and not finished: what "moving" means for the tests. */
export async function runningAnimations(page: Page, options: { transitions?: boolean } = {}) {
  const { transitions = true } = options
  return (await listAnimations(page)).filter(
    (a) => a.playState === 'running' && !a.finished && (transitions || a.kind !== 'transition'),
  )
}

/** Scrolls the whole page in steps, to run every scroll-driven animation once. */
export async function scrollThrough(page: Page, step = 300, pauseMs = 60) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(pauseMs)
  }
}
