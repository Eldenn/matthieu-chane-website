// The desktop before any script (docs/design/os/design.md §6.5): the prerendered page is already
// the desktop, and each icon shows its window alone through :target.
import { expect, test, type Page } from '@playwright/test'

import { APP_IDS, osIcon, osWindow } from './support/os'

async function everyIconShowsItsWindowAlone(page: Page) {
  await page.goto('/os')
  for (const id of APP_IDS) {
    await osIcon(page, id).click()
    await expect(osWindow(page, id)).toBeVisible()
    await expect(osWindow(page, id).locator('.os-window__body')).not.toBeEmpty()
    await expect(page.locator('.os-window:visible')).toHaveCount(1)
    await osWindow(page, id).locator('[data-control="close"]').click()
    await expect(page).toHaveURL(/\/os$/)
  }
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('an empty desktop that does not scroll', async ({ page }) => {
    await page.goto('/os')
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

  test('Site returns to the home page', async ({ page }) => {
    await page.goto('/os')
    await osIcon(page, 'site').click()
    await expect(page.locator('.hero')).toBeVisible()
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
