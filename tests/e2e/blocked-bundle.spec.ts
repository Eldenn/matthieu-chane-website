// Progressive enhancement: JavaScript on, but the bundle never arrives (blocked, offline, CDN
// failure). Nothing may loop and the controls that need the runtime (the pause control, the demo's
// buttons) must stay hidden. The inline <head> script still runs here, which is why the demo's
// ready flag must come from React and not from it (spec.md §2.7.1, D5).
import { expect, test, type Page } from '@playwright/test'

import {
  BOOT_CAP_MS,
  FIRST_VISIT,
  endFrame,
  firstPaint,
  lineHistory,
  readBoot,
  recordBoot,
} from './support/boot'
import { expectStaticPendingDemo } from './support/demo'
import { SECTION_IDS } from './support/home'

async function blockBundle(page: Page) {
  const blocked: string[] = []
  await page.route('**/assets/*.js', (route) => {
    blocked.push(route.request().url())
    return route.abort()
  })
  return blocked
}

test('JS bundle blocked: no infinite animation, pause control hidden, content visible', async ({
  page,
}) => {
  const blocked = await blockBundle(page)
  await page.goto('/')
  await page.waitForTimeout(2_000) // past the CSS load sequence and the first glitch slot window
  expect(blocked.length).toBeGreaterThan(0)

  const loops = await page.evaluate(() =>
    document
      .getAnimations()
      .filter(
        (a) => a.effect?.getComputedTiming().iterations === Infinity && a.playState === 'running',
      )
      .map((a) => (a as CSSAnimation).animationName),
  )
  expect(loops).toEqual([])
  // The gate of the continuous effects is opened by the hydrated runtime only.
  expect(await page.locator('html').getAttribute('data-motion-ready')).toBeNull()
  await expect(page.locator('.motion-toggle--nav')).toBeHidden()
  await expect(page.locator('.motion-toggle--footer')).toBeHidden()
  await expect(page.locator('.hud-clock')).toHaveText('BORDEAUX · EUROPE/PARIS')
  for (const id of SECTION_IDS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    await expect(page.locator(`#${id} h2`)).toBeVisible()
  }
})

test('JS bundle blocked: the demo shows its pending state and no dead button', async ({ page }) => {
  const blocked = await blockBundle(page)
  await page.goto('/')
  await page.waitForTimeout(1_500)
  expect(blocked.length).toBeGreaterThan(0)
  await expectStaticPendingDemo(page)
})

test.describe('first visit', () => {
  test.use({ storageState: FIRST_VISIT })

  // The inline <head> script still runs here: it may start the boot log, and it alone must end
  // it (D3, D6: its own timer holds the cap, a bundle in error never blocks the cartouche).
  test('JS bundle blocked: the boot log, if it starts, ends by the cap and leaves the hero complete', async ({
    page,
  }) => {
    const blocked = await blockBundle(page)
    await recordBoot(page)
    await page.goto('/')
    await page.waitForTimeout(2_500)
    expect(blocked.length).toBeGreaterThan(0)
    const rec = await readBoot(page)
    const t0 = await firstPaint(page)
    expect(await page.locator('html').getAttribute('data-boot')).not.toBe('playing')
    const end = endFrame(rec.frames)
    expect(end, 'cartouche gone and L5 at rest, to the last frame').toBeDefined()
    if (rec.frames.some((f) => f.visible)) {
      test.info().annotations.push({ type: 'boot', description: 'played without the bundle' })
      expect(end!.at - t0).toBeLessThanOrEqual(BOOT_CAP_MS + 100)
    }
    // The interface never came: its line was never shown.
    const sources = [...lineHistory(rec.frames).values()].map((l) => l.source)
    expect(sources.filter((s) => s.includes('hydration'))).toEqual([])
    for (const selector of ['h1 img', '.hero__cta', '.hero__hud']) {
      await expect(page.locator(selector)).toBeVisible()
    }
  })
})
