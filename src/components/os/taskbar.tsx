import { Link } from '@tanstack/react-router'
import * as React from 'react'

import { windowTitle } from '@/components/os/os-window'
import { HudClock } from '@/components/site/hud-clock'
import { HudSegments } from '@/components/site/hud-segments'
import { buildInfo } from '@/lib/build-info'
import { useContent } from '@/lib/i18n'
import type { WindowState } from '@/lib/os-windows'

export interface TaskbarApp {
  id: string
  /** Place among the apps, from 1. */
  rank: number
  label: string
  title: string
}

/**
 * The menu on the monogram: every app, and the way back to the site. It is how an app is opened
 * when a maximised window covers the icons. Menu-button pattern: arrows move, Escape closes.
 */
function Launcher({ apps, onOpen }: { apps: TaskbarApp[]; onOpen: (id: string) => void }) {
  const { os } = useContent()
  const [open, setOpen] = React.useState(false)
  const root = React.useRef<HTMLDivElement>(null)
  const button = React.useRef<HTMLButtonElement>(null)
  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]

  React.useEffect(() => {
    if (!open) return
    items()[0]?.focus()
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function onKeyDown(event: React.KeyboardEvent) {
    if (!open) {
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(true)
      }
      return
    }
    if (event.key === 'Escape') {
      setOpen(false)
      button.current?.focus()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const all = items()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = all.indexOf(document.activeElement as HTMLElement) + step
      all[(next + all.length) % all.length]?.focus()
    }
  }

  return (
    <div
      className="os-launcher-wrap"
      ref={root}
      onKeyDown={onKeyDown}
      // Tabbing out of the menu closes it.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        type="button"
        className="os-launcher"
        ref={button}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="os-menu"
        aria-label={os.taskbar.launcher}
        onClick={() => setOpen(!open)}
      >
        <img src="/brand/monogramme-signal.svg" alt="" width={32} height={32} />
      </button>
      <ul className="os-menu" id="os-menu" role="menu" hidden={!open}>
        {apps.map((app) => (
          <li key={app.id} role="none">
            <button
              type="button"
              role="menuitem"
              data-app={app.id}
              onClick={() => {
                setOpen(false)
                onOpen(app.id)
              }}
            >
              {app.label}
            </button>
          </li>
        ))}
        <li role="none">
          <Link to="/" viewTransition role="menuitem">
            {os.taskbar.back}
          </Link>
        </li>
      </ul>
    </div>
  )
}

/**
 * The band at the bottom of the desktop: the launcher, one button per open window, and true
 * values in HUD style. The controls only exist once the desktop is ready.
 */
export function Taskbar({
  ready,
  apps,
  windows,
  active,
  onOpen,
  onTask,
}: {
  ready: boolean
  apps: TaskbarApp[]
  /** In opening order. */
  windows: WindowState[]
  active: string | null
  onOpen: (id: string) => void
  onTask: (id: string) => void
}) {
  const { os, hud } = useContent()
  return (
    <nav className="os-taskbar" aria-label={os.taskbar.label}>
      {ready && <Launcher apps={apps} onOpen={onOpen} />}
      {ready && (
        <ul className="os-taskbar__windows" role="list">
          {windows.map((win) => {
            const app = apps.find((candidate) => candidate.id === win.id)
            return (
              app && (
                <li key={win.id}>
                  <button
                    type="button"
                    className="os-task"
                    data-app={win.id}
                    aria-pressed={active === win.id}
                    onClick={() => onTask(win.id)}
                  >
                    {windowTitle(app.rank, app.title)}
                  </button>
                </li>
              )
            )
          })}
        </ul>
      )}
      <p className="os-taskbar__values hud">
        <HudSegments
          segments={[
            ...(buildInfo.version ? [`${hud.version} ${buildInfo.version}`] : []),
            <HudClock key="clock" />,
          ]}
          separator={hud.separatorNight}
        />
      </p>
    </nav>
  )
}
