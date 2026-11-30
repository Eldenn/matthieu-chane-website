import { Demo } from '@/components/site/demo'
import { ExternalLink } from '@/components/site/external-link'
import { SectionHead } from '@/components/site/section-head'
import type { ProjectContent } from '@/content/types'
import { useContent } from '@/lib/i18n'

/** One project in words, and the link to its repository. `reveal` adds the page's scroll reveals. */
export function ProjectText({
  project,
  reveal = false,
}: {
  project: ProjectContent
  reveal?: boolean
}) {
  const r = reveal ? ' reveal' : ''
  return (
    <>
      <h3 className={r.trim() || undefined}>{project.name}</h3>
      <p className={`project__slogan${r}`} lang={project.slogan.lang}>
        {project.slogan.text}
      </p>
      <div className={`prose${r}`}>
        {project.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className={`prose${r}`}>
        {project.status && <p>{project.status}</p>}
        <p className="project__stack">{project.stack}</p>
        {project.monorepo && <p>{project.monorepo}</p>}
        <p className="project__meta">{project.meta}</p>
      </div>
      <div className={r.trim() || undefined}>
        <ExternalLink href={project.cta.href} className="btn btn-primary">
          {project.cta.label}
          <span className="sr-only">{project.cta.hiddenLabel}</span>
        </ExternalLink>
      </div>
    </>
  )
}

export function Project() {
  const { projects } = useContent()
  return (
    <section id="projets" aria-labelledby="projets-title" className="section section--nuit">
      <div className="projects container">
        <SectionHead id="projets-title" title={projects.title} />
        {projects.items.map((project, index) => (
          <article key={project.name} className="project">
            <div className="project__text">
              <ProjectText project={project} reveal />
            </div>
            {/* The demo belongs to the first project. The cut corner is on the card's
                ::before/::after, never on the card itself, so the demo buttons' focus outline is
                not clipped (spec §4.5). */}
            {index === 0 && (
              <div className="card project__panel">
                <Demo />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
