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

/** The decorative motifs that must be hidden from assistive technologies (spec.md §6). */
export const DECORATIVE_SELECTORS = [
  '.streaks',
  '.rule',
  '.caret',
  '.out-link__arrow',
  '.demo__sketch',
  '.demo__sign',
  '.swatch',
]

/** The shown sections of <main> after the hero, in order (spec.md §2). `#colophon` is hidden. */
export const SECTION_IDS = ['parcours', 'projets', 'contact']

/** Visible text with French no-break spaces folded to plain spaces. */
export const fold = (text: string) =>
  text
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Opens the homepage and waits for the motion runtime: it marks the end of the load sequence
 * with data-intro="done" on <html> about 1.2 s after navigation (src/lib/motion.ts).
 */
export async function openHome(page: Page, path = '/') {
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
}

/** The still image of the page: asks for reduced motion, then waits for the transitions to end. */
export async function pauseMotion(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some((a) => a instanceof CSSTransition && a.playState === 'running'),
  )
}

export interface GlitchEvent {
  /** performance.now() at the event, in ms since navigation start. */
  at: number
  kind: string
  /** Class of the animated layer. */
  target: string
  duration: number
  keyframe: string
  /** The streak block that carried data-glitch for this event. */
  block: string
}

export interface GlitchMark {
  at: number
  block: string
  /** The data-glitch value, or null when the attribute was removed. */
  value: string | null
}

/**
 * Records the glitch scheduler through its test hook (motion.md §8): each event starts with a
 * `mc:glitch` CustomEvent on document, and its streak block carries `data-glitch="slip|tear"`
 * while it runs. Both are recorded from the first page script on.
 */
export async function recordGlitches(page: Page) {
  await page.addInitScript(() => {
    const store = { events: [] as unknown[], marks: [] as unknown[] }
    ;(window as unknown as { __glitch: typeof store }).__glitch = store
    document.addEventListener('mc:glitch', (event) => {
      const detail = (event as CustomEvent).detail ?? {}
      store.events.push({
        at: performance.now(),
        kind: String(detail.kind),
        target: String(detail.target),
        duration: Number(detail.duration),
        keyframe: JSON.stringify(detail.keyframe),
        block: String(document.querySelector('[data-glitch]')?.getAttribute('class') ?? ''),
      })
    })
    new MutationObserver((records) => {
      for (const record of records) {
        const el = record.target as Element
        store.marks.push({
          at: performance.now(),
          block: el.getAttribute('class') ?? '',
          value: el.getAttribute('data-glitch'),
        })
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-glitch'] })
  })
}

export function readGlitches(page: Page): Promise<GlitchEvent[]> {
  return page.evaluate(
    () => (window as unknown as { __glitch?: { events: GlitchEvent[] } }).__glitch?.events ?? [],
  )
}

export function readGlitchMarks(page: Page): Promise<GlitchMark[]> {
  return page.evaluate(
    () => (window as unknown as { __glitch?: { marks: GlitchMark[] } }).__glitch?.marks ?? [],
  )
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

/** The site's window: the page's content since the page is a desktop (docs/design/os/). */
export const SITE = '#app-site'
/** What scrolls the site: its window's body, not the document. */
export const SITE_SCROLLER = `${SITE} .os-window__body`

export const scrollSiteTo = (page: Page, top: number) =>
  page.locator(SITE_SCROLLER).evaluate((el, y) => el.scrollTo({ top: y, behavior: 'instant' }), top)

export const siteScrollTop = (page: Page) =>
  page.locator(SITE_SCROLLER).evaluate((el) => el.scrollTop)

/** Scrolls the whole site in steps, to run every scroll-driven animation once. */
export async function scrollThrough(page: Page, step = 300, pauseMs = 60) {
  const height = await page.locator(SITE_SCROLLER).evaluate((el) => el.scrollHeight)
  expect(height, 'the site scrolls').toBeGreaterThan(2_000)
  for (let y = 0; y <= height; y += step) {
    await scrollSiteTo(page, y)
    await page.waitForTimeout(pauseMs)
  }
}
