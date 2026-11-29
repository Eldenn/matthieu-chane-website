// The site as the desktop's first app (docs/design/os/spec.md §4): open and maximised when the
// page loads, then closed, minimised, restored and reopened as any other window.
import { expect, test } from '@playwright/test'

import { openApp, osIcon, osWindow } from './support/os'

const ready = (page: import('@playwright/test').Page) =>
  page.locator('.os[data-os-ready]').waitFor()

test('the page opens on the site: maximised, active, alone in the taskbar, with no entrance', async ({
  page,
}) => {
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      const w = window as unknown as { __started?: string[] }
      ;(w.__started ??= []).push(event.animationName)
    })
  })
  await page.goto('/')
  await ready(page)
  const site = osWindow(page, 'site')
  await expect(site).toHaveAttribute('data-maximized', 'true')
  await expect(site).toHaveAttribute('data-active', 'true')
  await expect(site.locator('.os-window__title')).toHaveText('05 Site')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('.os-window:visible')).toHaveCount(1)
  await expect(page.locator('.os-task')).toHaveText(['05 Site'])
  await expect(page.locator('.os-task')).toHaveAttribute('aria-pressed', 'true')
  // It fills the desk, above the taskbar, and the icons under it are out of reach.
  const [box, desk] = [await site.boundingBox(), await page.locator('.os-desk').boundingBox()]
  expect(box).toEqual(desk)
  await expect(page.locator('.os-icons')).toHaveAttribute('inert', '')
  expect(
    await page.evaluate(() => (window as unknown as { __started?: string[] }).__started ?? []),
  ).not.toContain('os-open')
  // The address is the root, and nothing else: there is no /os.
  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/')
})

test('there is no /os page any more', async ({ request }) => {
  expect((await request.get('/os')).status()).toBe(404)
})

test('closing the site shows the desktop; its icon opens it again, as a large window', async ({
  page,
}) => {
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: 'Fermer Site' }).click()
  await expect(page.locator('.os-window:visible')).toHaveCount(0)
  await expect(page.locator('.os-task')).toHaveCount(0)
  await expect(osIcon(page, 'site')).toBeFocused()
  await expect(page.locator('.os-icons')).not.toHaveAttribute('inert')
  await openApp(page, 'site')
  const site = osWindow(page, 'site')
  await expect(site).toHaveAttribute('data-maximized', 'false')
  await expect(page.locator('h1')).toBeVisible()
  // Large: from the cascade's origin to 24px of the desk's right and bottom edges.
  const [box, desk] = [(await site.boundingBox())!, (await page.locator('.os-desk').boundingBox())!]
  expect(box.x).toBe(136)
  expect(box.x + box.width).toBe(desk.width - 24)
  expect(box.y + box.height).toBe(desk.height - 24)
})

test('the site is minimised, restored and covered like any window', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: 'Réduire Site' }).click()
  await expect(osWindow(page, 'site')).toBeHidden()
  await page.locator('.os-task[data-app="site"]').click()
  await expect(osWindow(page, 'site')).toHaveAttribute('data-maximized', 'true')
  // Another app opens over it from the launcher, and the site keeps its place under it.
  await page.getByRole('button', { name: 'Applications' }).click()
  await page.getByRole('menuitem', { name: 'CV' }).click()
  await expect(osWindow(page, 'cv')).toHaveAttribute('data-active', 'true')
  await expect(osWindow(page, 'site')).toHaveAttribute('data-active', 'false')
  await expect(page.locator('.os-task')).toHaveText(['05 Site', '01 CV'])
  // Restored, it floats: it can be dragged by its bar.
  await page.locator('.os-task[data-app="site"]').click()
  await page.getByRole('button', { name: 'Restaurer Site' }).click()
  const bar = osWindow(page, 'site').locator('.os-window__bar')
  const before = (await osWindow(page, 'site').boundingBox())!
  const grip = (await bar.boundingBox())!
  await page.mouse.move(grip.x + grip.width / 2, grip.y + 10)
  await page.mouse.down()
  await page.mouse.move(grip.x + grip.width / 2 + 40, grip.y + 50, { steps: 4 })
  await page.mouse.up()
  const after = (await osWindow(page, 'site').boundingBox())!
  expect([after.x - before.x, after.y - before.y]).toEqual([40, 40])
})

test('the site scrolls inside its window, and its nav still reaches the sections', async ({
  page,
}) => {
  await page.goto('/')
  await ready(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page
    .getByRole('navigation', { name: 'Navigation principale' })
    .getByRole('link', { name: 'Contact' })
    .click()
  await expect(page).toHaveURL(/\/#contact$/)
  await expect(page.locator('#contact')).toBeInViewport()
  // The document itself never scrolls: the taskbar stays where it is.
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.locator('.os-taskbar')).toBeInViewport({ ratio: 1 })
  // A section's address is the site's, not an app's: the site is what opens.
  await page.reload()
  await ready(page)
  await expect(osWindow(page, 'site')).toBeVisible()
  await expect(page.locator('#contact')).toBeInViewport()
})

test('at 400px the site fills the desk and nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 })
  await page.goto('/')
  await ready(page)
  await expect(page.getByRole('button', { name: 'Fermer Site' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Restaurer|Agrandir/ })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(400)
})
