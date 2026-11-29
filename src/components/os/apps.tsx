import type * as React from 'react'

import { Career, CareerSide, Facts, LogEntry } from '@/components/site/career'
import { Colophon } from '@/components/site/colophon'
import { Contact as ContactSection, ContactLinks } from '@/components/site/contact'
import { Hero } from '@/components/site/hero'
import { Project, ProjectText } from '@/components/site/project'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import type { OsAppId } from '@/content/types'
import { useContent } from '@/lib/i18n'

// The windows' bodies. They add no fact: each one shows content the home page already has, through
// the home page's own components (docs/design/os/spec.md §5).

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

function Stack() {
  const { career, project } = useContent()
  return (
    <>
      <Facts facts={career.facts.filter((fact) => fact.mono)} />
      <h3>{project.title}</h3>
      <p className="project__stack">{project.stack}</p>
    </>
  )
}

function ProjectApp() {
  const { project } = useContent()
  return (
    <>
      <h3>{project.title}</h3>
      <ProjectText />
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
      <SiteHeader />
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

export const APP_BODIES: Record<OsAppId, React.ComponentType> = {
  cv: Cv,
  stack: Stack,
  projet: ProjectApp,
  contact: Contact,
  site: Site,
}
