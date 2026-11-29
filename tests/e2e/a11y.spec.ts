// Accessibility: axe in the three motion states and in the four demo states, decorative motifs
// hidden, text colour pairs.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import {
  TOUR,
  button,
  decide,
  demo,
  demoAnimations,
  openDemo,
  type DemoState,
} from './support/demo'
import {
  BRAND_COLOURS,
  DECORATIVE_SELECTORS,
  openHome,
  pauseMotion,
  scrollThrough,
} from './support/home'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => n.target.join(' ')),
  }))
  expect(summary).toEqual([])
}

/** Reaches each of the four demo states once, in the order of the tour, and calls `check`. */
async function inEveryDemoState(page: Page, check: (state: DemoState) => Promise<void>) {
  const seen = new Set<DemoState>(['pending'])
  await check('pending')
  await button(page, 'accept').focus()
  for (const step of TOUR) {
    await decide(page, step.decision, 'Enter')
    await expect(demo(page)).toHaveAttribute('data-state', step.to)
    if (seen.has(step.to)) continue
    seen.add(step.to)
    await expect.poll(() => demoAnimations(page)).toEqual([]) // past the decision feedback
    await check(step.to)
  }
  expect([...seen].sort()).toEqual(['accepted', 'pending', 'rejected', 'undone'])
}

test.describe('axe (wcag2a, wcag2aa, wcag21aa, wcag22aa)', () => {
  test('default state, after the load sequence and a full scroll', async ({ page }) => {
    await openHome(page)
    await scrollThrough(page)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expectNoAxeViolations(page)
  })

  test('reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openHome(page)
    await expectNoAxeViolations(page)
  })

  test('paused', async ({ page }) => {
    await openHome(page)
    await pauseMotion(page)
    await expectNoAxeViolations(page)
  })

  test('each of the four demo states', async ({ page }) => {
    await openDemo(page)
    await inEveryDemoState(page, async () => expectNoAxeViolations(page))
  })
})

test('decorative motifs are hidden from assistive technologies', async ({ page }) => {
  await openHome(page)
  for (const selector of DECORATIVE_SELECTORS) {
    const motifs = page.locator(selector)
    const count = await motifs.count()
    expect(count, `${selector} exists`).toBeGreaterThan(0)
    for (let i = 0; i < count; i++) {
      await expect(motifs.nth(i), `${selector} #${i}`).toHaveAttribute('aria-hidden', 'true')
    }
  }
  // v1 had a sequence diagram (role="img" named by its caption); v2 replaces it by the demo,
  // whose view is text and whose sketch is decorative: no image role is left in the project.
  await expect(page.locator('.diagram, [data-diagram]')).toHaveCount(0)
  await expect(page.locator('#projet [role="img"]')).toHaveCount(0)
  // The ten swatches carry no text: the colour's name and hex are next to them.
  const swatches = await page
    .locator('.swatch')
    .evaluateAll((els) => els.map((el) => el.textContent))
  expect(swatches).toEqual(Array(10).fill(''))
})

/** Every visible text node, with its colour against the first opaque background below it. */
function colourPairs(page: Page) {
  return page.evaluate(() => {
    const rgb = (value: string) => {
      const m = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
      if (!m) return null
      return { rgb: `${m[1]},${m[2]},${m[3]}`, alpha: m[4] === undefined ? 1 : Number(m[4]) }
    }
    const backgroundOf = (start: Element): string => {
      for (let el: Element | null = start; el; el = el.parentElement) {
        // In an SVG, a label sits on the rect drawn before it in its group.
        if (el instanceof SVGGElement) {
          const rect = el.querySelector(':scope > rect')
          const fill = rect ? rgb(getComputedStyle(rect).fill) : null
          if (fill && fill.alpha > 0) return fill.rgb
        }
        const bg = rgb(getComputedStyle(el).backgroundColor)
        if (bg && bg.alpha > 0) return bg.rgb
        // Cut-corner buttons and cards paint their background on an absolute ::before.
        const before = getComputedStyle(el, '::before')
        const layer = rgb(before.backgroundColor)
        if (
          before.content !== 'none' &&
          before.position === 'absolute' &&
          layer &&
          layer.alpha > 0
        ) {
          return layer.rgb
        }
      }
      return 'none'
    }
    const results: { text: string; pair: string }[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim()
      const el = node.parentElement
      if (!text || !el || el.closest('script, style, .sr-only, [hidden]')) continue
      const style = getComputedStyle(el)
      if (style.visibility === 'hidden' || style.display === 'none') continue
      const box = el.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) continue
      const fg = rgb(el instanceof SVGElement ? style.fill : style.color)
      results.push({
        text: text.slice(0, 40),
        pair: `${fg?.rgb ?? style.color} on ${backgroundOf(el)}`,
      })
    }
    return results
  })
}

const c = BRAND_COLOURS
const darks = [c.petrole, c.nuit, c.petroleClair]
const ALLOWED_PAIRS = new Set<string>([
  `${c.nuit} on ${c.signal}`,
  ...[c.os, c.signal, c.cyan, c.platine, c.acier, c.magenta].flatMap((fg) =>
    darks.map((bg) => `${fg} on ${bg}`),
  ),
])

test('every text uses a colour pair allowed by BRAND §3', async ({ page }) => {
  // Paused: the still image of the page.
  await openHome(page)
  await pauseMotion(page)
  const pairs = await colourPairs(page)
  expect(pairs.length).toBeGreaterThan(50)
  expect(pairs.filter((p) => !ALLOWED_PAIRS.has(p.pair))).toEqual([])
})

test('the demo keeps the allowed colour pairs in each of its four states', async ({ page }) => {
  await openDemo(page)
  await pauseMotion(page)
  await inEveryDemoState(page, async (state) => {
    const offenders = (await colourPairs(page)).filter((p) => !ALLOWED_PAIRS.has(p.pair))
    expect(offenders, state).toEqual([])
  })
})
