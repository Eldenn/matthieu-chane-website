// The desktop under 700px (docs/design/os/design.md §6.4): every window fills the desk.
import { expect, test, type Page } from '@playwright/test'

import { APP_IDS, openApp, openDesktop, osIcon, osWindow } from './support/os'

const box = async (page: Page, id: string) => (await osWindow(page, id).boundingBox())!
const taskbarTop = async (page: Page) =>
  Math.round((await page.locator('.os-taskbar').boundingBox())!.y)

/** Whether a click at the centre of the icon would reach it. */
const iconIsHit = (page: Page, id: string) =>
  osIcon(page, id).evaluate((el) => {
    const r = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
  })

test.describe('400px', () => {
  test.use({ viewport: { width: 400, height: 800 } })
  test.beforeEach(async ({ page }) => {
    await openDesktop(page)
  })

  test('a window fills the desk, with no maximise control and no overflow', async ({ page }) => {
    await openApp(page, 'cv')
    const b = await box(page, 'cv')
    expect([b.x, b.y, b.width, Math.round(b.y + b.height)]).toEqual([
      0,
      0,
      400,
      await taskbarTop(page),
    ])
    await expect(osWindow(page, 'cv').locator('[data-control="maximize"]')).toHaveCount(0)
    await expect(osWindow(page, 'cv').locator('.os-window__resize')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(400)
  })

  test('the bar does not drag or move with the arrows; the taskbar and the launcher switch windows', async ({
    page,
  }) => {
    await openApp(page, 'cv')
    await osWindow(page, 'cv').locator('.os-window__title').hover()
    await page.mouse.down()
    await page.mouse.move(200, 400)
    await page.mouse.up()
    expect((await box(page, 'cv')).y).toBe(0)
    await osWindow(page, 'cv').locator('.os-window__bar').focus()
    await page.keyboard.press('ArrowDown')
    expect((await box(page, 'cv')).y).toBe(0)
    // A double click has nothing to maximise or restore.
    await osWindow(page, 'cv').locator('.os-window__title').dblclick()
    expect((await box(page, 'cv')).width).toBe(400)
    await page.getByRole('button', { name: 'Applications' }).click()
    await page.getByRole('menuitem', { name: 'Contact' }).click()
    await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
    await page.locator('.os-task[data-app="cv"]').click()
    await expect(osWindow(page, 'cv')).toHaveAttribute('data-active', 'true')
  })

  test('the icons fit, are covered by an open window and reachable again once it is closed', async ({
    page,
  }) => {
    for (const id of [...APP_IDS, 'site']) {
      await expect(osIcon(page, id)).toBeInViewport({ ratio: 1 })
      expect(await iconIsHit(page, id)).toBe(true)
    }
    await openApp(page, 'cv')
    expect(await iconIsHit(page, 'stack')).toBe(false)
    await page.getByRole('button', { name: 'Fermer CV' }).click()
    expect(await iconIsHit(page, 'stack')).toBe(true)
  })
})

test('crossing 700px keeps the windows and gives their place back', async ({ page }) => {
  await openDesktop(page)
  await openApp(page, 'cv')
  await openApp(page, 'contact')
  const before = await box(page, 'cv')
  await page.setViewportSize({ width: 600, height: 800 })
  await expect(page.locator('.os-task')).toHaveCount(2)
  await expect.poll(async () => (await box(page, 'contact')).width).toBe(600)
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect.poll(() => box(page, 'cv')).toEqual(before)
})

test('400px: the taskbar keeps one row and shows its task whole', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 })
  await openDesktop(page)
  await openApp(page, 'contact')
  const taskbar = (await page.locator('.os-taskbar').boundingBox())!
  expect(taskbar.height).toBeLessThanOrEqual(49)
  const task = page.locator('.os-task[data-app="contact"]')
  expect(await task.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await expect(task).toBeInViewport({ ratio: 1 })
})
