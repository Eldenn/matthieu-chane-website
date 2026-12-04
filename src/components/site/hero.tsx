import * as React from 'react'

import { HudClock } from '@/components/site/hud-clock'
import { HudSegments } from '@/components/site/hud-segments'
import { Streaks } from '@/components/site/streaks'
import { buildSegments, dataStreaks, streakCommits } from '@/lib/build-info'
import { groupPeriod } from '@/lib/git-activity'
import { useContent } from '@/lib/i18n'

/** The group of streaks under the pointer: its commit, and where it is drawn in the hero, px. */
interface StreakMark {
  index: number
  left: number
  width: number
}

/**
 * Reads the data streaks with the pointer (motion.md H7): which commit's group is under it. The
 * streaks drift, so the group is found from the feed's current offset; the drift then rests while
 * a group is read (site.css). The handlers go on the hero: the streaks take no pointer event.
 */
function useStreakReadout() {
  const [mark, setMark] = React.useState<StreakMark | null>(null)
  const clear = () => setMark(null)
  function read(event: React.PointerEvent<HTMLElement>) {
    const feed = event.currentTarget.querySelector<HTMLElement>('.streaks__feed')
    if (!streakCommits || !dataStreaks || !feed) return
    const hero = event.currentTarget.getBoundingClientRect()
    const block = feed.parentElement!.getBoundingClientRect()
    const x = event.clientX - block.left
    if (x < 0 || x >= block.width || event.clientY < block.top || event.clientY >= block.bottom) {
      return clear()
    }
    // The tile repeats every `period`; the feed has moved it by its transform.
    const offset = new DOMMatrix(getComputedStyle(feed).transform).m41
    const inTile = (((x - offset) % dataStreaks.period) + dataStreaks.period) % dataStreaks.period
    let start = 0
    let index = 0
    let width = groupPeriod(streakCommits[0]!.lines)
    while (index < streakCommits.length - 1 && inTile >= start + width) {
      start += width
      index += 1
      width = groupPeriod(streakCommits[index]!.lines)
    }
    // Where the group is on screen, kept inside the block.
    const from = Math.max(0, x - (inTile - start))
    const to = Math.min(block.width, x - (inTile - start) + width)
    setMark((current) =>
      current?.index === index
        ? current
        : { index, left: Math.round(block.left - hero.left + from), width: Math.round(to - from) },
    )
  }
  return { mark, handlers: { onPointerMove: read, onPointerDown: read, onPointerLeave: clear } }
}

/**
 * The Signal-mode hero: role line, the logotype as the h1, tagline, one CTA, the live HUD and,
 * where there is room beside them, the portrait.
 */
export function Hero() {
  const { hero, hud, portrait } = useContent()
  const read = useStreakReadout()
  // The portrait's frame is drawn once the picture is there (site.css). It may have loaded
  // before hydration, when no load event reaches React.
  const portraitRef = React.useRef<HTMLImageElement>(null)
  const [portraitLoaded, setPortraitLoaded] = React.useState(false)
  React.useEffect(() => {
    const img = portraitRef.current
    if (img?.complete && img.naturalWidth > 0) setPortraitLoaded(true)
  }, [])
  const commit = read.mark && streakCommits?.[read.mark.index]
  return (
    <section
      className="hero"
      id="top"
      data-streak-read={read.mark ? '' : undefined}
      {...read.handlers}
    >
      <div className="hero__inner">
        <p className="hud hero__role" lang={hero.role.lang}>
          {hero.role.text}
        </p>
        <h1 className="hero__title">
          <img
            src="/brand/logotype-empile-nuit-ombre-cyan.svg"
            alt={hero.logoAlt}
            width={766}
            height={410}
            fetchPriority="high"
            decoding="async"
          />
        </h1>
        <div className="hero__body">
          <p className="hero__tagline" lang={hero.tagline.lang}>
            {hero.tagline.text}
          </p>
          <p className="hero__positioning">{hero.positioning}</p>
          <a className="btn btn-outline-on-signal hero__cta" href={hero.cta.href}>
            {hero.cta.label}
          </a>
          <div className="hud hero__hud">
            <p>
              {hero.status}
              <span className="caret" aria-hidden="true" />
            </p>
            <p>
              <HudSegments
                segments={[...buildSegments(hud), <HudClock key="clock" />]}
                separator={hud.separatorSignal}
              />
            </p>
          </div>
          {/* Lazy: not fetched where it is not shown (under 1200px of hero width). */}
          <img
            ref={portraitRef}
            className="hero__portrait"
            {...portrait}
            loading="lazy"
            decoding="async"
            data-loaded={portraitLoaded ? '' : undefined}
            onLoad={() => setPortraitLoaded(true)}
          />
        </div>
      </div>
      {dataStreaks && (
        <p className="hud hero__streaks">
          {commit
            ? hero.streaks.commit(commit.hash, commit.lines)
            : hero.streaks.count(dataStreaks.commits)}
        </p>
      )}
      <Streaks tone="signal" pattern={dataStreaks} />
      {read.mark && (
        <span
          className="streak-mark"
          aria-hidden="true"
          style={{ left: read.mark.left, width: read.mark.width }}
        />
      )}
    </section>
  )
}
