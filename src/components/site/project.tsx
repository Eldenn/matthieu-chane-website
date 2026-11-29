import { Demo } from '@/components/site/demo'
import { ExternalLink } from '@/components/site/external-link'
import { SectionHead } from '@/components/site/section-head'
import { useContent } from '@/lib/i18n'

export function Project() {
  const { project } = useContent()
  return (
    <section id="projet" aria-labelledby="projet-title" className="section section--nuit">
      <div className="container">
        <SectionHead id="projet-title" title={project.title} />
        <div className="project">
          <div className="project__text">
            <p className="project__slogan reveal" lang={project.slogan.lang}>
              {project.slogan.text}
            </p>
            <div className="reveal prose">
              {project.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="reveal prose">
              <p>{project.status}</p>
              <p className="project__stack">{project.stack}</p>
              <p>{project.monorepo}</p>
              <p className="project__meta">{project.meta}</p>
            </div>
            <div className="reveal">
              <ExternalLink href={project.cta.href} className="btn btn-primary">
                {project.cta.label}
                <span className="sr-only">{project.cta.hiddenLabel}</span>
              </ExternalLink>
            </div>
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
