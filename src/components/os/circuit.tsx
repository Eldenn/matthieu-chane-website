import type * as React from 'react'

/**
 * The tracks of the wallpaper, in a 1600 × 900 drawing: horizontal, vertical and 45° runs only.
 * None starts left of x = 240, so none passes under the icon column. Each carries one pulse, with
 * its colour, the seconds it takes to travel the track, and a start offset so they never move in
 * step.
 */
const TRACKS: { d: string; colour: 'cyan' | 'magenta' | 'signal'; seconds: number; lag: number }[] =
  [
    { d: 'M240 120H520L600 200H900L960 140H1180', colour: 'cyan', seconds: 9, lag: 0 },
    { d: 'M1600 320H1180L1100 400H760L700 340H420', colour: 'magenta', seconds: 12, lag: 4 },
    { d: 'M300 900V700L380 620H640L720 700H1040V900', colour: 'signal', seconds: 11, lag: 7 },
    { d: 'M1600 560H1320L1240 640H900', colour: 'cyan', seconds: 7, lag: 2 },
    { d: 'M1300 0V200L1380 280H1600', colour: 'signal', seconds: 6, lag: 5 },
    { d: 'M420 480H620L700 560H860', colour: 'magenta', seconds: 8, lag: 1 },
    { d: 'M1100 900V780L1180 700H1460L1520 760V900', colour: 'cyan', seconds: 10, lag: 6 },
  ]

/** The ends of the tracks that stop on the desk: a solder pad each. */
const PADS: [number, number][] = [
  [240, 120],
  [1180, 140],
  [420, 340],
  [900, 640],
  [420, 480],
  [860, 560],
]

/**
 * The desktop's wallpaper (docs/design/os/motion.md O3): a printed circuit whose tracks are
 * travelled by pulses, continuously. Decorative. SVG and CSS only; the motion is in os.css.
 */
export function Circuit() {
  return (
    <svg
      className="os-circuit"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMinYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      {TRACKS.map((track) => (
        <path key={track.d} className="os-circuit__track" d={track.d} />
      ))}
      {PADS.map(([x, y]) => (
        <rect
          key={`${x} ${y}`}
          className="os-circuit__pad"
          x={x - 4}
          y={y - 4}
          width={8}
          height={8}
        />
      ))}
      {TRACKS.map((track) => (
        <path
          key={track.d}
          className="os-circuit__pulse"
          data-colour={track.colour}
          d={track.d}
          pathLength={100}
          style={
            {
              '--pulse-duration': `${track.seconds}s`,
              '--pulse-delay': `${-track.lag}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  )
}
