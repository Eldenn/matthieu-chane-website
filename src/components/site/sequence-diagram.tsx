import { useContent } from '@/lib/i18n'
import { observeDiagram } from '@/lib/motion'

const LIFELINE_X = [60, 180, 300] as const
const DECISION_Y = [184, 222, 260] as const

/**
 * The project panel: a UML sequence diagram of the one principle of Coreloom UML ("the AI
 * proposes, the human decides"). An illustration, labelled by its visible caption; every text of
 * the drawing is also in the caption. Strokes are drawn on scroll (S5); the diff token travels
 * and a decision lights up in a loop while the panel is in view (C6). At rest it shows the
 * pending state: the diff waits at the owner, nothing is decided.
 */
export function SequenceDiagram() {
  const { project } = useContent()
  const { figure } = project
  const [acceptLabel, refuseLabel, cancelLabel] = figure.decisions
  return (
    <figure className="panel diagram" data-diagram="" ref={observeDiagram}>
      <svg
        className="diagram__svg"
        viewBox="0 0 360 400"
        role="img"
        aria-labelledby="diagram-caption"
        focusable="false"
      >
        {/* Lifelines: the vertical lines, then their head boxes (strokes drawn on scroll). */}
        {figure.lifelines.map((label, index) => {
          const x = LIFELINE_X[index] ?? 0
          return (
            <g key={label}>
              <line
                className="diagram__stroke draw draw--lifeline"
                x1={x}
                y1={48}
                x2={x}
                y2={316}
                pathLength={1}
              />
              <rect
                className="diagram__box draw draw--lifeline"
                x={x - 52}
                y={16}
                width={104}
                height={32}
                pathLength={1}
              />
              <text className="diagram__lifeline-label fade fade--lifeline" x={x} y={37}>
                {label}
              </text>
            </g>
          )
        })}

        {/* "lit les vues": Assistant → Vues */}
        <line
          className="diagram__stroke draw draw--m1"
          x1={60}
          y1={96}
          x2={178}
          y2={96}
          pathLength={1}
        />
        <polyline
          className="diagram__stroke draw draw--m1"
          points="171,90 179,96 171,102"
          pathLength={1}
        />
        <text className="diagram__message fade fade--m1" x={120} y={86}>
          {figure.messages[0]}
        </text>

        {/* "propose un diff": Assistant → Propriétaire, carrying the diff token */}
        <line
          className="diagram__stroke draw draw--m2"
          x1={60}
          y1={150}
          x2={298}
          y2={150}
          pathLength={1}
        />
        <polyline
          className="diagram__stroke draw draw--m2"
          points="291,144 299,150 291,156"
          pathLength={1}
        />
        <rect className="diagram__label-bg fade fade--m2" x={113} y={127} width={134} height={18} />
        <text className="diagram__message fade fade--m2" x={180} y={140}>
          {figure.messages[1]}
        </text>
        <rect className="diagram__token" x={279} y={145} width={10} height={10} />

        {/* The owner's three decisions */}
        {[acceptLabel, refuseLabel, cancelLabel].map((label, index) => {
          const y = DECISION_Y[index] ?? 0
          const decision = ['accept', 'refuse', 'cancel'][index]
          return (
            <g key={label} className={`diagram__decision diagram__decision--${decision}`}>
              <rect className="diagram__decision-fill" x={258} y={y} width={84} height={28} />
              <rect
                className="diagram__outline draw draw--decision"
                x={258}
                y={y}
                width={84}
                height={28}
                pathLength={1}
              />
              <g className="fade fade--decision">
                <text className="diagram__decision-label" x={300} y={y + 19}>
                  {label}
                </text>
              </g>
            </g>
          )
        })}

        {/* The note, with the brand's 45° corner */}
        <path
          className="diagram__box diagram__note draw draw--decision"
          d="M16 332H344V368L332 380H16Z"
          pathLength={1}
        />
        <text className="diagram__note-label fade fade--decision" x={32} y={361}>
          {figure.note}
        </text>
      </svg>
      <figcaption id="diagram-caption" className="diagram__caption">
        {figure.caption}
      </figcaption>
    </figure>
  )
}
