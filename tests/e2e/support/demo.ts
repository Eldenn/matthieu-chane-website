// The project demo (spec.md §2.7.1, copy.md J-DEMO-*): its expected texts, its state machine and
// the helpers that drive it and read it back.
import { expect, type Page } from '@playwright/test'

import { fold } from './home'

export type DemoState = 'pending' | 'accepted' | 'rejected' | 'undone'
export type Decision = 'accept' | 'reject' | 'undo' | 'reset'
export type Input = 'Enter' | 'Space' | 'click'

/** copy.md J-DEMO-CODE-1 to -6 (the view) and -7 to -10 (the proposed lines), spaces kept. */
export const VIEW_LINES = [
  'classDiagram',
  '  Client --> Commande',
  '  class Commande {',
  '    +date',
  '    +total',
  '  }',
]
export const PROPOSED_LINES = [
  '  Commande --> Paiement',
  '  class Paiement {',
  '    +montant',
  '  }',
]

/** copy.md J-DEMO-S-*. */
export const STATUS: Record<DemoState, string> = {
  pending: 'Diff en attente de votre décision.',
  accepted: 'Diff accepté : la classe Paiement est ajoutée à la vue.',
  rejected: "Diff refusé : la vue n'a pas changé.",
  undone: "Diff annulé : la vue revient à son état d'avant.",
}

/** copy.md J-DEMO-B-*. */
export const BUTTON_LABEL: Record<Decision, string> = {
  accept: 'Accepter',
  reject: 'Refuser',
  undo: 'Annuler',
  reset: 'Revoir la proposition',
}

/** The visible buttons of each state, in order: the first one receives the focus (spec §2.7.1). */
export const BUTTONS: Record<DemoState, Decision[]> = {
  pending: ['accept', 'reject'],
  accepted: ['undo'],
  rejected: ['reset'],
  undone: ['reset'],
}

/** Every transition of the state machine, chained from pending back to pending. */
export const TOUR: { decision: Decision; from: DemoState; to: DemoState }[] = [
  { decision: 'accept', from: 'pending', to: 'accepted' },
  { decision: 'undo', from: 'accepted', to: 'undone' },
  { decision: 'reset', from: 'undone', to: 'pending' },
  { decision: 'reject', from: 'pending', to: 'rejected' },
  { decision: 'reset', from: 'rejected', to: 'pending' },
]

export const demo = (page: Page) => page.locator('#projets .demo')
export const button = (page: Page, decision: Decision) =>
  page.locator(`#projets .demo button[data-decision="${decision}"]`)

/** Opens the homepage and waits for the hydrated demo, scrolled into view. */
export async function openDemo(page: Page) {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 10_000 })
  await expect(demo(page)).toHaveAttribute('data-demo-ready', /.*/)
  await demo(page).scrollIntoViewIfNeeded()
}

/** Running animations and transitions whose target is inside the demo. */
export function demoAnimations(page: Page) {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target
        return a.playState === 'running' && target instanceof Element && target.closest('.demo')
      })
      .map((a) => {
        const effect = a.effect as KeyframeEffect
        const timing = effect.getComputedTiming()
        const target = effect.target as Element
        return {
          name:
            (a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName ?? a.id,
          target: `${target.tagName.toLowerCase()}.${target.getAttribute('class') ?? ''}`,
          iterations: timing.iterations === Infinity ? -1 : (timing.iterations ?? 1),
          total: Number(timing.endTime),
        }
      }),
  )
}

/** Takes one decision; with the keyboard, on the focused button, which must be the right one. */
export async function decide(page: Page, decision: Decision, input: Input) {
  const target = button(page, decision)
  if (input === 'click') {
    await target.click()
  } else {
    if (!(await target.evaluate((el) => el === document.activeElement))) await target.focus()
    await page.keyboard.press(input)
  }
}

export interface DemoSnapshot {
  state: string | null
  status: string
  /** Lines of the view list(s) other than the proposed one, as <code> text. */
  viewLines: string[]
  /** Proposed lines (.demo__added), as <code> text; null when .demo__added is not rendered. */
  addedLines: string[] | null
  /** The `+` signs of the proposed lines. */
  signs: string[]
  /** The hidden label before the proposed lines. */
  addedLabel: string | null
  /** data-decision of the buttons that are not hidden, in DOM order. */
  visible: string[]
  /** data-decision of the focused element, or its tag when it is not a demo button. */
  focused: string
}

export function readDemo(page: Page): Promise<DemoSnapshot> {
  return page.evaluate(() => {
    const root = document.querySelector('#projets .demo')!
    const added = root.querySelector('#projets .demo__added')
    const code = (list: Element) =>
      [...list.querySelectorAll('.demo__line')].map(
        (li) => li.querySelector('code')?.textContent ?? '',
      )
    const active = document.activeElement as HTMLElement | null
    return {
      state: root.getAttribute('data-state'),
      status: root.querySelector('[role="status"]')?.textContent ?? '',
      viewLines: [...root.querySelectorAll('.demo__lines:not(.demo__lines--added)')].flatMap(code),
      addedLines: added ? code(added) : null,
      signs: [...root.querySelectorAll('.demo__added .demo__sign')].map((s) => s.textContent ?? ''),
      addedLabel: added?.querySelector('.sr-only')?.textContent ?? null,
      visible: [...root.querySelectorAll<HTMLButtonElement>('.demo__actions button')]
        .filter((b) => !b.hidden && b.getClientRects().length > 0)
        .map((b) => b.dataset.decision ?? ''),
      focused:
        active?.closest('.demo') && active.dataset.decision
          ? active.dataset.decision
          : (active?.tagName.toLowerCase() ?? 'null'),
    }
  })
}

/** The full expected snapshot of a state, focus excepted. */
export function expected(state: DemoState): Omit<DemoSnapshot, 'focused'> {
  const proposedShown = state === 'pending'
  return {
    state,
    status: STATUS[state],
    viewLines: state === 'accepted' ? [...VIEW_LINES, ...PROPOSED_LINES] : VIEW_LINES,
    addedLines: proposedShown ? PROPOSED_LINES : null,
    signs: proposedShown ? PROPOSED_LINES.map(() => '+') : [],
    addedLabel: proposedShown ? 'Lignes proposées :' : null,
    visible: BUTTONS[state],
  }
}

/** Compares a snapshot with the expected state, folding French no-break spaces. */
export function expectState(snapshot: DemoSnapshot, state: DemoState) {
  const { focused: _focused, ...rest } = snapshot
  expect({
    ...rest,
    status: fold(rest.status),
    addedLabel: rest.addedLabel === null ? null : fold(rest.addedLabel),
  }).toEqual(expected(state))
}

/**
 * Without the bundle (no JS, or blocked): the complete pending state, and no button that could
 * be focused or seen (spec §2.7.1 "Without JS").
 */
export async function expectStaticPendingDemo(page: Page) {
  const root = demo(page)
  await root.scrollIntoViewIfNeeded()
  await expect(root).toHaveAttribute('data-state', 'pending')
  expect(await root.getAttribute('data-demo-ready')).toBeNull()
  const snapshot = await readDemo(page)
  expect(snapshot.viewLines).toEqual(VIEW_LINES)
  expect(snapshot.addedLines).toEqual(PROPOSED_LINES)
  expect(snapshot.signs).toEqual(PROPOSED_LINES.map(() => '+'))
  expect(fold(snapshot.status)).toBe(STATUS.pending)
  await expect(root.locator('[role="status"]')).toBeVisible()
  await expect(root.locator('.demo__added')).toBeVisible()
  for (const el of await root.locator('.demo__actions button').all()) await expect(el).toBeHidden()
  // The row keeps its space: no layout shift when the buttons appear (min-block-size: 44px).
  const row = await root.locator('.demo__actions').boundingBox()
  expect(row?.height ?? 0).toBeGreaterThanOrEqual(44)
  // And no Tab stop lands on a demo button.
  await page.locator('#projets a[href*="coreloom-uml"]').focus()
  await page.keyboard.press('Tab')
  expect(
    await page.evaluate(() => document.activeElement?.closest('.demo') !== null),
    'focus reached a demo button without JS',
  ).toBe(false)
}
