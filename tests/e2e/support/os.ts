// Shared helpers for the desktop tests (docs/design/os/).
import type { Page } from '@playwright/test'

/** The desktop's apps, in the order of their icons. */
export const APP_IDS = ['cv', 'stack', 'projet', 'contact']

export const osWindow = (page: Page, id: string) => page.locator(`.os-window[data-app="${id}"]`)

export const osIcon = (page: Page, id: string) => page.locator(`.os-icon[data-app="${id}"]`)
