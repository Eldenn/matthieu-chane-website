// The first-visit boot log B1 (docs/design/home/motion.md §3.1): which lines it prints and with
// which values. Pure (type imports only), so a test can run it under Node. Each line states one
// value read at build time or measured in the visitor's browser; a value that is not known is
// `null`, and its line is left out instead of printing a placeholder.

/** A log line's ID (docs/design/home/copy.md). */
export type BootLineId = 'B-1' | 'B-2' | 'B-3' | 'B-4' | 'B-5' | 'B-6'

/** Where a value comes from: the `data-source` of its line (several, space-separated, for B-1). */
export type BootSource =
  | 'build.date'
  | 'build.commit'
  | 'streaks.count'
  | 'nav.responseEnd'
  | 'logo.decode'
  | 'fonts.loaded'
  | 'hydration'

/**
 * Stands for a value only the browser knows. The prerendered line carries this mark where the
 * head script's measurement is shown (src/components/site/boot-log.tsx); it is never printed.
 */
export const BOOT_SLOT = '\u{E000}'
export type BootSlot = typeof BOOT_SLOT

/** A browser measurement: a number, or the slot that will show it. */
export type BootValue = number | BootSlot

/** The BRAND families (BRAND §4) counted by B-5, each with the step of the bar it fills. */
export const BRAND_FONT_FAMILIES = [
  { step: 'font-display', family: 'Big Shoulders Display' },
  { step: 'font-text', family: 'Chakra Petch' },
  { step: 'font-mono', family: 'JetBrains Mono' },
] as const

/** The step bar (D5), in order: each segment is filled at once by a real event. */
export const BOOT_STEPS = ['nav', 'logo', 'font-display', 'font-text', 'font-mono', 'ui'] as const
export type BootStep = (typeof BOOT_STEPS)[number]

/** The line templates, from the content (src/content/fr.ts); `{name}` marks a value. */
export interface BootLabels {
  /** B-1 when the commit is not known: `{date}`. */
  build: string
  /** B-1: `{date}`, `{commit}`. */
  buildCommit: string
  /** B-2: `{n}` commits. */
  streaks: string
  /** B-3: `{t}` ms. */
  page: string
  /** B-4: `{t}` ms. */
  logo: string
  /** B-5: `{k}` families loaded out of `{n}`. */
  fonts: string
  /** B-6: `{t}` ms. */
  ui: string
}

export interface BootFacts {
  /** Build date, YYYY-MM-DD (buildInfo.date). */
  date: string
  /** Short commit hash (buildInfo.commit). */
  commit: string | null
  /** Commits drawn by the hero streaks (dataStreaks.commits). */
  streakCommits: number | null
  /** PerformanceNavigationTiming.responseEnd, ms since navigation start; 0 is unknown. */
  responseEnd: BootValue | null
  /** When the hero logo's img.decode() resolved, ms. */
  logoDecoded: BootValue | null
  /** BRAND families with at least one FontFace loaded (0 is left out). */
  fontsLoaded: BootValue | null
  /** When the shell's effects ran (hydration), ms. */
  interfaceReady: BootValue | null
}

export interface BootLine {
  id: BootLineId
  text: string
  /** Space-separated BootSource values. */
  source: string
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match)
}

/**
 * A measurement as printed: the slot unchanged, a number rounded; null when not a real value. 0 is
 * not one either: a time of 0ms means "not measured" (responseEnd before the response), and a
 * streak count of 0 never reaches here (fewer than MIN_COMMITS commits gives dataStreaks = null).
 */
function measured(value: BootValue | null, max = Number.POSITIVE_INFINITY): string | null {
  if (value === BOOT_SLOT) return value
  if (value === null || !Number.isFinite(value)) return null
  const rounded = Math.round(value)
  return rounded > 0 && rounded <= max ? String(rounded) : null
}

/** The boot log's lines, in their fixed order (the page orders them by event); null = absent. */
export function bootLines(labels: BootLabels, facts: BootFacts): BootLine[] {
  const lines: BootLine[] = []
  const add = (id: BootLineId, source: string, template: string, values: Record<string, string>) =>
    lines.push({ id, source, text: fill(template, values) })

  if (facts.commit) {
    add('B-1', 'build.date build.commit', labels.buildCommit, {
      date: facts.date,
      commit: facts.commit,
    })
  } else {
    add('B-1', 'build.date', labels.build, { date: facts.date })
  }
  const streaks = measured(facts.streakCommits)
  if (streaks) add('B-2', 'streaks.count', labels.streaks, { n: streaks })
  const page = measured(facts.responseEnd)
  if (page) add('B-3', 'nav.responseEnd', labels.page, { t: page })
  const logo = measured(facts.logoDecoded)
  if (logo) add('B-4', 'logo.decode', labels.logo, { t: logo })
  const fonts = measured(facts.fontsLoaded, BRAND_FONT_FAMILIES.length)
  if (fonts) {
    add('B-5', 'fonts.loaded', labels.fonts, {
      k: fonts,
      n: String(BRAND_FONT_FAMILIES.length),
    })
  }
  const ui = measured(facts.interfaceReady)
  if (ui) add('B-6', 'hydration', labels.ui, { t: ui })
  return lines
}
