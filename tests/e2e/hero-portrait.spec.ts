// The hero's portrait (spec §2.4): shown from 1200px of hero width, under the logo's clear space,
// clear of the text and of the streaks; under that width it is not shown and not fetched.
import { expect, test } from '@playwright/test'

import { openHome, pauseMotion } from './support/home'

test('1280px: the portrait is under the logo zone, beside the text, before the streaks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openHome(page)
  await pauseMotion(page)
  const portrait = page.locator('.hero__portrait')
  await expect(portrait).toBeVisible()
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(640)
  const box = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const r = el.getBoundingClientRect()
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
    })
  const [img, logo, hero, streaks] = await Promise.all(
    ['.hero__portrait', '.hero__title img', '.hero', '.hero .streaks'].map(box),
  )
  expect(img.top).toBeGreaterThanOrEqual(logo.bottom + (logo.right - logo.left) * 0.2 - 1)
  expect(Math.abs(img.bottom - hero.bottom)).toBeLessThanOrEqual(1)
  expect(img.right).toBeLessThanOrEqual(streaks.left - 24 + 1)
  for (const text of ['.hero__tagline', '.hero__positioning', '.hero__cta', '.hero__hud']) {
    expect((await box(text)).right, text).toBeLessThanOrEqual(img.left)
  }
})

test('1000px: no portrait in the hero, and its file is not fetched', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => fetched.push(request.url()))
  await page.setViewportSize({ width: 1000, height: 800 })
  await openHome(page)
  await expect(page.locator('.hero__portrait')).toBeHidden()
  expect(fetched.filter((url) => url.includes('portrait'))).toEqual([])
})
