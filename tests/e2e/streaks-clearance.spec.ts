// Around the 700px switch, with classic (non-overlay) scrollbars: the container width excludes the
// scrollbar, so the streaks and the space kept free for them must switch together (spec §3.3).
// No text box and no logo protection zone may touch a streak block, in the hero or the contact.
import { expect, test } from '@playwright/test'

import { openHome, pauseMotion } from './support/home'

// Headless Chromium hides scrollbars by default; without the flag they are classic ones.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })

interface Box {
  what: string
  left: number
  top: number
  right: number
  bottom: number
}

for (const width of [700, 705, 710, 715, 719]) {
  test(`${width}px with a classic scrollbar: text and logo zone clear of the streaks`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await openHome(page)
    // Still image: no glitch offset, no drift, layout boxes only.
    await pauseMotion(page)
    // The site scrolls in its window's body: the scrollbar is there.
    const scrollbar = await page
      .locator('#app-site .os-window__body')
      .evaluate((el) => (el as HTMLElement).offsetWidth - el.clientWidth)
    expect(scrollbar, 'classic scrollbar present').toBeGreaterThan(0)

    for (const section of ['.hero', '#contact']) {
      await page.locator(section).scrollIntoViewIfNeeded()
      const { streaks, boxes } = await page.evaluate((selector) => {
        const root = document.querySelector(selector)!
        const rect = (what: string, r: DOMRect) => ({
          what,
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
        })
        const streaks = [...root.querySelectorAll('.streaks')].map((el) =>
          rect('streaks', el.getBoundingClientRect()),
        )
        const boxes: Box[] = []
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent?.trim()
          if (!text || node.parentElement?.closest('[aria-hidden="true"], .sr-only')) continue
          const range = document.createRange()
          range.selectNodeContents(node)
          for (const r of range.getClientRects()) {
            if (r.width > 0) boxes.push(rect(`text "${text.slice(0, 30)}"`, r))
          }
        }
        // Logo protection zone: 0.2 × rendered width on all four sides (spec §3.3).
        for (const img of root.querySelectorAll('h1 img')) {
          const r = img.getBoundingClientRect()
          const m = 0.2 * r.width
          boxes.push({
            what: 'logo zone',
            left: r.left - m,
            top: r.top - m,
            right: r.right + m,
            bottom: r.bottom + m,
          })
        }
        return { streaks, boxes }
      }, section)

      expect(streaks.length, `${section} has streaks`).toBeGreaterThan(0)
      const hits = boxes.flatMap((box) =>
        streaks
          .filter(
            (s) =>
              box.left < s.right && box.right > s.left && box.top < s.bottom && box.bottom > s.top,
          )
          .map(
            (s) =>
              `${section} ${box.what} [${Math.round(box.left)}–${Math.round(box.right)}] ∩ streaks [${Math.round(s.left)}–${Math.round(s.right)}]`,
          ),
      )
      expect(hits).toEqual([])
    }
  })
}
