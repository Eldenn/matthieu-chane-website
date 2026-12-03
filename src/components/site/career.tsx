import { SectionHead } from '@/components/site/section-head'
import type { CareerEntry, CareerTrack, SiteContent } from '@/content/types'
import { buildInfo } from '@/lib/build-info'
import { trackLayout } from '@/lib/career-tracks'
import { isProvided, useContent } from '@/lib/i18n'

/** What an entry says after its organisation: its outcome, then its details, each if provided. */
function EntrySummary({ entry }: { entry: CareerEntry }) {
  return (
    <>
      {isProvided(entry.outcome) && <p className="log__outcome">{entry.outcome}</p>}
      {isProvided(entry.details) && <p className="log__details">{entry.details}</p>}
    </>
  )
}

function Dates({ start, end }: Pick<CareerEntry, 'start' | 'end'>) {
  return (
    <p className="log__dates">
      <time dateTime={start.datetime}>{start.label}</time>
      {' — '}
      {end.datetime ? <time dateTime={end.datetime}>{end.label}</time> : <span>{end.label}</span>}
    </p>
  )
}

const LANES: CareerTrack[] = ['employee', 'freelance', 'mentor']

/** A CSS custom property bag for `style`. */
const vars = (values: Record<`--${string}`, number>) => values as React.CSSProperties

/**
 * The tracks: one band per entry, placed by CSS from its month lines; each band links to its
 * entry in the log below, where every detail is.
 */
function Tracks() {
  const { career } = useContent()
  const { months, spans, years } = trackLayout(career.entries, buildInfo.date)
  return (
    <nav
      className="tracks reveal"
      aria-label={career.tracks.label}
      style={vars({ '--months': months })}
    >
      {years.map((year) => (
        <p
          key={year.label}
          className="tracks__year"
          aria-hidden="true"
          style={vars({ '--s': year.line, '--e': year.end })}
        >
          {year.label}
        </p>
      ))}
      {LANES.map((lane, index) => (
        <p key={lane} className="tracks__lane" style={vars({ '--lane': index + 1 })}>
          {career.tracks.lanes[lane]}
        </p>
      ))}
      {career.entries.map((entry, index) => {
        const span = spans[index]!
        return (
          <a
            key={entry.id}
            className="tracks__band"
            href={`#parcours-${entry.id}`}
            data-open={span.open}
            style={vars({
              '--s': span.start,
              '--e': span.end,
              '--lane': LANES.indexOf(entry.track) + 1,
            })}
          >
            {/* The visible label opens the accessible name (WCAG 2.5.3), the entry completes it. */}
            {entry.short}
            <span className="sr-only">
              {', '}
              <span lang={entry.title.lang}>{entry.title.text}</span>
              {`, ${entry.organisation}, ${entry.start.label} — ${entry.end.label}`}
            </span>
          </a>
        )
      })}
    </nav>
  )
}

/** One position of the log: dates, title, organisation and its one line. */
export function LogEntry({ entry }: { entry: CareerEntry }) {
  return (
    <>
      <Dates start={entry.start} end={entry.end} />
      <h3 lang={entry.title.lang}>{entry.title.text}</h3>
      <p className="log__org">{entry.organisation}</p>
      <EntrySummary entry={entry} />
    </>
  )
}

/** `tags` sets a mono fact (the stack) as mono tags, one per value (the desktop's CV app). */
export function Facts({
  facts,
  tags = false,
}: {
  facts: SiteContent['career']['facts']
  tags?: boolean
}) {
  return (
    <dl className="facts">
      {facts.map((fact) => (
        <div key={fact.term}>
          <dt>{fact.term}</dt>
          {fact.values.map((value) =>
            tags && fact.mono ? (
              <dd key={value}>
                <ul className="skills__items" role="list">
                  {value.split(' / ').map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            ) : (
              <dd key={value} className={fact.mono ? 'facts__mono' : undefined}>
                {value}
              </dd>
            ),
          )}
        </div>
      ))}
    </dl>
  )
}

/** "Ma façon de travailler" and the facts. */
export function CareerSide({ tags = false }: { tags?: boolean }) {
  const { career } = useContent()
  return (
    <>
      <h3>{career.way.title}</h3>
      <ul className="way" role="list">
        {career.way.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Facts facts={career.facts} tags={tags} />
    </>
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
        <Tracks />
        <div className="career">
          <ol className="log">
            {career.entries.map((entry) => (
              <li key={entry.id} id={`parcours-${entry.id}`} className="log__entry">
                <div className="reveal">
                  <LogEntry entry={entry} />
                </div>
              </li>
            ))}
          </ol>
          <div className="career__side reveal">
            <CareerSide />
          </div>
        </div>
      </div>
    </section>
  )
}
