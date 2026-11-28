// The shape of every visible text of the site. One file per language implements it (fr.ts today);
// components only read it through useContent() (src/lib/i18n.tsx), so adding a language never
// touches a component.

/** A text that may be in another language than the page (it is then marked with `lang`). */
export interface Phrase {
  text: string
  /** BCP 47 tag when the text is not in the page's language, e.g. "en". */
  lang?: string
}

/** Marks a value Matthieu still has to provide. Never rendered: the element is left out instead. */
export const TO_COMPLETE = '[à compléter]'
export type ToComplete = typeof TO_COMPLETE

export interface ExternalLinkText {
  label: string
  href: string
}

export interface CareerEntry {
  /** Displayed dates, e.g. "Avr. 2024 — aujourd'hui". */
  start: { label: string; datetime: string }
  end: { label: string; datetime?: string }
  title: Phrase
  organisation: string
  details?: string
  responsibilities?: string[]
}

export interface Pillar {
  label: string
  title: Phrase
  text: string[]
  proof: { kind: 'link'; label: string; href: string } | { kind: 'hud'; label: string }
}

export interface SocialLink {
  name: string
  address: string
  href: string
}

export interface SiteContent {
  /** `<html lang>`. */
  lang: string
  /** Text appended to the name of every link that opens a new tab, e.g. "(nouvel onglet)". */
  newTab: string
  meta: {
    title: string
    description: string
    ogType: string
    ogLocale: string
    ogUrl: string | ToComplete
    ogImage: string | ToComplete
    ogImageAlt: string | ToComplete
    canonical: string | ToComplete
    twitterCard: string
    twitterCreator: string
  }
  skipLink: string
  nav: {
    label: string
    homeLabel: string
    links: { label: string; href: string }[]
  }
  motionToggle: {
    /** Always visible. */
    short: string
    /** Visible from 600px, always part of the accessible name. */
    more: string
  }
  hud: {
    version: string
    commit: string
    build: string
    /** The clock segment: label + live time, e.g. "BORDEAUX 14:32". */
    clockLabel: string
    /** Shown instead of the time whenever the clock is not running. */
    clockStatic: string
    /** IANA time zone of the clock. */
    timeZone: string
    /** Separator on yellow and on petrol. */
    separatorSignal: string
    separatorNight: string
  }
  hero: {
    role: Phrase
    logoAlt: string
    tagline: Phrase
    positioning: string
    cta: { label: string; href: string }
    status: string
  }
  career: {
    eyebrow: string
    title: string
    intro: string
    entries: CareerEntry[]
    way: { title: string; items: string[] }
    facts: { term: string; values: string[]; mono?: boolean }[]
  }
  pillars: {
    eyebrow: string
    title: string
    lead: string
    openSource: string
    items: Pillar[]
  }
  project: {
    eyebrow: string
    title: string
    slogan: Phrase
    paragraphs: string[]
    principleTitle: string
    principle: string
    status: string
    stack: string
    monorepo: string
    meta: string
    cta: { label: string; hiddenLabel: string; href: string }
    figure: {
      caption: string
      lifelines: [string, string, string]
      messages: [string, string]
      decisions: [string, string, string]
      note: string
    }
  }
  contact: {
    title: string
    status: string
    listLabel: string
    links: SocialLink[]
  }
  footer: {
    logoAlt: string
    copyright: (year: string) => string
    tagline: string
    source: { label: string; linkText: string; href: string }
    legal: string | ToComplete
  }
}
