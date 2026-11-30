// The hero's streaks drawn from this repository's own commits (docs/design/home/motion.md §2,
// "Data streaks"). Pure functions only: vite.config.ts reads git and computes the streaks at
// build time (`__DATA_STREAKS__`); the page only sets them as inline style. Same history, same output:
// no date, no randomness, nothing read at run time.
//
// Encoding: one non-merge commit = one group of the BRAND §7.2 recipe. The bars keep their
// colours, widths and places in the group (ink 9px at 0, magenta 4px at 13px, cyan 2px at 31px);
// only the group's period varies, on a log scale of the lines the commit changed. The newest commit
// is on the left of the tile.

/** At most this many commits, newest first: 24 × 64px = 1536px bounds the layer's size. */
export const MAX_COMMITS = 24

/** Fewer commits draw the recipe: 9 × 40px = 360px, the widest block, so no commit shows twice. */
export const MIN_COMMITS = 9

/** Each bar's place in its group and its width, px (BRAND §7.2). */
const BARS = {
  ink: { at: 0, width: 9 },
  magenta: { at: 13, width: 4 },
  cyan: { at: 31, width: 2 },
} as const

/**
 * Group period, px, from the lines a commit changed: 40 + round(2 × log2(clamp(lines, 1, 4096))),
 * an integer from 40 (1 line) to 64 (4096 lines or more). 40px is the flash budget's minimum
 * (motion.md §8); the fixed cap keeps every period stable when new commits arrive.
 */
const PERIOD_MIN = 40
const PERIOD_LOG_FACTOR = 2
const LINES_CAP = 4096

/** The recipe's drift speed, kept for any tile: 44px per 9000ms (C1). */
const FEED_MS_PER_PX = 9000 / 44

// --- Data: git output and the BUILD_ACTIVITY value --------------------------------------------

/** Record separator printed before each commit by `--format=%x1e`. */
export const COMMIT_SEPARATOR = '\x1e'

/**
 * The git arguments whose output parseShortstatLog reads. `--no-renames` pins rename detection:
 * otherwise `diff.renames` in the machine's git config would decide whether a moved file counts
 * a few lines or all of them, and the same history could draw different streaks. HEAD stays last
 * (a caller may swap it for another commit).
 */
export const GIT_LOG_ARGS = [
  'log',
  '--no-merges',
  `--max-count=${MAX_COMMITS}`,
  '--format=%x1e',
  '--shortstat',
  '--no-renames',
  'HEAD',
] as const

/**
 * Lines changed (insertions + deletions) per commit, newest first, from the output of
 * `git log --format=%x1e --shortstat`. A commit that changed no text line counts 0.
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

/**
 * The git arguments that list the same commits as GIT_LOG_ARGS, in the same order, as short
 * hashes: what the hero's readout and the colophon name each group of streaks by.
 */
export const GIT_HASH_ARGS = [
  'log',
  '--no-merges',
  `--max-count=${MAX_COMMITS}`,
  '--format=%h',
  '--abbrev=7',
  'HEAD',
] as const

/** Reads a comma- or line-separated list of short hashes; anything else is unknown (null). */
export function parseHashes(value: string | undefined): string[] | null {
  const hashes = value?.trim().split(/[\s,]+/)
  if (!hashes?.every((hash) => /^[0-9a-f]{7,40}$/.test(hash))) return null
  return hashes.slice(0, MAX_COMMITS).map((hash) => hash.slice(0, 7))
}

/** The short hashes of HEAD's commits, newest first, under the rules of readGitActivity. */
export function readGitHashes(run: (args: readonly string[]) => string): string[] | null {
  try {
    if (run(['rev-parse', '--is-shallow-repository']).trim() !== 'false') return null
    return parseHashes(run(GIT_HASH_ARGS))
  } catch {
    return null
  }
}

export interface StreakCommit {
  /** Short hash, 7 characters. */
  hash: string
  /** Lines the commit changed (insertions + deletions). */
  lines: number
}

/**
 * The commits the data streaks draw, one per group, newest first; null when the streaks are the
 * BRAND recipe or when the hashes do not cover the commits drawn (a group is never named by a
 * guess).
 */
export function streakCommits(
  lines: readonly number[] | null,
  hashes: readonly string[] | null,
): StreakCommit[] | null {
  if (!lines || lines.length < MIN_COMMITS || !hashes) return null
  const drawn = lines.slice(0, MAX_COMMITS)
  if (hashes.length < drawn.length) return null
  return drawn.map((changed, index) => ({ hash: hashes[index]!, lines: changed }))
}

/** The compact form, e.g. "71,31,8": lines changed per commit, newest first. */
export function formatActivity(lines: readonly number[]): string {
  return lines.join(',')
}

/** Reads the compact form back; anything else is unknown (null). */
export function parseActivity(value: string | undefined): number[] | null {
  const trimmed = value?.trim()
  if (!trimmed || !/^\d+(,\d+)*$/.test(trimmed)) return null
  return trimmed.split(',').map(Number).slice(0, MAX_COMMITS)
}

/**
 * The activity of HEAD, read through `run` (git with these arguments, returning its stdout), or
 * null when git fails or the clone is shallow: a shallow clone only sees its last commits, which
 * would draw a false history. The history of HEAD is true even when the working tree is dirty.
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

/** The period of one commit's group, px (an integer in [40, 64]). */
export function groupPeriod(lines: number): number {
  const clamped = Math.min(Math.max(lines, 1), LINES_CAP)
  return PERIOD_MIN + Math.round(PERIOD_LOG_FACTOR * Math.log2(clamped))
}

export interface StreakPattern {
  /** Commits drawn (the colophon says it). */
  commits: number
  /** Tile width W = Σ periods, px: what the paper feed drifts by. */
  period: number
  /** One drift of the tile, ms, at the recipe's speed: round(W × 9000 / 44). */
  feedDuration: number
  /** One gradient per bar layer, covering [0, W) with two-position stops (tiled by repeat-x). */
  bars: string
  magenta: string
  cyan: string
}

/** A bar's [start, end), px from the tile's left edge. */
type Bar = readonly [number, number]

/** A gradient with the given bars on transparent, over [0, width). */
function barsGradient(color: string, bars: readonly Bar[], width: number): string {
  const stops: string[] = []
  let at = 0
  for (const [start, end] of bars) {
    if (start > at) stops.push(`transparent ${at}px ${start}px`)
    stops.push(`${color} ${start}px ${end}px`)
    at = end
  }
  if (at < width) stops.push(`transparent ${at}px ${width}px`)
  return `linear-gradient(90deg, ${stops.join(', ')})`
}

/** The data streaks for these line counts (newest first), or null for the BRAND recipe. */
export function streakPattern(lines: readonly number[] | null): StreakPattern | null {
  if (!lines || lines.length < MIN_COMMITS) return null
  const commits = lines.slice(0, MAX_COMMITS)
  const bars: Bar[] = []
  const magenta: Bar[] = []
  const cyan: Bar[] = []
  let x = 0
  for (const changed of commits) {
    const place = ({ at, width }: { at: number; width: number }): Bar => [x + at, x + at + width]
    bars.push(place(BARS.ink))
    magenta.push(place(BARS.magenta))
    cyan.push(place(BARS.cyan))
    x += groupPeriod(changed)
  }
  return {
    commits: commits.length,
    period: x,
    feedDuration: Math.round(x * FEED_MS_PER_PX),
    // The hero's ink is --nuit (Signal mode); --streak-ink keeps the layer tone-agnostic.
    bars: barsGradient('var(--streak-ink)', bars, x),
    magenta: barsGradient('var(--magenta)', magenta, x),
    cyan: barsGradient('var(--cyan)', cyan, x),
  }
}
