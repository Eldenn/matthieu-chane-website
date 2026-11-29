// Motion: reduced motion, the pause control (WCAG 2.2.2), the glitch scheduler and the flash
// budget (WCAG 2.3.1). Oracle: document.getAnimations() and the recorded Element.animate calls.
import { expect, test } from '@playwright/test'

import {
  listAnimations,
  openHome,
  pauseMotion,
  readGlitchMarks,
  readGlitches,
  recordGlitches,
  runningAnimations,
  scrollThrough,
} from './support/home'

const STATIC_CLOCK = 'BORDEAUX · EUROPE/PARIS'

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('nothing moves at load, on scroll or over time, and the page is complete', async ({
    page,
  }) => {
    await recordGlitches(page)
    await openHome(page)
    expect(await runningAnimations(page)).toEqual([])

    await scrollThrough(page)
    expect(await runningAnimations(page)).toEqual([])

    // Over the first glitch slot (3.6 s) and beyond: still nothing.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(5_000)
    expect(await runningAnimations(page)).toEqual([])
    expect(await readGlitches(page)).toEqual([])

    // Content in place: every revealed block and heading fully visible, unclipped.
    const hidden = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          '.reveal, .section-title, .card, .colophon__row, h1 img, .hero__body > *',
        ),
      ]
        .filter((el) => {
          const s = getComputedStyle(el)
          return Number(s.opacity) < 1 || s.clipPath !== 'none' || s.transform !== 'none'
        })
        .map((el) => el.className),
    )
    expect(hidden).toEqual([])
    await expect(page.locator('.hud-clock')).toHaveText(STATIC_CLOCK)
  })

  test('the pause control is hidden in both places', async ({ page }) => {
    await openHome(page)
    await expect(page.locator('.motion-toggle--nav')).toBeHidden()
    await expect(page.locator('.motion-toggle--footer')).toBeHidden()
  })
})

test.describe('pause control', () => {
  test('stops every continuous animation, announces the state on both instances, persists', async ({
    page,
  }) => {
    await recordGlitches(page)
    await openHome(page)
    // Precondition: continuous animations run by default.
    const infiniteBefore = (await runningAnimations(page)).filter((a) => a.iterations === -1)
    expect(infiniteBefore.length).toBeGreaterThan(0)
    await expect(page.locator('.hud-clock')).toHaveText(/^BORDEAUX\s\d{2}:\d{2}$/)

    await pauseMotion(page)
    for (const toggle of await page.locator('.motion-toggle').all()) {
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    }
    expect(await page.evaluate(() => localStorage.getItem('mc-motion'))).toBe('paused')
    expect((await listAnimations(page)).filter((a) => a.iterations === -1)).toEqual([])
    expect(await runningAnimations(page)).toEqual([])
    await expect(page.locator('.hud-clock')).toHaveText(STATIC_CLOCK)

    // Reload: still paused, before and after hydration, and no glitch over the first slot.
    // (Colour transitions of the toggle at hydration are covered by their own test below.)
    await page.reload()
    expect(await page.locator('html').getAttribute('data-motion')).toBe('paused')
    expect(await runningAnimations(page, { transitions: false })).toEqual([])
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
    for (const toggle of await page.locator('.motion-toggle').all()) {
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    }
    await page.waitForTimeout(4_500)
    await scrollThrough(page)
    expect(await runningAnimations(page)).toEqual([])
    expect(await readGlitches(page)).toEqual([])
  })

  test('a stored pause means no animation at first paint', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('mc-motion', 'paused'))
    await page.goto('/', { waitUntil: 'commit' })
    await page.waitForFunction(() => document.body !== null)
    expect(await page.locator('html').getAttribute('data-motion')).toBe('paused')
    await page.waitForLoadState('load')
    expect(await runningAnimations(page, { transitions: false })).toEqual([])
  })

  test('a stored pause shows the pressed control without a transition at hydration', async ({
    page,
  }) => {
    // Regression QA-HOME-01: the pressed look comes from the state set before first paint, so
    // hydration only changes aria-pressed and no colour transition plays.
    await page.addInitScript(() => localStorage.setItem('mc-motion', 'paused'))
    await page.goto('/')
    await expect(page.locator('.motion-toggle--nav')).toHaveAttribute('aria-pressed', 'true')
    expect(await runningAnimations(page)).toEqual([])
  })

  test('the footer instance resumes motion for both', async ({ page }) => {
    await openHome(page)
    await pauseMotion(page)
    await page.locator('.motion-toggle--footer').click()
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused')
    for (const toggle of await page.locator('.motion-toggle').all()) {
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    }
    expect(await page.evaluate(() => localStorage.getItem('mc-motion'))).toBe('running')
    const infinite = (await runningAnimations(page)).filter((a) => a.iterations === -1)
    expect(infinite.length).toBeGreaterThan(0)
  })
})

test.describe('glitches and flashes', () => {
  test('glitch events over 20 s: at least 3 s apart, on streaks only, one flash at most each', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await recordGlitches(page)
    await openHome(page)
    await page.waitForTimeout(20_000)
    // Read between two events (they are at least 3 s apart), never in the middle of one.
    await expect(page.locator('[data-glitch]')).toHaveCount(0)
    const events = await readGlitches(page)
    const marks = await readGlitchMarks(page)

    // The first slot is 3.6 s, then 5 to 11 s after each event: at least 2 in 20 s.
    expect(events.length, JSON.stringify(events)).toBeGreaterThanOrEqual(2)
    expect(events[0]!.at).toBeGreaterThanOrEqual(3_500)
    for (let i = 1; i < events.length; i++) {
      expect(events[i]!.at - events[i - 1]!.at).toBeGreaterThanOrEqual(3_000)
    }
    for (const event of events) {
      expect(event.kind).toMatch(/^(slip|tear)$/)
      expect(event.target).toMatch(
        event.kind === 'tear' ? /\bstreaks__tear\b/ : /\bstreaks__slip--(cyan|magenta)\b/,
      )
      expect(event.block).toMatch(/\bstreaks\b/)
      expect(event.duration).toBeLessThanOrEqual(110)
    }

    // data-glitch: set once per event on a streak block, removed within the event's duration
    // (plus a frame or two), never on two blocks at once.
    const sets = marks.filter((m) => m.value !== null)
    expect(sets.map((m) => m.value)).toEqual(events.map((e) => e.kind))
    let open: (typeof marks)[number] | undefined
    for (const mark of marks) {
      if (mark.value !== null) {
        expect(open, 'two glitches overlap').toBeUndefined()
        open = mark
      } else {
        expect(open).toBeDefined()
        expect(mark.at - open!.at).toBeLessThanOrEqual(110 + 100)
        open = undefined
      }
    }
  })

  test('no continuous animation alternates more than 3 times per second', async ({ page }) => {
    // v1 scrolled to the diagram ([data-diagram], C6); it is gone in v2. The continuous effects
    // are now the streak blocks' (C1, C2), the caret (C3) and the rule (C4): read them in the
    // hero and in the contact, and require them to be there, so the test never passes on an
    // empty set (motion.md §10).
    await openHome(page)
    const loopsHere = () =>
      page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations === Infinity)
          .map((a) => {
            const effect = a.effect as KeyframeEffect
            const target = effect.target as Element | null
            return {
              name: (a as CSSAnimation).animationName,
              target: String(target?.getAttribute('class') ?? ''),
              where: target?.closest('.hero .streaks')
                ? 'hero streaks'
                : target?.closest('#contact .streaks')
                  ? 'contact streaks'
                  : 'elsewhere',
              running: a.playState === 'running',
              duration: Number(effect.getComputedTiming().duration),
              keyframes: effect.getKeyframes().length,
            }
          }),
      )
    const loops = [...(await loopsHere())]
    await page.evaluate(() => {
      document.querySelector('#contact .streaks')?.scrollIntoView({ block: 'center' })
    })
    await page.waitForTimeout(500)
    loops.push(...(await loopsHere()))
    for (const where of ['hero streaks', 'contact streaks']) {
      expect(
        loops.some((l) => l.running && l.where === where),
        `a continuous animation runs in the ${where}`,
      ).toBe(true)
    }
    for (const loop of loops) {
      // Each keyframe boundary is at most one change: changes per second must stay under 3.
      const changesPerSecond = (loop.keyframes - 1) / (loop.duration / 1000)
      expect(changesPerSecond, `${loop.name} on ${loop.target}`).toBeLessThan(3)
      expect(loop.duration, `${loop.name} on ${loop.target}`).toBeGreaterThanOrEqual(2_000)
    }
  })
})
