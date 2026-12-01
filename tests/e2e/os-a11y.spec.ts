// Accessibility and brand of the desktop (docs/design/os/spec.md §7, §8): axe in each state,
// names and roles, target sizes, Tab order, colours, a clean hydration.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { BRAND_COLOURS } from './support/home'
import { openApp, openDesktop, osIcon, osWindow } from './support/os'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(' ')) })),
  ).toEqual([])
}

const twoWindows = async (page: Page) => {
  await openApp(page, 'cv')
  await openApp(page, 'contact')
}

const STATES: [string, number, (page: Page) => Promise<void>][] = [
  ['empty', 1280, async () => {}],
  ['two windows', 1280, twoWindows],
  [
    'a maximised window',
    1280,
    async (page) => {
      await openApp(page, 'projet')
      await page.getByRole('button', { name: 'Agrandir Projets' }).click()
    },
  ],
  [
    'a minimised window and the launcher open',
    1280,
    async (page) => {
      await openApp(page, 'skills')
      await page.getByRole('button', { name: 'Réduire Skills' }).click()
      await page.getByRole('button', { name: 'Applications' }).click()
    },
  ],
  [
    'the Skills app and its brain',
    1280,
    async (page) => {
      await openApp(page, 'skills')
      await page.locator('.skills[data-brain]').waitFor()
    },
  ],
  ['400px with a window', 400, (page) => openApp(page, 'cv')],
]

for (const [name, width, setup] of STATES) {
  test(`axe: no violation, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openDesktop(page)
    await setup(page)
    await expectNoAxeViolations(page)
  })
}

// axe needs a script engine, so the page before hydration is audited with the bundle blocked.
test('axe: no violation before hydration, on a targeted window', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort())
  await page.goto('/#app-cv')
  await expect(osWindow(page, 'cv')).toBeVisible()
  await expect(page.locator('.os[data-os-ready]')).toHaveCount(0)
  await expectNoAxeViolations(page)
})

test('every control is at least 44 by 44', async ({ page }) => {
  await openDesktop(page)
  await twoWindows(page)
  await page.getByRole('button', { name: 'Applications' }).click()
  const small = await page
    .locator('.os-icon, .os-task, .os-launcher, .os-window__control, .os-menu [role="menuitem"]')
    .evaluateAll((els) =>
      els
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => ({ el: el.className || el.textContent, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width < 44 || r.height < 44)
        .map(({ el, r }) => `${String(el)} ${r.width}×${r.height}`),
    )
  expect(small).toEqual([])
})

test('every colour on the desktop is a brand colour', async ({ page }) => {
  await openDesktop(page)
  await twoWindows(page)
  await page.getByRole('button', { name: 'Applications' }).click()
  const foreign = await page.evaluate(
    (palette) => {
      const allowed = new Set(palette)
      const found = new Set<string>()
      const properties = [
        'color',
        'backgroundColor',
        'backgroundImage',
        'borderTopColor',
        'borderBottomColor',
        'borderLeftColor',
        'borderRightColor',
        'outlineColor',
        'stroke',
        'fill',
        'boxShadow',
      ] as const
      // The site's own page is checked by brand-styles.spec.ts.
      const site = document.querySelector('#app-site .os-window__body')
      for (const el of document.querySelectorAll('.os, .os *')) {
        if (site?.contains(el)) continue
        for (const pseudo of [null, '::before', '::after']) {
          const style = getComputedStyle(el, pseudo)
          for (const property of properties) {
            // fill and stroke only paint SVG; elsewhere they are the initial value.
            if ((property === 'fill' || property === 'stroke') && !(el instanceof SVGElement)) {
              continue
            }
            for (const m of style[property].matchAll(/rgba?\(([^)]+)\)/g)) {
              const [r, g, b, a] = m[1]!
                .split(/[\s,/]+/)
                .filter(Boolean)
                .map(Number)
              if (a !== 0 && !allowed.has(`${r},${g},${b}`)) found.add(`${property}: ${m[0]}`)
            }
          }
        }
      }
      return [...found]
    },
    Object.values(BRAND_COLOURS) as string[],
  )
  expect(foreign).toEqual([])
})

test('a window is a named dialog and its controls name it', async ({ page }) => {
  await openDesktop(page)
  await openApp(page, 'cv')
  await expect(page.getByRole('dialog', { name: '01 CV' })).toBeVisible()
  for (const name of ['Réduire CV', 'Agrandir CV', 'Fermer CV']) {
    await expect(page.getByRole('button', { name })).toBeVisible()
  }
  await expect(
    page.getByRole('group', {
      name: 'CV : flèches pour déplacer, Maj + flèches pour redimensionner',
    }),
  ).toBeVisible()
  // Maximised, the bar cannot move: it is no tab stop and says nothing about arrows.
  await page.getByRole('button', { name: 'Agrandir CV' }).click()
  const bar = osWindow(page, 'cv').locator('.os-window__bar')
  await expect(bar).toHaveAttribute('tabindex', '-1')
  await expect(bar).not.toHaveAttribute('aria-label')
  await expect(page.locator('.os-icons')).toHaveAttribute('inert', '')
})

test('Tab order follows the DOM whatever the stack', async ({ page }) => {
  await openDesktop(page)
  await openApp(page, 'contact')
  await openApp(page, 'cv') // cv is on top, and first in the DOM
  await osIcon(page, 'site').focus()
  await page.keyboard.press('Tab')
  await expect(osWindow(page, 'cv').locator('.os-window__bar')).toBeFocused()
  // The focus ring is drawn inside the bar, in the brand's cyan.
  const ring = await osWindow(page, 'cv')
    .locator('.os-window__bar')
    .evaluate((el) => getComputedStyle(el).outlineColor)
  expect(ring).toBe(`rgb(${BRAND_COLOURS.cyan.split(',').join(', ')})`)
})

for (const path of ['/#bureau', '/#app-cv']) {
  test(`hydration: no error on ${path}`, async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text())
    })
    await openDesktop(page, path)
    await page.waitForTimeout(300)
    expect(problems).toEqual([])
  })
}
