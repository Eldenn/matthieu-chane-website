import { HudClock } from '@/components/site/hud-clock'
import { HudSegments } from '@/components/site/hud-segments'
import { Streaks } from '@/components/site/streaks'
import { buildInfo, buildSegments } from '@/lib/build-info'
import { streakPattern } from '@/lib/git-activity'
import { useContent } from '@/lib/i18n'

/** The site's commits as the hero's data streaks, or null for the recipe; fixed at build time. */
const dataStreaks = streakPattern(buildInfo.activity)

/** The Signal-mode hero: role line, the logotype as the h1, tagline, one CTA, the live HUD. */
export function Hero() {
  const { hero, hud } = useContent()
  return (
    <section className="hero" id="top">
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
        </div>
      </div>
      <Streaks tone="signal" pattern={dataStreaks} />
    </section>
  )
}
