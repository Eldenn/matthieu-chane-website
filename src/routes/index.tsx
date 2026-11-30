import { createFileRoute } from '@tanstack/react-router'

import { Desktop } from '@/components/os/desktop'
import osCss from '@/styles/os.css?url'

// The page is the desktop; the site is its first window (docs/design/os/spec.md).
export const Route = createFileRoute('/')({
  head: () => ({ links: [{ rel: 'stylesheet', href: osCss }] }),
  component: Desktop,
})
