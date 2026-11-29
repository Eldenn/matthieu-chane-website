// The desktop's motion (docs/design/os/motion.md): one short animation when a window comes on
// screen, the wallpaper's pulses as the only thing that runs on its own, nothing under reduced
// motion.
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

/** The animations that end: everything but the wallpaper's loops. */
const finite = async (page: Page) =>
  (await animations(page)).filter((a) => a.iterations !== Infinity)

/** The wallpaper's loops: name and play state, and whether each one is inside the wallpaper. */
const loops = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.effect!.getComputedTiming().iterations === Infinity)
      .map((a) => ({
        name: (a as CSSAnimation).animationName,
        state: a.playState,
        inWallpaper: ((a.effect as KeyframeEffect).target?.closest('.os-circuit') ?? null) !== null,
      })),
  )

test('a window opens in 200ms, and nothing else starts', async ({ page }) => {
  await openDesktop(page)
  expect(await finite(page)).toEqual([])
  await osIcon(page, 'cv').click()
  expect(await finite(page)).toEqual([{ name: 'os-open', duration: 200, iterations: 1 }])
  await expect.poll(() => finite(page)).toEqual([])
})

test('the wallpaper is alive: pulses travel along its tracks, and they are the only loops', async ({
  page,
}) => {
  await openDesktop(page)
  await expect(page.locator('html')).toHaveAttribute('data-motion-ready', '')
  const running = await loops(page)
  expect(running.length).toBeGreaterThanOrEqual(5)
  expect(
    running.every((a) => a.name === 'circuit-pulse' && a.inWallpaper && a.state === 'running'),
  ).toBe(true)
  // One pulse per track, and it moves: its dash is not where it was.
  await expect(page.locator('.os-circuit__track')).toHaveCount(running.length)
  const at = () =>
    page
      .locator('.os-circuit__pulse')
      .first()
      .evaluate((el) => getComputedStyle(el).strokeDashoffset)
  const before = await at()
  await page.waitForTimeout(400)
  expect(await at()).not.toBe(before)
})

test('the wallpaper rests while a window covers the desk', async ({ page }) => {
  await openDesktop(page)
  await osIcon(page, 'cv').click()
  await page.getByRole('button', { name: 'Agrandir CV' }).click()
  await expect
    .poll(async () => [...new Set((await loops(page)).map((a) => a.state))])
    .toEqual(['paused'])
  await page.getByRole('button', { name: 'Restaurer CV' }).click()
  await expect
    .poll(async () => [...new Set((await loops(page)).map((a) => a.state))])
    .toEqual(['running'])
})

for (const width of [1280, 400]) {
  test(`no track of the wallpaper runs under an icon (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openDesktop(page)
    const overlaps = await page.evaluate(() => {
      const icons = [...document.querySelectorAll('.os-icon')].map((el) =>
        el.getBoundingClientRect(),
      )
      const column = Math.max(...icons.map((r) => r.right))
      return [...document.querySelectorAll('.os-circuit__track, .os-circuit__pad')]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.left < column).length
    })
    expect(overlaps).toBe(0)
    // And the wallpaper is there: tracks cross the visible desk.
    const desk = (await page.locator('.os-desk').boundingBox())!
    const widest = await page
      .locator('.os-circuit__track')
      .evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().right)))
    expect(widest).toBeGreaterThan(desk.width * 0.8)
  })
}

test('a window the address opens does not animate at hydration', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      ;((window as unknown as { __started: string[] }).__started ??= []).push(event.animationName)
    })
  })
  await openDesktop(page, '/os#cv')
  await expect(osWindow(page, 'cv')).toBeVisible()
  await page.waitForTimeout(300)
  // The wallpaper's loops start; the window's entrance does not.
  expect(
    await page.evaluate(() => (window as unknown as { __started?: string[] }).__started ?? []),
  ).not.toContain('os-open')
})

test('reduced motion: the wallpaper is still, and opening a window runs no animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openDesktop(page)
  await expect(page.locator('.os-circuit__track').first()).toBeVisible()
  await expect(page.locator('.os-circuit__pulse').first()).toBeHidden()
  expect(await loops(page)).toEqual([])
  await osIcon(page, 'cv').click()
  await expect(osWindow(page, 'cv')).toBeVisible()
  // The 1ms colour change of the hovered icon is not an animation: only keyframes are counted.
  expect((await animations(page)).filter((a) => a.name)).toEqual([])
})
