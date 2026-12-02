// The colophon (spec.md §2.9, copy.md §8): rules of this very page, stated as checkable text.
// Each statement is checked against the page itself where it can be.
// The section is hidden for now: these tests read it in the document, not on the page.
import { expect, test } from '@playwright/test'

import { BRAND_COLOURS, fold, openHome } from './support/home'

/** copy.md K-C-1 to K-C-10, in BRAND §3's order, with the token each one shows. */
const COLOURS: [string, string, keyof typeof BRAND_COLOURS][] = [
  ['Signal', '#F7E600', 'signal'],
  ['Cyan', '#19E3E6', 'cyan'],
  ['Magenta', '#FF2E9E', 'magenta'],
  ['Nuit', '#06121A', 'nuit'],
  ['Pétrole', '#0B1A22', 'petrole'],
  ['Pétrole clair', '#11262F', 'petroleClair'],
  ['Pétrole trait', '#1E3945', 'petroleTrait'],
  ['Os', '#E9EEF0', 'os'],
  ['Platine', '#C5CDD1', 'platine'],
  ['Acier', '#7E96A3', 'acier'],
]

test('the colophon section: heading, lead, intro and its rows in order', async ({ page }) => {
  await openHome(page)
  const section = page.locator('#colophon')
  await expect(section).toHaveAttribute('aria-labelledby', 'colophon-title')
  await expect(section.locator('h2#colophon-title')).toHaveText('Colophon')
  const text = fold((await section.textContent()) ?? '')
  for (const sentence of [
    'Comment ce site est fait.',
    "La direction artistique n'est pas un métier séparé : c'est ma manière de faire le reste.",
    'Trois polices libres, aucune autre.',
    'Dix couleurs, pas une de plus.',
    "Le mouvement rejoue la fabrication de la marque : les stries se calent, le coin se coupe, les titres s'impriment. Tout s'arrête si votre système demande moins d'animations. Aucun effet ne clignote plus de trois fois par seconde.",
    'Deux motifs au plus par section, en plus du logo :',
  ]) {
    expect(text, sentence).toContain(sentence)
  }
  const terms = await section.locator('dl.colophon > .colophon__row > dt').allTextContents()
  // The Stries row exists only with commit data (barcode.spec.ts checks which case applies).
  expect(terms.slice(0, 4)).toEqual(['Polices', 'Couleurs', 'Mouvement', 'Motifs'])
  expect(terms.slice(4)).toEqual(
    (await page.locator('.hero .streaks--data').count()) > 0 ? ['Stries'] : [],
  )
  // The colophon section holds no link and no motif (spec.md §2.1: motif budget zero).
  await expect(section.locator('a, .streaks, .rule, .hud')).toHaveCount(0)
})

test('the motif list is spec.md §2.1 in words', async ({ page }) => {
  await openHome(page)
  const items = await page
    .locator('#colophon .colophon__row')
    .filter({ has: page.locator('dt', { hasText: /^Motifs$/ }) })
    .locator('li')
    .allTextContents()
  expect(items.map(fold)).toEqual([
    'Navigation : aucun.',
    'Haut de page : stries sur jaune, étiquettes HUD.',
    'Parcours : aucun.',
    'Projets : coin coupé.',
    'Contact : stries sur pétrole, ligne magenta.',
    'Colophon : aucun.',
    'Pied de page : étiquettes HUD.',
  ])
  // And the page agrees with the list where it can be checked: streaks only in the hero and
  // the contact, the magenta rule only in the contact, HUD labels only in the hero and footer.
  const where = (selector: string) =>
    page
      .locator(selector)
      .evaluateAll((els) =>
        els.map((el) =>
          el.closest('.hero')
            ? 'hero'
            : el.closest('footer')
              ? 'footer'
              : `#${el.closest('section')?.id}`,
        ),
      )
  expect(await where('.streaks')).toEqual(['hero', '#contact'])
  expect(await where('.rule')).toEqual(['#contact'])
  expect([...new Set(await where('#app-site .hud'))]).toEqual(['hero', 'footer'])
})

test('each font is named in its own font', async ({ page }) => {
  await openHome(page)
  const row = page
    .locator('#colophon .colophon__row')
    .filter({ has: page.locator('dt', { hasText: /^Polices$/ }) })
  const fonts = await row.locator('li').evaluateAll((items) =>
    items.map((li) => {
      // The name is the first element child; its role follows as text.
      const name = li.firstElementChild as HTMLElement
      const s = getComputedStyle(name)
      return {
        name: name.textContent,
        family: s.fontFamily
          .split(',')[0]!
          .trim()
          .replace(/^["']|["']$/g, ''),
        weight: s.fontWeight,
        text: li.textContent
          ?.replace(/[\u00a0\u202f]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      }
    }),
  )
  expect(fonts).toEqual([
    {
      name: 'Big Shoulders Display',
      family: 'Big Shoulders Display',
      weight: '800',
      text: 'Big Shoulders Display : les titres.',
    },
    {
      name: 'Chakra Petch',
      family: 'Chakra Petch',
      weight: '600',
      text: 'Chakra Petch : le texte courant.',
    },
    {
      name: 'JetBrains Mono',
      family: 'JetBrains Mono',
      weight: '400',
      text: 'JetBrains Mono : le code, les dates et les valeurs de build.',
    },
  ])
})

test('the ten colours: name and hex in text, a decorative swatch of the very colour', async ({
  page,
}) => {
  test.skip(true, 'the colophon is hidden for now (spec.md §2.9): a swatch has no box to measure')
  await openHome(page)
  const swatches = await page.locator('#colophon .swatches > li').evaluateAll((items) =>
    items.map((li) => {
      const swatch = li.querySelector('.swatch') as HTMLElement | null
      const s = swatch ? getComputedStyle(swatch) : null
      const box = swatch?.getBoundingClientRect()
      return {
        text: (li.textContent ?? '').replace(/\s+/g, ' ').trim(),
        background: s?.backgroundColor ?? null,
        hidden: swatch?.getAttribute('aria-hidden') ?? null,
        size: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : null,
        outline: s ? `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}` : null,
        swatchText: swatch?.textContent ?? null,
      }
    }),
  )
  expect(swatches).toEqual(
    COLOURS.map(([name, hex, token]) => ({
      text: expect.stringMatching(new RegExp(`^${name}\\s?${hex}$`, 'i')),
      background: `rgb(${BRAND_COLOURS[token].replace(/,/g, ', ')})`,
      hidden: 'true',
      size: '16x16',
      // spec.md §2.9: a 1px acier outline, so the dark swatches show on the night background
      // (acier on nuit ≥ 3:1, WCAG 1.4.11).
      outline: 'solid 1px rgb(126, 150, 163)',
      swatchText: '',
    })),
  )
  // Each hex is the true value of its token.
  for (const [, hex, token] of COLOURS) {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')
    expect(rgb, hex).toBe(BRAND_COLOURS[token])
  }
})
