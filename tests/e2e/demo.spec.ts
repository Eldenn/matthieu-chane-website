// The project demo (spec.md §2.7.1, motion.md H6 and §8, arbitration D2 to D6): the visitor
// accepts or rejects a proposed diff and can undo an accepted one. Oracles: data-state, the DOM of
// the view, document.activeElement, the status region's mutations, getAnimations(), and the
// luminance of screenshot pixels for the flash budget.
import { expect, test, type Page } from '@playwright/test'

import {
  BUTTON_LABEL,
  BUTTONS,
  STATUS,
  TOUR,
  button,
  decide,
  demo,
  demoAnimations,
  expectState,
  openDemo,
  readDemo,
  type Input,
} from './support/demo'
import { FLASH_AREA_PX, flashingPixels } from './support/flash'
import { fold, pauseMotion, runningAnimations, scrollThrough } from './support/home'

test('the prerendered HTML ships the pending state and its status sentence', async ({
  request,
}) => {
  const html = await (await request.get('/')).text()
  const root = html.match(/<div[^>]*class="demo"[^>]*>/)?.[0] ?? ''
  expect(root, 'the .demo root').not.toBe('')
  expect(root).toContain('data-state="pending"')
  expect(root).not.toContain('data-demo-ready')
  const status = html.match(/<p[^>]*role="status"[^>]*>([^<]*)<\/p>/)
  expect(status?.[1] && fold(status[1].replace(/&#x27;|&#39;/g, "'"))).toBe(STATUS.pending)
  expect(html.match(/role="status"/g)).toHaveLength(1)
})

test('the demo is a named group of native buttons, nothing points to its status', async ({
  page,
}) => {
  await openDemo(page)
  const group = page.getByRole('group', { name: "L'IA propose, l'humain valide." })
  await expect(group).toHaveCount(1)
  await expect(group).toHaveClass(/\bdemo\b/)
  expect(await group.getAttribute('aria-describedby')).toBeNull()
  // One status region in the demo, visible; no other live region in it.
  await expect(demo(page).locator('[role="status"]')).toHaveCount(1)
  await expect(demo(page).locator('[role="status"]')).toBeVisible()
  await expect(demo(page).locator('[aria-live]:not([role="status"])')).toHaveCount(0)
  // Nothing points to the status (D4), and nothing inside the demo is described by another node.
  await expect(demo(page).locator('[aria-describedby]')).toHaveCount(0)
  const describesStatus = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-describedby]')]
      .filter((el) =>
        el
          .getAttribute('aria-describedby')!
          .split(/\s+/)
          .some((id) => document.getElementById(id)?.closest('.demo [role="status"]')),
      )
      .map((el) => el.outerHTML.slice(0, 80)),
  )
  expect(describesStatus).toEqual([])
  // Native buttons with their visible text as name, no aria-label (copy.md §10).
  const buttons = await demo(page)
    .locator('button')
    .evaluateAll((els) =>
      els.map((b) => ({
        decision: b.getAttribute('data-decision'),
        type: b.getAttribute('type'),
        text: b.textContent?.trim(),
        label: b.getAttribute('aria-label'),
        pressed: b.getAttribute('aria-pressed'),
      })),
    )
  expect(buttons).toEqual(
    (['accept', 'reject', 'undo', 'reset'] as const).map((decision) => ({
      decision,
      type: 'button',
      text: BUTTON_LABEL[decision],
      label: null,
      pressed: null,
    })),
  )
})

test('the view is real content: proposed lines said by text, not by colour alone', async ({
  page,
}) => {
  await openDemo(page)
  expectState(await readDemo(page), 'pending')
  // The proposed lines are cyan and carry a "+" sign hidden from AT plus a hidden label.
  const added = demo(page).locator('.demo__added')
  await expect(added.locator('.sr-only')).toHaveText(/^Lignes proposées\s:$/)
  for (const sign of await added.locator('.demo__sign').all()) {
    await expect(sign).toHaveAttribute('aria-hidden', 'true')
  }
  const colours = await added
    .locator('code')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).color))
  expect(new Set(colours)).toEqual(new Set(['rgb(25, 227, 230)']))
  // The indentation is meaningful: kept by white-space: pre.
  const whiteSpace = await demo(page)
    .locator('code')
    .evaluateAll((els) => [...new Set(els.map((el) => getComputedStyle(el).whiteSpace))])
  expect(whiteSpace).toEqual(['pre'])
  // No <ins>/<del> as the only carrier, and the sketch is decorative.
  await expect(demo(page).locator('ins, del')).toHaveCount(0)
  await expect(demo(page).locator('.demo__sketch')).toHaveAttribute('aria-hidden', 'true')
  await expect(demo(page).locator('[role="img"]')).toHaveCount(0)
})

for (const input of ['Enter', 'Space', 'click'] as const satisfies readonly Input[]) {
  test(`every transition with ${input}: state, view, buttons and focus on the new first button`, async ({
    page,
  }) => {
    await openDemo(page)
    // Reach the demo from the previous stop, as a keyboard user would.
    await page.locator('a[href*="coreloom-uml"]').focus()
    await page.keyboard.press('Tab')
    expect((await readDemo(page)).focused).toBe('accept')

    for (const step of TOUR) {
      expect((await readDemo(page)).state, `before ${step.decision}`).toBe(step.from)
      await decide(page, step.decision, input)
      await expect(demo(page)).toHaveAttribute('data-state', step.to)
      const snapshot = await readDemo(page)
      expectState(snapshot, step.to)
      // D3: focus moved by script to the first button of the new set, never on body.
      expect(snapshot.focused, `focus after ${step.decision}`).toBe(BUTTONS[step.to][0])
      for (const decision of ['accept', 'reject', 'undo', 'reset'] as const) {
        const shown = BUTTONS[step.to].includes(decision)
        if (shown) await expect(button(page, decision)).toBeVisible()
        else await expect(button(page, decision)).toBeHidden()
      }
    }
  })
}

test('a held key takes one decision, and a hidden button decides nothing', async ({ page }) => {
  await openDemo(page)
  await button(page, 'accept').focus()
  // Playwright sends keydown with repeat: true while the key is already down (auto-repeat).
  for (let i = 0; i < 6; i++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  await expect(demo(page)).toHaveAttribute('data-state', 'accepted')
  expectState(await readDemo(page), 'accepted')
  expect((await readDemo(page)).focused).toBe('undo')
  // The transition table holds by construction: a click on a hidden button is ignored.
  for (const decision of ['accept', 'reject', 'reset'] as const) {
    await button(page, decision).evaluate((el) => (el as HTMLButtonElement).click())
    await expect(demo(page)).toHaveAttribute('data-state', 'accepted')
  }
})

test('a held Tab walks through the demo and out of it, both ways; a held Enter decides once', async ({
  page,
}) => {
  await openDemo(page)
  const where = () =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (el?.closest('.demo')) return el.dataset.decision ?? 'demo'
      return el?.closest('#contact') ? 'contact' : (el?.getAttribute('href') ?? 'other')
    })
  // Tab held from "Voir le dépôt": repeated keydowns (repeat: true) must keep moving the focus
  // (WCAG 2.1.2, no keyboard trap): Accepter, Refuser, then the first contact link.
  await page.locator('a[href*="coreloom-uml"]').focus()
  const forward: string[] = []
  for (let i = 0; i < 3; i++) {
    await page.keyboard.down('Tab')
    forward.push(await where())
  }
  await page.keyboard.up('Tab')
  expect(forward).toEqual(['accept', 'reject', 'contact'])
  // Shift+Tab held back from the contact link: Refuser, Accepter, then "Voir le dépôt".
  await page.keyboard.down('Shift')
  const backward: string[] = []
  for (let i = 0; i < 3; i++) {
    await page.keyboard.down('Tab')
    backward.push(await where())
  }
  await page.keyboard.up('Tab')
  await page.keyboard.up('Shift')
  expect(backward).toEqual(['reject', 'accept', 'https://github.com/Eldenn/coreloom-uml'])
  // Enter held on Accepter: one decision, not a walk through every state.
  await button(page, 'accept').focus()
  for (let i = 0; i < 6; i++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  await expect(demo(page)).toHaveAttribute('data-state', 'accepted')
  expect((await readDemo(page)).focused).toBe('undo')
})

test('focus never falls on body during a decision', async ({ page }) => {
  await openDemo(page)
  // Focus changes that fire events (focusin, and the state right after each focusout). Chrome's
  // focus fixup on a hidden element may fire none, so the per-step check of activeElement in
  // "every transition with …" remains the primary oracle.
  await page.evaluate(() => {
    const log: string[] = []
    ;(window as unknown as { __focus: string[] }).__focus = log
    const record = () => {
      const el = document.activeElement as HTMLElement | null
      log.push(el?.dataset.decision ?? el?.tagName.toLowerCase() ?? 'null')
    }
    document.addEventListener('focusin', record, true)
    document.addEventListener('focusout', () => queueMicrotask(record), true)
  })
  await button(page, 'accept').focus()
  for (const step of TOUR) await decide(page, step.decision, 'Enter')
  const log = await page.evaluate(() => (window as unknown as { __focus: string[] }).__focus)
  expect(log.length).toBeGreaterThan(0)
  expect(log.filter((entry) => entry === 'body' || entry === 'null')).toEqual([])
})

test('the status is not announced at load and is replaced exactly once per action', async ({
  page,
}) => {
  // Every mutation of the status region after the parser is done, from the first script on.
  await page.addInitScript(() => {
    const log: { at: number; text: string; records: number }[] = []
    ;(window as unknown as { __status: typeof log }).__status = log
    document.addEventListener('DOMContentLoaded', () => {
      const status = document.querySelector('.demo [role="status"]')
      if (!status) return
      new MutationObserver((records) =>
        log.push({
          at: performance.now(),
          text: status.textContent ?? '',
          records: records.length,
        }),
      ).observe(status, { subtree: true, childList: true, characterData: true, attributes: true })
    })
  })
  await openDemo(page)
  const read = () =>
    page.evaluate(() => {
      const w = window as unknown as { __status: { text: string; records: number }[] }
      return w.__status.splice(0)
    })
  // Hydration does not touch the region: nothing would be read at load.
  expect(await read()).toEqual([])
  await button(page, 'accept').focus()
  for (const step of TOUR) {
    await decide(page, step.decision, 'Enter')
    await expect
      .poll(async () => fold((await demo(page).locator('[role="status"]').textContent()) ?? ''))
      .toBe(STATUS[step.to])
    await page.waitForTimeout(100)
    const changes = await read()
    // One batch of mutations, straight to the new sentence: never cleared then refilled.
    expect(
      changes.map((c) => fold(c.text)),
      step.decision,
    ).toEqual([STATUS[step.to]])
  }
})

test('no request, no storage write and no timer-driven change during the decisions', async ({
  page,
}) => {
  await openDemo(page)
  // Load every lazy asset first (the footer logo is loading="lazy"): only the demo's own
  // requests may show up below.
  await scrollThrough(page)
  await demo(page).scrollIntoViewIfNeeded()
  await page.waitForLoadState('networkidle')
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  const storage = () =>
    page.evaluate(() =>
      JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]),
    )
  const before = await storage()
  await button(page, 'accept').focus()
  for (const step of TOUR) await decide(page, step.decision, 'Space')
  await page.waitForTimeout(500)
  expect(requests).toEqual([])
  expect(await storage()).toBe(before)
  // Back to pending after a reload (the state lives in the component only).
  await decide(page, 'accept', 'click')
  await page.reload()
  await expect(demo(page)).toHaveAttribute('data-state', 'pending')
})

test('20 s without input: still pending, nothing in the demo moves or changes', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await openDemo(page)
  await page.waitForTimeout(1_000) // let the panel's scroll-linked entry settle
  await page.evaluate(() => {
    const w = window as unknown as { __demoMutations: number }
    w.__demoMutations = 0
    new MutationObserver((records) => (w.__demoMutations += records.length)).observe(
      document.querySelector('.demo')!,
      { subtree: true, childList: true, characterData: true, attributes: true },
    )
  })
  await page.waitForTimeout(20_000)
  await expect(demo(page)).toHaveAttribute('data-state', 'pending')
  expect(
    await page.evaluate(() => (window as unknown as { __demoMutations: number }).__demoMutations),
  ).toBe(0)
  expect(await demoAnimations(page)).toEqual([])
})

test('decision feedback: transitions of 200 ms at most, on the demo only, none left running', async ({
  page,
}) => {
  await openDemo(page)
  await button(page, 'accept').focus()
  for (const step of TOUR) {
    await decide(page, step.decision, 'Enter')
    for (const a of await demoAnimations(page)) {
      expect(a.iterations, `${a.name} on ${a.target}`).toBe(1)
      expect(a.total, `${a.name} on ${a.target}`).toBeLessThanOrEqual(200)
    }
    // None left running: wait actively (a loaded machine delays the frames, not the rule); a
    // stuck or infinite animation still fails at the timeout.
    await expect
      .poll(() => demoAnimations(page), { message: `after ${step.decision}`, timeout: 3_000 })
      .toEqual([])
  }
  // The text of the view is fully opaque once the feedback is over.
  const faint = await demo(page)
    .locator('.demo__line, .demo__status')
    .evaluateAll((els) => els.filter((el) => Number(getComputedStyle(el).opacity) < 1).length)
  expect(faint).toBe(0)
})

test('paused: the demo stays fully usable', async ({ page }) => {
  await openDemo(page)
  await pauseMotion(page)
  await button(page, 'accept').focus()
  for (const step of TOUR) {
    await decide(page, step.decision, 'Enter')
    expectState(await readDemo(page), step.to)
  }
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('every state change is instant: no animation or transition before or after', async ({
    page,
  }) => {
    await openDemo(page)
    const declared = () =>
      demo(page).evaluate((root) =>
        [root, ...root.querySelectorAll('*')]
          .map((el) => {
            const s = getComputedStyle(el)
            const longest = Math.max(
              ...`${s.transitionDuration},${s.animationDuration}`
                .split(',')
                .map((v) => parseFloat(v) || 0),
            )
            return { el: `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`, longest }
          })
          // Coreloom's theme forces 1 ms on everything under reduce (motion.md §7): instant.
          .filter((e) => e.longest > 0.001),
      )
    // Coreloom's theme forces `transition-duration: 1ms` on every element under reduce
    // (motion.md §7), so any style change runs a 1 ms transition: instant, and ignored here.
    const moving = async () =>
      (await runningAnimations(page)).filter((a) => a.duration === null || a.duration > 1)
    expect(await declared()).toEqual([])
    expect(await moving()).toEqual([])
    await button(page, 'accept').focus()
    for (const step of TOUR) {
      await decide(page, step.decision, 'Enter')
      // Read in the same frame as the change: an instant switch is already complete.
      expectState(await readDemo(page), step.to)
      expect(await moving(), `after ${step.decision}`).toEqual([])
    }
    expect(await declared()).toEqual([])
  })
})

/**
 * Screenshot of the viewport, motion paused, once the decision feedback is over, at the same
 * scroll position as the first one: moving focus to a new button may scroll the page a few
 * pixels (scrollIntoView on focus), which is not the state change being measured. Positive
 * control: the whole demo is inside the viewport on every screenshot.
 */
async function still(page: Page, scrollY: number) {
  await expect.poll(() => demoAnimations(page)).toEqual([])
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY)
  const inside = await demo(page).evaluate((el) => {
    const r = el.getBoundingClientRect()
    return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth
  })
  expect(inside, 'the whole demo is in the screenshot').toBe(true)
  return page.screenshot({ animations: 'disabled', caret: 'hide' })
}

for (const width of [1280, 400]) {
  test(`no state change lights up more than the flash area, at ${width} px`, async ({ page }) => {
    // 1100 px high: the demo is about 725 px tall at 1280 and at 400 px (measured on 64f0d5c),
    // and once centred it must stay entirely in the viewport after the focus moves (which may
    // scroll a little) and on every screenshot (positive control in still()).
    await page.setViewportSize({ width, height: 1100 })
    await openDemo(page)
    await pauseMotion(page)
    await demo(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await button(page, 'accept').focus()
    const scrollY = await page.evaluate(() => window.scrollY)
    let previous = await still(page, scrollY)
    const areas: Record<string, number> = {}
    for (const step of TOUR) {
      await decide(page, step.decision, 'Enter')
      await expect(demo(page)).toHaveAttribute('data-state', step.to)
      const next = await still(page, scrollY)
      areas[`${step.from} → ${step.to}`] = flashingPixels(previous, next)
      previous = next
    }
    test.info().annotations.push({ type: 'flash area (px²)', description: JSON.stringify(areas) })
    for (const [change, area] of Object.entries(areas)) {
      // Positive control: every change repaints at least the status sentence (about 5,000 px²
      // measured), so two identical screenshots (change not rendered, demo off screen) or a
      // focus ring alone cannot pass.
      expect(area, `${change}: ${area} px² changed`).toBeGreaterThan(1_000)
      expect(area, `${change}: ${area} px²`).toBeLessThan(FLASH_AREA_PX)
    }
  })
}

test('no background changes and nothing below the panel moves between states', async ({ page }) => {
  await openDemo(page)
  const read = () =>
    page.evaluate(() => {
      const panel = document.querySelector('.project__panel')!
      const backgrounds = [panel, ...panel.querySelectorAll('*')].map((el) => {
        const s = getComputedStyle(el)
        return `${s.backgroundColor} ${el instanceof SVGGeometryElement ? s.fill : ''}`
      })
      const box = panel.getBoundingClientRect()
      return {
        signal: backgrounds.filter((b) => b.includes('rgb(247, 230, 0)')),
        backgrounds: [...new Set(backgrounds)].sort(),
        panelHeight: Math.round(box.height),
        contactTop: Math.round(
          document.querySelector('#contact')!.getBoundingClientRect().top + scrollY,
        ),
      }
    })
  const first = await read()
  expect(first.signal).toEqual([])
  await button(page, 'accept').focus()
  for (const step of TOUR) {
    await decide(page, step.decision, 'Enter')
    // Read the settled state, once the decision feedback is over (active wait, load-proof).
    await expect.poll(() => demoAnimations(page), { timeout: 3_000 }).toEqual([])
    const now = await read()
    expect(now.signal, step.to).toEqual([])
    // The same set of backgrounds and fills in every state: none switches on or off.
    expect(now.backgrounds, step.to).toEqual(first.backgrounds)
    expect({ panelHeight: now.panelHeight, contactTop: now.contactTop }, step.to).toEqual({
      panelHeight: first.panelHeight,
      contactTop: first.contactTop,
    })
  }
})

for (const width of [360, 400]) {
  test(`at ${width} px the two pending buttons share one row and the view fits`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 })
    await openDemo(page)
    // Both boxes in the same frame: the page may still be scrolling (smooth scroll).
    const [accept, reject] = await page.evaluate(() =>
      (['accept', 'reject'] as const).map((d) => {
        const r = document
          .querySelector(`.demo button[data-decision="${d}"]`)!
          .getBoundingClientRect()
        return { y: Math.round(r.top), width: r.width, height: r.height }
      }),
    )
    expect(accept!.y).toBe(reject!.y)
    for (const box of [accept!, reject!]) {
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
    // No code line is cut or scrolls inside the block.
    const overflowing = await demo(page)
      .locator('.demo__code')
      .evaluate((el) => el.scrollWidth > el.clientWidth + 0.5)
    expect(overflowing).toBe(false)
  })
}
