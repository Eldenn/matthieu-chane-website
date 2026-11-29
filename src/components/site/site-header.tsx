import { MotionToggle } from '@/components/site/motion-toggle'
import { useContent } from '@/lib/i18n'

export function SiteHeader() {
  const { nav } = useContent()
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <nav aria-label={nav.label} className="site-nav">
          <a href="#top" aria-label={nav.homeLabel} className="site-nav__home">
            <img src="/brand/monogramme-signal.svg" alt="" width={32} height={32} />
          </a>
          <ul className="site-nav__links" role="list">
            {nav.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="nav-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <MotionToggle placement="nav" />
      </div>
    </header>
  )
}
