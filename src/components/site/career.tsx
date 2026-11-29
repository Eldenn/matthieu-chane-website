import { SectionHead } from '@/components/site/section-head'
import type { CareerEntry } from '@/content/types'
import { isProvided, useContent } from '@/lib/i18n'

/** The log line of an entry: its outcome once provided, otherwise its details, otherwise none. */
function EntrySummary({ entry }: { entry: CareerEntry }) {
  if (isProvided(entry.outcome)) return <p className="log__outcome">{entry.outcome}</p>
  if (isProvided(entry.details)) return <p className="log__details">{entry.details}</p>
  return null
}

function Dates({ start, end }: Pick<CareerEntry, 'start' | 'end'>) {
  return (
    <p className="log__dates">
      <time dateTime={start.datetime}>{start.label}</time>
      {' — '}
      {end.datetime ? <time dateTime={end.datetime}>{end.label}</time> : end.label}
    </p>
  )
}

export function Career() {
  const { career } = useContent()
  return (
    <section id="parcours" aria-labelledby="parcours-title" className="section section--petrole">
      <div className="container">
        <SectionHead id="parcours-title" title={career.title}>
          <p className="section-intro reveal">{career.intro}</p>
        </SectionHead>
        <div className="career">
          <ol className="log">
            {career.entries.map((entry) => (
              <li key={`${entry.start.datetime}-${entry.title.text}`} className="log__entry">
                <div className="reveal">
                  <Dates start={entry.start} end={entry.end} />
                  <h3 lang={entry.title.lang}>{entry.title.text}</h3>
                  <p className="log__org">{entry.organisation}</p>
                  <EntrySummary entry={entry} />
                </div>
              </li>
            ))}
          </ol>
          <div className="career__side reveal">
            <h3>{career.way.title}</h3>
            <ul className="way" role="list">
              {career.way.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <dl className="facts">
              {career.facts.map((fact) => (
                <div key={fact.term}>
                  <dt>{fact.term}</dt>
                  {fact.values.map((value) => (
                    <dd key={value} className={fact.mono ? 'facts__mono' : undefined}>
                      {value}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
