import * as React from 'react'

import { useContent } from '@/lib/i18n'

/** The width of the app, in px, from which the brain is shown; `.skills` in os.css uses the same. */
const BRAIN_MIN_WIDTH = 640

/**
 * The Skills app (docs/design/os/spec.md §5.3): the skills as a list, group by group. That list is
 * the whole content. Where there is room and WebGL, a 3D brain is drawn in the middle of it and
 * each group is tied to one of its areas; the scene and three.js load only then.
 */
export function Skills() {
  const { skills } = useContent()
  const root = React.useRef<HTMLDivElement>(null)
  const stage = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = root.current
    const target = stage.current
    if (!element || !target) return
    let dispose: (() => void) | undefined
    let gone = false
    // A closed window has no width: the brain is loaded the first time the app is seen wide enough.
    const observer = new ResizeObserver(() => {
      if (element.clientWidth < BRAIN_MIN_WIDTH) return
      observer.disconnect()
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      import('./skills-brain')
        .then((module) => module.mountBrain(element, target, still))
        .then((remove) => {
          if (gone) return remove()
          dispose = remove
          element.dataset.brain = ''
        })
        // No WebGL, or no model: the list stays as it is.
        .catch(() => {})
    })
    observer.observe(element)
    return () => {
      gone = true
      observer.disconnect()
      dispose?.()
      delete element.dataset.brain
    }
  }, [])

  return (
    <div className="skills" ref={root}>
      <ul className="skills__groups" role="list">
        {skills.groups.map((group) => (
          <li key={group.id} className="skills__group" data-group={group.id}>
            <h3 className="hud">
              {group.label}
              {/* The list below already tells assistive technology how many it holds. */}
              <span aria-hidden="true"> · {String(group.items.length).padStart(2, '0')}</span>
            </h3>
            <ul className="skills__items" role="list">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className="skills__stage" ref={stage} aria-hidden="true" />
    </div>
  )
}
