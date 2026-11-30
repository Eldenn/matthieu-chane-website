// Smoothness measurement, not a test: run with `E2E_MEASURE=1 pnpm test:e2e` (never in CI).
// Same method as docs/test-plans/home.md §P2: 10 s idle on the hero, then a scripted wheel scroll
// (300 px steps every 100 ms, down then up), at CPU ×1 and ×4. Two passes per rate: one with a
// requestAnimationFrame probe for frame intervals, one without it for the layout and style
// counts (the probe itself costs one style recalculation per frame).
// Results: printed, and written to $E2E_MEASURE_OUT (JSON) when set.
import { writeFileSync } from 'node:fs'

import { expect, test, type CDPSession, type Page } from '@playwright/test'

const METRICS = ['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration']

type Metrics = Record<string, number>

async function metrics(cdp: CDPSession): Promise<Metrics> {
  const { metrics: list } = await cdp.send('Performance.getMetrics')
  return Object.fromEntries(
    list.filter((m) => METRICS.includes(m.name)).map((m) => [m.name, m.value]),
  )
}

function delta(a: Metrics, b: Metrics): Metrics {
  return Object.fromEntries(
    Object.keys(b).map((k) => [k, Math.round(((b[k] ?? 0) - (a[k] ?? 0)) * 1000) / 1000]),
  )
}

interface Probe {
  loaf: { start: number; duration: number }[]
  longtask: { start: number; duration: number }[]
  shifts: { start: number; value: number; input: boolean }[]
  frames: [number, number][]
  glitches: number[]
}

function frameStats(frames: [number, number][], from: number, to: number) {
  const d = frames.filter(([t]) => t >= from && t < to).map(([, dt]) => dt)
  const sorted = [...d].sort((a, b) => a - b)
  const budget = 1000 / 60
  const round = (v: number | undefined) => (v === undefined ? null : Math.round(v * 100) / 100)
  return {
    frames: d.length,
    meanMs: round(d.length ? d.reduce((s, v) => s + v, 0) / d.length : undefined),
    p95Ms: round(sorted[Math.min(sorted.length - 1, Math.floor(0.95 * sorted.length))]),
    maxMs: round(sorted[sorted.length - 1]),
    // An interval above 1.5 budgets means at least one missed vsync.
    longFrames: d.filter((v) => v > budget * 1.5).length,
    droppedFrames: d.reduce((s, v) => s + Math.max(0, Math.round(v / budget) - 1), 0),
  }
}

async function measure(page: Page, throttle: number, withRaf: boolean) {
  await page.addInitScript((raf: boolean) => {
    const probe: Probe = { loaf: [], longtask: [], shifts: [], frames: [], glitches: [] }
    ;(window as unknown as { __perf: Probe }).__perf = probe
    document.addEventListener('mc:glitch', () => probe.glitches.push(performance.now()))
    const observe = (type: string, push: (e: PerformanceEntry) => void) => {
      try {
        new PerformanceObserver((list) => list.getEntries().forEach(push)).observe({
          type,
          buffered: true,
        })
      } catch {
        // entry type not supported
      }
    }
    observe('long-animation-frame', (e) =>
      probe.loaf.push({ start: e.startTime, duration: e.duration }),
    )
    observe('longtask', (e) => probe.longtask.push({ start: e.startTime, duration: e.duration }))
    observe('layout-shift', (e) => {
      const shift = e as PerformanceEntry & { value: number; hadRecentInput: boolean }
      probe.shifts.push({ start: e.startTime, value: shift.value, input: shift.hadRecentInput })
    })
    if (raf) {
      let last = 0
      const tick = (t: number) => {
        if (last) probe.frames.push([t, t - last])
        last = t
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  }, withRaf)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'done', { timeout: 20_000 })
  await page.waitForTimeout(1_000)

  const now = () => page.evaluate(() => performance.now())
  const t0 = await now()
  const m0 = await metrics(cdp)
  await page.waitForTimeout(10_000)
  const m1 = await metrics(cdp)
  const t1 = await now()

  const height = await page.locator('#app-site .os-window__body').evaluate((el) => el.scrollHeight)
  const steps = Math.ceil(height / 300)
  await page.mouse.move(640, 400)
  for (const dy of [300, -300]) {
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(0, dy)
      await page.waitForTimeout(100)
    }
  }
  await page.waitForTimeout(500)
  const m2 = await metrics(cdp)
  const t2 = await now()

  const p = await page.evaluate(() => (window as unknown as { __perf: Probe }).__perf)
  const within = <T extends { start: number }>(list: T[], from: number, to: number) =>
    list.filter((e) => e.start >= from && e.start < to)
  const round1 = (v: number) => Math.round(v / 100) / 10
  return {
    cpuThrottling: throttle,
    rafProbe: withRaf,
    pageHeight: height,
    idle: {
      seconds: round1(t1 - t0),
      cdpDelta: delta(m0, m1),
      ...(withRaf ? { rAF: frameStats(p.frames, t0, t1) } : {}),
      longAnimationFrames: within(p.loaf, t0, t1).length,
      longTasks: within(p.longtask, t0, t1).length,
      glitches: p.glitches.filter((t) => t >= t0 && t < t1).length,
    },
    scroll: {
      seconds: round1(t2 - t1),
      wheelSteps: steps * 2,
      cdpDelta: delta(m1, m2),
      ...(withRaf ? { rAF: frameStats(p.frames, t1, t2) } : {}),
      longAnimationFrames: within(p.loaf, t1, t2).length,
      longAnimationFramesMaxMs: Math.max(0, ...within(p.loaf, t1, t2).map((e) => e.duration)),
      longTasks: within(p.longtask, t1, t2).length,
    },
    wholeSession: {
      cls:
        Math.round(p.shifts.filter((s) => !s.input).reduce((s, e) => s + e.value, 0) * 1e4) / 1e4,
      layoutShifts: p.shifts.length,
      longAnimationFrames: p.loaf.length,
    },
  }
}

const results: unknown[] = []

for (const throttle of [1, 4]) {
  for (const withRaf of [true, false]) {
    test(`smoothness, CPU ×${throttle}, ${withRaf ? 'with' : 'without'} rAF probe`, async ({
      page,
    }) => {
      test.setTimeout(120_000)
      const result = await measure(page, throttle, withRaf)
      results.push(result)
      console.log(JSON.stringify(result, null, 2))
    })
  }
}

test.afterAll(() => {
  if (process.env.E2E_MEASURE_OUT)
    writeFileSync(process.env.E2E_MEASURE_OUT, JSON.stringify(results, null, 2))
})
