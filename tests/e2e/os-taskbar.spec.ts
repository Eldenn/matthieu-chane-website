// The taskbar and the launcher (docs/design/os/spec.md §5).
import { expect, test } from '@playwright/test'

import { openApp, openDesktop, osWindow } from './support/os'

test.beforeEach(async ({ page }) => {
  await openDesktop(page)
})

test('the taskbar lists open windows in opening order and marks the active one', async ({
  page,
}) => {
  await openApp(page, 'contact')
  await openApp(page, 'cv')
  await expect(page.locator('.os-task')).toHaveText(['04 Contact', '01 CV'])
  await expect(page.locator('.os-task[data-app="cv"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.os-task[data-app="contact"]')).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

test('a task button fronts a background window and minimises the active one', async ({ page }) => {
  await openApp(page, 'contact')
  await openApp(page, 'cv')
  await page.locator('.os-task[data-app="contact"]').click()
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  await page.locator('.os-task[data-app="contact"]').click()
  await expect(osWindow(page, 'contact')).toBeHidden()
  await expect(osWindow(page, 'cv')).toHaveAttribute('data-active', 'true')
  await page.locator('.os-task[data-app="contact"]').click()
  await expect(osWindow(page, 'contact')).toBeVisible()
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
})

test('minimise from the window: it stays in the taskbar and focus goes to its button', async ({
  page,
}) => {
  await openApp(page, 'cv')
  await page.getByRole('button', { name: 'Réduire CV' }).click()
  await expect(osWindow(page, 'cv')).toBeHidden()
  await expect(page.locator('.os-task[data-app="cv"]')).toBeFocused()
  await expect(page.locator('.os-task[data-app="cv"]')).toHaveAttribute('aria-pressed', 'false')
})

test('the launcher opens an app over a maximised window, with the keyboard', async ({ page }) => {
  await openApp(page, 'cv')
  await page.getByRole('button', { name: 'Agrandir CV' }).click()
  const launcher = page.getByRole('button', { name: 'Applications' })
  await launcher.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitem', { name: 'CV' })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('menuitem', { name: 'Site' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitem', { name: 'CV' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(launcher).toBeFocused()
  await expect(launcher).toHaveAttribute('aria-expanded', 'false')
  await launcher.click()
  await page.getByRole('menuitem', { name: 'Contact' }).click()
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  await expect(page.locator('.os-menu')).toBeHidden()
})

test('a click outside closes the launcher; the clock runs', async ({ page }) => {
  await page.getByRole('button', { name: 'Applications' }).click()
  await expect(page.locator('.os-menu')).toBeVisible()
  await page.mouse.click(640, 300)
  await expect(page.locator('.os-menu')).toBeHidden()
  await expect(page.locator('.os-taskbar .hud-clock')).toHaveText(/^BORDEAUX\s\d{2}:\d{2}$/)
})

test('the launcher opens the site as it opens the other apps', async ({ page }) => {
  await page.getByRole('button', { name: 'Applications' }).click()
  await page.getByRole('menuitem', { name: 'Site' }).click()
  await expect(osWindow(page, 'site')).toHaveAttribute('data-active', 'true')
  await expect(page.locator('.hero')).toBeVisible()
})
