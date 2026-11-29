// Progressive enhancement: the page is complete and still without JavaScript.
import { expect, test } from '@playwright/test'

import { expectStaticPendingDemo } from './support/demo'
import { SECTION_IDS } from './support/home'

test.use({ javaScriptEnabled: false })

test('without JavaScript: every section visible, no loop, no pause control, static clock', async ({
  page,
}) => {
  await page.goto('/')
  await page.waitForTimeout(1_500) // past the CSS load sequence (≤ 1.1 s)
  for (const id of SECTION_IDS) {
    const section = page.locator(`#${id}`)
    await section.scrollIntoViewIfNeeded()
    await expect(section.locator('h2')).toBeVisible()
  }
  await expect(page.locator('.motion-toggle--nav')).toBeHidden()
  await expect(page.locator('.motion-toggle--footer')).toBeHidden()
  await expect(page.locator('.hud-clock')).toHaveText('BORDEAUX · EUROPE/PARIS')
  const loops = await page.evaluate(
    () =>
      document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === Infinity)
        .length,
  )
  expect(loops).toBe(0)
  // Scroll-driven reveals still end visible once their block is on screen.
  const stillHidden: string[] = []
  for (const el of await page.locator('.reveal, .section-title, .card, .colophon__row').all()) {
    await el.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForTimeout(50)
    const opacity = await el.evaluate((node) => Number(getComputedStyle(node).opacity))
    if (opacity < 0.99) stillHidden.push(`${await el.getAttribute('class')} (${opacity})`)
  }
  expect(stillHidden).toEqual([])
})

test('without JavaScript: the demo shows its complete pending state and no dead button', async ({
  page,
}) => {
  await page.goto('/')
  await expectStaticPendingDemo(page)
})
