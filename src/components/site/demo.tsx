import * as React from 'react'

import type { DemoDecision, DemoState } from '@/content/types'
import { useContent } from '@/lib/i18n'

/** The state each decision leads to (spec §2.7.1), from a state whose buttons include it. */
const NEXT: Record<DemoDecision, DemoState> = {
  accept: 'accepted',
  reject: 'rejected',
  undo: 'undone',
  reset: 'pending',
}

/** The buttons each state shows, the one to focus first. */
const BUTTONS: Record<DemoState, readonly [DemoDecision, ...DemoDecision[]]> = {
  pending: ['accept', 'reject'],
  accepted: ['undo'],
  rejected: ['reset'],
  undone: ['reset'],
}

const DECISIONS: readonly DemoDecision[] = ['accept', 'reject', 'undo', 'reset']

/** The sketch's boxes (viewBox 320 × 96): 88 × 40 units at y = 28. */
const BOX_X = [8, 116, 224] as const
const BOX = { y: 28, width: 88, height: 40 } as const
const LINK_Y = BOX.y + BOX.height / 2

function SketchBox({ x, label }: { x: number; label: string }) {
  return (
    <>
      <rect x={x} y={BOX.y} width={BOX.width} height={BOX.height} />
      <text x={x + BOX.width / 2} y={LINK_Y + 5}>
        {label}
      </text>
    </>
  )
}

/** A horizontal link with an open arrowhead, from one box's right edge to the next one's left. */
function SketchLink({ from, to }: { from: number; to: number }) {
  return (
    <>
      <line x1={from} y1={LINK_Y} x2={to - 1} y2={LINK_Y} />
      <polyline points={`${to - 7},${LINK_Y - 4} ${to - 1},${LINK_Y} ${to - 7},${LINK_Y + 4}`} />
    </>
  )
}

/**
 * The project demo (spec §2.7.1): the assistant's proposed diff on a small example view, which
 * the visitor accepts or rejects, then can undo once accepted. Static data, no network, no timer,
 * no storage: the state lives here and is `pending` again on reload. Without JavaScript the
 * prerendered `pending` state is complete and the buttons keep their space, invisible, until the
 * effect below sets data-demo-ready.
 */
export function Demo() {
  const { demo } = useContent().projects
  const [state, setState] = React.useState<DemoState>('pending')
  // The decision that led here: after `reset`, the proposal comes back with its entrance (H6).
  const [via, setVia] = React.useState<DemoDecision | null>(null)
  const [ready, setReady] = React.useState(false)
  const buttons = React.useRef(new Map<DemoDecision, HTMLButtonElement>())
  // The demo is on the home page and in the Projets app: each one names itself.
  const titleId = React.useId()

  React.useEffect(() => {
    setReady(true)
  }, [])

  const decide = (decision: DemoDecision) => {
    // Only the current set's decisions exist (spec §2.7.1): any other one is ignored.
    if (!BUTTONS[state].includes(decision)) return
    const next = NEXT[decision]
    // Focus order (WCAG 2.4.3): show the new set's first button and focus it before React hides
    // the old set, so the focused element is never hidden and the focus never falls on body.
    const first = buttons.current.get(BUTTONS[next][0])
    if (first) {
      first.hidden = false
      first.focus()
    }
    setState(next)
    setVia(decision)
  }

  const proposedShown = state === 'pending' || state === 'accepted'
  const back = via === 'reset' ? ' demo__back' : ''
  const [client, order, payment] = demo.sketch
  const [clientX, orderX, paymentX] = BOX_X

  return (
    <div
      className="demo"
      data-demo=""
      data-state={state}
      data-demo-ready={ready ? '' : undefined}
      role="group"
      aria-labelledby={titleId}
    >
      <h4 id={titleId} className="demo__title">
        {demo.title}
      </h4>
      <p className="demo__principle">{demo.principle}</p>
      <p className="demo__note">{demo.note}</p>

      <p className="demo__proposal">{demo.proposal}</p>
      <p className="demo__view-label">{demo.viewLabel}</p>
      <div className="demo__code">
        <ol className="demo__lines" role="list">
          {demo.view.map((line, index) => (
            <li key={`view-${index}`} className="demo__line">
              <code>{line}</code>
            </li>
          ))}
          {state === 'accepted' &&
            demo.proposed.map((line, index) => (
              <li key={`added-${index}`} className="demo__line demo__line--merged">
                <code>{line}</code>
              </li>
            ))}
        </ol>
        {state === 'pending' && (
          <div className={`demo__added${back}`}>
            <p className="sr-only">{demo.addedLabel}</p>
            <ol className="demo__lines demo__lines--added" role="list">
              {demo.proposed.map((line, index) => (
                <li key={`added-${index}`} className="demo__line demo__line--added">
                  <span className="demo__sign" aria-hidden="true">
                    +
                  </span>
                  <code>{line}</code>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <svg className="demo__sketch" viewBox="0 0 320 96" aria-hidden="true" focusable="false">
        <SketchBox x={clientX} label={client} />
        <SketchLink from={clientX + BOX.width} to={orderX} />
        <SketchBox x={orderX} label={order} />
        {proposedShown && (
          <g className={`demo__sketch-new${back}`}>
            <SketchLink from={orderX + BOX.width} to={paymentX} />
            <SketchBox x={paymentX} label={payment} />
          </g>
        )}
      </svg>

      <p role="status" className="demo__status">
        {demo.status[state]}
      </p>

      {/* A held key repeats keydown, and a button clicks on each Enter keydown: with the focus
          moved to the next set, holding Enter would cycle the states and flood the status
          region. Repeated Enter keydowns are dropped (Space clicks on keyup, so it never
          repeats); every other key, Tab included, keeps its default so focus can always leave. */}
      <div
        className="demo__actions"
        onKeyDown={(event) => {
          if (event.repeat && event.key === 'Enter') event.preventDefault()
        }}
      >
        {DECISIONS.map((decision) => (
          <button
            key={decision}
            type="button"
            className="btn btn-ghost"
            data-decision={decision}
            hidden={!BUTTONS[state].includes(decision)}
            ref={(element) => {
              if (!element) return
              buttons.current.set(decision, element)
              return () => {
                buttons.current.delete(decision)
              }
            }}
            onClick={() => decide(decision)}
          >
            {demo.decisions[decision]}
          </button>
        ))}
      </div>
    </div>
  )
}
