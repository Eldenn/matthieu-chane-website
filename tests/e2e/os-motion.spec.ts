// The desktop's motion (docs/design/os/design.md §6.7): one short animation when a window comes
// on screen, nothing that runs on its own, nothing under reduced motion.
import { expect, test, type Page } from '@playwright/test'

import { openDesktop, osIcon, osWindow } from './support/os'

const animations = (page: Page) =>
  page.evaluate(() =>
    document.getAnimations().map((a) => ({
      name: (a as CSSAnimation).animationName,
      duration: Number(a.effect!.getComputedTiming().duration),
      iterations: a.effect!.getComputedTiming().iterations,
    })),
  )

test('a window opens in 200ms, and nothing on the desktop loops', async ({ page }) => {
  await openDesktop(page)
  expect(await animations(page)).toEqual([])
  await osIcon(page, 'cv').click()
  expect(await animations(page)).toEqual([{ name: 'os-open', duration: 200, iterations: 1 }])
  await expect.poll(() => animations(page)).toEqual([])
})

test('a window the address opens does not animate at hydration', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      ;((window as unknown as { __started: string[] }).__started ??= []).push(event.animationName)
    })
  })
  await openDesktop(page, '/os#cv')
  await expect(osWindow(page, 'cv')).toBeVisible()
  await page.waitForTimeout(300)
  expect(
    await page.evaluate(() => (window as unknown as { __started?: string[] }).__started ?? []),
  ).toEqual([])
})

test('reduced motion: opening a window runs no animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openDesktop(page)
  await osIcon(page, 'cv').click()
  await expect(osWindow(page, 'cv')).toBeVisible()
  // The 1ms colour change of the hovered icon is not an animation: only keyframes are counted.
  expect((await animations(page)).filter((a) => a.name)).toEqual([])
})
