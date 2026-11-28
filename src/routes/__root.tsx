/// <reference types="vite/client" />
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import * as React from 'react'

import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { ContentProvider, getContent, useContent } from '@/lib/i18n'
import { motionHeadScript, startMotionRuntime } from '@/lib/motion'
import { seo } from '@/lib/seo'
import bigShoulders900 from '@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff2?url'
import appCss from '@/styles/globals.css?url'

const content = getContent()
const head = seo(content)

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      // --nuit, the colour of the nav band.
      { name: 'theme-color', content: '#06121A' },
      ...head.meta,
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      // The h2 font, latin subset (the hero name is an SVG and needs no font), and the LCP image.
      {
        rel: 'preload',
        href: bigShoulders900,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'preload',
        href: '/brand/logotype-empile-nuit-ombre-cyan.svg',
        as: 'image',
        type: 'image/svg+xml',
        fetchPriority: 'high',
      },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ...head.links,
    ],
    scripts: [{ children: motionHeadScript }],
  }),
  shellComponent: RootDocument,
  component: Layout,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // The head script sets data-js and, for a stored pause, data-motion before React hydrates.
    <html lang={content.lang} data-theme="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function Layout() {
  React.useEffect(() => startMotionRuntime(), [])
  return (
    <ContentProvider>
      <SkipLink />
      <SiteHeader />
      <main id="contenu">
        <Outlet />
      </main>
      <SiteFooter />
    </ContentProvider>
  )
}

function SkipLink() {
  const { skipLink } = useContent()
  return (
    <a href="#contenu" className="skip-link">
      {skipLink}
    </a>
  )
}
