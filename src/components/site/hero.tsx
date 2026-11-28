import { HudClock } from '@/components/site/hud-clock'
import { Streaks } from '@/components/site/streaks'
import { buildSegments, hudSeparator } from '@/lib/build-info'
import { useContent } from '@/lib/i18n'

/** The Signal-mode hero: role line, the logotype as the h1, tagline, one CTA, the live HUD. */
export function Hero() {
  const { hero, hud } = useContent()
  const segments = buildSegments(hud)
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
              {segments.map((segment) => (
                <span key={segment}>
                  {segment}
                  {hudSeparator(hud.separatorSignal)}
                </span>
              ))}
              <HudClock />
            </p>
          </div>
        </div>
      </div>
      <Streaks tone="signal" />
    </section>
  )
}
