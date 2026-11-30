import { useContent } from '@/lib/i18n'

/**
 * The site's nav: its in-page links. It sits in the bar of the site's window, not in the page, so
 * it stays on screen while the site scrolls (docs/design/home/spec.md §2.3).
 */
export function SiteNav() {
  const { nav } = useContent()
  return (
    <nav aria-label={nav.label} className="site-nav">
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
  )
}
