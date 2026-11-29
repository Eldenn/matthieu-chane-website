// The desktop before any script (docs/design/os/spec.md §7): the prerendered page is already
// the desktop, and each icon shows its window alone through :target.
import { expect, test, type Page } from '@playwright/test'

import { APP_IDS, osIcon, osWindow } from './support/os'

async function everyIconShowsItsWindowAlone(page: Page) {
  await page.goto('/#bureau')
  for (const id of APP_IDS) {
    await osIcon(page, id).click()
    await expect(osWindow(page, id)).toBeVisible()
    await expect(osWindow(page, id).locator('.os-window__body')).not.toBeEmpty()
    await expect(page.locator('.os-window:visible')).toHaveCount(1)
    await osWindow(page, id).locator('[data-control="close"]').click()
    await expect(page).toHaveURL(/\/#bureau$/)
    await expect(page.locator('.os-window:visible')).toHaveCount(0)
  }
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('an empty desktop that does not scroll', async ({ page }) => {
    await page.goto('/#bureau')
    await expect(page.locator('.os-icon')).toHaveCount(5)
    for (const id of APP_IDS) await expect(osWindow(page, id)).toBeHidden()
    await expect(page.locator('.os-taskbar .hud-clock')).toHaveText('BORDEAUX · EUROPE/PARIS')
    const fits = await page.locator('html').evaluate((el) => el.scrollHeight <= el.clientHeight)
    expect(fits).toBe(true)
    // No control that needs script is visible.
    await expect(page.locator('button:visible')).toHaveCount(0)
  })

  test('each icon shows its window alone, close returns to the desktop', async ({ page }) => {
    await everyIconShowsItsWindowAlone(page)
  })

  test('the page shows the site alone; its close leads to the desk, its icon back', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('.hero')).toBeVisible()
    await expect(page.locator('.os-window:visible')).toHaveCount(1)
    await osWindow(page, 'site').locator('[data-control="close"]').click()
    await expect(page).toHaveURL(/\/#bureau$/)
    await expect(page.locator('.os-window:visible')).toHaveCount(0)
    await osIcon(page, 'site').click()
    await expect(page.locator('.hero')).toBeVisible()
    await expect(page.locator('.os-window:visible')).toHaveCount(1)
  })

  test('the address of a section shows the site, at that section', async ({ page }) => {
    await page.goto('/#contact')
    await expect(page.locator('.os-window:visible')).toHaveCount(1)
    await expect(page.locator('#contact')).toBeInViewport()
  })
})

test('JS bundle blocked: each icon still shows its window, close returns to the desktop', async ({
  page,
}) => {
  let blocked = 0
  await page.route('**/assets/*.js', (route) => {
    blocked++
    return route.abort()
  })
  await everyIconShowsItsWindowAlone(page)
  expect(blocked).toBeGreaterThan(0)
  await expect(page.locator('button:visible')).toHaveCount(0)
})
