// Keyboard: tab order, visible focus, the pause control with Enter and Space.
import { expect, test, type Page } from '@playwright/test'

import { openHome } from './support/home'

interface Focused {
  label: string
  outlineStyle: string
  outlineWidth: string
  outlineColor: string
  outlineOffset: string
  inHero: boolean
}

async function focused(page: Page): Promise<Focused | null> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return null
    const s = getComputedStyle(el)
    const name = el.getAttribute('aria-label') ?? el.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    return {
      label: `${el.tagName.toLowerCase()}${el.classList.contains('motion-toggle--footer') ? '[footer]' : ''}:${name}`,
      outlineStyle: s.outlineStyle,
      outlineWidth: s.outlineWidth,
      outlineColor: s.outlineColor,
      outlineOffset: s.outlineOffset,
      inHero: el.closest('.hero') !== null,
    }
  })
}

test('tab order reaches nav, pause, CTA, project, demo, contact and footer, focus always visible', async ({
  page,
}) => {
  await openHome(page)
  const stops: Focused[] = []
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const current = await focused(page)
    if (!current || stops.some((s) => s.label === current.label)) break
    stops.push(current)
  }
  const labels = stops.map((s) => s.label)

  // The first stops, in order: skip link, monogram, the four nav links, the pause control.
  expect(labels.slice(0, 7)).toEqual([
    'a:Aller au contenu',
    'a:Matthieu Chane, haut de page',
    'a:Parcours',
    'a:Projet',
    'a:Contact',
    'a:Colophon',
    'button:Pause des animations',
  ])
  // Then every other stop, in order (spec.md §2.7: the project text before the demo's buttons;
  // the demo shows Accepter and Refuser in its pending state, its other buttons are hidden; the
  // colophon has no link; the footer has the source link, then its pause control).
  expect(labels.slice(7)).toEqual([
    'a:Voir le projet',
    expect.stringMatching(/^a:Voir le dépôt/),
    'button:Accepter',
    'button:Refuser',
    expect.stringMatching(/^a:LinkedIn/),
    expect.stringMatching(/^a:GitHub/),
    expect.stringMatching(/^a:X/),
    expect.stringMatching(/^a:Instagram/),
    'a:github.com/Eldenn/matthieu-chane-website',
    'button[footer]:Pause des animations',
  ])

  // spec.md §4.5: outline 2px solid, offset 3px, on every stop; cyan in Night mode, nuit on the
  // yellow hero (cyan on yellow is about 1.2:1, under the 3:1 of WCAG 1.4.11).
  for (const stop of stops) {
    expect(stop, stop.label).toMatchObject({
      outlineStyle: 'solid',
      outlineWidth: '2px',
      outlineColor: stop.inHero ? 'rgb(6, 18, 26)' : 'rgb(25, 227, 230)',
      outlineOffset: '3px',
    })
  }
})

test('the pause control toggles with Space and Enter', async ({ page }) => {
  await openHome(page)
  const toggle = page.locator('.motion-toggle--nav')
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused')
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused')
  await expect(toggle).toHaveAccessibleName('Pause des animations')
})

test('the skip link moves focus to the main content', async ({ page }) => {
  await openHome(page)
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip-link')).toBeFocused()
  await expect(page.locator('.skip-link')).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#contenu$/)
})
