import { Demo } from '@/components/site/demo'
import { ExternalLink } from '@/components/site/external-link'
import { SectionHead } from '@/components/site/section-head'
import type { ProjectContent } from '@/content/types'
import { useContent } from '@/lib/i18n'

/**
 * One project in words, and the link to its repository. `reveal` adds the page's scroll reveals;
 * `tags` sets the stack as mono tags, one per technology (the desktop's Projets app).
 */
export function ProjectText({
  project,
  reveal = false,
  tags = false,
}: {
  project: ProjectContent
  reveal?: boolean
  tags?: boolean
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
        {tags ? (
          <ul className="skills__items" role="list">
            {project.stack.split(' / ').map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="project__stack">{project.stack}</p>
        )}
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

/** The project's pictures (spec §2.7.2): each is a link to the screen it shows. */
export function Captures({
  captures,
  reveal = false,
}: {
  captures: NonNullable<ProjectContent['captures']>
  reveal?: boolean
}) {
  return (
    <ul className={`captures${reveal ? 'reveal' : ''}`} aria-label={captures.label} role="list">
      {captures.items.map((capture) => (
        <li key={capture.src}>
          <ExternalLink href={capture.href} className="capture">
            <img
              src={capture.src}
              alt={capture.alt}
              width={capture.width}
              height={capture.height}
              loading="lazy"
              decoding="async"
            />
            <span className="capture__name" lang={capture.name.lang}>
              {capture.name.text}
            </span>
          </ExternalLink>
        </li>
      ))}
    </ul>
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
            {project.captures && <Captures captures={project.captures} reveal />}
          </article>
        ))}
      </div>
    </section>
  )
}
