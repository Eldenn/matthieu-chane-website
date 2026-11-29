import type { SiteContent } from '@/content/types'
import { isProvided } from '@/lib/i18n'

/**
 * Title, description and Open Graph / Twitter tags for the page's `head`, from the content.
 * Values still marked `[à compléter]` (site URL, share image) are left out, so the HTML never
 * carries a placeholder URL.
 */
export function seo({ meta }: SiteContent) {
  const optional = (entry: Record<string, string>, value: string) =>
    isProvided(value) ? [entry] : []
  return {
    meta: [
      { title: meta.title },
      { name: 'description', content: meta.description },
      { property: 'og:title', content: meta.title },
      { property: 'og:description', content: meta.description },
      { property: 'og:type', content: meta.ogType },
      { property: 'og:locale', content: meta.ogLocale },
      ...optional({ property: 'og:url', content: meta.ogUrl }, meta.ogUrl),
      ...optional({ property: 'og:image', content: meta.ogImage }, meta.ogImage),
      ...optional({ property: 'og:image:alt', content: meta.ogImageAlt }, meta.ogImageAlt),
      { name: 'twitter:card', content: meta.twitterCard },
      { name: 'twitter:creator', content: meta.twitterCreator },
    ],
    links: isProvided(meta.canonical) ? [{ rel: 'canonical', href: meta.canonical }] : [],
  }
}
