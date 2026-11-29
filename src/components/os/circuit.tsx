import type * as React from 'react'

type Colour = 'cyan' | 'magenta' | 'signal'

/**
 * The tracks of the wallpaper, in a 1600 × 900 drawing: horizontal, vertical and 45° runs only,
 * and none crosses another. None starts left of x = 240, so none passes under the icon column.
 * Each carries one pulse, with its colour, the seconds it takes to travel the track, and a start
 * offset so they never move in step.
 */
const TRACKS: { d: string; colour: Colour; seconds: number; lag: number }[] = [
  { d: 'M240 120H520L600 200H900L960 140H1180', colour: 'cyan', seconds: 9, lag: 0 },
  { d: 'M1600 320H1180L1100 400H760L700 340H420', colour: 'magenta', seconds: 12, lag: 4 },
  { d: 'M300 900V700L380 620H640L720 700H1040V900', colour: 'signal', seconds: 11, lag: 7 },
  { d: 'M1600 560H1320L1240 640H900', colour: 'cyan', seconds: 7, lag: 2 },
  { d: 'M1300 0V200L1380 280H1600', colour: 'signal', seconds: 6, lag: 5 },
  { d: 'M420 480H620L700 560H860', colour: 'magenta', seconds: 8, lag: 1 },
  { d: 'M1100 900V780L1180 700H1460L1520 760V900', colour: 'cyan', seconds: 10, lag: 6 },
  { d: 'M240 260H360L420 200H480', colour: 'signal', seconds: 5, lag: 3 },
  { d: 'M640 0V60L700 120H860', colour: 'magenta', seconds: 6, lag: 2 },
  { d: 'M1600 440H1400L1340 500H1120', colour: 'signal', seconds: 8, lag: 6 },
  { d: 'M240 780V560L300 500H360', colour: 'cyan', seconds: 7, lag: 4 },
  { d: 'M760 900V800L820 740H960', colour: 'magenta', seconds: 6, lag: 0 },
  { d: 'M1420 0V100L1480 160H1600', colour: 'cyan', seconds: 5, lag: 1 },
  { d: 'M980 260H1060L1120 200H1240', colour: 'signal', seconds: 7, lag: 5 },
]

/** The ends of the tracks that stop on the desk: a solder pad each. */
const PADS: [number, number][] = [
  [240, 120],
  [1180, 140],
  [420, 340],
  [900, 640],
  [420, 480],
  [860, 560],
  [240, 260],
  [480, 200],
  [860, 120],
  [1120, 500],
  [240, 780],
  [360, 500],
  [960, 740],
  [980, 260],
  [1240, 200],
]

/**
 * The glitches: three horizontal bands of the drawing (top and height), each redrawn in one
 * colour and, for an instant, slipped aside, like a colour pass out of register. Each band has
 * its own period in seconds, so they never come in step.
 */
const GLITCHES: { y: number; height: number; colour: Colour; seconds: number }[] = [
  { y: 100, height: 120, colour: 'cyan', seconds: 7 },
  { y: 300, height: 110, colour: 'magenta', seconds: 11 },
  { y: 540, height: 180, colour: 'signal', seconds: 13 },
]

/**
 * The desktop's wallpaper (docs/design/os/motion.md O3): a printed circuit whose tracks are
 * travelled by pulses, continuously, and that glitches now and then. Decorative. SVG and CSS
 * only; the motion is in os.css.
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
      <defs>
        {GLITCHES.map((glitch, index) => (
          <clipPath key={glitch.y} id={`os-circuit-band-${index}`}>
            <rect x={0} y={glitch.y} width={1600} height={glitch.height} />
          </clipPath>
        ))}
      </defs>
      <g id="os-circuit-tracks">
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
      </g>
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
      {/* The clip stays where it is; the copy of the tracks slips under it. */}
      {GLITCHES.map((glitch, index) => (
        <g key={glitch.y} clipPath={`url(#os-circuit-band-${index})`}>
          <use
            href="#os-circuit-tracks"
            className="os-circuit__glitch"
            data-colour={glitch.colour}
            style={{ '--glitch-duration': `${glitch.seconds}s` } as React.CSSProperties}
          />
        </g>
      ))}
    </svg>
  )
}
