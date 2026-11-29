import { observeInView } from '@/lib/motion'

/**
 * The brand streaks (BRAND §7.2 on yellow, §7.3 on petrol), split into layers that reproduce the
 * recipe exactly at rest, so each layer can move on its own (docs/design/home/motion.md §2):
 * the fade, the drifting bars (C1), the two slip passes (G1), the tear copy (G2) and the scan gap
 * (C2). Decorative. The block registers its own in-view flag (data-inview) once React owns it.
 */
export function Streaks({ tone }: { tone: 'signal' | 'night' }) {
  return (
    <div className={`streaks streaks--${tone}`} aria-hidden="true" ref={observeInView}>
      <div className="streaks__fade" />
      <div className="streaks__feed">
        <div className="streaks__layer streaks__bars" />
        <div className="streaks__slip streaks__slip--magenta">
          <div className="streaks__layer streaks__magenta" />
        </div>
        <div className="streaks__slip streaks__slip--cyan">
          <div className="streaks__layer streaks__cyan" />
        </div>
      </div>
      <div className="streaks__tear">
        <div className="streaks__layer streaks__tear-bars" />
      </div>
      <div className="streaks__scan" />
    </div>
  )
}
