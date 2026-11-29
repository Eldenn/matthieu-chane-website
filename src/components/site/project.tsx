import { Demo } from '@/components/site/demo'
import { ExternalLink } from '@/components/site/external-link'
import { SectionHead } from '@/components/site/section-head'
import { useContent } from '@/lib/i18n'

/** The project in words, and the link to its repository. `reveal` adds the page's scroll reveals. */
export function ProjectText({ reveal = false }: { reveal?: boolean }) {
  const { project } = useContent()
  const r = reveal ? ' reveal' : ''
  return (
    <>
      <p className={`project__slogan${r}`} lang={project.slogan.lang}>
        {project.slogan.text}
      </p>
      <div className={`prose${r}`}>
        {project.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className={`prose${r}`}>
        <p>{project.status}</p>
        <p className="project__stack">{project.stack}</p>
        <p>{project.monorepo}</p>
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
  const { project } = useContent()
  return (
    <section id="projet" aria-labelledby="projet-title" className="section section--nuit">
      <div className="container">
        <SectionHead id="projet-title" title={project.title} />
        <div className="project">
          <div className="project__text">
            <ProjectText reveal />
          </div>
          {/* The cut corner is on the card's ::before/::after, never on the card itself, so the
              demo buttons' focus outline is not clipped (spec §4.5). */}
          <div className="card project__panel">
            <Demo />
          </div>
        </div>
      </div>
    </section>
  )
}
