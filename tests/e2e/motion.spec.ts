// Motion: reduced motion, the glitch scheduler and the flash
// budget (WCAG 2.3.1). Oracle: document.getAnimations() and the recorded Element.animate calls.
import { expect, test } from '@playwright/test'

import {
  openHome,
  readGlitches,
  readGlitchMarks,
  recordGlitches,
  runningAnimations,
  scrollSiteTo,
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
    await scrollSiteTo(page, 0)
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
    await expect(page.locator('.hero .hud-clock')).toHaveText(STATIC_CLOCK)
  })
})

test.describe('glitches and flashes', () => {
  test('glitch events over 20 s: at least 1.5 s apart, on streaks only, 140 ms at most each', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await recordGlitches(page)
    await openHome(page)
    await page.waitForTimeout(20_000)
    // Read between two events (they are at least 1.5 s apart), never in the middle of one.
    await expect(page.locator('[data-glitch]')).toHaveCount(0)
    const events = await readGlitches(page)
    const marks = await readGlitchMarks(page)

    // The first slot is 3.6 s, then 1.8 to 4.5 s after each event in the hero: at least 4 in 20 s.
    expect(events.length, JSON.stringify(events)).toBeGreaterThanOrEqual(4)
    expect(events[0]!.at).toBeGreaterThanOrEqual(3_500)
    for (let i = 1; i < events.length; i++) {
      expect(events[i]!.at - events[i - 1]!.at).toBeGreaterThanOrEqual(1_500)
    }
    for (const event of events) {
      expect(event.kind).toMatch(/^(slip|tear)$/)
      expect(event.target).toMatch(
        event.kind === 'tear' ? /\bstreaks__tear\b/ : /\bstreaks__slip--(cyan|magenta)\b/,
      )
      expect(event.block).toMatch(/\bstreaks\b/)
      expect(event.duration).toBeLessThanOrEqual(140)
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
        expect(mark.at - open!.at).toBeLessThanOrEqual(140 + 100)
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
      // Instant: the page scrolls smoothly by default, and that scroll is not over in 500 ms.
      document
        .querySelector('#contact .streaks')
        ?.scrollIntoView({ block: 'center', behavior: 'instant' })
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
