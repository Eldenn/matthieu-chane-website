// Fallback: a browser without CSS scroll-driven animations (Firefox with the feature disabled)
// shows every section in its final state from the start (motion.md §4).
import { expect, test } from '@playwright/test'

import { openHome } from './support/home'

test('without animation-timeline support every section is visible and in place', async ({
  page,
}) => {
  await openHome(page)
  expect(await page.evaluate(() => CSS.supports('animation-timeline: view()'))).toBe(false)
  // No scroll at all: the elements below the fold must already be in their final state.
  const notFinal = await page.evaluate(() =>
    [...document.querySelectorAll('.reveal, .section-title, .card, .diagram *')]
      .filter((el) => {
        const s = getComputedStyle(el)
        return (
          Number(s.opacity) < 1 ||
          (el.matches('.section-title, .card') && s.clipPath !== 'none') ||
          (el.matches('.reveal, .card') && s.transform !== 'none')
        )
      })
      .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`),
  )
  expect(notFinal).toEqual([])
  // The magenta rule is drawn (S6 not applied); its opacity breathes with C4, which is allowed.
  expect(await page.locator('.rule__line').evaluate((el) => getComputedStyle(el).transform)).toBe(
    'none',
  )
  for (const id of ['parcours', 'piliers', 'projet', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    await expect(page.locator(`#${id} h2`)).toBeVisible()
  }
})
