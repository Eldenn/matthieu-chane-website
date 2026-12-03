// The shape of every visible text of the site. One file per language implements it (fr.ts today);
// components only read it through useContent() (src/lib/i18n.tsx), so adding a language never
// touches a component.
import type { BootLabels, BootStep } from '@/lib/boot-log'

/** A text that may be in another language than the page (it is then marked with `lang`). */
export interface Phrase {
  text: string
  /** BCP 47 tag when the text is not in the page's language, e.g. "en". */
  lang?: string
}

/**
 * Marks a value Matthieu still has to provide. Any string field may hold it; isProvided()
 * (src/lib/i18n.tsx) filters it out, so it is never rendered: the element is left out instead.
 */
export const TO_COMPLETE = '[à compléter]'

/** The lane of an entry in the career tracks (spec §2.5). */
export type CareerTrack = 'employee' | 'freelance' | 'mentor'

export interface CareerEntry {
  /** Suffix of the entry's element id (`parcours-{id}`), the target of its band. */
  id: string
  track: CareerTrack
  /** The label printed in the entry's band. */
  short: string
  /** Displayed dates, e.g. "Avr. 2024 — aujourd'hui". */
  start: { label: string; datetime: string }
  end: { label: string; datetime?: string }
  title: Phrase
  organisation: string
  /**
   * One line on what came out of the job (a result, not a task list). It reads first; `details`,
   * if any, follows.
   */
  outcome?: string
  details?: string
}

export interface SocialLink {
  name: string
  address: string
  href: string
}

/** The demo's states (spec §2.7.1): `data-state` of `.demo`. */
export type DemoState = 'pending' | 'accepted' | 'rejected' | 'undone'

/** The demo's decisions: `data-decision` of its buttons. */
export type DemoDecision = 'accept' | 'reject' | 'undo' | 'reset'

/** The project demo: a simulated diff the visitor accepts, rejects or undoes. */
export interface DemoContent {
  /** The panel's h3, which names the group: the principle. */
  title: string
  principle: string
  /** Says it is a simulation: no model, a fictional view. */
  note: string
  proposal: string
  viewLabel: string
  /** Visually hidden, before the proposed lines. */
  addedLabel: string
  /** The example view (Mermaid), one string per line, leading spaces kept. */
  view: string[]
  /** The proposed lines, added to the view when accepted. */
  proposed: string[]
  /** The sketch's three boxes: the two of the view, then the proposed one. */
  sketch: [string, string, string]
  decisions: Record<DemoDecision, string>
  status: Record<DemoState, string>
}

/** One project of the "Projets" section. */
export interface ProjectContent {
  name: string
  slogan: Phrase
  paragraphs: string[]
  /** Where the project stands, if that needs saying. */
  status?: string
  stack: string
  monorepo?: string
  meta: string
  cta: { label: string; hiddenLabel: string; href: string }
  /** Pictures of the project, each linking to what it shows; the first is drawn the largest. */
  captures?: { label: string; items: ProjectCapture[] }
}

/** A picture served by the site itself (public/), with its intrinsic size. */
export interface ProjectCapture {
  name: Phrase
  alt: string
  src: string
  width: number
  height: number
  href: string
}

/** One colophon row: a term and its description. */
interface ColophonRow {
  term: string
}

/** The colophon (spec §2.9): the rules this page follows, checkable on the page itself. */
export interface ColophonContent {
  title: string
  lead: string
  intro: string
  fonts: ColophonRow & {
    lead: string
    /** Each name is set in its own font. */
    items: { name: string; font: 'display' | 'text' | 'mono'; role: string }[]
  }
  colours: ColophonRow & {
    lead: string
    /** In BRAND's order; `token` is the CSS custom property the swatch shows. */
    items: { name: string; hex: string; token: string }[]
  }
  motion: ColophonRow & { text: string }
  motifs: ColophonRow & { lead: string; items: string[] }
  /** Only rendered when the hero streaks are drawn from commit data. */
  streaks: ColophonRow & {
    text: (commits: number) => string
    /** One item of the list of the commits drawn; only rendered when the build names them. */
    commit: (lines: number) => string
  }
}

/** The desktop's apps (docs/design/os/spec.md §5); each has a body in src/components/os/apps.tsx. */
export type OsAppId = 'cv' | 'skills' | 'projet' | 'contact' | 'site'

/** The groups of the Skills app; each is tied to one area of its brain (docs/design/os/spec.md §5.3). */
export type SkillGroupId = 'backend' | 'frontend' | 'data' | 'devops' | 'ai' | 'practices' | 'past'

export interface SiteContent {
  /** `<html lang>`. */
  lang: string
  meta: {
    title: string
    description: string
    ogType: string
    ogLocale: string
    /** The values below may be TO_COMPLETE until the site has a URL and a share image. */
    ogUrl: string
    ogImage: string
    ogImageAlt: string
    canonical: string
    twitterCard: string
    twitterCreator: string
  }
  skipLink: string
  nav: {
    label: string
    links: { label: string; href: string }[]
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
    /** The HUD line about the data streaks: at rest, and for the group under the pointer. */
    streaks: { count: (commits: number) => string; commit: (hash: string, lines: number) => string }
  }
  /**
   * The first-visit boot screen B1 (motion.md §3.1): line templates, `{name}` marking a value
   * (src/lib/boot-log.ts), the line that says how to skip it, and the labels of its screen.
   */
  boot: BootLabels & {
    skip: string
    title: string
    terms: Record<'build' | 'net' | 'assets' | 'ui', string>
    steps: Record<BootStep, string>
  }
  /** Matthieu's portrait, served by the site itself (public/): the hero and the CV app's sheet. */
  portrait: { alt: string; src: string; width: number; height: number }
  career: {
    title: string
    intro: string
    entries: CareerEntry[]
    /** The chart above the entries: its accessible name and its lane labels. */
    tracks: { label: string; lanes: Record<CareerTrack, string> }
    way: { title: string; items: string[] }
    facts: { term: string; values: string[]; mono?: boolean }[]
  }
  projects: {
    title: string
    items: ProjectContent[]
    /** The demo of the first project, shown beside it. */
    demo: DemoContent
  }
  contact: {
    title: string
    status: string
    listLabel: string
    links: SocialLink[]
  }
  colophon: ColophonContent
  /** The Skills app: every skill of the CV, by group, in the CV's order. */
  skills: { groups: { id: SkillGroupId; label: string; items: string[] }[] }
  /** The desktop the page is, and its windows (docs/design/os/). */
  os: {
    iconsLabel: string
    /** In the order of the icons; `title` is the window's title. */
    apps: { id: OsAppId; label: string; title: string }[]
    /** Accessible names of a window's controls and title bar, from the window's title. */
    window: Record<'minimize' | 'maximize' | 'restore' | 'close' | 'bar', (title: string) => string>
    taskbar: { label: string; launcher: string }
    /** The Projets app's rack (docs/design/os/spec.md §5.4): a cartridge's code and the reader's status. */
    projects: {
      slot: (rank: string) => string
      reader: string
      loading: (name: string) => string
      ok: string
    }
  }
  footer: {
    logoAlt: string
    copyright: (year: string) => string
    tagline: Phrase
    source: { label: string; linkText: string; href: string }
    /** May be TO_COMPLETE: the legal notice is Matthieu's call. */
    legal: string
  }
}
