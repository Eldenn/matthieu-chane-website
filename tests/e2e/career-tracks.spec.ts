// The career tracks (spec.md §2.5): bands placed from the entries' real dates, links to the
// entries, labels that fit, the layout that turns at 960 px, the print animation's still state.
import { expect, test, type Page } from '@playwright/test'

import { trackLayout } from '../../src/lib/career-tracks'
import { openHome } from './support/home'

interface Band {
  href: string
  s: number
  e: number
  open: boolean
  /** The `datetime` values of the targeted entry: its start, then its end when it has one. */
  dates: string[]
}

const month = (datetime: string) => Number(datetime.slice(0, 4)) * 12 + Number(datetime.slice(5, 7))

function readBands(page: Page): Promise<{ months: number; bands: Band[] }> {
  return page.evaluate(() => {
    const tracks = document.querySelector<HTMLElement>('.tracks')!
    return {
      months: Number(tracks.style.getPropertyValue('--months')),
      bands: [...tracks.querySelectorAll<HTMLAnchorElement>('.tracks__band')].map((band) => {
        const href = band.getAttribute('href') ?? ''
        const entry = document.querySelector(`.log__entry${href}`)
        return {
          href,
          s: Number(band.style.getPropertyValue('--s')),
          e: Number(band.style.getPropertyValue('--e')),
          open: band.dataset.open === 'true',
          dates: [...(entry?.querySelectorAll('time') ?? [])].map((t) => t.dateTime),
        }
      }),
    }
  })
}

test('each band spans its entry’s dates', async ({ page }) => {
  await openHome(page)
  const { months, bands } = await readBands(page)
  expect(bands).toHaveLength(6)
  const origin = Math.min(...bands.map((b) => month(b.dates[0]!)))
  for (const band of bands) {
    expect(band.e, band.href).toBeGreaterThan(band.s)
    expect(band.s - 1, band.href).toBe(month(band.dates[0]!) - origin)
    if (band.open) {
      expect(band.dates, band.href).toHaveLength(1)
      expect(band.e, band.href).toBe(months + 1)
    } else {
      expect(band.e - band.s, band.href).toBe(month(band.dates[1]!) - month(band.dates[0]!))
    }
  }
})

test('every band links to an existing entry, each to its own', async ({ page }) => {
  await openHome(page)
  const { bands } = await readBands(page)
  expect(new Set(bands.map((b) => b.href)).size).toBe(6)
  for (const band of bands) {
    expect(band.href).toMatch(/^#parcours-/)
    await expect(page.locator(`.log__entry${band.href}`)).toHaveCount(1)
  }
})

for (const width of [400, 960, 1280]) {
  test(`no band label overflows its band at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openHome(page)
    const overflowing = await page
      .locator('.tracks__band')
      .evaluateAll((bands) =>
        bands
          .filter((b) => b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight)
          .map((b) => b.getAttribute('href')),
      )
    expect(overflowing).toEqual([])
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0)
  })
}

test('the layout turns at 960 px: time runs right when wide, up when narrow', async ({ page }) => {
  const boxes = async () => ({
    lead: (await page.locator('.tracks__band[href="#parcours-neat-lead"]').boundingBox())!,
    critt: (await page.locator('.tracks__band[href="#parcours-critt"]').boundingBox())!,
  })
  await openHome(page)
  const wide = await boxes()
  expect(wide.lead.width).toBeGreaterThan(wide.lead.height)
  expect(wide.lead.x).toBeGreaterThan(wide.critt.x + wide.critt.width - 1)

  await page.setViewportSize({ width: 400, height: 800 })
  const narrow = await boxes()
  expect(narrow.lead.height).toBeGreaterThan(narrow.lead.width)
  expect(narrow.lead.y + narrow.lead.height).toBeLessThan(narrow.critt.y + 1)
})

test('the log has no line and no markers', async ({ page }) => {
  await openHome(page)
  const contents = await page.evaluate(() => {
    const log = document.querySelector('.log')!
    const entry = log.querySelector('.log__entry')!
    return [
      getComputedStyle(log, '::before').content,
      getComputedStyle(log, '::after').content,
      getComputedStyle(entry, '::before').content,
    ]
  })
  expect(contents).toEqual(['none', 'none', 'none'])
})

test('a targeted entry is marked, the others are not', async ({ page }) => {
  await openHome(page, '/#parcours-critt')
  const shadow = (id: string) =>
    page.locator(`#parcours-${id}`).evaluate((el) => getComputedStyle(el).boxShadow)
  expect(await shadow('critt')).not.toBe('none')
  expect(await shadow('dotmind')).toBe('none')
})

test('under reduced motion the chart is whole and still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const tracks = page.locator('.tracks')
  await tracks.scrollIntoViewIfNeeded()
  expect(
    await tracks.evaluate((el) => [getComputedStyle(el).clipPath, el.getAnimations().length]),
  ).toEqual(['none', 0])
})

// The pure layout (no page).
const span = (start: string, end?: string) => ({
  start: { label: '', datetime: start },
  end: { label: '', ...(end ? { datetime: end } : {}) },
})

test('trackLayout counts months from the earliest start to the build month, included', () => {
  const layout = trackLayout([span('2024-04'), span('2019-06', '2020-09')], '2026-11-29')
  expect(layout.months).toBe(90)
  expect(layout.spans).toEqual([
    { start: 59, end: 91, open: true },
    { start: 1, end: 16, open: false },
  ])
  // 2019 at the first line, then each January; each tick runs to the next, the last to the end.
  expect(layout.years.map((y) => y.label)).toEqual([
    '2019',
    '2020',
    '2021',
    '2022',
    '2023',
    '2024',
    '2025',
    '2026',
  ])
  expect(layout.years[1]).toEqual({ label: '2020', line: 8, end: 20 })
  expect(layout.years.at(-1)).toEqual({ label: '2026', line: 80, end: 91 })
})

test('trackLayout: a year too short for its label has no tick, an entry of the build month spans one month', () => {
  for (const build of ['2027-01-02', '2027-03-31']) {
    const { years, months } = trackLayout([span('2019-06')], build)
    expect(years.at(-1), build).toMatchObject({ label: '2026', end: months + 1 })
  }
  expect(trackLayout([span('2019-06')], '2027-04-01').years.at(-1)?.label).toBe('2027')
  const { spans } = trackLayout([span('2019-06'), span('2026-11')], '2026-11-29')
  expect(spans[1]).toEqual({ start: 90, end: 91, open: true })
})

test('at 1280 px the bands sit where their dates say: lanes apart, adjacent jobs touching', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const box = async (id: string) =>
    (await page.locator(`.tracks__band[href="#parcours-${id}"]`).boundingBox())!
  const [lead, dev, dotmind, freelance, mentor] = await Promise.all(
    ['neat-lead', 'neat-dev', 'dotmind', 'freelance', 'openclassrooms'].map(box),
  )
  // One lane per track, top to bottom: employee, freelance, mentor.
  expect(dev!.y).toBe(lead!.y)
  expect(freelance!.y).toBeGreaterThanOrEqual(lead!.y + lead!.height)
  expect(mentor!.y).toBeGreaterThanOrEqual(freelance!.y + freelance!.height)
  // Dotmind ends where Neat Protect starts, which ends where Lead Tech starts (2px of margins).
  expect(Math.abs(dotmind!.x + dotmind!.width - dev!.x)).toBeLessThanOrEqual(3)
  expect(Math.abs(dev!.x + dev!.width - lead!.x)).toBeLessThanOrEqual(3)
  // The open bands end together, at the chart's right edge.
  const tracks = (await page.locator('.tracks').boundingBox())!
  expect(Math.abs(lead!.x + lead!.width - (tracks.x + tracks.width))).toBeLessThanOrEqual(1)
  expect(Math.abs(freelance!.x + freelance!.width - (tracks.x + tracks.width))).toBeLessThanOrEqual(
    1,
  )
})

test('the print animation exists, and is complete once the chart is wholly on screen', async ({
  page,
}) => {
  await openHome(page)
  const tracks = page.locator('.tracks')
  expect(
    await tracks.evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName)),
  ).toEqual(['print-tracks'])
  // The chart's bottom edge 2px above the viewport's bottom edge: just wholly visible.
  await tracks.evaluate((el) => {
    // The site scrolls in its window's body: the chart's bottom edge against the body's.
    const scroller = el.closest('.os-window__body')!
    scroller.scrollTo({
      top:
        Math.ceil(
          el.getBoundingClientRect().bottom +
            scroller.scrollTop -
            scroller.getBoundingClientRect().bottom,
        ) + 2,
      behavior: 'instant',
    })
  })
  // Complete: -8px on every side (Chromium serialises the animated right inset as a calc()).
  await expect
    .poll(() => tracks.evaluate((el) => getComputedStyle(el).clipPath))
    .toMatch(/^inset\(-8px( calc\(0% - 8px\) -8px -8px)?\)$/)
})
