import * as React from 'react'

import { OsIcon } from '@/components/os/icons'
import { useContent } from '@/lib/i18n'
import { windowTitle, type DesktopAction, type Rect, type WindowState } from '@/lib/os-windows'

/** One press of an arrow key on the title bar moves or resizes the window by this much. */
const KEY_STEP = 16

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/**
 * A pointer gesture on the element it is spread on: `onDrag` gets the distance from where the
 * gesture started. It ends on release, and also when the pointer is cancelled or its capture is
 * lost, so a gesture never stays stuck.
 */
function usePointerDrag(
  enabled: boolean,
  onStart: () => void,
  onDrag: (dx: number, dy: number) => void,
) {
  const start = React.useRef<{ id: number; x: number; y: number } | null>(null)
  const end = (event: React.PointerEvent<HTMLElement>) => {
    const gesture = start.current
    if (!gesture) return
    start.current = null
    if (event.currentTarget.hasPointerCapture(gesture.id)) {
      event.currentTarget.releasePointerCapture(gesture.id)
    }
  }
  return {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      if (!enabled || event.button !== 0) return
      if ((event.target as Element).closest('button, a')) return
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
      event.currentTarget.setPointerCapture(event.pointerId)
      onStart()
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      const gesture = start.current
      if (gesture) onDrag(event.clientX - gesture.x, event.clientY - gesture.y)
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  }
}

/**
 * One window of the desktop. Before the desktop is ready it is a plain section that CSS shows
 * when it is the `:target`, with a close link to the bare desk (docs/design/os/spec.md §7).
 * Ready, it renders its state from the reducer and sends it every gesture (§6).
 */
export function OsWindow({
  id,
  anchor,
  deskAnchor,
  rank,
  title,
  ready,
  compact,
  quiet,
  page = false,
  bar,
  win,
  active,
  dispatch,
  onMinimize,
  onClose,
  children,
}: {
  id: string
  /** The section's id in the document: what the address targets. */
  anchor: string
  /** The id of the desk: where the close link leads before the desktop is ready. */
  deskAnchor: string
  /** Place among the apps, from 1: the "0n" of the title. */
  rank: number
  title: string
  ready: boolean
  /** Under 700px: every window fills the desk, and none can be moved, resized or maximised. */
  compact: boolean
  /** No entrance animation: the window was on screen before the desktop was ready. */
  quiet: boolean
  /** The body is a whole page with its own links: it needs no tab stop to be scrolled. */
  page?: boolean
  /** Shown in the bar between the title and the controls: the app's own nav. */
  bar?: React.ReactNode
  /** Undefined while the window is closed. */
  win: WindowState | undefined
  active: boolean
  dispatch: React.Dispatch<DesktopAction>
  onMinimize: () => void
  onClose: () => void
  children: React.ReactNode
}) {
  const { os } = useContent()
  const titleId = `os-title-${id}`
  const maximized = compact || Boolean(win?.maximized)
  const floating = Boolean(win) && !maximized
  // The rect the current gesture started from.
  const from = React.useRef<Rect | null>(null)
  const grab = () => {
    from.current = win?.rect ?? null
  }
  const move = usePointerDrag(floating, grab, (dx, dy) => {
    if (from.current) dispatch({ type: 'move', id, x: from.current.x + dx, y: from.current.y + dy })
  })
  const resize = usePointerDrag(floating, grab, (dx, dy) => {
    if (from.current) {
      dispatch({ type: 'resize', id, w: from.current.w + dx, h: from.current.h + dy })
    }
  })

  function onBarKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const arrow = ARROWS[event.key]
    if (!arrow || !win || !floating || event.target !== event.currentTarget) return
    event.preventDefault()
    const [dx, dy] = [arrow[0] * KEY_STEP, arrow[1] * KEY_STEP]
    dispatch(
      event.shiftKey
        ? { type: 'resize', id, w: win.rect.w + dx, h: win.rect.h + dy }
        : { type: 'move', id, x: win.rect.x + dx, y: win.rect.y + dy },
    )
  }

  const shown = win && !win.minimized
  const focus = () => dispatch({ type: 'focus', id })
  return (
    <section
      className="os-window"
      id={anchor}
      data-app={id}
      aria-labelledby={titleId}
      {...(ready && {
        role: 'dialog',
        hidden: !shown,
        'data-active': active,
        'data-maximized': maximized,
        'data-quiet': quiet ? '' : undefined,
        onPointerDown: focus,
        onFocus: focus,
        style: win && {
          zIndex: win.z,
          ...(floating && {
            left: win.rect.x,
            top: win.rect.y,
            width: win.rect.w,
            height: win.rect.h,
          }),
        },
      })}
    >
      <header
        className="os-window__bar"
        {...(ready && {
          // A tab stop that says what the arrows do only while the window can move. Otherwise it
          // still takes the focus when the window opens, and its title names it.
          ...(floating
            ? { role: 'group', tabIndex: 0, 'aria-label': os.window.bar(title) }
            : { tabIndex: -1 }),
          onKeyDown: onBarKeyDown,
          onDoubleClick: (event: React.MouseEvent) => {
            if (!compact && !(event.target as Element).closest('button, a')) {
              dispatch({ type: 'toggleMaximize', id })
            }
          },
          ...move,
        })}
      >
        <h2 className="os-window__title window-tab" id={titleId}>
          {windowTitle(rank, title)}
        </h2>
        {bar}
        <div className="os-window__controls">
          {ready ? (
            <>
              <button
                type="button"
                className="os-window__control"
                data-control="minimize"
                aria-label={os.window.minimize(title)}
                onClick={onMinimize}
              >
                <OsIcon name="minimize" />
              </button>
              {!compact && (
                <button
                  type="button"
                  className="os-window__control"
                  data-control="maximize"
                  aria-label={(maximized ? os.window.restore : os.window.maximize)(title)}
                  onClick={() => dispatch({ type: 'toggleMaximize', id })}
                >
                  <OsIcon name={maximized ? 'restore' : 'maximize'} />
                </button>
              )}
              <button
                type="button"
                className="os-window__control"
                data-control="close"
                aria-label={os.window.close(title)}
                onClick={onClose}
              >
                <OsIcon name="close" />
              </button>
            </>
          ) : (
            <a
              className="os-window__control"
              data-control="close"
              href={`#${deskAnchor}`}
              aria-label={os.window.close(title)}
            >
              <OsIcon name="close" />
            </a>
          )}
        </div>
      </header>
      {/* Focusable, so a body that scrolls and holds no link can be scrolled with the keyboard. */}
      <div className="os-window__body" tabIndex={page ? undefined : 0}>
        {children}
      </div>
      {ready && floating && <span className="os-window__resize" aria-hidden="true" {...resize} />}
    </section>
  )
}
