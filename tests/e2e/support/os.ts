// Shared helpers for the desktop tests (docs/design/os/).
import type { Page } from '@playwright/test'

/** The desktop's apps, in the order of their icons. */
export const APP_IDS = ['cv', 'stack', 'projet', 'contact']

export const osWindow = (page: Page, id: string) => page.locator(`.os-window[data-app="${id}"]`)

export const osIcon = (page: Page, id: string) => page.locator(`.os-icon[data-app="${id}"]`)

/** The desktop, hydrated: its controls work from here on. */
export async function openDesktop(page: Page, path = '/os') {
  await page.goto(path)
  await page.locator('.os[data-os-ready]').waitFor()
}

/** Opens an app from its icon, and waits for its window to be in place (the 200ms entrance). */
export async function openApp(page: Page, id: string) {
  await osIcon(page, id).click()
  // The wallpaper's pulses never end: only the animations that do are waited for.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.effect?.getComputedTiming().iterations === Infinity),
  )
}
