// The boot log's lines (motion.md §3.1, ticket #6, arbitration D4 and D8), without a page: the pure
// bootLines(labels, facts) of src/lib/boot-log.ts. A value that is not known (null) leaves its
// line out, as the HUD leaves its segment out; no line prints a placeholder, an invented number
// or a hexadecimal value other than the build's commit.
//
// The module is imported under Node, like the streak generator in barcode.spec.ts: it must not
// read the build constants (__APP_VERSION__…) at import time, only receive them as facts.
import { expect, test } from '@playwright/test'

import { fr } from '../../src/content/fr'
import { BOOT_SLOT, bootLines } from '../../src/lib/boot-log'
import { orderViolations } from './support/boot'
import { fold } from './support/home'

// --- Contract with src/lib/boot-log.ts ----------------------------------------------------------
// The facts as named by BootFacts; the D8 source of the line each nullable fact feeds.
type Facts = Parameters<typeof bootLines>[1]
const LABELS = fr.boot as Parameters<typeof bootLines>[0]

/** Every fact known, with the largest realistic values (4-digit times, 2-digit commit counts). */
const FULL = {
  date: '2026-11-29',
  commit: 'a1b2c3d',
  streakCommits: 24,
  responseEnd: 1271.4,
  logoDecoded: 1837.6,
  fontsLoaded: 3,
  interfaceReady: 1654.2,
} as const

/** The nullable facts, with the D8 source of the line each one feeds. */
const NULLABLE = {
  streakCommits: 'streaks.count',
  responseEnd: 'nav.responseEnd',
  logoDecoded: 'logo.decode',
  fontsLoaded: 'fonts.loaded',
  interfaceReady: 'hydration',
} as const

const facts = (overrides: Record<string, unknown> = {}) =>
  Object.freeze({ ...FULL, ...overrides }) as unknown as Facts
// -------------------------------------------------------------------------------------------------

/** The sources of arbitration D8; the first line may name the date and the commit. */
const SOURCES = [
  'build.date',
  'build.commit',
  'streaks.count',
  'nav.responseEnd',
  'logo.decode',
  'fonts.loaded',
  'hydration',
]
/** D4 order: build, streaks, page, logo, fonts, interface. */
const ORDER = [
  'build.date',
  'streaks.count',
  'nav.responseEnd',
  'logo.decode',
  'fonts.loaded',
  'hydration',
]

/** The sources of a line; the build line always covers the commit (B-1 shows it when known). */
const tokens = (source: string) => {
  const list = source.split(/\s+/).filter(Boolean)
  return list.includes('build.date') && !list.includes('build.commit')
    ? [...list, 'build.commit']
    : list
}
const primary = (source: string) =>
  tokens(source).includes('build.date') ? 'build.date' : tokens(source)[0]!

interface Line {
  id: string
  text: string
  source: string
}

const lines = (f: Facts) => bootLines(LABELS, f) as Line[]
const bySource = (all: Line[], source: string) =>
  all.filter((l) => tokens(l.source).includes(source))

/** The value strings a line may show, as they must appear in its text. */
function valuesOf(f: Record<string, unknown>): Record<string, string | null> {
  const ms = (v: unknown) => (typeof v === 'number' && v > 0 ? String(Math.round(v)) : null)
  return {
    'build.date': f.date as string,
    'build.commit': (f.commit as string | null) ?? null,
    'streaks.count': typeof f.streakCommits === 'number' ? String(f.streakCommits) : null,
    'nav.responseEnd': ms(f.responseEnd),
    'logo.decode': ms(f.logoDecoded),
    'fonts.loaded':
      typeof f.fontsLoaded === 'number' && f.fontsLoaded > 0 ? `${f.fontsLoaded}/3` : null,
    hydration: ms(f.interfaceReady),
  }
}

/** Checks every line of one output against the facts it was given. */
function expectTrueLines(all: Line[], f: Record<string, unknown>) {
  const values = valuesOf(f)
  expect(new Set(all.map((l) => l.id)).size, 'ids are unique').toBe(all.length)
  for (const line of all) {
    const text = fold(line.text)
    expect(text, line.id).not.toBe('')
    expect(text, line.id).not.toMatch(/\b(null|undefined|NaN|Infinity)\b|—|\{|\}|[:·]$/)
    for (const source of tokens(line.source)) expect(SOURCES, line.id).toContain(source)
    // The line shows its own values, whole, and no other number.
    let rest = text
    for (const source of tokens(line.source)) {
      const value = values[source]
      if (source === 'build.commit' && value === null) continue
      expect(value, `${line.id}: ${source} is known`).not.toBeNull()
      expect(text, `${line.id} shows ${source}`).toContain(value!)
      rest = rest.replace(value!, '')
    }
    expect(rest, `${line.id}: no unsourced number`).not.toMatch(/\d/)
    // Times are rounded to the millisecond: no decimal point after a number.
    expect(text, line.id).not.toMatch(/\d[.,]\d/)
    // No hexadecimal run except the commit itself, on the build line.
    const hex = text.match(/\b[0-9a-f]{6,}\b/gi) ?? []
    expect(hex, line.id).toEqual(
      tokens(line.source).includes('build.commit') && values['build.commit']
        ? [values['build.commit']]
        : [],
    )
  }
}

test('every fact known: six lines in the D4 order, each showing its true value', () => {
  const all = lines(facts())
  expect(all.map((l) => primary(l.source))).toEqual(ORDER)
  expectTrueLines(all, FULL)
  // The build line carries the commit when it is known.
  expect(fold(bySource(all, 'build.date')[0]!.text)).toContain(FULL.commit)
})

for (const [fact, source] of Object.entries(NULLABLE)) {
  test(`${fact} null: the ${source} line is absent, the others stay`, () => {
    const given = { ...FULL, [fact]: null }
    const all = lines(facts({ [fact]: null }))
    expect(bySource(all, source)).toEqual([])
    expect(all.map((l) => primary(l.source))).toEqual(ORDER.filter((s) => s !== source))
    expectTrueLines(all, given)
  })
}

test('commit null: the build line stays, with the date only', () => {
  const all = lines(facts({ commit: null }))
  const build = bySource(all, 'build.date')
  expect(build).toHaveLength(1)
  expect(fold(build[0]!.text)).toContain(FULL.date)
  expect(fold(build[0]!.text)).not.toMatch(/[0-9a-f]{7}/)
  expect(all.map((l) => primary(l.source))).toEqual(ORDER)
  expectTrueLines(all, { ...FULL, commit: null })
})

test('every nullable fact null: only the build line, with its date', () => {
  const none = { commit: null, ...Object.fromEntries(Object.keys(NULLABLE).map((k) => [k, null])) }
  const all = lines(facts(none))
  expect(all).toHaveLength(1)
  expect(primary(all[0]!.source)).toBe('build.date')
  expectTrueLines(all, { ...FULL, ...none })
})

test('a navigation time of 0 and no loaded font count as unknown (D4)', () => {
  const all = lines(facts({ responseEnd: 0, fontsLoaded: 0 }))
  expect(bySource(all, 'nav.responseEnd')).toEqual([])
  expect(bySource(all, 'fonts.loaded')).toEqual([])
  expectTrueLines(all, { ...FULL, responseEnd: 0, fontsLoaded: 0 })
})

test('times are rounded to the millisecond and font counts are k/3', () => {
  const all = lines(
    facts({ responseEnd: 6.5, logoDecoded: 27.49, interfaceReady: 184.51, fontsLoaded: 2 }),
  )
  expect(fold(bySource(all, 'nav.responseEnd')[0]!.text)).toMatch(/\b7\b/)
  expect(fold(bySource(all, 'logo.decode')[0]!.text)).toMatch(/\b27\b/)
  expect(fold(bySource(all, 'hydration')[0]!.text)).toMatch(/\b185\b/)
  expect(fold(bySource(all, 'fonts.loaded')[0]!.text)).toContain('2/3')
})

test('every line fits 26 characters with the largest realistic values (360 px, D4)', () => {
  for (const line of lines(facts())) {
    expect(fold(line.text).length, line.text).toBeLessThanOrEqual(26)
  }
})

test('pure: same facts, same lines; the facts are not modified', () => {
  // facts() is frozen: a write to it throws in a module (strict mode).
  const a = lines(facts())
  const b = lines(facts())
  expect(a).toEqual(b)
})

test('a browser value still to come keeps its line with the slot, never a number', () => {
  // The prerendered lines carry BOOT_SLOT where the head script shows its measurement.
  const all = lines(
    facts({
      responseEnd: BOOT_SLOT,
      logoDecoded: BOOT_SLOT,
      fontsLoaded: BOOT_SLOT,
      interfaceReady: BOOT_SLOT,
    }),
  )
  expect(all.map((l) => primary(l.source))).toEqual(ORDER)
  for (const source of ['nav.responseEnd', 'logo.decode', 'fonts.loaded', 'hydration']) {
    const text = bySource(all, source)[0]!.text
    expect(text, source).toContain(BOOT_SLOT)
    expect(text.replace('/3', ''), source).not.toMatch(/\d/)
  }
})

test('more fonts than the three brand families is not a true count: the line is left out', () => {
  expect(bySource(lines(facts({ fontsLoaded: 4 })), 'fonts.loaded')).toEqual([])
})

// The order checker used by boot.spec.ts on real frames: it must catch what it is meant to catch.
test.describe('orderViolations (test helper)', () => {
  const line = (id: string, text: string, top: number) => ({
    id,
    text,
    top,
    source: '',
    cut: false,
  })
  const never = () => Number.POSITIVE_INFINITY

  test('accepts build lines on top then measured lines by their time', () => {
    const frame = [
      line('B-4', 'Logo décodé à 140 ms', 60),
      line('B-1', 'Build 2026-11-29', 0),
      line('B-3', 'Page reçue à 7 ms', 40),
      line('B-2', 'Stries : 24 commits', 20),
      line('B-5', 'Polices : 3/3 chargées', 80),
    ]
    expect(orderViolations(frame, (id) => (id === 'B-5' ? 163 : Number.NaN))).toEqual([])
  })

  test('catches a measured line out of time order, and B-5 placed by its first value', () => {
    const frame = [
      line('B-1', 'Build 2026-11-29', 0),
      line('B-4', 'Logo décodé à 140 ms', 20),
      line('B-3', 'Page reçue à 7 ms', 40),
      line('B-5', 'Polices : 3/3 chargées', 60),
      line('B-6', 'Interface prête à 120 ms', 80),
    ]
    expect(orderViolations(frame, (id) => (id === 'B-5' ? 163 : Number.NaN))).toEqual([
      'B-4 (140) above B-3 (7)',
      'B-5 (163) above B-6 (120)',
    ])
  })

  test('catches a build line below a measured one, and B-2 above B-1', () => {
    expect(
      orderViolations(
        [line('B-3', 'Page reçue à 7 ms', 0), line('B-1', 'Build 2026-11-29', 20)],
        never,
      ),
    ).toHaveLength(1)
    expect(
      orderViolations(
        [line('B-2', 'Stries : 24 commits', 0), line('B-1', 'Build 2026-11-29', 20)],
        never,
      ),
    ).toHaveLength(1)
  })
})
