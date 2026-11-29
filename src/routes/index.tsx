import { createFileRoute } from '@tanstack/react-router'

import { Career } from '@/components/site/career'
import { Contact } from '@/components/site/contact'
import { Hero } from '@/components/site/hero'
import { Project } from '@/components/site/project'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <>
      <Hero />
      <Career />
      <Project />
      <Contact />
    </>
  )
}
