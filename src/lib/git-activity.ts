// The hero's streaks as a barcode of this repository's own history (docs/design/home/motion.md).
// Pure functions only: vite.config.ts reads git and fixes the numbers at build time
// (`__GIT_ACTIVITY__`), the page turns them into gradients. Same commit, same output: no date, no
// randomness, nothing read at run time.
//
// Encoding (designer): one non-merge commit = one period of the BRAND §7.2 recipe. The bars keep
// their exact widths (9px ink, 4px magenta, 2px cyan) and their relative place in the period
// (13/44, 31/44); only the period varies, on a log scale of the lines the commit changed. The most
// recent commit is on the left.

/** Non-merge commits read from git, newest first: the data the scale is normalised on. */
export const ACTIVITY_WINDOW = 64

/** BRAND §7.2 recipe: the period and each bar's start and width, in px. */
const RECIPE_PERIOD = 44
const RECIPE_BARS = {
  ink: { start: 0, width: 9 },
  magenta: { start: 13, width: 4 },
  cyan: { start: 31, width: 2 },
} as const

/** period = RECIPE_PERIOD × (PERIOD_BASE + PERIOD_SPAN × n), n in [0, 1]: 26 to 62px. */
const PERIOD_BASE = 0.6
const PERIOD_SPAN = 0.8

/**
 * Width the barcode must cover: the widest streak block, min(30%, 360px). The most recent commits
 * that fill it are drawn; with too short a history to fill it, there is no barcode (the recipe).
 */
export const STRIP_WIDTH = 360

/** Drift speed of the paper feed (C1), px/s, whatever the band's width. */
const FEED_SPEED = 5

// --- Data: git output and the BUILD_ACTIVITY value --------------------------------------------

/** Record separator printed before each commit by `--format=%x1e`. */
export const COMMIT_SEPARATOR = '\x1e'

/** The git arguments whose output parseShortstatLog reads. */
export const GIT_LOG_ARGS = [
  'log',
  '--no-merges',
  `--max-count=${ACTIVITY_WINDOW}`,
  '--format=%x1e',
  '--shortstat',
  'HEAD',
] as const

/**
 * Lines changed (insertions + deletions) per commit, newest first, from the output of
 * `git log --format=%x1e --shortstat`. A commit that changed nothing counts 0.
 */
export function parseShortstatLog(log: string): number[] {
  return log
    .split(COMMIT_SEPARATOR)
    .slice(1)
    .map((chunk) => {
      const insertions = /(\d+) insertions?\(\+\)/.exec(chunk)?.[1] ?? '0'
      const deletions = /(\d+) deletions?\(-\)/.exec(chunk)?.[1] ?? '0'
      return Number(insertions) + Number(deletions)
    })
}

/** The compact form, e.g. "71,31,8": lines changed per commit, newest first. */
export function formatActivity(lines: readonly number[]): string {
  return lines.join(',')
}

/** Reads the compact form back; anything else is unknown (null). */
export function parseActivity(value: string | undefined): number[] | null {
  const trimmed = value?.trim()
  if (!trimmed || !/^\d+(,\d+)*$/.test(trimmed)) return null
  return trimmed.split(',').map(Number).slice(0, ACTIVITY_WINDOW)
}

/**
 * The activity of HEAD, read through `run` (git with these arguments, returning its stdout), or
 * null when git fails or the clone is shallow: a shallow clone only sees its last commits, which
 * would draw a false barcode. The history of HEAD is true even when the working tree is dirty.
 */
export function readGitActivity(run: (args: readonly string[]) => string): number[] | null {
  try {
    if (run(['rev-parse', '--is-shallow-repository']).trim() !== 'false') return null
    return parseShortstatLog(run(GIT_LOG_ARGS))
  } catch {
    return null
  }
}

// --- Geometry ---------------------------------------------------------------------------------

/**
 * One period per commit, newest first, in whole px: the most recent commits that together cover
 * STRIP_WIDTH. Null when the history is too short to cover it.
 */
export function commitPeriods(lines: readonly number[]): number[] | null {
  const max = Math.max(0, ...lines)
  const scale = Math.log1p(max)
  const periods: number[] = []
  let width = 0
  for (const changed of lines) {
    const n = scale > 0 ? Math.log1p(changed) / scale : 0
    const period = Math.round(RECIPE_PERIOD * (PERIOD_BASE + PERIOD_SPAN * n))
    periods.push(period)
    width += period
    if (width >= STRIP_WIDTH) return periods
  }
  return null
}

export interface StreakPattern {
  /** Width of the band, px: the period the paper feed drifts by. */
  period: number
  /** Seconds for one drift of the band at FEED_SPEED. */
  feedDuration: number
  /** One non-repeating gradient per layer, `period` px wide (tiled by background-repeat). */
  ink: string
  magenta: string
  cyan: string
}

/** A bar's [start, end], px from the band's left edge. */
type Bar = [number, number]

/** A gradient with the given bars on transparent, over `period` px. */
function barsGradient(color: string, bars: readonly Bar[], period: number): string {
  const stops: string[] = []
  let at = 0
  for (const [start, end] of bars) {
    if (start > at) stops.push(`transparent ${at}px ${start}px`)
    stops.push(`${color} ${start}px ${end}px`)
    at = end
  }
  if (at < period) stops.push(`transparent ${at}px ${period}px`)
  return `linear-gradient(90deg, ${stops.join(', ')})`
}

/** The barcode's layers, or null for the BRAND recipe (no data, or too little). */
export function streakPattern(lines: readonly number[] | null): StreakPattern | null {
  const periods = lines && commitPeriods(lines)
  if (!periods) return null
  const ink: Bar[] = []
  const magenta: Bar[] = []
  const cyan: Bar[] = []
  let offset = 0
  for (const period of periods) {
    // Each bar keeps its width and its relative place in the recipe's period.
    const place = ({ start, width }: { start: number; width: number }): Bar => {
      const at = offset + Math.round((start / RECIPE_PERIOD) * period)
      return [at, at + width]
    }
    ink.push(place(RECIPE_BARS.ink))
    magenta.push(place(RECIPE_BARS.magenta))
    cyan.push(place(RECIPE_BARS.cyan))
    offset += period
  }
  return {
    period: offset,
    feedDuration: Math.round((offset / FEED_SPEED) * 10) / 10,
    ink: barsGradient('var(--streak-ink)', ink, offset),
    magenta: barsGradient('var(--magenta)', magenta, offset),
    cyan: barsGradient('var(--cyan)', cyan, offset),
  }
}
