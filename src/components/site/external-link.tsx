import type * as React from 'react'

/**
 * A link to another site. It opens in the same tab (spec §2.8 and §6: no target="_blank").
 * "noreferrer" keeps the page address from being sent to the other site; `rel` adds to it,
 * e.g. "me" for identity links.
 */
export function ExternalLink({
  href,
  rel,
  children,
  ...props
}: Omit<React.ComponentProps<'a'>, 'target'> & { href: string }) {
  return (
    <a href={href} rel={[rel, 'noopener', 'noreferrer'].filter(Boolean).join(' ')} {...props}>
      {children}
    </a>
  )
}
