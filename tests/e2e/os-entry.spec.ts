// The way from the page to the desktop and back (docs/design/os/spec.md §4).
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

test('the home bar is a window bar like the apps: same title tab, same close control, edge to edge', async ({
  page,
}) => {
  const look = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.backgroundColor, s.color, s.font, s.letterSpacing, s.clipPath, s.padding]
    })
  const size = async (selector: string) => {
    const b = (await page.locator(selector).boundingBox())!
    return [b.width, b.height]
  }
  await page.goto('/')
  await expect(page.locator('.site-header .window-tab')).toHaveText('05 Site')
  const tab = await look('.site-header .window-tab')
  const control = await size('.window-close')
  const icon = await size('.window-close svg')
  const close = (await page.locator('.window-close').boundingBox())!
  expect(close.x + close.width).toBe(1280)

  await page.goto('/os#cv')
  await page.locator('.os[data-os-ready]').waitFor()
  expect(await look('#cv .os-window__title')).toEqual(tab)
  expect(await size('#cv [data-control="close"]')).toEqual(control)
  expect(await size('#cv [data-control="close"] svg')).toEqual(icon)
})
