// The Projets app (docs/design/os/spec.md §5.4): the list of projects is the content, before any
// script; hydrated, it is a rack of cartridges and one of them is loaded into the reader.
import { expect, test, type Page } from '@playwright/test'

import { openApp, openDesktop, osWindow } from './support/os'

const app = (page: Page) => osWindow(page, 'projet')
const sheet = (page: Page, name: string) => app(page).getByRole('heading', { level: 3, name })
const rackAnimations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => (a as CSSAnimation).animationName)
      .filter((name) => name?.startsWith('rack-')),
  )

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every project is in the page in full, and there is no rack', async ({ page }) => {
    await page.goto('/#app-projet')
    await expect(sheet(page, 'Coreloom UML')).toBeVisible()
    await expect(sheet(page, 'Coreloom UI')).toBeVisible()
    await expect(sheet(page, 'Duelheim')).toBeVisible()
    await expect(app(page).locator('.rack__sheet').first().locator('.skills__items li')).toHaveText(
      ['AdonisJS v7', 'React 19', 'TypeScript strict', 'pnpm', 'Turborepo'],
    )
    await expect(app(page).locator('.capture')).toHaveCount(6)
    await expect(app(page).locator('.demo__status')).toBeVisible()
    await expect(app(page).locator('a[href="https://github.com/Eldenn/coreloom-ui"]')).toBeVisible()
    await expect(app(page).getByRole('tablist')).toHaveCount(0)
  })
})

test('a cartridge is loaded by a click, and the reader shows its project alone', async ({
  page,
}) => {
  const captures: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('/projects/coreloom-ui/')) captures.push(request.url())
  })
  await openDesktop(page)
  await openApp(page, 'projet')
  const tabs = app(page).getByRole('tab')
  await expect(app(page).getByRole('tablist', { name: 'Projets' })).toBeVisible()
  await expect(tabs).toHaveText(['CRT-01Coreloom UML', 'CRT-02Coreloom UI', 'CRT-03Duelheim'])
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(sheet(page, 'Coreloom UML')).toBeVisible()
  await expect(sheet(page, 'Coreloom UI')).toBeHidden()
  await expect(app(page).locator('.rack__status')).toHaveAttribute('aria-hidden', 'true')
  await expect(app(page).locator('.rack__status')).toContainText('Chargement Coreloom UML')
  // The cartridge loaded when the app opens plays nothing, and a hidden sheet fetches nothing.
  expect(await rackAnimations(page)).toEqual([])
  expect(captures).toEqual([])

  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'false')
  await expect(app(page).getByRole('tabpanel', { name: /Coreloom UI/ })).toBeVisible()
  await expect(sheet(page, 'Coreloom UML')).toBeHidden()
  await expect(app(page).locator('.capture:visible')).toHaveCount(3)
  await expect(app(page).locator('.rack__status')).toContainText('Chargement Coreloom UI')
  // The loading plays once and ends.
  expect((await rackAnimations(page)).length).toBeGreaterThan(0)
  await expect.poll(() => rackAnimations(page)).toEqual([])
  // Loading the loaded cartridge again plays nothing.
  await tabs.nth(1).click()
  expect(await rackAnimations(page)).toEqual([])
})

test('a sheet stands its text beside the demo or the captures, and the demo works there', async ({
  page,
}) => {
  await openDesktop(page)
  await openApp(page, 'projet')
  const beside = async (visual: string) => {
    const text = (await app(page).locator('.project__text:visible').boundingBox())!
    const box = (await app(page).locator(`${visual}:visible`).first().boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(text.x + text.width)
    expect(Math.abs(box.y - text.y)).toBeLessThanOrEqual(1)
  }
  const demo = app(page).getByRole('group', { name: "L'IA propose, l'humain valide." })
  await beside('.project__panel')
  await demo.getByRole('button', { name: 'Accepter' }).click()
  await expect(demo).toHaveAttribute('data-state', 'accepted')
  // The home page's demo is another one, with its own name and its own state.
  await expect(page.locator('#projets .demo')).toHaveAttribute('data-state', 'pending')
  const ids = await page.locator('.demo__title').evaluateAll((els) => els.map((el) => el.id))
  expect(new Set(ids).size).toBe(2)

  await app(page).getByRole('tab').nth(1).click()
  await expect(demo).toBeHidden()
  await beside('.captures')
})

test('the arrows load the next cartridge, wrapping; only the loaded one is a tab stop', async ({
  page,
}) => {
  await openDesktop(page)
  await openApp(page, 'projet')
  const tabs = app(page).getByRole('tab')
  await tabs.first().focus()
  await page.keyboard.press('ArrowUp')
  await expect(tabs.last()).toBeFocused()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.last()).toHaveAttribute('tabindex', '0')
  await expect(tabs.first()).toHaveAttribute('tabindex', '-1')
  await page.keyboard.press('ArrowDown')
  await expect(tabs.first()).toBeFocused()
  await expect(sheet(page, 'Coreloom UML')).toBeVisible()
  await page.keyboard.press('End')
  await expect(tabs.last()).toBeFocused()
  await page.keyboard.press('Home')
  await expect(tabs.first()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(sheet(page, 'Coreloom UI')).toBeVisible()
})

test('under reduced motion the sheet changes at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openDesktop(page)
  await openApp(page, 'projet')
  await app(page).getByRole('tab').nth(1).click()
  await expect(sheet(page, 'Coreloom UI')).toBeVisible()
  expect(await rackAnimations(page)).toEqual([])
})

test('at 400px the cartridges stand above the reader, with no overflow', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 })
  await openDesktop(page)
  await openApp(page, 'projet')
  const tabs = app(page).getByRole('tab')
  const reader = (await app(page).locator('.rack__reader').boundingBox())!
  const last = (await tabs.nth(1).boundingBox())!
  expect(last.y + last.height).toBeLessThanOrEqual(reader.y)
  for (const tab of await tabs.all()) {
    expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  }
  // No room beside the text: the captures stand under it.
  await tabs.nth(1).click()
  await expect(sheet(page, 'Coreloom UI')).toBeVisible()
  const text = (await app(page).locator('.project__text:visible').boundingBox())!
  const captures = (await app(page).locator('.captures:visible').boundingBox())!
  expect(captures.y).toBeGreaterThanOrEqual(text.y + text.height)
  const overflows = await app(page)
    .locator('.os-window__body')
    .evaluate((el) => el.scrollWidth > el.clientWidth)
  expect(overflows).toBe(false)
})
