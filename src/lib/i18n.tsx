// The site's tiny locale layer. Each language is a SiteContent object in src/content/; components
// read the current one with useContent() and never import a language file directly.
//
// Adding English: write src/content/en.ts (`export const en: SiteContent = { ... }`), add it to
// `locales` below, then render a route with <ContentProvider locale="en">.
import * as React from 'react'

import { fr } from '@/content/fr'
import { TO_COMPLETE, type SiteContent } from '@/content/types'

export const locales = { fr } satisfies Record<string, SiteContent>
export type Locale = keyof typeof locales
export const defaultLocale: Locale = 'fr'

export function getContent(locale: Locale = defaultLocale): SiteContent {
  return locales[locale]
}

const ContentContext = React.createContext<SiteContent>(getContent())

export function ContentProvider({
  locale = defaultLocale,
  children,
}: {
  locale?: Locale
  children: React.ReactNode
}) {
  return <ContentContext value={getContent(locale)}>{children}</ContentContext>
}

/** The texts of the current language. */
export function useContent(): SiteContent {
  return React.use(ContentContext)
}

/** False for a value still marked `[à compléter]`: such values are never rendered. */
export function isProvided(value: string | null | undefined): value is string {
  return Boolean(value) && value !== TO_COMPLETE
}
