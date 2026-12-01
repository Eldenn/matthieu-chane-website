// The Skills app (docs/design/os/spec.md §5.3): the list is the content, before any script; the
// brain and three.js load only when its window is open and wide enough.
import { expect, test, type Page } from '@playwright/test'

import { openApp, openDesktop, osWindow } from './support/os'

const GROUPS = ['backend', 'frontend', 'data', 'devops', 'ai', 'practices', 'past']

/** The requests for the brain: its model and the chunk that draws it. */
function brainRequests(page: Page) {
  const urls: string[] = []
  page.on('request', (request) => {
    if (/skills-brain|brain\.glb/.test(new URL(request.url()).pathname)) urls.push(request.url())
  })
  return urls
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every skill is in the page, group by group', async ({ page }) => {
    await page.goto('/#app-skills')
    const groups = osWindow(page, 'skills').locator('.skills__group')
    expect(
      await groups.evaluateAll((els) => els.map((el) => el.getAttribute('data-group'))),
    ).toEqual(GROUPS)
    await expect(groups.first().getByRole('heading', { level: 3 })).toHaveText('Back-end')
    await expect(groups.first().locator('.skills__items li')).toHaveCount(9)
    await expect(osWindow(page, 'skills').locator('.skills__items li')).toHaveCount(46)
    await expect(osWindow(page, 'skills').getByText('PostgreSQL')).toBeVisible()
    await expect(page.locator('.skills__stage')).toBeHidden()
  })
})

test('the brain loads when the window opens, and ties one line to each group', async ({ page }) => {
  const requests = brainRequests(page)
  await openDesktop(page)
  expect(requests).toEqual([])
  await openApp(page, 'skills')
  await expect(page.locator('.skills[data-brain]')).toBeVisible()
  expect(requests.some((url) => url.endsWith('/skills/brain.glb'))).toBe(true)
  await expect(page.locator('.skills__stage canvas')).toBeVisible()
  await expect(page.locator('.skills__stage')).toHaveAttribute('aria-hidden', 'true')
  const lines = page.locator('.skills__links line')
  await expect(lines).toHaveCount(GROUPS.length)
  // Every line starts on its group's heading and ends inside the stage.
  await expect.poll(() => lines.first().getAttribute('x2')).not.toBeNull()
  const stage = (await page.locator('.skills__stage').boundingBox())!
  const root = (await page.locator('.skills').boundingBox())!
  for (const line of await lines.all()) {
    const x = root.x + Number(await line.getAttribute('x2'))
    expect(x).toBeGreaterThanOrEqual(stage.x)
    expect(x).toBeLessThanOrEqual(stage.x + stage.width)
  }
  await page.locator('[data-group="data"] h3').hover()
  await expect(lines.nth(GROUPS.indexOf('data'))).toHaveAttribute('data-active', '')
  await expect(page.locator('.skills__links line[data-active]')).toHaveCount(1)
})

test('under reduced motion the brain is still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openDesktop(page)
  await openApp(page, 'skills')
  await expect(page.locator('.skills[data-brain]')).toBeVisible()
  const ends = () =>
    page.locator('.skills__links line').evaluateAll((els) => els.map((el) => el.getAttribute('x2')))
  await expect.poll(async () => (await ends())[0]).not.toBeNull()
  const before = await ends()
  await page.waitForTimeout(500)
  expect(await ends()).toEqual(before)
})

test('at 400px the app is the list alone, and nothing of the brain is fetched', async ({
  page,
}) => {
  await page.setViewportSize({ width: 400, height: 800 })
  const requests = brainRequests(page)
  await openDesktop(page)
  await openApp(page, 'skills')
  await expect(osWindow(page, 'skills').getByText('PostgreSQL')).toBeVisible()
  await page.waitForTimeout(500)
  expect(requests).toEqual([])
  await expect(page.locator('.skills__stage')).toBeHidden()
  const overflows = await osWindow(page, 'skills')
    .locator('.os-window__body')
    .evaluate((el) => el.scrollWidth > el.clientWidth)
  expect(overflows).toBe(false)
})
