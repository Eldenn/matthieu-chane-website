import * as React from 'react'

import { hudSeparator } from '@/lib/build-info'

/**
 * A HUD line made of segments ("VERSION 0.1.0", "BUILD 2026-11-28", …). A segment never breaks
 * inside (.hud-segment is nowrap: a date must not split at its hyphens); the line only wraps
 * after a separator, whose sign stays at the end of the line.
 */
export function HudSegments({
  segments,
  separator,
}: {
  segments: React.ReactNode[]
  separator: string
}) {
  const sep = hudSeparator(separator)
  return segments.map((segment, index) => (
    // The segments of one line are static and unique: their position is a stable key.
    <React.Fragment key={index}>
      {index > 0 && sep}
      <span className="hud-segment">{segment}</span>
    </React.Fragment>
  ))
}
