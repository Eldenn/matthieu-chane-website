// Values fixed at build time by vite.config.ts (`define`). A value that could not be known is
// `null`, and the HUD leaves its segment out rather than printing a placeholder.
import type { StreakCommit, StreakPattern } from '@/lib/git-activity'

declare const __APP_VERSION__: string | null
declare const __BUILD_COMMIT__: string | null
declare const __BUILD_DATE__: string
declare const __DATA_STREAKS__: StreakPattern | null
declare const __STREAK_COMMITS__: StreakCommit[] | null

export interface BuildInfo {
  /** `version` of package.json, e.g. "0.1.0". */
  version: string | null
  /** Short commit hash (7 characters), or null when the build had no git history. */
  commit: string | null
  /** Build date, UTC, YYYY-MM-DD. */
  date: string
  /** Build year, for the copyright line. */
  year: string
}

export const buildInfo: BuildInfo = {
  version: __APP_VERSION__,
  commit: __BUILD_COMMIT__,
  date: __BUILD_DATE__,
  year: __BUILD_DATE__.slice(0, 4),
}

/**
 * The hero's data streaks (motion.md §2), computed at build time from the site's commits, or null
 * for the BRAND recipe; the colophon says how many commits they draw.
 */
export const dataStreaks: StreakPattern | null = __DATA_STREAKS__

/**
 * The commit each group of the data streaks draws, newest first, or null when the build could not
 * name them: the hero's readout and the colophon's list exist only with it.
 */
export const streakCommits: StreakCommit[] | null = __STREAK_COMMITS__

export interface BuildLabels {
  version: string
  commit: string
  build: string
}

/**
 * The known VERSION / COMMIT / BUILD segments, in order, e.g. "VERSION 0.1.0". Label and value
 * are joined by a no-break space, so a HUD line only wraps between segments.
 */
export function buildSegments(labels: BuildLabels, info: BuildInfo = buildInfo): string[] {
  const segments: [string, string | null][] = [
    [labels.version, info.version],
    [labels.commit, info.commit],
    [labels.build, info.date],
  ]
  return segments.flatMap(([label, value]) => (value ? [`${label}\u00a0${value}`] : []))
}

/** A HUD separator (" · ", " // ") whose first space does not break: the sign ends the line. */
export function hudSeparator(separator: string): string {
  return separator.replace(/^ /, '\u00a0')
}
