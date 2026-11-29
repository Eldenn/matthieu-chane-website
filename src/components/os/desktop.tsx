import { Link } from '@tanstack/react-router'
import * as React from 'react'

import { APP_BODIES } from '@/components/os/apps'
import { Circuit } from '@/components/os/circuit'
import { OsIcon } from '@/components/os/icons'
import { OsWindow } from '@/components/os/os-window'
import { Taskbar } from '@/components/os/taskbar'
import { useContent } from '@/lib/i18n'
import { activeId, desktopReducer, initialDesktop, type DesktopAction } from '@/lib/os-windows'

const NO_DESK = { w: 0, h: 0 }
/** Under this width there is no room for floating windows (docs/design/os/spec.md §6). */
const COMPACT = '(width < 700px)'

/**
 * The desktop at /os: icons, one window per app, the taskbar (docs/design/os/spec.md §5).
 * The prerendered page is already the desktop; once hydrated (`data-os-ready`) the reducer of
 * src/lib/os-windows.ts owns the windows.
 */
export function Desktop() {
  const { os } = useContent()
  const apps = os.apps
    .filter((app) => app.id in APP_BODIES)
    .map((app, index) => ({ ...app, rank: index + 1 }))
  const [state, dispatch] = React.useReducer(desktopReducer, NO_DESK, initialDesktop)
  const [ready, setReady] = React.useState(false)
  const [compact, setCompact] = React.useState(false)
  // The window the address opened: it was already on screen, so it gets no entrance.
  const [quiet, setQuiet] = React.useState<string | null>(null)
  const root = React.useRef<HTMLElement>(null)
  const desk = React.useRef<HTMLDivElement>(null)

  // Where the focus goes once the next state is on screen: a selector inside the desktop.
  const focusNext = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (!focusNext.current) return
    root.current?.querySelector<HTMLElement>(focusNext.current)?.focus()
    focusNext.current = null
  })
  /** Dispatches, then moves the focus where the resulting state puts it. */
  function act(action: DesktopAction, focusFor: (active: string | null) => string) {
    focusNext.current = focusFor(activeId(desktopReducer(state, action)))
    dispatch(action)
  }
  const barOf = (id: string) => `.os-window[data-app="${id}"] .os-window__bar`
  const iconOf = (id: string) => `.os-icon[data-app="${id}"]`
  const taskOf = (id: string) => `.os-task[data-app="${id}"]`

  const openApp = (id: string) => act({ type: 'open', id }, () => barOf(id))
  function closeApp(id: string) {
    if (id === quiet) setQuiet(null)
    act({ type: 'close', id }, (active) => (active ? barOf(active) : iconOf(id)))
  }

  // The address's window is opened once, even if the effect below runs again.
  const fromAddress = React.useRef(false)
  const minimizeApp = (id: string) => act({ type: 'minimize', id }, () => taskOf(id))

  React.useEffect(() => {
    const element = desk.current
    if (!element) return
    const narrow = window.matchMedia(COMPACT)
    const measure = () =>
      dispatch({
        type: 'desk',
        size: { w: element.clientWidth, h: element.clientHeight },
        compact: narrow.matches,
      })
    measure()
    // A window the address targets is already on screen, filling the desk (:target): it becomes
    // the first open window, in place, and the focus is left alone.
    const target = window.location.hash.slice(1)
    if (!fromAddress.current && os.apps.some((app) => app.id === target && app.id in APP_BODIES)) {
      fromAddress.current = true
      setQuiet(target)
      dispatch({ type: 'open', id: target })
      dispatch({ type: 'toggleMaximize', id: target })
    }
    const onNarrow = () => setCompact(narrow.matches)
    onNarrow()
    narrow.addEventListener('change', onNarrow)
    setReady(true)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => {
      observer.disconnect()
      narrow.removeEventListener('change', onNarrow)
    }
  }, [os.apps])

  const active = activeId(state)
  // A window that fills the desk covers the icons: they leave the tab order and the
  // accessibility tree with it (WCAG 2.4.11). The launcher opens the apps meanwhile.
  const iconsCovered = state.windows.some((w) => !w.minimized && (compact || w.maximized))
  return (
    <main id="contenu" className="os" data-os data-os-ready={ready ? '' : undefined} ref={root}>
      <h1 className="sr-only">{os.meta.title}</h1>
      <div className="os-desk" ref={desk} data-covered={iconsCovered ? '' : undefined}>
        <Circuit />
        <nav className="os-icons" aria-label={os.iconsLabel} inert={iconsCovered}>
          <ul role="list">
            {apps.map((app) => (
              <li key={app.id}>
                <a
                  className="os-icon"
                  href={`#${app.id}`}
                  data-app={app.id}
                  onClick={(event) => {
                    event.preventDefault()
                    openApp(app.id)
                  }}
                >
                  <OsIcon name={app.id} />
                  <span>{app.label}</span>
                </a>
              </li>
            ))}
            <li>
              <Link className="os-icon" to="/" viewTransition data-app="site">
                <OsIcon name="site" />
                <span>{os.site}</span>
              </Link>
            </li>
          </ul>
        </nav>
        {apps.map((app) => {
          const Body = APP_BODIES[app.id]
          return (
            <OsWindow
              key={app.id}
              id={app.id}
              rank={app.rank}
              title={app.title}
              ready={ready}
              compact={compact}
              quiet={quiet === app.id}
              win={state.windows.find((w) => w.id === app.id)}
              active={active === app.id}
              dispatch={dispatch}
              onMinimize={() => minimizeApp(app.id)}
              onClose={() => closeApp(app.id)}
            >
              <Body />
            </OsWindow>
          )
        })}
      </div>
      <Taskbar
        ready={ready}
        apps={apps}
        windows={state.windows}
        active={active}
        onOpen={openApp}
        onTask={(id) => dispatch({ type: 'taskbar', id })}
      />
    </main>
  )
}
