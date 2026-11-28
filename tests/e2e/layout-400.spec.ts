// Layout at 400 px: no horizontal scroll during the load sequence, glitches and a full scroll.
import { expect, test, type Page } from '@playwright/test'

import { openHome, readGlitches, recordGlitches } from './support/home'

test.use({ viewport: { width: 400, height: 800 } })

/** Samples the horizontal overflow on every frame, from the first frame on. */
async function sampleOverflow(page: Page) {
  await page.addInitScript(() => {
    const samples: { at: number; overflow: number }[] = []
    ;(window as unknown as { __overflow: typeof samples }).__overflow = samples
    const tick = () => {
      const root = document.documentElement
      if (root)
        samples.push({ at: performance.now(), overflow: root.scrollWidth - root.clientWidth })
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

function readOverflow(page: Page) {
  return page.evaluate(
    () => (window as unknown as { __overflow: { at: number; overflow: number }[] }).__overflow,
  )
}

test('no horizontal scroll during the first 3 s and over 10 s of glitches', async ({ page }) => {
  test.setTimeout(60_000)
  await sampleOverflow(page)
  await recordGlitches(page)
  await page.goto('/')
  await page.waitForTimeout(3_000)
  const load = await readOverflow(page)
  expect(load.length).toBeGreaterThan(30)
  expect(load.filter((s) => s.overflow > 0)).toEqual([])

  // The first glitch is due at 3.6 s, the next 5 to 11 s later: 10 more seconds cover at least one.
  await page.waitForTimeout(10_000)
  const all = await readOverflow(page)
  expect(all.filter((s) => s.overflow > 0)).toEqual([])
  const glitches = await readGlitches(page)
  expect(glitches.length).toBeGreaterThanOrEqual(1)
  expect(await page.evaluate(() => window.scrollX)).toBe(0)
})

test('HUD values never break inside a segment at 400 px', async ({ page }) => {
  await openHome(page)
  const segments = await page.locator('.hud-segment').evaluateAll((els) =>
    els.map((el) => {
      // One client rect per line box for an inline element: more than one means a break inside.
      const lines = new Set([...el.getClientRects()].map((r) => Math.round(r.top)))
      return { text: el.textContent ?? '', lines: lines.size, visible: el.getClientRects().length }
    }),
  )
  // Hero (VERSION, COMMIT when the tree was clean, BUILD) and footer segments.
  expect(segments.length).toBeGreaterThanOrEqual(4)
  expect(segments.map((s) => s.text).join(' | ')).toMatch(/VERSION\s.*BUILD\s\d{4}-\d{2}-\d{2}/)
  expect(segments.filter((s) => s.visible > 0 && s.lines !== 1)).toEqual([])
  // And the HUD itself stays inside the viewport.
  const overflow = await page.evaluate(
    () =>
      [...document.querySelectorAll('.hud')]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.right > window.innerWidth + 0.5).length,
  )
  expect(overflow).toBe(0)
})

test('no horizontal scroll anywhere on the page, contact glitches included', async ({ page }) => {
  test.setTimeout(60_000)
  await sampleOverflow(page)
  await page.goto('/')
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += 200) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(50)
  }
  // Stay on the contact streaks for a glitch slot.
  await page.evaluate(() => document.querySelector('#contact')?.scrollIntoView())
  await page.waitForTimeout(6_000)
  expect((await readOverflow(page)).filter((s) => s.overflow > 0)).toEqual([])
  // Nothing sticks out of the viewport either (overflow: clip would hide it from scrollWidth).
  const wide = await page.evaluate(() =>
    [...document.querySelectorAll('main *, header *, footer *, .skip-link')]
      .filter((el) => !el.closest('.streaks, .sr-only'))
      .filter((el) => {
        const box = el.getBoundingClientRect()
        return box.width > 0 && (box.right > window.innerWidth + 0.5 || box.left < -0.5)
      })
      .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`),
  )
  expect(wide).toEqual([])
})
