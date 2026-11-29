import type * as React from 'react'

/** A Night section's head: the h2 printed by the write head (S2), then its intro, if any. */
export function SectionHead({
  id,
  title,
  children,
}: {
  /** The h2's id, which labels the section. */
  id: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="section-head">
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {children}
    </div>
  )
}
