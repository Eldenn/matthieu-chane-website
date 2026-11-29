// Values fixed at build time by vite.config.ts (`define`). A value that could not be known is
// `null`, and the HUD leaves its segment out rather than printing a placeholder.
import { streakPattern, type StreakPattern } from '@/lib/git-activity'

declare const __APP_VERSION__: string | null
declare const __BUILD_COMMIT__: string | null
declare const __BUILD_DATE__: string
declare const __GIT_ACTIVITY__: number[] | null

export interface BuildInfo {
  /** `version` of package.json, e.g. "0.1.0". */
  version: string | null
  /** Short commit hash (7 characters), or null when the build had no git history. */
  commit: string | null
  /** Build date, UTC, YYYY-MM-DD. */
  date: string
  /** Build year, for the copyright line. */
  year: string
  /**
   * Lines changed per non-merge commit of the site's repository, newest first (the hero's
   * barcode), or null without a full git history. No dates: same commit, same value.
   */
  activity: number[] | null
}

export const buildInfo: BuildInfo = {
  version: __APP_VERSION__,
  commit: __BUILD_COMMIT__,
  date: __BUILD_DATE__,
  year: __BUILD_DATE__.slice(0, 4),
  activity: __GIT_ACTIVITY__,
}

/** The hero's data streaks (motion.md §2), or null for the BRAND recipe; the colophon says it. */
export const dataStreaks: StreakPattern | null = streakPattern(buildInfo.activity)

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
