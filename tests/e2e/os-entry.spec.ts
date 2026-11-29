// The way from the page to the desktop and back (docs/design/os/design.md §6.1, §6.2).
import { expect, test } from '@playwright/test'

test('the title bar closes onto the desktop and back returns', async ({ page }) => {
  await page.goto('/')
  const close = page.getByRole('link', { name: 'Fermer la fenêtre et ouvrir le bureau' })
  const box = (await close.boundingBox())!
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
  expect((await page.locator('.site-header').boundingBox())!.height).toBeLessThanOrEqual(65)
  await close.click()
  await expect(page).toHaveURL(/\/os$/)
  await expect(page.locator('.site-header, footer')).toHaveCount(0)
  await expect(page.locator('main#contenu')).toHaveCount(1)
  await page.goBack()
  await expect(page.locator('h1')).toBeVisible()
})

test('at 400px the close link shares the monogram row and nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 })
  await page.goto('/')
  const close = await page.locator('.window-close').boundingBox()
  const home = await page.locator('.site-nav__home').boundingBox()
  expect(Math.abs(close!.y + close!.height / 2 - (home!.y + home!.height / 2))).toBeLessThan(8)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(400)
})

test('/os is prerendered, named and kept out of search engines', async ({ request }) => {
  const html = await (await request.get('/os')).text()
  expect(html).toContain('<title>Bureau · Matthieu Chane</title>')
  expect(html).toMatch(/<meta name="robots" content="noindex"/)
})
