// Shared helpers for the desktop tests (docs/design/os/).
import type { Page } from '@playwright/test'

/** The desktop's apps, in the order of their icons; the site is the last one. */
export const APP_IDS = ['cv', 'skills', 'projet', 'contact', 'site']

export const osWindow = (page: Page, id: string) => page.locator(`.os-window[data-app="${id}"]`)

export const osIcon = (page: Page, id: string) => page.locator(`.os-icon[data-app="${id}"]`)

/** The desktop, hydrated, with no window open (`#bureau`): its controls work from here on. */
export async function openDesktop(page: Page, path = '/#bureau') {
  await page.goto(path)
  await page.locator('.os[data-os-ready]').waitFor()
}

/** Opens an app from its icon, and waits for its window to be in place (the 200ms entrance). */
export async function openApp(page: Page, id: string) {
  await osIcon(page, id).click()
  // Only the entrance: the wallpaper's pulses and the site's scroll-driven effects never end.
  await page.waitForFunction(
    () => !document.getAnimations().some((a) => (a as CSSAnimation).animationName === 'os-open'),
  )
}
