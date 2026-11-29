import { createFileRoute } from '@tanstack/react-router'

import { Career } from '@/components/site/career'
import { Colophon } from '@/components/site/colophon'
import { Contact } from '@/components/site/contact'
import { Hero } from '@/components/site/hero'
import { Project } from '@/components/site/project'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <>
      <SiteHeader />
      <main id="contenu">
        <Hero />
        <Career />
        <Project />
        <Contact />
        <Colophon />
      </main>
      <SiteFooter />
    </>
  )
}
