// Shared helpers for the first-visit boot log B1 (motion.md §3.1, ticket #6). The oracle is the
// test hook of arbitration D8: data-boot="playing|done|skipped" on <html>, the "mc:boot"
// CustomEvent on document (phase start|line|progress|end, `at` = performance.now()), one element
// per line with data-boot-line and data-source, and the step state on <html>
// (data-boot-steps, data-boot-progress). A recorder
// installed before the first page script logs all of it, frame by frame.
import { expect, type Page } from '@playwright/test'

import { BRAND_FONTS } from './home'

/** The empty state of a first visit: no `mc-boot`, no `mc-motion` (playwright.config.ts sets `seen`). */
export const FIRST_VISIT = { cookies: [], origins: [] }

/** D2: everything (cartouche gone, L5 ended) by the first paint + 1500 ms. */
export const BOOT_CAP_MS = 1500
/** D3: the exit starts no earlier than 800 ms after the first paint (reading floor). */
export const BOOT_FLOOR_MS = 800
/** D1: the cartouche is at most 360 × 220 px. */
export const CARTOUCHE_MAX = { width: 360, height: 220, area: 79_200 }
/** The sources of D8. */
export const BOOT_SOURCES = [
  'build.date',
  'build.commit',
  'streaks.count',
  'nav.responseEnd',
  'logo.decode',
  'fonts.loaded',
  'hydration',
] as const
/** L5 (motion.md §3): the CTA and the live HUD block, chained after the cartouche (D3). */
export const L5_SELECTORS = ['.hero__cta', '.hero__hud']

export interface BootMark {
  at: number
  name: string
  value: string | null
  /** localStorage['mc-boot'] when the mark was taken (null if absent or storage throws). */
  seen: string | null
}

export interface BootEvent {
  /** performance.now() when the recorder received it. */
  received: number
  at: number
  phase: string
  id?: string
  value?: number
  source?: string
  reason?: string
  /** Brand families with a loaded FontFace when the event arrived. */
  families: number
}

export interface BootLine {
  id: string
  source: string
  text: string
  /** Viewport top of the line, px: the visual order (CSS `order` differs from the DOM order). */
  top: number
  /** Only partly inside the box that clips the lines (lines outside it are not listed). */
  cut: boolean
}

export interface BootFrame {
  at: number
  boot: string | null
  /** The cartouche is painted (connected, has a box, not hidden, not fully clipped). */
  visible: boolean
  /** Every L5 element at its rest: opacity 1, no transform. */
  l5Final: boolean
  overflow: number
  /** The visible lines, only on frames where they changed. */
  lines?: BootLine[]
}

export interface BootRecord {
  marks: BootMark[]
  events: BootEvent[]
  frames: BootFrame[]
  inputs: { at: number; type: string }[]
  animations: { at: number; type: string; name: string; target: string }[]
  /** performance.now() when our own decode() of the hero logo resolved. */
  logoDecoded: number | null
  /** performance.now() of each `loadingdone` of document.fonts. */
  fontsDone: number[]
  /** The first frame where the hero logo exists. */
  firstFrame: {
    at: number
    boot: string | null
    visible: boolean
    /** Hero elements not at rest at that frame (class names). */
    notAtRest: string[]
  } | null
}

/**
 * Records the boot log from the first page script on. Also exposes, in the page,
 * `__bootCartouche()` (the cartouche: the `[data-boot-log]` container) and
 * `__bootText(el)` (a line's text, with the strings of its ::before and ::after, in case values
 * are drawn by CSS from custom properties on <html>, D6).
 */
export async function recordBoot(page: Page) {
  await page.addInitScript(
    ({ brandFonts, l5 }) => {
      const store = {
        marks: [] as unknown[],
        events: [] as unknown[],
        frames: [] as unknown[],
        inputs: [] as unknown[],
        animations: [] as unknown[],
        logoDecoded: null as number | null,
        fontsDone: [] as number[],
        firstFrame: null as unknown,
      }
      const w = window as unknown as Record<string, unknown>
      w.__boot = store

      /** The generated content of a pseudo-element: its strings, and its counters resolved. */
      const pseudo = (el: Element, which: string) => {
        const content = getComputedStyle(el, which).content
        if (!content || content === 'none' || content === 'normal') return ''
        // A counter's value is the one the element resets it to (counter-reset: name value).
        const resets = new Map<string, string>()
        const reset = getComputedStyle(el).counterReset.split(/\s+/)
        for (let i = 0; i < reset.length; i++) {
          if (/^-?\d+$/.test(reset[i + 1] ?? '')) resets.set(reset[i]!, reset[++i]!)
        }
        return [...content.matchAll(/"((?:[^"\\]|\\.)*)"|counter\(\s*([\w-]+)[^)]*\)/g)]
          .map((m) =>
            m[2] ? (resets.get(m[2]) ?? `counter(${m[2]})`) : m[1]!.replace(/\\(.)/g, '$1'),
          )
          .join('')
      }
      /** A line's text as painted: text nodes and the generated content of every element in it. */
      const text = (el: Element): string =>
        pseudo(el, '::before') +
        [...el.childNodes]
          .map((n) => (n.nodeType === 1 ? text(n as Element) : (n.textContent ?? '')))
          .join('') +
        pseudo(el, '::after')
      /** The cartouche: the prerendered container that carries data-boot-log. */
      const cartouche = () => document.querySelector('[data-boot-log]')
      const painted = (el: Element | null) => {
        if (!el || !el.isConnected) return false
        const r = el.getBoundingClientRect()
        if (r.width * r.height === 0) return false
        const options = {
          checkOpacity: true,
          checkVisibilityCSS: true,
          opacityProperty: true,
          visibilityProperty: true,
        }
        if (!el.checkVisibility(options)) return false
        return !/\b100%/.test(getComputedStyle(el).clipPath)
      }
      const atRest = (el: Element) => {
        const s = getComputedStyle(el)
        return (
          Number(s.opacity) === 1 &&
          (s.transform === 'none' || s.transform === 'matrix(1, 0, 0, 1, 0, 0)')
        )
      }
      const families = () =>
        new Set(
          [...document.fonts]
            .filter((f) => f.status === 'loaded')
            .map((f) => f.family.replace(/["']/g, ''))
            .filter((f) => brandFonts.includes(f)),
        ).size
      const seen = () => {
        try {
          return localStorage.getItem('mc-boot')
        } catch {
          return null
        }
      }
      w.__bootCartouche = cartouche
      w.__bootText = text
      w.__bootPainted = painted
      w.__bootShown = () => painted(cartouche())

      new MutationObserver((records) => {
        for (const record of records) {
          if (record.target !== document.documentElement || !record.attributeName) continue
          store.marks.push({
            at: performance.now(),
            name: record.attributeName,
            value: document.documentElement.getAttribute(record.attributeName),
            seen: seen(),
          })
        }
      }).observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ['data-boot', 'data-intro', 'data-motion-ready', 'data-motion'],
      })

      document.addEventListener(
        'mc:boot',
        (event) => {
          const d = ((event as CustomEvent).detail ?? {}) as Record<string, unknown>
          store.events.push({
            received: performance.now(),
            at: Number(d.at),
            phase: String(d.phase),
            ...(d.id === undefined ? {} : { id: String(d.id) }),
            ...(d.value === undefined ? {} : { value: Number(d.value) }),
            ...(d.source === undefined ? {} : { source: String(d.source) }),
            ...(d.reason === undefined ? {} : { reason: String(d.reason) }),
            families: families(),
          })
        },
        true,
      )
      for (const type of ['keydown', 'pointerdown', 'wheel', 'touchmove']) {
        window.addEventListener(type, () => store.inputs.push({ at: performance.now(), type }), {
          capture: true,
          passive: true,
        })
      }
      for (const type of ['animationstart', 'animationend', 'animationcancel']) {
        document.addEventListener(
          type,
          (event) => {
            const e = event as AnimationEvent
            const target = e.target as Element
            if (!target.closest?.('.hero')) return
            store.animations.push({
              at: performance.now(),
              type,
              name: e.animationName,
              target: `${target.getAttribute('class') ?? target.tagName}${e.pseudoElement}`,
            })
          },
          true,
        )
      }
      document.fonts?.addEventListener('loadingdone', () => store.fontsDone.push(performance.now()))
      document.addEventListener('DOMContentLoaded', () => {
        const logo = document.querySelector<HTMLImageElement>('h1 img')
        logo?.decode().then(
          () => (store.logoDecoded = performance.now()),
          () => {},
        )
      })

      let lastLines = ''
      const tick = () => {
        const root = document.documentElement
        const box = cartouche()
        const visible = painted(box)
        const l5Final = l5.every((selector) => {
          const el = document.querySelector(selector)
          return el !== null && atRest(el)
        })
        /**
         * The visible box of the lines: the cartouche's box intersected, on both axes, with every
         * ancestor between the line and the cartouche that clips (overflow not visible). A line
         * wrapped out to the right (column-reverse wrap) is outside it, not shown.
         */
        const clipOf = (el: Element, box: Element) => {
          const b = box.getBoundingClientRect()
          let left = b.left
          let top = b.top
          let right = b.right
          let bottom = b.bottom
          for (let p = el.parentElement; p && p !== box; p = p.parentElement) {
            const s = getComputedStyle(p)
            if (s.overflowX === 'visible' && s.overflowY === 'visible') continue
            const r = p.getBoundingClientRect()
            left = Math.max(left, r.left)
            top = Math.max(top, r.top)
            right = Math.min(right, r.right)
            bottom = Math.min(bottom, r.bottom)
          }
          return { left, top, right, bottom }
        }
        // A line counts as shown when it is painted and inside its clip box at least in part;
        // `cut` marks one only partly inside (the "whole lines" rule, motion.md §3.1).
        const lines =
          visible && box
            ? [...document.querySelectorAll('[data-boot-line]')]
                .filter((el) => painted(el))
                .map((el) => {
                  const r = el.getBoundingClientRect()
                  const c = clipOf(el, box)
                  const tol = 0.5
                  const inside =
                    r.top >= c.top - tol &&
                    r.bottom <= c.bottom + tol &&
                    r.left >= c.left - tol &&
                    r.right <= c.right + tol
                  const outside =
                    r.bottom <= c.top + tol ||
                    r.top >= c.bottom - tol ||
                    r.right <= c.left + tol ||
                    r.left >= c.right - tol
                  return {
                    id: el.getAttribute('data-boot-line') ?? '',
                    source: el.getAttribute('data-source') ?? '',
                    text: text(el)
                      .replace(/[\u00a0\u202f]/g, ' ')
                      .replace(/\s+/g, ' ')
                      .trim(),
                    top: Math.round(r.top),
                    cut: !inside && !outside,
                    outside,
                  }
                })
                .filter((line) => !line.outside)
                .map(({ outside: _, ...line }) => line)
            : []
        const serial = JSON.stringify(lines)
        const frame: Record<string, unknown> = {
          at: performance.now(),
          boot: root?.getAttribute('data-boot') ?? null,
          visible,
          l5Final,
          overflow: root ? root.scrollWidth - root.clientWidth : 0,
        }
        if (serial !== lastLines) {
          frame.lines = lines
          lastLines = serial
        }
        store.frames.push(frame)
        // The first frame after the first paint (its paint entry exists): under a slow CPU a
        // frame callback can run before anything is painted, and that frame is nobody's.
        if (
          !store.firstFrame &&
          document.querySelector('h1 img') &&
          performance.getEntriesByType('paint').length > 0
        ) {
          store.firstFrame = {
            at: performance.now(),
            boot: root.getAttribute('data-boot'),
            visible,
            notAtRest: [...document.querySelectorAll('h1 img, .hero__role, .hero__body > *')]
              .filter((el) => !atRest(el) || getComputedStyle(el).clipPath !== 'none')
              .map((el) => el.getAttribute('class') ?? el.tagName),
          }
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    },
    { brandFonts: BRAND_FONTS, l5: L5_SELECTORS },
  )
}

export function readBoot(page: Page): Promise<BootRecord> {
  return page.evaluate(() => (window as unknown as { __boot: BootRecord }).__boot)
}

/** The first paint (D2's t0), from the paint timing entries: first-paint, else first-contentful-paint. */
export function firstPaint(page: Page): Promise<number> {
  return page.evaluate(() => {
    const entries = performance.getEntriesByType('paint')
    const fp =
      entries.find((e) => e.name === 'first-paint') ??
      entries.find((e) => e.name === 'first-contentful-paint')
    return fp ? fp.startTime : Number.NaN
  })
}

/** Waits until the boot log has played and left, and the load sequence has ended. */
export async function waitBootEnd(page: Page, timeout = 10_000) {
  await expect(page.locator('html')).toHaveAttribute('data-boot', /^(done|skipped)$/, { timeout })
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout })
}

/** Whether the cartouche is painted now. */
export function cartoucheShown(page: Page): Promise<boolean> {
  return page.evaluate(() => (window as unknown as { __bootShown: () => boolean }).__bootShown())
}

/** Waits for the boot log to be on screen. */
export async function waitBootPlaying(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'playing', { timeout: 5_000 })
  await expect.poll(() => cartoucheShown(page), { timeout: 2_000 }).toBe(true)
}

/**
 * The end of everything (D2): the first frame from which, to the last recorded frame, the
 * cartouche is gone and L5 is at rest.
 */
export function endFrame(frames: BootFrame[]): BootFrame | undefined {
  let end: BootFrame | undefined
  for (const frame of frames) {
    if (frame.visible || !frame.l5Final) end = undefined
    else end ??= frame
  }
  return end
}

/** The last visible text of each line, by line id, and every text it showed. */
export function lineHistory(frames: BootFrame[]) {
  const history = new Map<string, { source: string; texts: string[] }>()
  for (const frame of frames) {
    for (const line of frame.lines ?? []) {
      const entry = history.get(line.id) ?? { source: line.source, texts: [] }
      if (entry.texts.at(-1) !== line.text) entry.texts.push(line.text)
      history.set(line.id, entry)
    }
  }
  return history
}

/** The cartouche's box, in CSS px, or null when there is none. */
export function cartoucheBox(page: Page) {
  return page.evaluate(() => {
    const el = (window as unknown as { __bootCartouche: () => Element | null }).__bootCartouche()
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  })
}

export interface SegmentState {
  step: string
  /** Filled: background --signal (motion.md §3.1, "done"). */
  filled: boolean
  /** Outlined and empty: a border or outline, no --signal fill ("to do"). */
  outlined: boolean
}

/**
 * Snapshots the step bar's segments (`[data-step]`) at the boot log's `end` event, before the
 * cartouche leaves: what the visitor saw last. Read back with readSegmentsAtEnd().
 */
export async function recordSegmentsAtEnd(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>
    document.addEventListener(
      'mc:boot',
      (event) => {
        if ((event as CustomEvent).detail?.phase !== 'end') return
        w.__segments = [...document.querySelectorAll('[data-step]')].map((el) => {
          const s = getComputedStyle(el)
          const signal = 'rgb(247, 230, 0)'
          const filled = s.backgroundColor === signal
          const edge =
            (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none') ||
            (parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none')
          return { step: el.getAttribute('data-step') ?? '', filled, outlined: edge && !filled }
        })
      },
      true,
    )
  })
}

export function readSegmentsAtEnd(page: Page): Promise<SegmentState[] | undefined> {
  return page.evaluate(() => (window as unknown as { __segments?: SegmentState[] }).__segments)
}

/**
 * The visual order rule of the lines (motion.md §3.1, designer decision 1): B-1 then B-2 on top,
 * then the measured lines by the time they show, the oldest on top; B-5 (no time) ranks at its
 * first value. `firstValueAt` gives that instant for a line without a time in its text.
 * Returns the violations found on one frame (empty when the order holds).
 */
export function orderViolations(lines: BootLine[], firstValueAt: (id: string) => number): string[] {
  const visual = [...lines].sort((a, b) => a.top - b.top)
  const ids = visual.map((l) => l.id)
  const out: string[] = []
  const head = ids.filter((id) => id === 'B-1' || id === 'B-2')
  if (ids.slice(0, head.length).join(' ') !== head.join(' ') || head[0] === 'B-2') {
    out.push(`build lines not on top: ${ids.join(' ')}`)
  }
  const measured = visual.filter((l) => l.id !== 'B-1' && l.id !== 'B-2')
  const key = (l: BootLine) => {
    const time = l.text.match(/(\d+)\s*ms\b/)
    return time ? Number(time[1]) : firstValueAt(l.id)
  }
  for (let i = 1; i < measured.length; i++) {
    // 2 ms: a time is rounded to the ms, the recorder's instant of B-5 is not.
    if (key(measured[i - 1]!) > key(measured[i]!) + 2) {
      out.push(
        `${measured[i - 1]!.id} (${key(measured[i - 1]!)}) above ${measured[i]!.id} (${key(measured[i]!)})`,
      )
    }
  }
  return out
}
