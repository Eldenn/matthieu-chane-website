import { SectionHead } from '@/components/site/section-head'
import { useContent } from '@/lib/i18n'

export function Pillars() {
  const { pillars } = useContent()
  return (
    <section id="piliers" aria-labelledby="piliers-title" className="section section--nuit">
      <div className="container">
        <SectionHead id="piliers-title" eyebrow={pillars.eyebrow} title={pillars.title}>
          <div className="reveal section-intro">
            <p className="section-lead">{pillars.lead}</p>
            <p>{pillars.openSource}</p>
          </div>
        </SectionHead>
        <ul className="pillars" role="list">
          {pillars.items.map((pillar) => (
            <li key={pillar.label} className="card">
              <p className="card__label">{pillar.label}</p>
              <h3 lang={pillar.title.lang}>{pillar.title.text}</h3>
              {pillar.text.map((paragraph) => (
                <p key={paragraph} className="card__text">
                  {paragraph}
                </p>
              ))}
              {pillar.proof.kind === 'link' ? (
                <a href={pillar.proof.href} className="text-link card__proof">
                  {pillar.proof.label}
                </a>
              ) : (
                <p className="hud card__proof">{pillar.proof.label}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
