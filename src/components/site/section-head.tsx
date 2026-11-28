import type * as React from 'react'

/** A Night section's head: optional HUD eyebrow, then the h2 printed by the write head (S2). */
export function SectionHead({
  id,
  eyebrow,
  title,
  children,
}: {
  /** The h2's id, which labels the section. */
  id: string
  eyebrow?: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="section-head">
      {eyebrow && <p className="hud">{eyebrow}</p>}
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {children}
    </div>
  )
}
