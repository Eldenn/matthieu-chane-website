// Layout stability: the header must not move when the motion runtime hydrates and reveals the
// pause control (data-motion-ready).
import { expect, test } from '@playwright/test'

import { openHome } from './support/home'

for (const width of [1280, 400]) {
  test(`the header does not shift at hydration (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.addInitScript(() => {
      const shifts: { value: number; nodes: string[] }[] = []
      ;(window as unknown as { __shifts: typeof shifts }).__shifts = shifts
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & {
            value: number
            sources: { node?: Node | null }[]
          }
          shifts.push({
            value: shift.value,
            nodes: shift.sources.map((s) =>
              s.node instanceof Element
                ? `${s.node.closest('.site-header') ? 'header ' : ''}${s.node.tagName.toLowerCase()}.${s.node.getAttribute('class') ?? ''}`
                : String(s.node?.nodeName),
            ),
          })
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await openHome(page)
    const shifts = await page.evaluate(
      () => (window as unknown as { __shifts: { value: number; nodes: string[] }[] }).__shifts,
    )
    // Sub-pixel font swaps are tolerated; a moving header is not.
    const header = shifts.filter((s) => s.nodes.some((n) => n.startsWith('header ')))
    expect(header.filter((s) => s.value >= 0.001)).toEqual([])
  })
}
