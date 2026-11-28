import { ExternalLink } from '@/components/site/external-link'
import { SectionHead } from '@/components/site/section-head'
import { SequenceDiagram } from '@/components/site/sequence-diagram'
import { useContent } from '@/lib/i18n'

export function Project() {
  const { project } = useContent()
  return (
    <section id="projet" aria-labelledby="projet-title" className="section section--petrole">
      <div className="container">
        <SectionHead id="projet-title" eyebrow={project.eyebrow} title={project.title} />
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
              <h3 className="project__principle">{project.principleTitle}</h3>
              <p>{project.principle}</p>
            </div>
            <div className="reveal prose">
              <p>{project.status}</p>
              <p className="project__stack">{project.stack}</p>
              <p>{project.monorepo}</p>
              <p className="hud">{project.meta}</p>
            </div>
            <div className="reveal">
              <ExternalLink href={project.cta.href} className="btn btn-primary">
                {project.cta.label}
                <span className="sr-only">{project.cta.hiddenLabel}</span>
              </ExternalLink>
            </div>
          </div>
          <SequenceDiagram />
        </div>
      </div>
    </section>
  )
}
