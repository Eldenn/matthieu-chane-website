import { ExternalLink } from '@/components/site/external-link'
import { HudSegments } from '@/components/site/hud-segments'
import { MotionToggle } from '@/components/site/motion-toggle'
import { buildInfo, buildSegments } from '@/lib/build-info'
import { isProvided, useContent } from '@/lib/i18n'

export function SiteFooter() {
  const { footer, hud } = useContent()
  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <div className="site-footer__id">
          <img
            src="/brand/logotype-horizontal-petrole.svg"
            alt={footer.logoAlt}
            width={1283}
            height={184}
            loading="lazy"
            className="site-footer__logo"
          />
          <p className="site-footer__copy">{footer.copyright(buildInfo.year)}</p>
          <p className="site-footer__tagline" lang={footer.tagline.lang}>
            {footer.tagline.text}
          </p>
          <p className="hud">
            <HudSegments segments={buildSegments(hud)} separator={hud.separatorNight} />
          </p>
          <p className="site-footer__source">
            {footer.source.label}
            <ExternalLink href={footer.source.href} className="text-link">
              {footer.source.linkText}
            </ExternalLink>
          </p>
          {isProvided(footer.legal) && <p className="site-footer__source">{footer.legal}</p>}
        </div>
        <MotionToggle placement="footer" />
      </div>
    </footer>
  )
}
