import { createFileRoute } from '@tanstack/react-router'

import { getContent, useContent } from '@/lib/i18n'

const { os } = getContent()

export const Route = createFileRoute('/os')({
  head: () => ({
    meta: [
      { title: os.meta.title },
      { name: 'description', content: os.meta.description },
      // The windows only repeat the home page for now (docs/design/os/design.md §6.1).
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: Os,
})

function Os() {
  const { os } = useContent()
  return (
    <main id="contenu" className="os">
      <h1>{os.meta.title}</h1>
    </main>
  )
}
