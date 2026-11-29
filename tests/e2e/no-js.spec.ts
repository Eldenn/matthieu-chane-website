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

test.describe('first visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('without JavaScript: no boot log, no data-boot, the hero complete (ticket #6, D6)', async ({
    page,
  }) => {
    await page.goto('/')
    await page.waitForTimeout(1_500) // past the CSS load sequence and the boot log's 1.5 s
    expect(await page.locator('html').getAttribute('data-boot')).toBeNull()
    // Review 6: the prerendered container is `hidden`, so even without CSS (text browser, reader
    // view) no line shows without its value; the motion gate's CSS is what shows it.
    await expect(page.locator('[data-boot-log]')).toHaveAttribute('hidden', '')
    expect(await page.locator('html').getAttribute('data-boot-progress')).toBeNull()
    // Positive control: the prerendered lines and step segments exist, so the loop below is
    // not run over an empty set.
    const parts = page.locator('[data-boot-log] [data-boot-line], [data-boot-log] [data-step]')
    expect(await page.locator('[data-boot-log] [data-step]').count()).toBe(6)
    expect(await page.locator('[data-boot-log] [data-boot-line]').count()).toBeGreaterThan(0)
    for (const part of await parts.all()) {
      await expect(part).toBeHidden()
    }
    for (const selector of [
      'h1 img',
      '.hero__tagline',
      '.hero__positioning',
      '.hero__cta',
      '.hero__hud',
    ]) {
      await expect(page.locator(selector)).toBeVisible()
      expect(
        await page.locator(selector).evaluate((el) => Number(getComputedStyle(el).opacity)),
        selector,
      ).toBe(1)
    }
  })
})
