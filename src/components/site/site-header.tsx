import { Link } from '@tanstack/react-router'

import { OsIcon } from '@/components/os/icons'
import { useContent } from '@/lib/i18n'
import { windowTitle } from '@/lib/os-windows'

export function SiteHeader() {
  const { nav, os } = useContent()
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <nav aria-label={nav.label} className="site-nav">
          <a href="#top" aria-label={nav.homeLabel} className="site-nav__home">
            <img src="/brand/monogramme-signal.svg" alt="" width={32} height={32} />
          </a>
          {/* The page is the desktop's last window, "Site": the same title tab as the others. */}
          <span className="window-tab">{windowTitle(os.apps.length + 1, os.site)}</span>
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
        {/* The band is the page's window title bar, drawn as the desktop's windows are; its one
            control closes the page onto the desktop. A link, so it works without JavaScript. */}
        <Link to="/os" viewTransition className="window-close" aria-label={os.close}>
          <OsIcon name="close" />
        </Link>
      </div>
    </header>
  )
}
