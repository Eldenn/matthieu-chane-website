import { Link } from '@tanstack/react-router'

import { useContent } from '@/lib/i18n'

export function SiteHeader() {
  const { nav, os } = useContent()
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
        {/* The band is the page's window title bar; its one control closes the page onto the
            desktop. A link, so it works without JavaScript. */}
        <Link to="/os" viewTransition className="window-close" aria-label={os.close}>
          <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </Link>
      </div>
    </header>
  )
}
