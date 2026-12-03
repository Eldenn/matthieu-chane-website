import * as React from 'react'

import { Demo } from '@/components/site/demo'
import { Captures, ProjectText } from '@/components/site/project'
import { useContent } from '@/lib/i18n'

const KEY_STEPS: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
}

/**
 * The Projets app (docs/design/os/spec.md §5.4). The list of projects is the whole content, and
 * all there is before the script runs. Hydrated, it is a rack: one cartridge per project (the
 * tabs pattern), and the reader shows the sheet of the one that is loaded: its text and, beside
 * it when there is room, its pictures.
 */
export function Projects() {
  const { projects, os } = useContent()
  const [ready, setReady] = React.useState(false)
  const [selected, setSelected] = React.useState(0)
  // False until the visitor loads a cartridge: the one loaded at first plays no loading.
  const [loading, setLoading] = React.useState(false)
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([])
  const id = React.useId()

  React.useEffect(() => setReady(true), [])

  function load(index: number) {
    if (index === selected) return
    setSelected(index)
    setLoading(true)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const count = projects.items.length
    const step = KEY_STEPS[event.key]
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? count - 1
          : step && (selected + step + count) % count
    if (next === undefined) return
    event.preventDefault()
    load(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="rack" data-loading={loading ? '' : undefined}>
      {ready && (
        <div
          className="rack__slots"
          role="tablist"
          aria-label={projects.title}
          onKeyDown={onKeyDown}
        >
          {projects.items.map((project, index) => (
            <button
              key={project.name}
              ref={(element) => {
                tabs.current[index] = element
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-sheet-${index}`}
              aria-selected={index === selected}
              tabIndex={index === selected ? 0 : -1}
              className="rack__cartridge"
              onClick={() => load(index)}
            >
              <span className="rack__code hud">
                {os.projects.slot(String(index + 1).padStart(2, '0'))}
              </span>
              <span className="rack__name">{project.name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="rack__reader">
        {ready && (
          // Keyed by the cartridge, so that its loading plays again for each one. The selected tab
          // already says what is loaded.
          <p key={selected} className="rack__status hud" aria-hidden="true">
            <span>{os.projects.reader}</span>
            <span className="rack__loading">
              {os.projects.loading(projects.items[selected]?.name ?? '')}
            </span>
            <span className="rack__bar" />
            <span className="rack__ok">{os.projects.ok}</span>
          </p>
        )}
        {projects.items.map((project, index) => (
          <div
            key={project.name}
            className="rack__sheet"
            {...(ready && {
              role: 'tabpanel',
              id: `${id}-sheet-${index}`,
              'aria-labelledby': `${id}-tab-${index}`,
              hidden: index !== selected,
            })}
          >
            <div className="project__text">
              <ProjectText project={project} tags />
            </div>
            {/* What the home page shows beside the text: the demo of the first project, the
                captures of one that has some. */}
            {(index === 0 || project.captures) && (
              <div className="rack__visual">
                {index === 0 && (
                  <div className="card project__panel">
                    <Demo />
                  </div>
                )}
                {project.captures && <Captures captures={project.captures} />}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
