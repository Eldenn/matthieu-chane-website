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

/**
 * The first-visit boot log B1 (motion.md §3.1), prerendered and hidden: only the head script's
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
  const item = (line: BootLine) => (
    <li key={line.id} className="boot__line" data-boot-line={line.id} data-source={line.source}>
      <LineText line={line} />
    </li>
  )
  // `hidden` keeps it out of a page read without CSS; the motion gate's display wins over it.
  return (
    <div className="boot" hidden aria-hidden="true" inert data-boot-log="">
      <div className="boot__bar">
        {BOOT_STEPS.map((step) => (
          <span key={step} className="boot__step" data-step={step} />
        ))}
      </div>
      <p className="boot__skip">{boot.skip}</p>
      {/* The build lines, always shown; under them, the measured lines in timeline order. */}
      <div className="boot__window">
        <ol className="boot__lines" role="list">
          {lines.filter((line) => !VALUE_KEYS[line.id]).map(item)}
        </ol>
        <ol className="boot__lines boot__lines--measured" role="list">
          {lines.filter((line) => VALUE_KEYS[line.id]).map(item)}
        </ol>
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
