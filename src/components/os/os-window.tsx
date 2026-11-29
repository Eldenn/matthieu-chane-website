import type * as React from 'react'

import { OsIcon } from '@/components/os/icons'
import { useContent } from '@/lib/i18n'

/**
 * One window of the desktop. Before any script it is a plain section that CSS shows when it is the
 * `:target` (docs/design/os/design.md §6.5), and its close control is a link back to the desktop.
 */
export function OsWindow({
  id,
  rank,
  title,
  children,
}: {
  id: string
  /** Place among the apps, from 1: the "0n" of the title. */
  rank: number
  title: string
  children: React.ReactNode
}) {
  const { os } = useContent()
  const titleId = `os-title-${id}`
  return (
    <section className="os-window" id={id} data-app={id} aria-labelledby={titleId}>
      <header className="os-window__bar">
        <h2 className="os-window__title" id={titleId}>
          {windowTitle(rank, title)}
        </h2>
        <div className="os-window__controls">
          <a
            className="os-window__control"
            data-control="close"
            href="/os"
            aria-label={os.window.close(title)}
          >
            <OsIcon name="close" />
          </a>
        </div>
      </header>
      <div className="os-window__body">{children}</div>
    </section>
  )
}

/** "01 CV": the rank on two digits, then the title, as the boot's windows are named. */
export function windowTitle(rank: number, title: string): string {
  return `${String(rank).padStart(2, '0')} ${title}`
}
