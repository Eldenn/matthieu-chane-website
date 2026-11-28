import type * as React from 'react'

import { useContent } from '@/lib/i18n'

/**
 * A link to another site. It opens a new tab, so its accessible name ends with "(nouvel onglet)"
 * (visually hidden). `rel` adds to "noopener noreferrer", e.g. "me" for identity links.
 */
export function ExternalLink({
  href,
  rel,
  children,
  ...props
}: Omit<React.ComponentProps<'a'>, 'target'> & { href: string }) {
  const { newTab } = useContent()
  return (
    <a
      href={href}
      target="_blank"
      rel={[rel, 'noopener', 'noreferrer'].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
      <span className="sr-only"> {newTab}</span>
    </a>
  )
}
