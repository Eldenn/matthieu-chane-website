import type * as React from 'react'

import { SectionHead } from '@/components/site/section-head'
import { dataStreaks, streakCommits } from '@/lib/build-info'
import { useContent } from '@/lib/i18n'

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="colophon__row reveal">
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  )
}

/**
 * The colophon (spec §2.9): how this page is made, as rules the visitor can check on the page.
 * No motif. The "Stries" row exists only when the hero streaks are drawn from commit data, and
 * says how many commits they draw.
 * Hidden for now (spec §2.9): it stays in the document, not on the page, and has no nav link.
 */
export function Colophon() {
  const { colophon } = useContent()
  const { fonts, colours, motion, motifs, streaks } = colophon
  return (
    <section
      id="colophon"
      aria-labelledby="colophon-title"
      className="section section--nuit"
      hidden
    >
      <div className="container">
        <SectionHead id="colophon-title" title={colophon.title}>
          <div className="section-intro reveal">
            <p className="section-lead">{colophon.lead}</p>
            <p>{colophon.intro}</p>
          </div>
        </SectionHead>
        <dl className="colophon">
          <Row term={fonts.term}>
            <p>{fonts.lead}</p>
            <ul className="colophon__list" role="list">
              {fonts.items.map((item) => (
                <li key={item.name}>
                  <span className={`colophon__font colophon__font--${item.font}`}>{item.name}</span>
                  {item.role}
                </li>
              ))}
            </ul>
          </Row>
          <Row term={colours.term}>
            <p>{colours.lead}</p>
            <ul className="swatches" role="list">
              {colours.items.map((item) => (
                <li key={item.token}>
                  <span
                    className="swatch"
                    aria-hidden="true"
                    style={{ '--swatch': `var(${item.token})` } as React.CSSProperties}
                  />
                  <span className="swatch__name">{item.name}</span>
                  <span className="swatch__hex">{item.hex}</span>
                </li>
              ))}
            </ul>
          </Row>
          <Row term={motion.term}>
            <p>{motion.text}</p>
          </Row>
          <Row term={motifs.term}>
            <p>{motifs.lead}</p>
            <ul className="colophon__list" role="list">
              {motifs.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Row>
          {dataStreaks && (
            <Row term={streaks.term}>
              <p>{streaks.text(dataStreaks.commits)}</p>
              {streakCommits && (
                <ol className="colophon__commits">
                  {streakCommits.map((commit) => (
                    <li key={commit.hash}>
                      <code>{commit.hash}</code> {streaks.commit(commit.lines)}
                    </li>
                  ))}
                </ol>
              )}
            </Row>
          )}
        </dl>
      </div>
    </section>
  )
}
