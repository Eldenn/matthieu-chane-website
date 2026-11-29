// The career tracks (spec §2.5): where each entry's band starts and ends, in months, from the
// entries' own dates and the build date. Nothing here is per-entry tuning.
import type { CareerEntry } from '@/content/types'

/** Grid lines are 1-based month lines; `end` is exclusive. */
export interface TrackSpan {
  start: number
  end: number
  /** No end date: the band runs to the build month and has no closing edge. */
  open: boolean
}

export interface TrackLayout {
  /** From the earliest start to the build month, included. */
  months: number
  /** One per entry, in the entries' order. */
  spans: TrackSpan[]
  /**
   * The first year at line 1, then one tick per January, each running to the next tick or to the
   * last month. A year with fewer than MIN_TICK_MONTHS on the axis has no tick: its label would
   * not fit.
   */
  years: { label: string; line: number; end: number }[]
}

const MIN_TICK_MONTHS = 4

/** `YYYY-MM…` as a count of months. */
const monthIndex = (datetime: string) =>
  Number(datetime.slice(0, 4)) * 12 + Number(datetime.slice(5, 7)) - 1

/** `buildDate` is YYYY-MM-DD. */
export function trackLayout(
  entries: Pick<CareerEntry, 'start' | 'end'>[],
  buildDate: string,
): TrackLayout {
  const origin = Math.min(...entries.map((entry) => monthIndex(entry.start.datetime)))
  const months = monthIndex(buildDate) - origin + 1
  const line = (datetime: string) => monthIndex(datetime) - origin + 1
  const ticks = [{ label: String(Math.floor(origin / 12)), line: 1 }]
  for (
    let january = (Math.floor(origin / 12) + 1) * 12;
    january - origin + MIN_TICK_MONTHS <= months;
    january += 12
  )
    ticks.push({ label: String(january / 12), line: january - origin + 1 })
  const years = ticks.map((tick, i) => ({ ...tick, end: ticks[i + 1]?.line ?? months + 1 }))
  return {
    months,
    spans: entries.map(({ start, end }) => ({
      start: line(start.datetime),
      end: end.datetime ? line(end.datetime) : months + 1,
      open: !end.datetime,
    })),
    years,
  }
}
