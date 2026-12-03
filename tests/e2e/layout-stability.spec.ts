// Layout stability at hydration: the header must not move when the motion runtime reveals the
// continuous effects (data-motion-ready, QA-HOME-02), and nothing in the project section may move when
// the demo's buttons become visible (data-demo-ready, spec.md §2.7.1).
import { expect, test } from '@playwright/test'

import { openHome } from './support/home'
import { readShifts, recordShifts } from './support/shifts'

for (const width of [1280, 400]) {
  test(`the header does not shift at hydration (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await recordShifts(page)
    await openHome(page)
    // Sub-pixel font swaps are tolerated; a moving header is not.
    const header = (await readShifts(page)).filter((s) =>
      s.nodes.some((n) => n.startsWith('header ')),
    )
    expect(header.filter((s) => s.value >= 0.001)).toEqual([])
  })

  test(`the demo does not shift when its buttons appear (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await recordShifts(page)
    // Open on the project, so the panel is in the viewport while it hydrates (shifts outside
    // the viewport are not reported).
    await page.goto('/#projets')
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
    await expect(page.locator('#projets .demo')).toHaveAttribute('data-demo-ready', /.*/)
    await page.waitForTimeout(300)
    const projet = (await readShifts(page)).filter((s) =>
      s.nodes.some((n) => n.startsWith('projet ')),
    )
    expect(projet.filter((s) => s.value >= 0.001)).toEqual([])
  })
}
