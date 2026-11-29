// Regression of finding a) of wave 1 (arbitration D11): the motion runtime used to write
// data-inview on prerendered nodes that React had not hydrated yet (the route component is a lazy
// chunk, hydrated after the shell's effects ran): a hydration mismatch in dev, and observers left
// on detached nodes if React replaced them. Each observed element now registers itself once React
// owns it. Oracle: React's own marker on a hydrated DOM node (an own `__reactFiber$…` key, set by
// React DOM when it hydrates or creates the node) at the moment data-inview is written, with the
// route chunk delayed and the CPU slowed down to widen the window.
import { expect, test } from '@playwright/test'

test('data-inview is only ever written on nodes React has hydrated', async ({ page }) => {
  test.setTimeout(60_000)
  await page.addInitScript(() => {
    const writes: { block: string; hydrated: boolean; connected: boolean }[] = []
    ;(window as unknown as { __inview: typeof writes }).__inview = writes
    const owned = (node: Node) => Object.keys(node).some((key) => key.startsWith('__reactFiber$'))
    new MutationObserver((records) => {
      for (const record of records) {
        const el = record.target as Element
        writes.push({
          block: el.getAttribute('class') ?? el.tagName,
          hydrated: owned(el),
          connected: el.isConnected,
        })
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-inview'] })
  })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  // Hold the lazy route chunk back: the shell hydrates and runs its effects first.
  let delayed = 0
  await page.route(/\/assets\/routes-[^/]*\.js$/, async (route) => {
    delayed++
    await new Promise((resolve) => setTimeout(resolve, 1_500))
    await route.continue()
  })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 30_000 })
  // Bring every observed block into view once, so each one gets its flag.
  for (const selector of ['#contact .streaks', '.hero .streaks']) {
    await page.locator(selector).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(300)
  }
  const writes = await page.evaluate(
    () =>
      (
        window as unknown as {
          __inview: { block: string; hydrated: boolean; connected: boolean }[]
        }
      ).__inview,
  )
  expect(delayed, 'the route chunk was requested and delayed').toBeGreaterThan(0)
  // Precondition: the flags are written (hero streaks, contact streaks, the rule).
  for (const block of ['streaks streaks--signal', 'streaks streaks--night', 'rule']) {
    expect(
      writes.some((w) => w.block.startsWith(block)),
      `${block} got data-inview`,
    ).toBe(true)
  }
  expect(writes.filter((w) => !w.hydrated || !w.connected)).toEqual([])
  // And the flagged nodes are the ones in the document now (none was replaced after the write).
  const flagged = await page.evaluate(() =>
    [...document.querySelectorAll('[data-inview]')].map((el) => el.getAttribute('class')),
  )
  expect(flagged.length).toBeGreaterThanOrEqual(3)
})
