// The hydrated desktop (docs/design/os/spec.md §6): windows open, stack, move, resize, close.
import { expect, test, type Page } from '@playwright/test'

import { openApp, openDesktop, osIcon, osWindow } from './support/os'
import { readShifts, recordShifts } from './support/shifts'

const z = (page: Page, id: string) =>
  osWindow(page, id).evaluate((el) => Number(getComputedStyle(el).zIndex))
const bar = (page: Page, id: string) => osWindow(page, id).locator('.os-window__bar')
const title = (page: Page, id: string) => osWindow(page, id).locator('.os-window__title')
const box = async (page: Page, id: string) => (await osWindow(page, id).boundingBox())!

async function drag(page: Page, id: string, x: number, y: number) {
  await title(page, id).hover()
  await page.mouse.down()
  await page.mouse.move(x, y, { steps: 5 })
  await page.mouse.up()
}

test.describe('desktop', () => {
  test.beforeEach(async ({ page }) => {
    await openDesktop(page)
  })

  test('arrival: empty desktop, focus not moved', async ({ page }) => {
    await expect(page.locator('.os-window:visible')).toHaveCount(0)
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
  })

  test('two windows open at once, in a cascade, the last one active and focused', async ({
    page,
  }) => {
    await openApp(page, 'cv')
    await openApp(page, 'contact')
    await expect(page.locator('.os-window:visible')).toHaveCount(2)
    const a = await box(page, 'cv')
    const b = await box(page, 'contact')
    expect([b.x - a.x, b.y - a.y]).toEqual([32, 32])
    await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
    await expect(osWindow(page, 'cv')).toHaveAttribute('data-active', 'false')
    await expect(bar(page, 'contact')).toBeFocused()
    expect(await z(page, 'contact')).toBeGreaterThan(await z(page, 'cv'))
  })

  test('a click inside a window brings it to the front; reopening does not duplicate', async ({
    page,
  }) => {
    await openApp(page, 'cv')
    await openApp(page, 'contact')
    await bar(page, 'cv').click({ position: { x: 8, y: 8 } })
    expect(await z(page, 'cv')).toBeGreaterThan(await z(page, 'contact'))
    await openApp(page, 'contact')
    await expect(page.locator('.os-window[data-app="contact"]')).toHaveCount(1)
    await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  })

  test('dragging the bar moves the window and cannot lose it', async ({ page }) => {
    await openApp(page, 'cv')
    const from = await box(page, 'cv')
    await drag(page, 'cv', 600, 400)
    expect((await box(page, 'cv')).x).toBeGreaterThan(from.x + 100)
    await drag(page, 'cv', 5000, 5000)
    await expect(bar(page, 'cv')).toBeInViewport()
    await drag(page, 'cv', -5000, -5000)
    await expect(bar(page, 'cv')).toBeInViewport()
  })

  test('a drag with no pointerup ends cleanly', async ({ page }) => {
    await openApp(page, 'cv')
    await title(page, 'cv').hover()
    await page.mouse.down()
    await page.mouse.move(500, 300)
    await bar(page, 'cv').dispatchEvent('pointercancel')
    const at = await box(page, 'cv')
    await page.mouse.move(700, 500)
    expect((await box(page, 'cv')).x).toBe(at.x)
    await page.mouse.up()
    await openApp(page, 'skills')
    await expect(osWindow(page, 'skills')).toBeVisible()
  })

  test('maximise fills the desk above the taskbar, restore gives the place back, double click too', async ({
    page,
  }) => {
    await openApp(page, 'cv')
    const before = await box(page, 'cv')
    await page.getByRole('button', { name: 'Agrandir CV' }).click()
    const max = await box(page, 'cv')
    const taskbar = (await page.locator('.os-taskbar').boundingBox())!
    expect([max.x, max.y, max.width, Math.round(max.y + max.height)]).toEqual([
      0,
      0,
      1280,
      Math.round(taskbar.y),
    ])
    await page.getByRole('button', { name: 'Restaurer CV' }).click()
    expect(await box(page, 'cv')).toEqual(before)
    await title(page, 'cv').dblclick()
    await expect(osWindow(page, 'cv')).toHaveAttribute('data-maximized', 'true')
  })

  test('keyboard: arrows move, Shift + arrows resize, Escape closes nothing', async ({ page }) => {
    await openApp(page, 'cv')
    const a = await box(page, 'cv')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Shift+ArrowRight')
    await page.keyboard.press('Escape')
    const b = await box(page, 'cv')
    expect([b.x - a.x, b.y - a.y, b.width - a.width]).toEqual([16, 16, 16])
    await expect(osWindow(page, 'cv')).toBeVisible()
  })

  test('resizing from the corner stops at the minimum size', async ({ page }) => {
    await openApp(page, 'cv')
    const start = await box(page, 'cv')
    await page.mouse.move(start.x + start.width - 4, start.y + start.height - 4)
    await page.mouse.down()
    await page.mouse.move(start.x, start.y, { steps: 5 })
    await page.mouse.up()
    const small = await box(page, 'cv')
    expect([small.width, small.height]).toEqual([280, 200])
  })

  test('close: focus goes to the next window, then to the icon', async ({ page }) => {
    await openApp(page, 'cv')
    await openApp(page, 'contact')
    await page.getByRole('button', { name: 'Fermer Contact' }).click()
    await expect(osWindow(page, 'contact')).toBeHidden()
    await expect(bar(page, 'cv')).toBeFocused()
    await page.getByRole('button', { name: 'Fermer CV' }).click()
    await expect(osIcon(page, 'cv')).toBeFocused()
  })

  test('a smaller viewport brings the windows back inside', async ({ page }) => {
    await openApp(page, 'cv')
    await drag(page, 'cv', 1200, 700)
    await page.setViewportSize({ width: 800, height: 500 })
    await expect(bar(page, 'cv')).toBeInViewport()
  })
})

test('hash: an app opens at load, alone; anything else opens the site', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openDesktop(page, '/#app-cv')
  await expect(osWindow(page, 'cv')).toBeVisible()
  await page.reload()
  await page.locator('.os[data-os-ready]').waitFor()
  await expect(osWindow(page, 'cv')).toBeVisible()
  // A fresh load: going from one hash to another does not reload the page.
  await page.goto('about:blank')
  await openDesktop(page, '/#app-nope')
  await expect(osWindow(page, 'site')).toBeVisible()
  await expect(page.locator('.os-window:visible')).toHaveCount(1)
  // Not even a hash that cannot be decoded breaks the desktop.
  await page.goto('about:blank')
  await openDesktop(page, '/#app-%')
  await expect(page.locator('.os-icon')).toHaveCount(5)
  expect(errors).toEqual([])
})

for (const path of ['/#bureau', '/#app-cv']) {
  test(`hydration moves nothing on ${path}`, async ({ page }) => {
    await recordShifts(page)
    await openDesktop(page, path)
    await page.waitForTimeout(300)
    expect((await readShifts(page)).filter((s) => s.value >= 0.001)).toEqual([])
  })
}
