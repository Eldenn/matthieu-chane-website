/// <reference types="vite/client" />
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import * as React from 'react'

import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { BOOT_SCRIPT_ID, bootHeadScript, bootScriptConfig } from '@/lib/boot'
import { ContentProvider, getContent, useContent } from '@/lib/i18n'
import { motionHeadScript, startMotionRuntime } from '@/lib/motion'
import { seo } from '@/lib/seo'
import bigShoulders900 from '@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff2?url'
import appCss from '@/styles/globals.css?url'

// The document's language and head come from the default locale. Where English plugs in: give the
// route a locale (a `$lang` path segment, or the route context), then build `head()` from
// seo(getContent(locale)), set <html lang> from the same content, and wrap the layout in
// <ContentProvider locale={locale}>. The components already read everything through useContent().
const content = getContent()
const head = seo(content)
/**
 * The first-visit boot log's head script (src/lib/boot.ts), built on the server from this build's
 * values. The client does not ship its source: it reads the prerendered text back, so <head>
 * hydrates unchanged and the router sees the script already in place (it is not run again).
 */
const bootScript = import.meta.env.SSR
  ? bootHeadScript(bootScriptConfig(content.boot))
  : (document.getElementById(BOOT_SCRIPT_ID)?.textContent ?? '')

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
      // The h2 font, latin subset (the hero name is an SVG and needs no font). The LCP image is
      // preloaded by React itself, from the fetchPriority="high" of the hero <img>.
      {
        rel: 'preload',
        href: bigShoulders900,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ...head.links,
    ],
    // The stored pause first, then the boot log's decision (it reads the same key): both before the
    // first paint.
    scripts: [{ children: motionHeadScript }, { id: BOOT_SCRIPT_ID, children: bootScript }],
  }),
  shellComponent: RootDocument,
  component: Layout,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // The head script sets data-motion for a stored pause before React hydrates.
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
