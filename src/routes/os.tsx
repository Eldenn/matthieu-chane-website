import { createFileRoute } from '@tanstack/react-router'

import { Desktop } from '@/components/os/desktop'
import { getContent } from '@/lib/i18n'
import osCss from '@/styles/os.css?url'

const { os } = getContent()

export const Route = createFileRoute('/os')({
  head: () => ({
    meta: [
      { title: os.meta.title },
      { name: 'description', content: os.meta.description },
      // The windows only repeat the home page for now (docs/design/os/design.md §6.1).
      { name: 'robots', content: 'noindex' },
    ],
    // The desktop's styles are this route's: the home page never requests them.
    links: [{ rel: 'stylesheet', href: osCss }],
  }),
  component: Desktop,
})
