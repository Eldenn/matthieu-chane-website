// Brand guards on computed styles: the brand colours only, no radius, no shadow but the magenta
// rule, the three self-hosted fonts. Every element and its ::before / ::after, at 400 and 1280 px.
import { expect, test } from '@playwright/test'

import { BRAND_COLOURS, BRAND_FONTS, openHome, pauseMotion, scrollThrough } from './support/home'

interface Problem {
  element: string
  property: string
  value: string
}

for (const width of [400, 1280]) {
  test(`computed styles respect the brand at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openHome(page)
    // Run the scroll-driven animations to their end so the final states are audited, then audit
    // the still image too (paused), where the diagram and the rule rest.
    await scrollThrough(page)
    const audit = () =>
      page.evaluate(
        ({ palette, fonts }) => {
          const allowed = new Set<string>(palette)
          const problems: Problem[] = []
          const colourList = (value: string) =>
            [...value.matchAll(/rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g)].map((m) => {
              if (m[1]) {
                const [r, g, b, a] = m[1]
                  .split(/[\s,/]+/)
                  .filter(Boolean)
                  .map(Number)
                return { rgb: `${r},${g},${b}`, alpha: a ?? 1 }
              }
              const [r, g, b, a] = m[2]!
                .split(/[\s/]+/)
                .filter(Boolean)
                .map(Number)
              const to255 = (v: number) => Math.round(v * 255)
              return { rgb: `${to255(r!)},${to255(g!)},${to255(b!)}`, alpha: a ?? 1 }
            })
          const checkColours = (element: string, property: string, value: string) => {
            for (const colour of colourList(value)) {
              if (colour.alpha === 0) continue
              if (!allowed.has(colour.rgb)) problems.push({ element, property, value })
            }
          }
          const elements = [...document.querySelectorAll('body, body *')].filter(
            (el) => !['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT'].includes(el.tagName),
          )
          for (const el of elements) {
            for (const pseudo of [null, '::before', '::after'] as const) {
              const s = getComputedStyle(el, pseudo)
              if (pseudo && (s.content === 'none' || s.content === 'normal')) continue
              if (s.display === 'none') continue
              const name = `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}${pseudo ?? ''}`
              checkColours(name, 'color', s.color)
              checkColours(name, 'background-color', s.backgroundColor)
              checkColours(name, 'background-image', s.backgroundImage)
              for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
                if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== 'none') {
                  checkColours(name, `border-${side.toLowerCase()}-color`, s[`border${side}Color`])
                }
              }
              if (s.outlineStyle !== 'none') checkColours(name, 'outline-color', s.outlineColor)
              if (s.textDecorationLine !== 'none') {
                checkColours(name, 'text-decoration-color', s.textDecorationColor)
              }
              // Only painting SVG elements: svg and g carry the inherited initial fill (black)
              // without painting anything.
              if (el instanceof SVGGeometryElement || el instanceof SVGTextContentElement) {
                checkColours(name, 'fill', s.fill)
                checkColours(name, 'stroke', s.stroke)
              }
              for (const corner of [
                'borderTopLeftRadius',
                'borderTopRightRadius',
                'borderBottomRightRadius',
                'borderBottomLeftRadius',
              ] as const) {
                if (s[corner] !== '0px')
                  problems.push({ element: name, property: corner, value: s[corner] })
              }
              if (s.boxShadow !== 'none' && !(el.classList.contains('rule__line') && !pseudo)) {
                problems.push({ element: name, property: 'box-shadow', value: s.boxShadow })
              }
              if (s.textShadow !== 'none') {
                problems.push({ element: name, property: 'text-shadow', value: s.textShadow })
              }
              if (s.filter !== 'none' && s.filter.includes('blur')) {
                problems.push({ element: name, property: 'filter', value: s.filter })
              }
              const family = s.fontFamily
                .split(',')[0]!
                .trim()
                .replace(/^["']|["']$/g, '')
              if (!fonts.includes(family)) {
                problems.push({ element: name, property: 'font-family', value: s.fontFamily })
              }
            }
          }
          return { count: elements.length, problems }
        },
        { palette: Object.values(BRAND_COLOURS), fonts: BRAND_FONTS },
      )
    const running = await audit()
    expect(running.count).toBeGreaterThan(150)
    expect(running.problems).toEqual([])

    await pauseMotion(page)
    expect((await audit()).problems).toEqual([])

    // The magenta rule is the one glow: magenta only.
    const glow = await page.locator('.rule__line').evaluate((el) => getComputedStyle(el).boxShadow)
    expect(glow).not.toBe('none')
    for (const m of glow.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)) {
      expect(`${m[1]},${m[2]},${m[3]}`).toBe(BRAND_COLOURS.magenta)
    }
  })
}

test('only the three brand fonts are loaded, from the site itself', async ({ page }) => {
  const fontUrls: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fontUrls.push(request.url())
  })
  await openHome(page)
  await scrollThrough(page)
  await page.evaluate(() => document.fonts.ready)
  const families = await page.evaluate(() =>
    [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replace(/^["']|["']$/g, '')),
  )
  expect(families.length).toBeGreaterThan(0)
  expect([...new Set(families)].filter((f) => !BRAND_FONTS.includes(f))).toEqual([])
  const origin = new URL(page.url()).origin
  expect(fontUrls.filter((url) => new URL(url).origin !== origin)).toEqual([])
})
