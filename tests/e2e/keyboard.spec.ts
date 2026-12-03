// Keyboard: tab order, visible focus.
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
      label: `${el.tagName.toLowerCase()}:${name}`,
      outlineStyle: s.outlineStyle,
      outlineWidth: s.outlineWidth,
      outlineColor: s.outlineColor,
      outlineOffset: s.outlineOffset,
      inHero: el.closest('.hero') !== null,
    }
  })
}

test('tab order reaches nav, CTA, project, demo, contact and footer, focus always visible', async ({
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

  // The first stops, in order: skip link, then the bar of the site's window: the three nav links
  // and its three controls. The desktop's icons are under the maximised window: no stop.
  expect(labels.slice(0, 7)).toEqual([
    'a:Aller au contenu',
    'a:Parcours',
    'a:Projets',
    'a:Contact',
    'button:Réduire Site',
    'button:Restaurer Site',
    'button:Fermer Site',
  ])
  // Then every other stop, in order (spec.md §2.7: the project text before the demo's buttons;
  // the demo shows Accepter and Refuser in its pending state, its other buttons are hidden; the
  // colophon has no link; the footer has the source link).
  expect(labels.slice(7)).toEqual([
    'a:Voir les projets',
    // The career tracks: one link per entry, in the entries' order.
    expect.stringMatching(/Lead Tech/),
    expect.stringMatching(/Fullstack Developer/),
    expect.stringMatching(/Mentor/),
    expect.stringMatching(/Full Stack Developer/),
    expect.stringMatching(/freelance/),
    expect.stringMatching(/Analyste programmeur/),
    expect.stringMatching(/^a:Voir le dépôt/),
    'button:Accepter',
    'button:Refuser',
    'a:Voir le dépôt Coreloom UI sur GitHub',
    // Its captures: the alt of a picture is not in the link's text content.
    'a:Dashboard',
    'a:Chat',
    'a:Diagram editor',
    'a:Voir le site de Duelheim',
    'a:Aperçu de combo',
    'a:Ruée',
    'a:Cataclysme',
    expect.stringMatching(/^a:E-mail/),
    expect.stringMatching(/^a:LinkedIn/),
    expect.stringMatching(/^a:GitHub/),
    expect.stringMatching(/^a:X/),
    expect.stringMatching(/^a:Instagram/),
    'a:github.com/Eldenn/matthieu-chane-website',
    // After the site, the desktop's taskbar: the launcher and the site's task.
    'button:Applications',
    'button:05 Site',
  ])

  // spec.md §4.5: outline 2px solid, offset 3px, on every stop; cyan in Night mode, nuit on the
  // yellow hero (cyan on yellow is about 1.2:1, under the 3:1 of WCAG 1.4.11).
  // The desktop's own controls have its inset ring (os-a11y.spec.ts).
  // So have the nav links, which sit in the window's bar.
  const inBar = /^(button:(.* Site|Applications)|a:(Parcours|Projets|Contact))$/
  for (const stop of stops.filter((s) => !inBar.test(s.label))) {
    expect(stop, stop.label).toMatchObject({
      outlineStyle: 'solid',
      outlineWidth: '2px',
      outlineColor: stop.inHero ? 'rgb(6, 18, 26)' : 'rgb(25, 227, 230)',
      outlineOffset: '3px',
    })
  }
})

test('the skip link moves focus to the main content', async ({ page }) => {
  await openHome(page)
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip-link')).toBeFocused()
  await expect(page.locator('.skip-link')).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#contenu$/)
})
