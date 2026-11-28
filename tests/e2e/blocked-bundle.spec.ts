// Progressive enhancement: JavaScript on, but the bundle never arrives (blocked, offline, CDN
// failure). Nothing may loop and the pause control, which needs the runtime, must stay hidden.
import { expect, test } from '@playwright/test'

test('JS bundle blocked: no infinite animation, pause control hidden, content visible', async ({
  page,
}) => {
  const blocked: string[] = []
  await page.route('**/assets/*.js', (route) => {
    blocked.push(route.request().url())
    return route.abort()
  })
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
  for (const id of ['parcours', 'piliers', 'projet', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    await expect(page.locator(`#${id} h2`)).toBeVisible()
  }
})
