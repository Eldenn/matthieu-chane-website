import * as React from 'react'

import { useContent } from '@/lib/i18n'
import { useMotionRunning } from '@/lib/motion'

/** Current time in the given zone, "HH:MM", updated on the minute; null while not running. */
function useZonedTime(running: boolean, timeZone: string, locale: string): string | null {
  const [time, setTime] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!running) {
      setTime(null)
      return
    }
    const format = new Intl.DateTimeFormat(locale, { timeZone, hour: '2-digit', minute: '2-digit' })
    let timer: number | undefined
    const tick = () => {
      window.clearTimeout(timer)
      if (document.hidden) {
        // A hidden tab needs no clock; it is refreshed when the tab shows again.
        timer = undefined
        return
      }
      const now = Date.now()
      setTime(format.format(now))
      // One timeout to the next minute, not an interval every second.
      timer = window.setTimeout(tick, 60_000 - (now % 60_000) + 50)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [running, timeZone, locale])
  return time
}

/**
 * "BORDEAUX 14:32" while motion runs; otherwise (prerendered HTML, no script, paused, reduced
 * motion) the static "BORDEAUX · EUROPE/PARIS": a frozen clock would be false. No aria-live:
 * a time read aloud every minute would be noise.
 */
export function HudClock() {
  const { hud, lang } = useContent()
  const time = useZonedTime(useMotionRunning(), hud.timeZone, lang)
  return (
    <span className="hud-clock">{time ? `${hud.clockLabel}\u00a0${time}` : hud.clockStatic}</span>
  )
}
