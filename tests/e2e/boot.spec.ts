// The first-visit boot log B1 (ticket #6; motion.md §3.1; arbitration D1 to D8): when it plays and
// when it does not, how it is skipped, what each line states, how long it lasts, what it does to
// focus, the screen reader, the LCP, flashes and the layout. Oracle: the D8 test hook, recorded
// from the first page script by support/boot.ts, the paint timing entries, axe, and real pixels.
// playwright.config.ts makes every other test a returning visitor (mc-boot = seen); the tests
// that need the boot log start from FIRST_VISIT.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import {
  BOOT_CAP_MS,
  BOOT_FLOOR_MS,
  BOOT_SOURCES,
  CARTOUCHE_MAX,
  FIRST_VISIT,
  L5_SELECTORS,
  cartoucheBox,
  cartoucheShown,
  endFrame,
  firstPaint,
  lineHistory,
  orderViolations,
  readBoot,
  readSegmentsAtEnd,
  recordBoot,
  recordSegmentsAtEnd,
  waitBootEnd,
  waitBootPlaying,
  type BootRecord,
} from './support/boot'
import { FLASH_AREA_PX, darkShare, flashSequence, signalShare, type Rect } from './support/flash'
import {
  BRAND_COLOURS,
  fold,
  openHome,
  readGlitches,
  recordGlitches,
  runningAnimations,
} from './support/home'

/**
 * Margin on the 1500 ms cap, desktop profile, no throttling: the cap leaves no slack by design
 * (E ≤ 1080 ms, exit 180 ms, L5 240 ms: 1500 ms exactly), and what the test sees is late by a
 * timer's lateness on a loaded CI runner (two workers) plus one or two frames before the recorder
 * samples the change (16.7 ms each). 100 ms is six frames: a real overrun of the design (a
 * missing cap, a minimum shown time added at the end) is larger.
 */
const CAP_MARGIN_MS = 100
/**
 * Same, with the CPU slowed four times and the bundle held so that its evaluation falls on L5 (by
 * construction): the bundle's long task, measured at 55 to 113 ms on the mobile profile (×4),
 * delays L5's last frame, up to twice as much when the runner's CPU is shared. Measured: 1535 to
 * 1589 ms with four workers, 1801 ms once with the whole suite on eight.
 */
const CAP_MARGIN_SLOW_MS = 350
/** The cartouche's own end (cap E + exit) leaves room for L5: 1500 − 240 ms (D3). */
const CARTOUCHE_END_MS = BOOT_CAP_MS - 240
/** A skip is instant (D7): the cartouche gone and L5 at rest within three frames of the input. */
const SKIP_MS = 50

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const bootMarks = (rec: BootRecord) => rec.marks.filter((m) => m.name === 'data-boot')
const endEvents = (rec: BootRecord) => rec.events.filter((e) => e.phase === 'end')
const storedBoot = (page: Page) =>
  page.evaluate(() => {
    try {
      return localStorage.getItem('mc-boot')
    } catch {
      return 'storage throws'
    }
  })

/** The boot log never played: no data-boot at any time, no cartouche on any frame. */
function expectNeverPlayed(rec: BootRecord) {
  expect(bootMarks(rec), 'data-boot marks').toEqual([])
  expect(
    rec.events.map((e) => e.phase),
    'mc:boot events',
  ).toEqual([])
  expect(rec.firstFrame, 'a first frame was recorded').not.toBeNull()
  expect(rec.firstFrame!.boot).toBeNull()
  expect(rec.frames.filter((f) => f.visible).length, 'frames showing the cartouche').toBe(0)
  expect(rec.frames.length).toBeGreaterThan(10)
}

function annotate(name: string, value: unknown) {
  test.info().annotations.push({ type: name, description: JSON.stringify(value) })
}

test.describe('first visit', () => {
  test.use({ storageState: FIRST_VISIT })

  test('plays once: in the first frame, written as seen when it starts, then done', async ({
    page,
  }) => {
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    await page.waitForTimeout(200)
    const rec = await readBoot(page)

    const marks = bootMarks(rec)
    expect(marks.map((m) => m.value)).toEqual(['playing', 'done'])
    // D7: mc-boot is written at the decision to play, so a reload in the middle does not replay.
    expect(marks[0]!.seen).toBe('seen')
    expect(await storedBoot(page)).toBe('seen')
    // D1: the cartouche is in the first frame (one change only: its exit).
    expect(rec.firstFrame).toMatchObject({ boot: 'playing', visible: true })
    expect(rec.frames.filter((f) => f.visible).length).toBeGreaterThan(5)
    expect(rec.frames.at(-1)).toMatchObject({ visible: false, l5Final: true })

    // The hook: start first, one end, with a reason of a natural end.
    expect(rec.events[0]?.phase).toBe('start')
    expect(rec.events.at(-1)?.phase).toBe('end')
    expect(endEvents(rec)).toHaveLength(1)
    expect(endEvents(rec)[0]!.reason).toMatch(/^(complete|cap)$/)
    for (const event of rec.events) {
      expect(event.at, `${event.phase} carries performance.now()`).toBeGreaterThan(0)
      expect(Math.abs(event.at - event.received), event.phase).toBeLessThan(50)
    }
    // Every line event names a line of the cartouche.
    for (const event of rec.events.filter((e) => e.phase === 'line')) {
      await expect(page.locator(`[data-boot-line="${event.id}"]`)).toHaveCount(1)
    }
    await expect(page.locator('[data-boot-line]').first()).toBeAttached()
  })

  test('every line states a true value from its source, whole, and no other number (D4)', async ({
    page,
  }) => {
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    const rec = await readBoot(page)
    const history = lineHistory(rec.frames)
    expect(history.size, 'lines shown').toBeGreaterThan(0)

    const hud = fold((await page.locator('.hero__hud').textContent()) ?? '')
    const date = hud.match(/BUILD (\d{4}-\d{2}-\d{2})\b/)?.[1]
    const commit = hud.match(/COMMIT ([0-9a-f]{7})\b/)?.[1] ?? null
    expect(date, 'the HUD shows the build date').toBeTruthy()
    const striesRow = page
      .locator('#colophon .colophon__row')
      .filter({ has: page.locator('dt', { hasText: /^Stries$/ }) })
    const striesText = (await striesRow.count()) ? fold((await striesRow.textContent()) ?? '') : ''
    const streakCommits = striesText.match(/les (\d+) derniers commits/)?.[1] ?? null
    const responseEnd = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as
        PerformanceNavigationTiming | undefined
      return nav ? nav.responseEnd : null
    })
    const motionReady = rec.marks.find((m) => m.name === 'data-motion-ready' && m.value !== null)

    const lastInt = (text: string) => Number(text.match(/(\d+)(?!.*\d)/)?.[1] ?? Number.NaN)
    const shownAt = (id: string) =>
      rec.frames.find((f) => f.lines?.some((l) => l.id === id))?.at ?? Number.POSITIVE_INFINITY
    const sources = new Map<string, string>()

    for (const [id, { source, texts }] of history) {
      const tokens = source.split(/\s+/).filter(Boolean)
      for (const token of tokens) expect(BOOT_SOURCES as readonly string[], id).toContain(token)
      const text = texts.at(-1)!
      sources.set(tokens.includes('build.date') ? 'build.date' : tokens[0]!, text)
      // Whole lines (option A): a line never grows letter by letter; only its numbers may change.
      expect(
        new Set(texts.map((t) => t.replace(/\d+/g, '#'))).size,
        `${id}: ${texts.join(' | ')}`,
      ).toBe(1)

      const values: string[] = []
      if (tokens.includes('build.date')) {
        expect(text, id).toContain(date!)
        values.push(date!)
        if (commit) {
          expect(text, id).toContain(commit)
          values.push(commit)
        } else expect(text, id).not.toMatch(/\b[0-9a-f]{7}\b/)
      } else if (tokens.includes('streaks.count')) {
        expect(streakCommits, 'a Stries line needs the colophon row').not.toBeNull()
        expect(text, id).toMatch(new RegExp(`\\b${streakCommits}\\b`))
        values.push(streakCommits!)
      } else if (tokens.includes('nav.responseEnd')) {
        expect(
          Math.abs(lastInt(text) - Math.round(responseEnd ?? Number.NaN)),
          id,
        ).toBeLessThanOrEqual(1)
        values.push(String(lastInt(text)))
      } else if (tokens.includes('logo.decode')) {
        const t = lastInt(text)
        // Not before the page arrived, not after our own decode() of the same image, and known
        // when it is shown.
        expect(t, id).toBeGreaterThanOrEqual(Math.round(responseEnd ?? 0) - 1)
        expect(rec.logoDecoded, 'our decode() resolved').not.toBeNull()
        expect(t, id).toBeLessThanOrEqual(rec.logoDecoded! + 20)
        expect(t, id).toBeLessThanOrEqual(shownAt(id) + 1)
        values.push(String(t))
      } else if (tokens.includes('fonts.loaded')) {
        const k = Number(text.match(/(\d)\s*\/\s*3/)?.[1])
        expect(k, id).toBeGreaterThanOrEqual(1)
        const event = rec.events.filter((e) => e.phase === 'line' && e.id === id).at(-1)
        expect(event, `${id} has a line event`).toBeDefined()
        expect(k, `${id}: brand families loaded at the event`).toBe(event!.families)
        values.push(`${k}`, '3')
      } else if (tokens.includes('hydration')) {
        expect(motionReady, 'the shell effects ran').toBeDefined()
        expect(Math.abs(lastInt(text) - motionReady!.at), id).toBeLessThanOrEqual(50)
        values.push(String(lastInt(text)))
      }
      let rest = text
      for (const value of values) rest = rest.replace(value, '')
      expect(rest, `${id}: no unsourced number`).not.toMatch(/\d/)
    }
    // The lines that must be there, and the ones that must not.
    expect(sources.has('build.date'), 'the build line').toBe(true)
    expect(sources.has('streaks.count'), 'Stries line iff the colophon has the row').toBe(
      streakCommits !== null,
    )
    // The page arrived long before the exit: its line must have been shown.
    expect(responseEnd ?? 0, 'a navigation entry with responseEnd').toBeGreaterThan(0)
    expect(sources.has('nav.responseEnd'), 'the page line').toBe(true)
    annotate('boot lines', Object.fromEntries(sources))
  })

  test('the step bar follows the real steps: fonts held 600 ms move their step (D5)', async ({
    page,
  }) => {
    await page.route(/\.woff2$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600))
      await route.continue()
    })
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    const rec = await readBoot(page)
    const end = endEvents(rec)[0]!
    const progress = rec.events.filter((e) => e.phase === 'progress')
    expect(progress.length, 'progress events').toBeGreaterThan(1)
    let previous = 0
    for (const event of progress) {
      expect(BOOT_SOURCES as readonly string[]).toContain(event.source)
      expect(event.value).toBeGreaterThan(0)
      expect(event.value).toBeLessThanOrEqual(1)
      expect(event.value!, 'the bar never goes back').toBeGreaterThanOrEqual(previous)
      expect(event.at, 'no step after the end').toBeLessThanOrEqual(end.at)
      previous = event.value!
    }
    // The font steps come with the fonts, not on a schedule.
    const fonts = progress.filter((e) => e.source === 'fonts.loaded')
    expect(fonts.length, 'font steps').toBeGreaterThan(0)
    expect(rec.fontsDone.length, 'document.fonts loadingdone').toBeGreaterThan(0)
    for (const event of fonts) {
      expect(event.at).toBeGreaterThanOrEqual(600)
      expect(event.at).toBeGreaterThanOrEqual(rec.fontsDone[0]! - 5)
    }
    const fontLine = [...lineHistory(rec.frames)].find(([, l]) => l.source.includes('fonts.loaded'))
    // Fonts at ≈ 600 ms, the exit at 800 ms or later: the fonts line must have been shown.
    expect(fontLine, 'the fonts line was shown before the exit').toBeDefined()
    const shown = rec.frames.find((f) => f.lines?.some((l) => l.id === fontLine![0]))!
    expect(shown.at, 'the fonts line appears with the fonts').toBeGreaterThanOrEqual(600)
    // The bar mirrors the last step on <html>, where the head script writes it (D6); a missing
    // attribute fails here (Number(null) would be 0, so it is checked first).
    const attribute = await page.locator('html').getAttribute('data-boot-progress')
    expect(attribute, 'html[data-boot-progress]').not.toBeNull()
    const bar = Number(attribute)
    expect(Math.abs(bar - previous)).toBeLessThan(0.001)
    annotate(
      'steps',
      progress.map((e) => [e.source, Math.round(e.at), e.value]),
    )
  })

  test('ends by the first paint + 1500 ms, after the 800 ms reading floor (D2, D3)', async ({
    page,
  }) => {
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    await page.waitForTimeout(300)
    const rec = await readBoot(page)
    const t0 = await firstPaint(page)
    expect(Number.isFinite(t0), 'first paint entry').toBe(true)

    const end = endFrame(rec.frames)
    expect(end, 'a frame with the cartouche gone and L5 at rest, to the last frame').toBeDefined()
    const lastAnimationEnd = Math.max(
      0,
      ...rec.animations.filter((a) => a.type === 'animationend').map((a) => a.at),
    )
    const introDone = rec.marks.find((m) => m.name === 'data-intro' && m.value === 'done')!.at
    const total = Math.max(end!.at, lastAnimationEnd, introDone)
    const lastVisible = rec.frames.filter((f) => f.visible).at(-1)!
    annotate('boot timing (ms)', {
      firstPaint: Math.round(t0),
      endSinceNavigation: Math.round(total),
      endSinceFirstPaint: Math.round(total - t0),
      cartoucheShownSinceFirstPaint: Math.round(lastVisible.at - t0),
      reason: endEvents(rec)[0]?.reason,
    })
    expect(total - t0).toBeLessThanOrEqual(BOOT_CAP_MS + CAP_MARGIN_MS)
    expect(lastVisible.at - t0, 'shown for the reading floor').toBeGreaterThanOrEqual(
      BOOT_FLOOR_MS - 17,
    )
  })

  test('slowed down (CPU ×4, bundle held 1.5 s): the cap ends it and L5 still ends (D3, D6)', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    let held = 0
    await page.route(/\/assets\/(index|routes)-[^/]*\.js$/, async (route) => {
      held++
      await new Promise((resolve) => setTimeout(resolve, 1_500))
      await route.continue()
    })
    await recordBoot(page)
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-boot', /^(done|skipped)$/, {
      timeout: 10_000,
    })
    await expect(page.locator('html')).toHaveAttribute('data-motion-ready', '', { timeout: 20_000 })
    await page.waitForTimeout(500)
    const rec = await readBoot(page)
    const t0 = await firstPaint(page)
    expect(held, 'the bundle was held').toBeGreaterThan(0)
    expect(rec.firstFrame).toMatchObject({ boot: 'playing', visible: true })
    const ends = endEvents(rec)
    // The inline script holds the cap: its end may come before the bundle sends its listener.
    if (ends.length) expect(ends[0]!.reason).toBe('cap')
    const end = endFrame(rec.frames)
    expect(end, 'cartouche gone and L5 at rest, and it stays so after hydration').toBeDefined()
    const relative = (at: number | undefined) => (at === undefined ? null : Math.round(at - t0))
    const lastVisible = rec.frames.filter((f) => f.visible).at(-1)
    const l5Ends = rec.animations.filter(
      (a) => a.type === 'animationend' && /hero__(cta|hud)/.test(a.target),
    )
    const timeline = {
      firstPaintSinceNavigation: Math.round(t0),
      end: relative(end!.at),
      endEvent: relative(ends[0]?.at),
      lastCartoucheFrame: relative(lastVisible?.at),
      l5AnimationEnds: l5Ends.map((a) => [a.target, relative(a.at)]),
      introDone: relative(rec.marks.find((m) => m.name === 'data-intro' && m.value)?.at),
      motionReady: relative(rec.marks.find((m) => m.name === 'data-motion-ready')?.at),
      frameGapsOver50ms: rec.frames
        .slice(1)
        .map((f, i) => [relative(rec.frames[i]!.at), Math.round(f.at - rec.frames[i]!.at)])
        .filter(([, gap]) => gap! > 50),
    }
    annotate('slow timeline (ms since first paint)', timeline)
    // The cap holds the cartouche itself (the head script's timers, D6), at the ×1 margin.
    expect(lastVisible!.at - t0, JSON.stringify(timeline)).toBeLessThanOrEqual(
      CARTOUCHE_END_MS + CAP_MARGIN_MS,
    )
    expect(end!.at - t0, JSON.stringify(timeline)).toBeLessThanOrEqual(
      BOOT_CAP_MS + CAP_MARGIN_SLOW_MS,
    )
    // The interface step came after the exit: its line was never shown (D4).
    const shown = [...lineHistory(rec.frames).values()].map((l) => l.source)
    expect(shown.filter((s) => s.includes('hydration'))).toEqual([])
  })

  // At 360 px the hero sentence (31,320 px² of text) outgrows the logo (23,408 px²) and becomes
  // the LCP at the end of the load sequence, on main as well, with or without the boot log
  // (measured on the base build): not a boot log matter, so there the test only checks that no
  // LCP candidate comes from the cartouche. 412 px is Lighthouse's mobile width.
  for (const width of [1280, 412, 360]) {
    test(`the hero logo stays the LCP element, and every line is smaller than it (${width} px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      const areas = await page.evaluate(() => {
        const box = (el: Element) => {
          const r = el.getBoundingClientRect()
          return r.width * r.height
        }
        return {
          logo: box(document.querySelector('h1 img')!),
          lines: [...document.querySelectorAll('[data-boot-line]')].map(box),
        }
      })
      expect(areas.lines.length).toBeGreaterThan(0)
      for (const area of areas.lines) expect(area).toBeLessThan(areas.logo)
      // No input before reading the LCP: an input stops its recording.
      await waitBootEnd(page)
      const lcp = await page.evaluate(
        () =>
          new Promise<{ logo: boolean; fromBoot: number; entries: string[] }>((resolve) => {
            new PerformanceObserver((list) => {
              const all = list.getEntries() as (PerformanceEntry & {
                element: Element | null
                size: number
              })[]
              resolve({
                logo: all.at(-1)!.element === document.querySelector('h1 img'),
                fromBoot: all.filter((e) => e.element?.closest('[data-boot-log]')).length,
                entries: all.map(
                  (e) =>
                    `${Math.round(e.startTime)} ms ${e.size} px² ${e.element?.tagName}.${e.element?.getAttribute('class') ?? ''}`,
                ),
              })
            }).observe({ type: 'largest-contentful-paint', buffered: true })
          }),
      )
      annotate('lcp entries', lcp.entries)
      expect(lcp.fromBoot, lcp.entries.join(' | ')).toBe(0)
      if (width >= 412) expect(lcp.logo, lcp.entries.join(' | ')).toBe(true)
    })
  }

  test('no console error (hydration included) and no layout shift from the cartouche or L5', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(e.message))
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    await page.waitForTimeout(300)
    // CTO arbitration (step 4): the lines scroll in flow, as a log does (no transform, so no
    // layout read per frame): a shift whose sources are all inside the cartouche is accepted and
    // bounded (sum ≤ 0.005); none may come from outside it (header, main, logo, L1 to L5).
    const shifts = await page.evaluate(
      () =>
        new Promise<{ value: number; inside: string[]; outside: string[]; unknown: number }[]>(
          (resolve) => {
            const out: { value: number; inside: string[]; outside: string[]; unknown: number }[] =
              []
            const cartouche = (
              window as unknown as { __bootCartouche: () => Element | null }
            ).__bootCartouche()
            const name = (n: Element) =>
              `${n.tagName.toLowerCase()}.${n.getAttribute('class') ?? ''}`
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                const shift = entry as PerformanceEntry & {
                  value: number
                  sources: { node?: Node | null }[]
                }
                const nodes = shift.sources.map((s) =>
                  s.node instanceof Element ? s.node : (s.node?.parentElement ?? null),
                )
                out.push({
                  value: shift.value,
                  inside: nodes
                    .filter((n): n is Element => n !== null && (cartouche?.contains(n) ?? false))
                    .map(name),
                  outside: nodes
                    .filter((n): n is Element => n !== null && !(cartouche?.contains(n) ?? false))
                    .map(name),
                  unknown: nodes.filter((n) => n === null).length,
                })
              }
            }).observe({ type: 'layout-shift', buffered: true })
            setTimeout(() => resolve(out), 200)
          },
        ),
    )
    annotate('layout shifts', shifts)
    // Outside the cartouche, only the header's own font swap is allowed: the nav links narrow
    // when Chakra Petch arrives (0.00008 on a returning visit too, measured), under the header
    // rule of layout-stability.spec.ts (< 0.001); the browser may merge it with a line's move in
    // one entry. Nothing from main (logo, L1 to L5, the rest) and no unattributed source.
    const fromOutside = shifts.filter(
      (s) =>
        s.unknown > 0 ||
        s.outside.some((n) => !n.startsWith('ul.site-nav__links')) ||
        (s.outside.length > 0 && s.value >= 0.001),
    )
    expect(fromOutside).toEqual([])
    // Every other entry (all its sources in the cartouche, or merged with the font swap) counts.
    const inCartouche = shifts
      .filter((s) => s.inside.length > 0)
      .reduce((sum, s) => sum + s.value, 0)
    annotate('cartouche CLS', inCartouche)
    expect(inCartouche, JSON.stringify(shifts)).toBeLessThanOrEqual(0.005)
    expect(errors).toEqual([])
  })

  test('the first glitch comes 2.5 s or more after the end of the sequence (motion.md §8)', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await recordGlitches(page)
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    await page.waitForTimeout(6_000)
    const rec = await readBoot(page)
    const end = endFrame(rec.frames)!
    const glitches = await readGlitches(page)
    expect(glitches.length, 'a glitch came (the test is not empty)').toBeGreaterThan(0)
    expect(glitches[0]!.at).toBeGreaterThanOrEqual(end.at + 2_500 - 50)
  })

  test.describe('skip (D7)', () => {
    const skips: { name: string; reason: RegExp; act: (page: Page) => Promise<void> }[] = [
      {
        name: 'a click on the cartouche',
        reason: /^click$/,
        act: async (page) => {
          const box = (await cartoucheBox(page))!
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
        },
      },
      { name: 'Escape', reason: /^key$/, act: (page) => page.keyboard.press('Escape') },
      { name: 'Shift alone', reason: /^key$/, act: (page) => page.keyboard.press('Shift') },
      {
        name: 'the wheel',
        reason: /^wheel$/,
        act: async (page) => {
          await page.mouse.move(640, 400)
          await page.mouse.wheel(0, 200)
        },
      },
    ]
    for (const skip of skips) {
      test(`${skip.name} skips at once: cartouche gone, L5 at its end`, async ({ page }) => {
        await recordBoot(page)
        await page.goto('/')
        await waitBootPlaying(page)
        const url = page.url()
        await skip.act(page)
        await expect(page.locator('html')).toHaveAttribute('data-boot', 'skipped')
        await page.waitForTimeout(200)
        const rec = await readBoot(page)
        const input = rec.inputs.find((i) => i.type !== 'touchmove' && i.at > rec.firstFrame!.at)
        expect(input, 'the input reached the page').toBeDefined()
        const ends = endEvents(rec)
        expect(ends).toHaveLength(1)
        expect(ends[0]!.reason).toMatch(skip.reason)
        expect(ends[0]!.at - input!.at).toBeLessThanOrEqual(SKIP_MS)
        const after = rec.frames.find((f) => f.at >= input!.at && !f.visible && f.l5Final)
        expect(after, 'a frame with the cartouche gone and L5 at rest').toBeDefined()
        expect(after!.at - input!.at).toBeLessThanOrEqual(SKIP_MS)
        expect(rec.frames.filter((f) => f.at > after!.at && f.visible)).toEqual([])
        if (skip.name.startsWith('a click')) {
          // A click on the cartouche only skips: it does not follow the CTA under it.
          expect(page.url()).toBe(url)
          expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
        }
        if (skip.name === 'the wheel') {
          // No preventDefault: the wheel still scrolls.
          await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
        }
      })
    }

    test('Tab skips and moves the focus as usual: the skip link, visible (WCAG 2.4.11)', async ({
      page,
    }) => {
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      await page.keyboard.press('Tab')
      await expect(page.locator('.skip-link')).toBeFocused()
      expect(await cartoucheShown(page)).toBe(false)
      await expect(page.locator('.skip-link')).toBeInViewport()
      await expect(page.locator('html')).toHaveAttribute('data-boot', 'skipped')
      expect(endEvents(await readBoot(page))[0]?.reason).toBe('key')
    })

    test('Pause during the boot log, without an input event, jumps to its end (motion.md §3.1)', async ({
      page,
    }) => {
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      await expect(page.locator('html')).toHaveAttribute('data-motion-ready', '')
      expect(await page.locator('html').getAttribute('data-boot')).toBe('playing')
      // A click event only: no keydown nor pointerdown, so the skip listeners stay out of it.
      // This is the pause that does not come from an input in the page (motion.md §3.1).
      await page.locator('.motion-toggle--nav').dispatchEvent('click')
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused')
      await expect(page.locator('html')).toHaveAttribute('data-boot', 'done')
      await page.waitForTimeout(300)
      const rec = await readBoot(page)
      const end = endEvents(rec)
      expect(end).toHaveLength(1)
      expect(end[0]!.reason).toBe('pause')
      const after = rec.frames.find((f) => f.at >= end[0]!.at && !f.visible && f.l5Final)
      expect(after).toBeDefined()
      expect(after!.at - end[0]!.at).toBeLessThanOrEqual(SKIP_MS)
      expect(await runningAnimations(page, { transitions: false })).toEqual([])
      expect(await page.evaluate(() => localStorage.getItem('mc-motion'))).toBe('paused')
    })

    test('a real click on Pause during the boot log: it ends (reason click) and the pause holds', async ({
      page,
    }) => {
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      await expect(page.locator('html')).toHaveAttribute('data-motion-ready', '')
      // The toggle is in the header, never under the cartouche: a real pointer click reaches it.
      await page.locator('.motion-toggle--nav').click()
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused')
      await expect(page.locator('html')).toHaveAttribute('data-boot', 'skipped')
      await page.waitForTimeout(300)
      const rec = await readBoot(page)
      const end = endEvents(rec)
      expect(end).toHaveLength(1)
      // motion.md §3.1: the pointerdown ends B1 first, through the skip listeners.
      expect(end[0]!.reason).toBe('click')
      expect(rec.frames.at(-1)).toMatchObject({ visible: false, l5Final: true })
      expect(await runningAnimations(page, { transitions: false })).toEqual([])
      expect(await page.evaluate(() => localStorage.getItem('mc-motion'))).toBe('paused')
    })

    test('switching to reduced motion during the boot log ends it (reason pause, motion.md §7)', async ({
      page,
    }) => {
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect(page.locator('html')).toHaveAttribute('data-boot', 'done')
      await page.waitForTimeout(300)
      const rec = await readBoot(page)
      const ends = endEvents(rec)
      expect(ends).toHaveLength(1)
      expect(ends[0]!.reason).toBe('pause')
      expect(
        rec.inputs.filter((i) => i.at > rec.firstFrame!.at),
        'no input',
      ).toEqual([])
      expect(await cartoucheShown(page)).toBe(false)
      expect(rec.frames.at(-1)).toMatchObject({ visible: false, l5Final: true })
      // Nothing of B1 nor of L1 to L5 still runs, and the hero is complete.
      expect(
        (await runningAnimations(page, { transitions: false })).filter(
          (a) => a.target.includes('hero') || a.target.includes('boot'),
        ),
      ).toEqual([])
      for (const selector of [
        'h1 img',
        '.hero__role',
        '.hero__tagline',
        '.hero__positioning',
        ...L5_SELECTORS,
      ]) {
        expect(
          await page.locator(selector).evaluate((el) => {
            const s = getComputedStyle(el)
            return (
              Number(s.opacity) === 1 && /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(s.transform)
            )
          }),
          selector,
        ).toBe(true)
      }
    })

    test('a programmatic focus on the CTA skips (reason focus): visible, focused, not covered (review 2)', async ({
      page,
    }) => {
      // Not a key: a screen reader's virtual cursor, a script or history moves the focus with
      // no keydown. D1: the cartouche never covers a focused element (WCAG 2.4.11).
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      await page.locator('.hero__cta').focus()
      await expect(page.locator('.hero__cta')).toBeFocused()
      await expect(page.locator('html')).toHaveAttribute('data-boot', 'skipped')
      const rec = await readBoot(page)
      const ends = endEvents(rec)
      expect(ends).toHaveLength(1)
      expect(ends[0]!.reason).toBe('focus')
      expect(
        rec.inputs.filter((i) => i.at > rec.firstFrame!.at),
        'no key nor pointer input',
      ).toEqual([])
      await page.waitForTimeout(100)
      expect(await cartoucheShown(page)).toBe(false)
      const cta = await page.locator('.hero__cta').evaluate((el) => {
        const s = getComputedStyle(el)
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return {
          opacity: Number(s.opacity),
          transform: s.transform,
          pointerEvents: s.pointerEvents,
          focusVisible: el.matches(':focus-visible'),
          outline: parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none',
          notCovered: hit !== null && (hit === el || el.contains(hit)),
        }
      })
      expect(cta).toEqual({
        opacity: 1,
        transform: expect.stringMatching(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/),
        pointerEvents: expect.not.stringMatching(/^none$/),
        focusVisible: true,
        outline: true,
        notCovered: true,
      })
      await expect(page.locator('.hero__cta')).toBeInViewport()
    })

    test.describe('touch', () => {
      test.use({ hasTouch: true })

      test('a touch swipe skips at once (CDP touch events: pointerdown then touchmove)', async ({
        page,
      }) => {
        await recordBoot(page)
        await page.goto('/')
        await waitBootPlaying(page)
        const cdp = await page.context().newCDPSession(page)
        const point = (y: number) => [{ x: 640, y, id: 1 }]
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(500) })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(420) })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(340) })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await expect(page.locator('html')).toHaveAttribute('data-boot', 'skipped')
        await page.waitForTimeout(200)
        const rec = await readBoot(page)
        const ends = endEvents(rec)
        expect(ends).toHaveLength(1)
        // A real touch starts with a pointerdown, which ends B1 first (reason click).
        expect(ends[0]!.reason).toMatch(/^(click|touch)$/)
        const input = rec.inputs.find((i) => i.at > rec.firstFrame!.at)!
        expect(ends[0]!.at - input.at).toBeLessThanOrEqual(SKIP_MS)
        expect(rec.frames.at(-1)).toMatchObject({ visible: false, l5Final: true })
      })

      test('a touchmove alone (no pointerdown) skips, reason touch', async ({ page }) => {
        await recordBoot(page)
        await page.goto('/')
        await waitBootPlaying(page)
        // A scroll gesture that started before the page could see it (or a browser that sends no
        // pointer event) arrives as a lone touchmove.
        await page.evaluate(() => {
          const touch = new Touch({
            identifier: 1,
            target: document.body,
            clientX: 200,
            clientY: 300,
          })
          document.body.dispatchEvent(
            new TouchEvent('touchmove', {
              bubbles: true,
              cancelable: true,
              touches: [touch],
              changedTouches: [touch],
            }),
          )
        })
        await expect(page.locator('html')).toHaveAttribute('data-boot', 'skipped')
        await page.waitForTimeout(200)
        const rec = await readBoot(page)
        const ends = endEvents(rec)
        expect(ends).toHaveLength(1)
        expect(ends[0]!.reason).toBe('touch')
        const move = rec.inputs.find((i) => i.type === 'touchmove')
        expect(move, 'the touchmove reached the page').toBeDefined()
        expect(ends[0]!.at - move!.at).toBeLessThanOrEqual(SKIP_MS)
        expect(rec.frames.at(-1)).toMatchObject({ visible: false, l5Final: true })
      })
    })
  })

  // Null => line absent, in the real path (review 3). The rule lives in two places:
  // bootLines() (src/lib/boot-log.ts, unit-tested in boot-log.spec.ts) decides for the build
  // values and the prerendered lines; the head script (src/lib/boot.ts) decides alone for the
  // measured values (no navigation entry, decode() rejected, no brand family loaded, a value
  // after the exit). These tests make the browser produce a null and check its line never shows
  // and its segment stays outlined; B-6 after the exit is the slowed-down test above.
  test.describe('a null value in the browser removes its line (review 3)', () => {
    test('logo served as 404: decode() rejects, no B-4, the logo segment stays outlined', async ({
      page,
    }) => {
      let served = 0
      await page.route(/\/brand\/logotype-empile-[^/]*\.svg$/, (route) => {
        served++
        return route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' })
      })
      await recordBoot(page)
      await recordSegmentsAtEnd(page)
      await page.goto('/')
      await waitBootEnd(page)
      const rec = await readBoot(page)
      expect(served, 'the hero logo was requested and refused').toBeGreaterThan(0)
      expect(rec.logoDecoded, 'our own decode() rejected too').toBeNull()
      const shown = [...lineHistory(rec.frames).values()].map((l) => l.source)
      expect(shown.filter((s) => s.includes('logo.decode'))).toEqual([])
      expect(rec.events.filter((e) => e.phase === 'line' && e.id === 'B-4')).toEqual([])
      expect(rec.events.filter((e) => e.source === 'logo.decode')).toEqual([])
      // Positive control: the other measured lines still came.
      expect(
        shown.some((s) => s.includes('nav.responseEnd')),
        'the page line',
      ).toBe(true)
      const segments = (await readSegmentsAtEnd(page))!
      expect(segments, 'segments read at the end event').toBeDefined()
      expect(segments.find((s) => s.step === 'logo')).toEqual({
        step: 'logo',
        filled: false,
        outlined: true,
      })
      expect(segments.find((s) => s.step === 'nav')?.filled, 'positive control: nav filled').toBe(
        true,
      )
      // The cap ends it, since one step never comes.
      expect(endEvents(rec)[0]?.reason).toBe('cap')
    })

    test('fonts held past the exit: no B-5, the three font segments stay outlined', async ({
      page,
    }) => {
      test.setTimeout(60_000)
      let held = 0
      await page.route(/\.(woff2?|ttf|otf)$/, async (route) => {
        held++
        await new Promise((resolve) => setTimeout(resolve, 3_000))
        await route.continue()
      })
      await recordBoot(page)
      await recordSegmentsAtEnd(page)
      await page.goto('/')
      await waitBootEnd(page)
      // Let the fonts arrive after the exit: their late value must not bring the line back.
      await expect
        .poll(() => page.evaluate(() => document.fonts.status), { timeout: 15_000 })
        .toBe('loaded')
      await page.waitForTimeout(300)
      const rec = await readBoot(page)
      expect(held, 'font files were requested and held').toBeGreaterThan(0)
      const end = endEvents(rec)[0]!
      expect(end.reason).toBe('cap')
      expect(
        rec.fontsDone.some((at) => at > end.at),
        'the fonts loaded after the exit',
      ).toBe(true)
      const shown = [...lineHistory(rec.frames).values()].map((l) => l.source)
      expect(shown.filter((s) => s.includes('fonts.loaded'))).toEqual([])
      expect(rec.events.filter((e) => e.phase === 'line' && e.id === 'B-5')).toEqual([])
      expect(rec.events.filter((e) => e.source === 'fonts.loaded')).toEqual([])
      const segments = (await readSegmentsAtEnd(page))!
      for (const step of ['font-display', 'font-text', 'font-mono']) {
        expect(segments.find((s) => s.step === step)).toEqual({
          step,
          filled: false,
          outlined: true,
        })
      }
      expect(segments.find((s) => s.step === 'nav')?.filled, 'positive control: nav filled').toBe(
        true,
      )
    })
  })

  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 360, height: 740 },
  ]) {
    test(`lines by the time they show, build lines on top, whole lines only (${viewport.width}×${viewport.height})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      // Fonts a little late, so the lines arrive in several batches and the order is exercised.
      await page.route(/\.woff2$/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 300))
        await route.continue()
      })
      await recordBoot(page)
      await page.goto('/')
      await waitBootEnd(page)
      const rec = await readBoot(page)
      const firstValueAt = (id: string) =>
        rec.events.find((e) => e.phase === 'line' && e.id === id && e.value !== undefined)?.at ??
        Number.POSITIVE_INFINITY
      const framesWithLines = rec.frames.filter((f) => f.visible && f.lines && f.lines.length)
      expect(framesWithLines.length, 'frames that changed the lines').toBeGreaterThan(1)
      // Positive control: at least three lines on screen together once, measured ones included.
      expect(
        framesWithLines.some(
          (f) => f.lines!.length >= 3 && f.lines!.some((l) => !/^B-[12]$/.test(l.id)),
        ),
      ).toBe(true)
      const violations = framesWithLines.flatMap((f) =>
        orderViolations(f.lines!, firstValueAt).map((v) => `${Math.round(f.at)} ms: ${v}`),
      )
      expect(violations).toEqual([])
      const cut = framesWithLines.flatMap((f) =>
        f.lines!.filter((l) => l.cut).map((l) => `${Math.round(f.at)} ms: ${l.id}`),
      )
      expect(cut, 'lines cut by the box').toEqual([])
      // B-1 is always shown, and B-2 whenever it exists (designer decision 2).
      const hasStreaks = framesWithLines.some((f) => f.lines!.some((l) => l.id === 'B-2'))
      for (const frame of framesWithLines) {
        const ids = frame.lines!.map((l) => l.id)
        expect(ids, `${Math.round(frame.at)} ms`).toContain('B-1')
        if (hasStreaks) expect(ids, `${Math.round(frame.at)} ms`).toContain('B-2')
      }
      annotate(
        'lines per frame',
        framesWithLines.map((f) => [
          Math.round(f.at),
          [...f.lines!].sort((a, b) => a.top - b.top).map((l) => l.id),
        ]),
      )
    })
  }

  test('the screen reader gets nothing from it: hidden, inert, no live region, same tree (D7)', async ({
    page,
  }) => {
    await recordBoot(page)
    await page.goto('/')
    await waitBootPlaying(page)
    await expect(page.locator('.demo')).toHaveAttribute('data-demo-ready', /.*/)
    expect(await page.locator('html').getAttribute('data-boot')).toBe('playing')
    const info = await page.evaluate(() => {
      const c = (
        window as unknown as { __bootCartouche: () => HTMLElement | null }
      ).__bootCartouche()!
      const hidden = c.closest('[aria-hidden="true"]')
      return {
        hidden: hidden !== null,
        hiddenHoldsContent: hidden?.querySelector('h1, h2, a, button, .hero__body') != null,
        inert: c.closest('[inert]') !== null,
        live: [c, ...c.querySelectorAll('*')]
          .filter(
            (el) =>
              el.hasAttribute('aria-live') ||
              /^(status|alert|log|marquee|timer|progressbar|alertdialog|dialog)$/.test(
                el.getAttribute('role') ?? '',
              ),
          )
          .map((el) => el.outerHTML.slice(0, 80)),
        focusable: c.querySelectorAll(
          'a, button, input, select, textarea, [tabindex], [contenteditable]',
        ).length,
        inertElsewhere: [...document.querySelectorAll('[inert]')]
          .filter((el) => !el.contains(c) && !c.contains(el))
          .map((el) => el.getAttribute('class')),
        inertAround: [...document.querySelectorAll('[inert]')]
          .filter((el) => el !== c && el.contains(c))
          .map((el) => el.getAttribute('class')),
      }
    })
    expect(info).toEqual({
      hidden: true,
      hiddenHoldsContent: false,
      inert: true,
      live: [],
      focusable: 0,
      inertElsewhere: [],
      inertAround: [],
    })
    // What assistive technologies read is the same during the boot log and after it.
    const tree = async () =>
      (await page.locator('body').ariaSnapshot()).replace(/\b\d{2}:\d{2}\b/g, '##:##')
    const during = await tree()
    expect(await page.locator('html').getAttribute('data-boot')).toBe('playing')
    await waitBootEnd(page)
    expect(await tree()).toBe(during)
  })

  for (const width of [1280, 400]) {
    test(`held still (${width} px): axe passes, brand colours, no radius nor glow, bounded and clear of logo and streaks`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      // Keep the real timers before the fake clock replaces them: axe needs them to run.
      await page.addInitScript(() => {
        const w = window as unknown as Record<string, unknown>
        w.__realTimers = {
          setTimeout: window.setTimeout,
          clearTimeout: window.clearTimeout,
          setInterval: window.setInterval,
          clearInterval: window.clearInterval,
          requestAnimationFrame: window.requestAnimationFrame,
          cancelAnimationFrame: window.cancelAnimationFrame,
          native: String(window.setTimeout).includes('[native code]'),
        }
      })
      await page.clock.install()
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      // Every step that can come done first: the head script schedules no new timer after the
      // last one, so the only timers left (its exit) are on the fake clock. Under the fake clock
      // the navigation entry is not seen (no `nav` step): an artefact of page.clock, the other
      // tests check B-3 on real timers.
      await expect(page.locator('html')).toHaveAttribute(
        'data-boot-steps',
        /(?=.*\blogo\b)(?=.*\bfont-display\b)(?=.*\bfont-text\b)(?=.*\bfont-mono\b)(?=.*\bui\b)/,
        { timeout: 5_000 },
      )
      // Freeze the page's timers (the exit is JS-driven, D8).
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 50)
      expect(await page.locator('html').getAttribute('data-boot')).toBe('playing')
      const swap = (real: boolean) =>
        page.evaluate((toReal) => {
          const w = window as unknown as Record<string, Record<string, unknown>>
          const timers = w.__realTimers!
          const win = window as unknown as Record<string, unknown>
          const names = [
            'setTimeout',
            'clearTimeout',
            'setInterval',
            'clearInterval',
            'requestAnimationFrame',
            'cancelAnimationFrame',
          ]
          if (toReal) {
            w.__fakeTimers = Object.fromEntries(names.map((n) => [n, win[n]]))
            for (const n of names) win[n] = timers[n]
          } else {
            for (const n of names) win[n] = w.__fakeTimers![n]
          }
          return timers.native as boolean
        }, real)
      expect(await swap(true), 'the real timers were kept before the clock').toBe(true)
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
      await swap(false)
      expect(
        await page.locator('html').getAttribute('data-boot'),
        'still playing: axe saw the cartouche',
      ).toBe('playing')
      expect(
        results.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target.join(' ')),
        })),
      ).toEqual([])

      const audit = await page.evaluate(() => {
        const c = (
          window as unknown as { __bootCartouche: () => HTMLElement | null }
        ).__bootCartouche()!
        const rect = (el: Element) => {
          const r = el.getBoundingClientRect()
          return { x: r.x, y: r.y, width: r.width, height: r.height }
        }
        const overlap = (a: DOMRect, b: DOMRect) =>
          Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
          Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
        const box = c.getBoundingClientRect()
        const colours: string[] = []
        const radius: string[] = []
        const glow: string[] = []
        for (const el of [c, ...c.querySelectorAll('*')]) {
          const s = getComputedStyle(el)
          const name = el.getAttribute('class') ?? el.tagName
          const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())
          if (hasText || el.getAttribute('data-boot-line') !== null) colours.push(s.color)
          colours.push(s.backgroundColor)
          for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
            if (parseFloat(s[`border${side}Width`]) > 0) colours.push(s[`border${side}Color`])
          }
          if (parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none')
            colours.push(s.outlineColor)
          for (const corner of [
            'borderTopLeftRadius',
            'borderTopRightRadius',
            'borderBottomLeftRadius',
            'borderBottomRightRadius',
          ] as const) {
            if (s[corner] !== '0px') radius.push(`${name}: ${s[corner]}`)
          }
          for (const p of ['boxShadow', 'textShadow', 'filter', 'backdropFilter'] as const) {
            if (s[p] !== 'none') glow.push(`${name}: ${p} ${s[p]}`)
          }
        }
        const hero = document.querySelector('.hero')!.getBoundingClientRect()
        return {
          rect: rect(c),
          background: getComputedStyle(c).backgroundColor,
          colours,
          radius,
          glow,
          logoOverlap: overlap(box, document.querySelector('h1 img')!.getBoundingClientRect()),
          streaksOverlap: [...document.querySelectorAll('.hero .streaks')].reduce(
            (sum, el) => sum + overlap(box, el.getBoundingClientRect()),
            0,
          ),
          insideHero:
            box.left >= hero.left - 0.5 &&
            box.right <= hero.right + 0.5 &&
            box.top >= hero.top - 0.5 &&
            box.bottom <= hero.bottom + 0.5,
        }
      })
      const brand = new Set<string>(Object.values(BRAND_COLOURS))
      const off = audit.colours
        .map((c) => c.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/))
        .filter((m): m is RegExpMatchArray => m !== null && Number(m[4] ?? 1) > 0)
        .filter((m) => Number(m[4] ?? 1) < 1 || !brand.has(`${m[1]},${m[2]},${m[3]}`))
        .map((m) => m[0])
      expect(off, 'colours outside BRAND §3 (or translucent)').toEqual([])
      expect(audit.background).toBe(`rgb(${BRAND_COLOURS.nuit.replace(/,/g, ', ')})`)
      expect(audit.radius).toEqual([])
      expect(audit.glow).toEqual([])
      expect(audit.rect.width).toBeLessThanOrEqual(CARTOUCHE_MAX.width + 0.5)
      expect(audit.rect.height).toBeLessThanOrEqual(CARTOUCHE_MAX.height + 0.5)
      expect(audit.rect.width * audit.rect.height).toBeLessThanOrEqual(CARTOUCHE_MAX.area)
      expect(audit.logoOverlap, 'never over the logo').toBe(0)
      expect(audit.streaksOverlap, 'never over the streaks').toBe(0)
      expect(audit.insideHero).toBe(true)
      annotate('cartouche (px)', audit.rect)

      await page.clock.resume()
      await waitBootEnd(page)
    })
  }

  for (const width of [1280, 400]) {
    test(`no flash beyond the budget, on real pixels (${width} px, WCAG 2.3.1, D1)`, async ({
      page,
    }) => {
      test.setTimeout(90_000)
      await page.setViewportSize({ width, height: 800 })
      const cdp = await page.context().newCDPSession(page)
      const frames: { at: number; png: Buffer }[] = []
      cdp.on('Page.screencastFrame', (frame) => {
        frames.push({
          at: (frame.metadata.timestamp ?? 0) * 1000,
          png: Buffer.from(frame.data, 'base64'),
        })
        cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {})
      })
      await cdp.send('Page.startScreencast', {
        format: 'png',
        everyNthFrame: 1,
        maxWidth: width,
        maxHeight: 800,
      })
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      const box = (await cartoucheBox(page))!
      const streaks = await page.locator('.hero .streaks').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect()
          return { x: r.x, y: r.y, width: r.width, height: r.height }
        }),
      )
      await waitBootEnd(page)
      await page.waitForTimeout(300)
      await cdp.send('Page.stopScreencast')

      const firstPainted = frames.findIndex((f) => signalShare(f.png) >= 0.1)
      expect(firstPainted, 'a frame shows the yellow hero').toBeGreaterThanOrEqual(0)
      const sequence = frames.slice(firstPainted)
      const scale = (sequence[0]!.png.readUInt32BE(16) || width) / width // IHDR width
      const toFrame = (r: Rect): Rect => ({
        x: r.x * scale,
        y: r.y * scale,
        width: r.width * scale,
        height: r.height * scale,
      })
      // The streaks are left out: L1 and the glitches have their own budget (motion.md §8, A1).
      const measured = flashSequence(sequence, streaks.map(toFrame))
      const { width: frameWidth, height: frameHeight } = measured
      const frameBox = toFrame(box)

      // Positive control: the cartouche is in the first painted frame, gone in the last one, and
      // its exit was captured on most of its pixels; the screencast kept up.
      expect(sequence.length, 'frames over the boot log').toBeGreaterThanOrEqual(10)
      const darkFirst = darkShare(sequence[0]!.png, frameBox)
      const darkLast = darkShare(sequence.at(-1)!.png, frameBox)
      expect(darkFirst, 'cartouche in the first painted frame').toBeGreaterThanOrEqual(0.5)
      expect(darkLast, 'cartouche gone in the last frame').toBeLessThanOrEqual(darkFirst - 0.3)
      let changed = 0
      let total = 0
      for (
        let y = Math.floor(frameBox.y);
        y < Math.min(frameHeight, frameBox.y + frameBox.height);
        y++
      ) {
        for (
          let x = Math.floor(frameBox.x);
          x < Math.min(frameWidth, frameBox.x + frameBox.width);
          x++
        ) {
          total++
          if (measured.transitions[y * frameWidth + x]! > 0) changed++
        }
      }
      expect(changed / total, 'the exit is seen on the pixels').toBeGreaterThanOrEqual(0.5)

      const area = measured.maxFlashPixels / (scale * scale)
      annotate('flash', { frames: sequence.length, maxFlashAreaPx2: Math.round(area) })
      // No pixel set that flashed once (two opposing changes) in a 1 s window reaches the
      // general flash area: zero general flash, hence never more than three per second.
      expect(area).toBeLessThan(FLASH_AREA_PX)
    })
  }

  test('400 px: no horizontal scroll on any frame of the boot log and of L5', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 })
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    await page.waitForTimeout(200)
    const rec = await readBoot(page)
    expect(rec.frames.length).toBeGreaterThan(30)
    expect(
      rec.frames.some((f) => f.visible),
      'the boot log played',
    ).toBe(true)
    expect(
      rec.frames.filter((f) => f.overflow > 0).map((f) => [Math.round(f.at), f.overflow]),
    ).toEqual([])
  })

  test('storage that throws: it plays and ends without error, and plays again (D7)', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      const fail = () => {
        throw new DOMException('The operation is insecure.', 'SecurityError')
      }
      Storage.prototype.getItem = fail
      Storage.prototype.setItem = fail
    })
    await recordBoot(page)
    await page.goto('/')
    await waitBootEnd(page)
    expect(bootMarks(await readBoot(page)).map((m) => m.value)).toEqual(['playing', 'done'])
    await page.reload()
    await waitBootEnd(page)
    expect(bootMarks(await readBoot(page)).map((m) => m.value)).toEqual(['playing', 'done'])
    expect(errors).toEqual([])
  })
})

test.describe('no boot log', () => {
  test.describe('from an empty state', () => {
    test.use({ storageState: FIRST_VISIT })

    test('second visit: it does not play again', async ({ page }) => {
      await recordBoot(page)
      await page.goto('/')
      await waitBootEnd(page)
      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
      expectNeverPlayed(await readBoot(page))
      expect(await storedBoot(page)).toBe('seen')
    })

    test('a reload while it plays does not replay it', async ({ page }) => {
      await recordBoot(page)
      await page.goto('/')
      await waitBootPlaying(page)
      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
      expectNeverPlayed(await readBoot(page))
    })

    test.describe('reduced motion', () => {
      test.use({ reducedMotion: 'reduce' })
      test('nothing plays and the page is complete from the first frame, nothing stored', async ({
        page,
      }) => {
        await recordBoot(page)
        await openHome(page)
        const rec = await readBoot(page)
        expectNeverPlayed(rec)
        expect(rec.firstFrame!.notAtRest).toEqual([])
        expect(await storedBoot(page)).toBeNull()
      })
    })

    test('a stored pause: nothing plays, the hero is final from the first frame, nothing stored', async ({
      page,
    }) => {
      await page.addInitScript(() => localStorage.setItem('mc-motion', 'paused'))
      await recordBoot(page)
      await openHome(page)
      const rec = await readBoot(page)
      expectNeverPlayed(rec)
      expect(rec.firstFrame!.notAtRest).toEqual([])
      expect(await storedBoot(page)).toBeNull()
    })

    test('a URL with an anchor: nothing plays, nothing stored', async ({ page }) => {
      await recordBoot(page)
      await openHome(page, '/#projet')
      expectNeverPlayed(await readBoot(page))
      expect(await storedBoot(page)).toBeNull()
    })

    test('another route (a 404 without hero): nothing plays, mc-boot is not used up (review 7)', async ({
      page,
    }) => {
      await recordBoot(page)
      await page.goto('/qa-no-such-page')
      await page.waitForTimeout(1_800)
      const rec = await readBoot(page)
      expect(bootMarks(rec), 'data-boot marks').toEqual([])
      expect(rec.events, 'mc:boot events').toEqual([])
      expect(await storedBoot(page)).toBeNull()
      // And the home page still plays it afterwards: the first visit was not spent.
      await page.goto('/')
      await waitBootEnd(page)
      expect(bootMarks(await readBoot(page)).map((m) => m.value)).toEqual(['playing', 'done'])
    })
  })

  test('returning visit: L1 to L5 play, and data-intro waits for the end of L5 (D2)', async ({
    page,
  }) => {
    await recordBoot(page)
    await openHome(page)
    await page.waitForTimeout(300)
    const rec = await readBoot(page)
    expectNeverPlayed(rec)
    // Positive control of the first-frame probe: the load sequence starts from its from-state.
    expect(rec.firstFrame!.notAtRest.length).toBeGreaterThan(0)
    const t0 = await firstPaint(page)
    const l5Ends = rec.animations.filter(
      (a) => a.type === 'animationend' && /hero__(cta|hud)/.test(a.target),
    )
    expect(l5Ends.length, 'L5 ran').toBeGreaterThan(0)
    const introDone = rec.marks.find((m) => m.name === 'data-intro' && m.value === 'done')!
    annotate('returning visit (ms since first paint)', {
      l5End: Math.round(Math.max(...l5Ends.map((a) => a.at)) - t0),
      introDone: Math.round(introDone.at - t0),
    })
    expect(introDone.at).toBeGreaterThanOrEqual(Math.max(...l5Ends.map((a) => a.at)) - 1)
    expect(introDone.at - t0).toBeLessThanOrEqual(BOOT_CAP_MS)
  })
})
