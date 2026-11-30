import type * as React from 'react'

type Colour = 'cyan' | 'magenta' | 'signal'

/**
 * The nearest tracks of the wallpaper, in a 1600 × 900 drawing: horizontal, vertical and 45° runs only,
 * and none crosses another. None starts left of x = 240: the drawing is shown from there (less a
 * pad's half), set against the icon column by os.css.
 * Each carries one pulse, with its colour, the seconds it takes to travel the track, and a start
 * offset so they never move in step.
 */
interface Track {
  d: string
  colour: Colour
  seconds: number
  lag: number
}
const TRACKS: Track[] = [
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

/**
 * The two levels behind: the same kind of tracks, finer, dimmer and slower the further back
 * (os.css). A track may pass under one of a nearer level; none crosses one of its own level.
 */
const MID_TRACKS = [
  'M240 60H400L440 100H560',
  'M720 0V40L760 80H1000L1040 40H1240',
  'M1600 80H1500L1460 120H1340',
  'M240 180H300L340 220H520L560 180H680',
  'M780 160H900L940 200H1080',
  'M1600 220H1440L1400 260H1280L1240 220H1160',
  'M240 400H320L360 440H560',
  'M640 300V380L680 420H820L860 460H1000',
  'M1600 380H1500L1460 420H1300L1260 380H1100',
  'M240 640H440L480 600H600',
  'M700 560H800L840 600H1000L1040 640H1200',
  'M1600 620H1400L1360 580H1280',
  'M400 900V820L440 780H620L660 820V900',
  'M860 900V860L900 820H1080L1120 780H1300',
  'M1600 820H1480L1440 860V900',
  'M1340 480H1500L1540 520H1600',
  'M240 520H300L340 560H460',
  'M560 700H760L800 740H940',
]
const FAR_TRACKS = [
  'M240 20H620L640 40H820',
  'M940 20H1180',
  'M1600 150H1220L1200 170H1020',
  'M240 240H420L440 260H600',
  'M880 300H1040L1060 280H1100',
  'M1600 360H1300L1280 340H1140',
  'M240 360H440L460 380H600',
  'M760 540H1000L1020 520H1240',
  'M240 680H420L440 660H540',
  'M1600 680H1340L1320 660H1180',
  'M520 900V860L540 840H820L840 860V900',
  'M1600 880H1240L1220 860H1160',
]

const COLOURS: Colour[] = ['cyan', 'magenta', 'signal']
/** A level's tracks with a pulse each: colours in turn, durations and offsets out of step. */
const paced = (tracks: string[], slowest: number): Track[] =>
  tracks.map((d, index) => ({
    d,
    colour: COLOURS[index % 3]!,
    seconds: slowest - ((index * 5) % 7),
    lag: (index * 3) % 8,
  }))

/** From the furthest to the nearest, which is drawn last. */
const LEVELS: { depth: 'far' | 'mid' | 'near'; tracks: Track[] }[] = [
  { depth: 'far', tracks: paced(FAR_TRACKS, 26) },
  { depth: 'mid', tracks: paced(MID_TRACKS, 18) },
  { depth: 'near', tracks: TRACKS },
]

/** The ends of a track that stop on the desk, not on an edge of the drawing: a solder pad each. */
function pads(d: string): [number, number][] {
  let x = 0
  let y = 0
  const ends: [number, number][] = []
  for (const [, command, values = ''] of d.matchAll(/([MHVL])([\d ]+)/g)) {
    const [a = 0, b = 0] = values.split(' ').map(Number)
    if (command === 'H') x = a
    else if (command === 'V') y = a
    else [x, y] = [a, b]
    if (command === 'M') ends.push([x, y])
  }
  ends.push([x, y])
  return ends.filter(([px, py]) => px < 1600 && py > 0 && py < 900)
}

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
 * The desktop's wallpaper (docs/design/os/motion.md O3): a printed circuit on three levels,
 * whose tracks are travelled by pulses, continuously, and that glitches now and then. Decorative. SVG and CSS
 * only; the motion is in os.css.
 */
export function Circuit() {
  return (
    <svg
      className="os-circuit"
      viewBox="232 0 1368 900"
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
      {LEVELS.map(({ depth, tracks }) => (
        <g key={depth} className="os-circuit__level" data-depth={depth}>
          {/* The glitches redraw the nearest level only. */}
          <g id={depth === 'near' ? 'os-circuit-tracks' : undefined}>
            {tracks.map((track) => (
              <path key={track.d} className="os-circuit__track" d={track.d} />
            ))}
            {tracks.flatMap((track) =>
              pads(track.d).map(([x, y]) => (
                <rect
                  key={`${x} ${y}`}
                  className="os-circuit__pad"
                  x={x - 4}
                  y={y - 4}
                  width={8}
                  height={8}
                />
              )),
            )}
          </g>
          {tracks.map((track) => (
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
        </g>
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
