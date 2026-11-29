import type * as React from 'react'

import { BOOT_SLOT, BOOT_STEPS, type BootLine, type BootLineId, bootLines } from '@/lib/boot-log'
import { buildInfo, dataStreaks } from '@/lib/build-info'
import { useContent } from '@/lib/i18n'

/** The --boot-<key> custom property the head script sets for a measured line (src/lib/boot.ts). */
const VALUE_KEYS: Partial<Record<BootLineId, string>> = {
  'B-3': 'nav',
  'B-4': 'logo',
  'B-5': 'fonts',
  'B-6': 'ui',
}

/** The terminal windows, in the order they open, each with the lines it prints. */
const TERMS = [
  { id: 'build', lines: ['B-1', 'B-2'] },
  { id: 'net', lines: ['B-3'] },
  { id: 'assets', lines: ['B-4', 'B-5'] },
  { id: 'ui', lines: ['B-6'] },
] as const

/** The bands the screen tears into, top to bottom: each one's rank in the tear (motion.css). */
const BANDS = [3, 0, 5, 1, 7, 2, 6, 4]

/**
 * The first-visit boot screen B1 (motion.md §3.1), prerendered and hidden: only the head script's
 * html[data-boot="playing"] shows it, inside the motion gate (src/styles/motion.css). Without
 * JavaScript, under reduced motion and on later visits it never appears. Hidden from assistive
 * technology and inert: it only doubles the HUD and measures load, and it is never in the way.
 * Build values are written here; a browser measurement is a slot, shown by a CSS counter of the
 * value the head script sets on <html>, so the script never writes into this markup.
 */
export function BootLog() {
  const { boot } = useContent()
  const lines = bootLines(boot, {
    date: buildInfo.date,
    commit: buildInfo.commit,
    streakCommits: dataStreaks?.commits ?? null,
    responseEnd: BOOT_SLOT,
    logoDecoded: BOOT_SLOT,
    fontsLoaded: BOOT_SLOT,
    interfaceReady: BOOT_SLOT,
  })
  // `hidden` keeps it out of a page read without CSS; the motion gate's display wins over it.
  return (
    <div className="boot" hidden aria-hidden="true" inert data-boot-log="">
      <div className="boot__bands">
        {BANDS.map((rank) => (
          <span key={rank} style={{ '--boot-i': rank } as React.CSSProperties} />
        ))}
      </div>
      <div className="boot__screen">
        <p className="boot__head">
          <span>{boot.title}</span>
          <span className="boot__skip">{boot.skip}</span>
        </p>
        <div className="boot__desk">
          {TERMS.map((term, index) => (
            <div key={term.id} className="boot__term" data-boot-term={term.id}>
              <p className="boot__term-title">
                {`0${index + 1}`} {boot.terms[term.id]}
              </p>
              <ol className="boot__lines" role="list">
                {lines
                  .filter((line) => (term.lines as readonly string[]).includes(line.id))
                  .map((line) => (
                    <li
                      key={line.id}
                      className="boot__line"
                      data-boot-line={line.id}
                      data-source={line.source}
                    >
                      <LineText line={line} />
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="boot__load">
          <p className="boot__pct">
            <span className="boot__value" data-boot-value="pct" />
          </p>
          <div className="boot__bar">
            {BOOT_STEPS.map((step) => (
              <span key={step} className="boot__step" data-step={step}>
                {boot.steps[step]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function LineText({ line }: { line: BootLine }) {
  const [before, after] = line.text.split(BOOT_SLOT)
  const key = VALUE_KEYS[line.id]
  if (after === undefined || !key) return line.text
  return (
    <>
      {before}
      <span className="boot__value" data-boot-value={key} />
      {after}
    </>
  )
}
