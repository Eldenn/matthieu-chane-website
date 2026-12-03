import * as React from 'react'

import { APP_BARS, APP_BODIES } from '@/components/os/apps'
import { Circuit } from '@/components/os/circuit'
import { OsIcon } from '@/components/os/icons'
import { OsWindow } from '@/components/os/os-window'
import { Taskbar } from '@/components/os/taskbar'
import { useContent } from '@/lib/i18n'
import { activeId, desktopReducer, initialDesktop, type DesktopAction } from '@/lib/os-windows'

const NO_DESK = { w: 0, h: 0 }
/** Under this width there is no room for floating windows (docs/design/os/spec.md §6). */
const COMPACT = '(width < 700px)'

/** The app that is open, maximised, when the page loads: the site itself. */
const FIRST_APP = 'site'
/** The apps whose window opens large: the site is a page, Skills draws around a 3D brain,
 * Projets stands a rack beside its reader, and CV its sheet beside the log. */
const LARGE_APPS = new Set([FIRST_APP, 'skills', 'projet', 'cv'])
/** The address that asks for the desk with no window open ("bureau"). */
const DESK_ANCHOR = 'bureau'
/** A window's id in the document and in the address: the home sections keep the bare names. */
export const windowAnchor = (id: string) => `app-${id}`

/**
 * The page: a desktop with its icons, one window per app and the taskbar
 * (docs/design/os/spec.md §5). The site is one of the apps, open and maximised at first. The
 * prerendered page is already the desktop; once hydrated (`data-os-ready`) the reducer of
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
  // The window open at load: it was already on screen, so it gets no entrance.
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

  const openApp = (id: string) =>
    act({ type: 'open', id, large: LARGE_APPS.has(id) }, () => barOf(id))
  function closeApp(id: string) {
    if (id === quiet) setQuiet(null)
    act({ type: 'close', id }, (active) => (active ? barOf(active) : iconOf(id)))
  }

  // The first window is opened once, even if the effect below runs again.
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
    // The window already on screen (the one the address targets, or the site) becomes the first
    // open window, in place, and the focus is left alone. The desk's own anchor opens none.
    const hash = window.location.hash.slice(1)
    const target =
      os.apps.find((app) => windowAnchor(app.id) === hash && app.id in APP_BODIES)?.id ??
      (hash === DESK_ANCHOR ? null : FIRST_APP)
    if (!fromAddress.current && target) {
      fromAddress.current = true
      setQuiet(target)
      dispatch({ type: 'open', id: target, large: LARGE_APPS.has(target) })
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
    <main className="os" data-os data-os-ready={ready ? '' : undefined} ref={root}>
      <div
        className="os-desk"
        id={DESK_ANCHOR}
        ref={desk}
        data-covered={iconsCovered ? '' : undefined}
      >
        <Circuit />
        <nav className="os-icons" aria-label={os.iconsLabel} inert={iconsCovered}>
          <ul role="list">
            {apps.map((app) => (
              <li key={app.id}>
                <a
                  className="os-icon"
                  href={`#${windowAnchor(app.id)}`}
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
          </ul>
        </nav>
        {apps.map((app) => {
          const Body = APP_BODIES[app.id]
          const Bar = APP_BARS[app.id]
          return (
            <OsWindow
              key={app.id}
              id={app.id}
              anchor={windowAnchor(app.id)}
              deskAnchor={DESK_ANCHOR}
              rank={app.rank}
              title={app.title}
              ready={ready}
              compact={compact}
              quiet={quiet === app.id}
              page={app.id === FIRST_APP}
              bar={Bar && <Bar />}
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
