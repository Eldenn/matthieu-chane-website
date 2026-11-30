// The desktop's motion (docs/design/os/motion.md): one short animation when a window comes on
// screen, the wallpaper's pulses as the only thing that runs on its own, nothing under reduced
// motion.
import { expect, test, type Page } from '@playwright/test'

import { FIRST_VISIT } from './support/boot'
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

test('the wallpaper is alive: pulses travel along its tracks, and nothing else loops but its glitches', async ({
  page,
}) => {
  await openDesktop(page)
  await expect(page.locator('html')).toHaveAttribute('data-motion-ready', '')
  const running = await loops(page)
  expect(running.every((a) => a.inWallpaper && a.state === 'running')).toBe(true)
  expect([...new Set(running.map((a) => a.name))].sort()).toEqual([
    'circuit-glitch',
    'circuit-pulse',
  ])
  // A dozen tracks at least, one pulse each, and it moves: its dash is not where it was.
  const tracks = await page.locator('.os-circuit__track').count()
  expect(tracks).toBeGreaterThanOrEqual(12)
  expect(running.filter((a) => a.name === 'circuit-pulse')).toHaveLength(tracks)
  const at = () =>
    page
      .locator('.os-circuit__pulse')
      .first()
      .evaluate((el) => getComputedStyle(el).strokeDashoffset)
  const before = await at()
  await page.waitForTimeout(400)
  expect(await at()).not.toBe(before)
})

test('the wallpaper glitches: a band of the circuit slips aside in colour, briefly and rarely', async ({
  page,
}) => {
  await openDesktop(page)
  await expect(page.locator('html')).toHaveAttribute('data-motion-ready', '')
  const glitches = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => (a as CSSAnimation).animationName === 'circuit-glitch')
      .map((a) => {
        const effect = a.effect as KeyframeEffect
        const duration = Number(effect.getComputedTiming().duration)
        const target = effect.target as SVGElement
        // Walk one whole cycle in 10ms steps and note when the band shows.
        const shown: number[] = []
        a.pause()
        for (let t = 0; t < duration; t += 10) {
          a.currentTime = t
          const style = getComputedStyle(target)
          if (style.opacity === '1') {
            shown.push(t)
            if (style.transform === 'none') throw new Error('a glitch that does not slip')
          }
        }
        a.play()
        // Group the samples into hits: a gap of more than 10ms starts a new one.
        const hits: { start: number; length: number }[] = []
        for (const t of shown) {
          const last = hits.at(-1)
          if (last && t - (last.start + last.length) <= 10) last.length = t - last.start + 10
          else hits.push({ start: t, length: 10 })
        }
        return { duration, hits, stroke: getComputedStyle(target).getPropertyValue('--track') }
      }),
  )
  expect(glitches).toHaveLength(3)
  for (const glitch of glitches) {
    expect(glitch.hits.length).toBeGreaterThanOrEqual(1)
    for (const [index, hit] of glitch.hits.entries()) {
      // A hit is a blink of the eye, and the next one is seconds away (WCAG 2.3.1: far under
      // three flashes a second, and a thin line is no flash anyway).
      expect(hit.length).toBeLessThanOrEqual(150)
      const next = glitch.hits[index + 1]?.start ?? glitch.hits[0]!.start + glitch.duration
      expect(next - hit.start).toBeGreaterThanOrEqual(1_500)
    }
    expect(glitch.stroke).not.toBe('')
  }
  // The three bands never share a period, so the glitches do not come in step.
  expect(new Set(glitches.map((g) => g.duration)).size).toBe(3)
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
  await openDesktop(page, '/#app-cv')
  await expect(osWindow(page, 'cv')).toBeVisible()
  await page.waitForTimeout(300)
  // The wallpaper's loops start; the window's entrance does not.
  expect(
    await page.evaluate(() => (window as unknown as { __started?: string[] }).__started ?? []),
  ).not.toContain('os-open')
})

test.describe('first visit', () => {
  test.use({ storageState: FIRST_VISIT })

  test('the boot screen tears off a desk where the site is a window, which then fills it', async ({
    page,
  }) => {
    await page.goto('/')
    const site = page.locator('.os-window[data-app="site"]')
    const clip = () => site.evaluate((el) => getComputedStyle(el).clipPath)
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-boot-exit'))
    // Set back from the desk's edges while the bands leave: the icons show beside it.
    expect(await clip()).toMatch(/^inset\(64px /)
    expect(await finite(page)).toContainEqual({ name: 'os-reveal', duration: 1100, iterations: 1 })
    // At rest by the end of the hero's load sequence: nothing clipped, nothing running.
    await page.waitForFunction(() => document.documentElement.dataset.intro === 'done')
    expect(await clip()).toBe('none')
    expect((await finite(page)).filter((a) => a.name.startsWith('os-reveal'))).toEqual([])
  })

  test('a skipped boot shows the site at once, with no reveal', async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('animationstart', (event) => {
        ;((window as unknown as { __started: string[] }).__started ??= []).push(event.animationName)
      })
    })
    await page.goto('/')
    await page.waitForFunction(() => document.documentElement.dataset.boot === 'playing')
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.documentElement.dataset.boot === 'skipped')
    await page.waitForTimeout(300)
    expect(
      await page.evaluate(() => (window as unknown as { __started?: string[] }).__started ?? []),
    ).not.toContain('os-reveal')
  })
})

test('reduced motion: the wallpaper is still, and opening a window runs no animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openDesktop(page)
  await expect(page.locator('.os-circuit__track').first()).toBeVisible()
  await expect(page.locator('.os-circuit__pulse').first()).toBeHidden()
  await expect(page.locator('.os-circuit__glitch').first()).toBeHidden()
  expect(await loops(page)).toEqual([])
  await osIcon(page, 'cv').click()
  await expect(osWindow(page, 'cv')).toBeVisible()
  // The 1ms colour change of the hovered icon is not an animation: only keyframes are counted.
  expect((await animations(page)).filter((a) => a.name)).toEqual([])
})
