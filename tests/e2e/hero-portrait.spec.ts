// The hero's portrait (spec §2.4): shown from 1200px of hero width, under the logo's clear space,
// clear of the text and of the streaks; under that width it is not shown and not fetched.
import { expect, test } from '@playwright/test'

import { BRAND_COLOURS, openHome, pauseMotion, SITE_SCROLLER } from './support/home'

test('1280px: the framed portrait is under the logo zone, beside the text, before the streaks', async ({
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
  const [img, logo, tagline, cta, streaks, screen] = await Promise.all(
    [
      '.hero__portrait',
      '.hero__title img',
      '.hero__tagline',
      '.hero__cta',
      '.hero .streaks',
      SITE_SCROLLER,
    ].map(box),
  )
  expect(img.top).toBeGreaterThanOrEqual(logo.bottom + (logo.right - logo.left) * 0.2 - 1)
  // From the tagline's top to the button's bottom, on the first screen (above the taskbar).
  expect(Math.abs(img.top - tagline.top)).toBeLessThanOrEqual(1)
  expect(Math.abs(img.bottom - cta.bottom)).toBeLessThanOrEqual(1)
  expect(img.bottom).toBeLessThanOrEqual(screen.bottom)
  // Framed once loaded, with the brand's nuit.
  await expect(portrait).toHaveAttribute('data-loaded', '')
  await expect(portrait).toHaveCSS('border-top-width', '2px')
  await expect(portrait).toHaveCSS(
    'border-top-color',
    `rgb(${BRAND_COLOURS.nuit.replaceAll(',', ', ')})`,
  )
  expect(img.right).toBeLessThanOrEqual(streaks.left - 24 + 1)
  for (const text of ['.hero__tagline', '.hero__positioning', '.hero__cta']) {
    expect((await box(text)).right, text).toBeLessThanOrEqual(img.left)
  }
  // The live HUD runs under the portrait, on its two lines: the portrait does not make it wrap.
  const hud = await box('.hero__hud')
  expect(hud.top).toBeGreaterThanOrEqual(img.bottom)
  expect(hud.bottom - hud.top).toBeLessThan(45)
})

test('1000px: no portrait in the hero, and its file is not fetched', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => fetched.push(request.url()))
  await page.setViewportSize({ width: 1000, height: 800 })
  await openHome(page)
  await expect(page.locator('.hero__portrait')).toBeHidden()
  expect(fetched.filter((url) => url.includes('portrait'))).toEqual([])
})
