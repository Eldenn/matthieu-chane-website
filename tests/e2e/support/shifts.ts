// The layout-shift recorder shared by the stability tests.
import type { Page } from '@playwright/test'

export interface Shift {
  value: number
  nodes: string[]
}

/** Records every layout shift from the first frame, with the region of each source node. */
export async function recordShifts(page: Page) {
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
          nodes: shift.sources.map((s) => {
            if (!(s.node instanceof Element)) return String(s.node?.nodeName)
            const region = s.node.closest('.site-header')
              ? 'header '
              : s.node.closest('#projets')
                ? 'projet '
                : ''
            return `${region}${s.node.tagName.toLowerCase()}.${s.node.getAttribute('class') ?? ''}`
          }),
        })
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })
}

export const readShifts = (page: Page) =>
  page.evaluate(() => (window as unknown as { __shifts: Shift[] }).__shifts)
