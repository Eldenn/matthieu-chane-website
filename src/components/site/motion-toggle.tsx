import { useContent } from '@/lib/i18n'
import { setMotionPaused, useMotionPaused } from '@/lib/motion'

/**
 * The pause control (WCAG 2.2.2). Two instances (nav and footer) share one state through
 * data-motion on <html>. The name never changes; aria-pressed carries the state, and the square
 * changes shape (outline / filled), so the state is never told by colour alone.
 * Hidden without scripts (it could not work) and under reduced motion (nothing moves).
 */
export function MotionToggle({ placement }: { placement: 'nav' | 'footer' }) {
  const { motionToggle } = useContent()
  const paused = useMotionPaused()
  return (
    <button
      type="button"
      className={`motion-toggle motion-toggle--${placement}`}
      aria-pressed={paused}
      onClick={() => {
        setMotionPaused(!paused)
      }}
    >
      <span className="motion-toggle__box" aria-hidden="true" />
      <span className="motion-toggle__label">
        {motionToggle.short}
        <span className="motion-toggle__more">{motionToggle.more}</span>
      </span>
    </button>
  )
}
