import * as React from 'react'

import { Career, CareerSide, LogEntry } from '@/components/site/career'
import { Colophon } from '@/components/site/colophon'
import { Contact as ContactSection, ContactLinks } from '@/components/site/contact'
import { Hero } from '@/components/site/hero'
import { Project } from '@/components/site/project'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteNav } from '@/components/site/site-nav'
import { Projects } from '@/components/os/projects'
import { Skills } from '@/components/os/skills'
import type { OsAppId } from '@/content/types'
import { useContent } from '@/lib/i18n'

// The windows' bodies. Skills and Projets have their own component; the others add no fact: each
// one shows content the home page already has, through the home page's own components
// (docs/design/os/spec.md §5).

function Cv() {
  const { career } = useContent()
  return (
    <>
      <ol className="log">
        {career.entries.map((entry) => (
          <li key={entry.id} className="log__entry">
            <LogEntry entry={entry} />
          </li>
        ))}
      </ol>
      <CareerSide />
    </>
  )
}

function Contact() {
  const { contact } = useContent()
  return (
    <>
      <p className="contact__status">{contact.status}</p>
      <ContactLinks />
    </>
  )
}

/** An app of the content with no body here is not shown on the desktop. */
/** The site itself: the page a visitor lands on, as the app that is open at first. */
function Site() {
  return (
    <>
      <div id="contenu">
        <Hero />
        <Career />
        <Project />
        <ContactSection />
        <Colophon />
      </div>
      <SiteFooter />
    </>
  )
}

/** What an app puts in its window's bar, between the title and the controls: the site's nav. */
export const APP_BARS: Partial<Record<OsAppId, React.ComponentType>> = { site: SiteNav }

export const APP_BODIES: Record<OsAppId, React.ComponentType> = {
  cv: Cv,
  skills: Skills,
  projet: Projects,
  contact: Contact,
  site: Site,
}
