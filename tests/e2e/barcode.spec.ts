// The hero's data streaks (motion.md §2 "Data streaks", §8, §10; arbitration D9): the pure
// generator in src/lib/git-activity.ts, the git reading (shallow clone refused), and the page:
// the hero draws the commits of the build, the colophon says how many, the fallback is the BRAND
// recipe with no Stries row. Valid with and without a git history (CI uses fetch-depth: 0).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test } from '@playwright/test'

import {
  GIT_LOG_ARGS,
  MAX_COMMITS,
  MIN_COMMITS,
  groupPeriod,
  parseActivity,
  parseHashes,
  parseShortstatLog,
  readGitActivity,
  readGitHashes,
  streakCommits,
  streakPattern,
} from '../../src/lib/git-activity'
import { fold, openHome } from './support/home'

/** Deterministic pseudo-random numbers (mulberry32), so every run checks the same cases. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 200 line-count lists from 9 to 40 commits, from 0 to 20 000 lines each, log-distributed. */
function samples(): number[][] {
  const next = random(20261129)
  return Array.from({ length: 200 }, () =>
    Array.from({ length: 9 + Math.floor(next() * 32) }, () => Math.floor(20_000 ** next()) - 1),
  )
}

/** The [start, end) px of every coloured stop of a gradient made by the generator. */
function bars(gradient: string, colour: string): [number, number][] {
  return [...gradient.matchAll(/(var\([^)]*\)|transparent) (\d+)px (\d+)px/g)]
    .filter((m) => m[1] === colour)
    .map((m) => [Number(m[2]), Number(m[3])])
}

const git = (cwd: string) => (args: readonly string[]) =>
  execFileSync('git', [...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

test.describe('generator (pure, no page)', () => {
  test('group period: 40 + round(2 × log2(clamp(lines, 1, 4096))), an integer in [40, 64]', () => {
    expect([0, 1, 2, 19, 100, 4096, 6000, 1e9].map(groupPeriod)).toEqual([
      40, 40, 42, 48, 53, 64, 64, 64,
    ])
    for (let lines = 0; lines <= 5000; lines++) {
      const p = groupPeriod(lines)
      expect(Number.isInteger(p) && p >= 40 && p <= 64, `${lines} → ${p}`).toBe(true)
    }
  })

  test('fewer than 9 commits, or no data, gives null (the BRAND recipe)', () => {
    expect(MIN_COMMITS).toBe(9)
    expect(MAX_COMMITS).toBe(24)
    expect(streakPattern(null)).toBeNull()
    expect(streakPattern([])).toBeNull()
    expect(streakPattern([5, 5, 5, 5, 5, 5, 5, 5])).toBeNull()
    expect(streakPattern([5, 5, 5, 5, 5, 5, 5, 5, 5])).not.toBeNull()
  })

  test('same line counts, same output; the recipe geometry, only the periods vary', () => {
    for (const lines of samples()) {
      const pattern = streakPattern(lines)!
      expect(streakPattern([...lines])).toEqual(pattern)
      const used = lines.slice(0, MAX_COMMITS)
      const periods = used.map(groupPeriod)
      const width = periods.reduce((s, p) => s + p, 0)
      expect(pattern.commits).toBe(used.length)
      expect(pattern.period).toBe(width)
      expect(width).toBeGreaterThanOrEqual(360)
      expect(width).toBeLessThanOrEqual(1536)
      expect(pattern.feedDuration).toBe(Math.round((width * 9000) / 44))
      // Group i starts at x_i = Σ P_j (j < i), newest on the left: ink 9 px at 0, magenta
      // 4 px at 13, cyan 2 px at 31, all integers.
      const starts = periods.map((_, i) => periods.slice(0, i).reduce((s, p) => s + p, 0))
      expect(bars(pattern.bars, 'var(--streak-ink)')).toEqual(starts.map((x) => [x, x + 9]))
      expect(bars(pattern.magenta, 'var(--magenta)')).toEqual(starts.map((x) => [x + 13, x + 17]))
      expect(bars(pattern.cyan, 'var(--cyan)')).toEqual(starts.map((x) => [x + 31, x + 33]))
      // The transparent stops close each tile exactly at W.
      for (const gradient of [pattern.bars, pattern.magenta, pattern.cyan]) {
        expect(
          gradient.endsWith(
            `transparent ${bars(gradient, 'transparent').at(-1)![0]}px ${width}px)`,
          ),
        ).toBe(true)
      }
      // Nothing else than px stops goes in (no date, no author): each image is a list of stops.
      const stop = String.raw`(?:var\(--[a-z-]+\)|transparent) \d+px \d+px`
      for (const gradient of [pattern.bars, pattern.magenta, pattern.cyan]) {
        expect(gradient).toMatch(new RegExp(`^linear-gradient\\(90deg, ${stop}(?:, ${stop})*\\)$`))
      }
    }
  })

  test('flash budget: a 6 px magenta slip touches at most 10 stripes in a 360 px block', () => {
    // motion.md §8: a stripe takes part when its start lies in an open interval of 376 px
    // (360 + w + 2d with w = 4, d = 6); 10 stripes × 8 px × 1000 px = 80 000 px² < 87 296.
    const worst = (starts: number[], width: number) => {
      let max = 0
      // Three tiles cover every window position of a 360 px block.
      const all = [0, 1, 2].flatMap((k) => starts.map((x) => x + k * width))
      for (const from of all)
        max = Math.max(max, all.filter((x) => x >= from && x <= from + 375).length)
      return max
    }
    for (const lines of [...samples(), Array(24).fill(0), Array(24).fill(1)]) {
      const pattern = streakPattern(lines)!
      const starts = bars(pattern.magenta, 'var(--magenta)').map(([x]) => x)
      expect(worst(starts, pattern.period), lines.join(',')).toBeLessThanOrEqual(10)
    }
  })

  test('git output and the BUILD_ACTIVITY form are read back exactly', () => {
    const log = [
      '',
      '\n 3 files changed, 71 insertions(+), 2 deletions(-)\n',
      '\n 1 file changed, 1 insertion(+)\n',
      '\n 1 file changed, 4 deletions(-)\n',
      '\n', // a commit without text changes (binary only, or empty)
    ].join('\x1e')
    expect(parseShortstatLog(log)).toEqual([73, 1, 4, 0])
    expect(parseActivity('71,31,8')).toEqual([71, 31, 8])
    expect(parseActivity(' 1,2 ')).toEqual([1, 2])
    for (const bad of [undefined, '', ' ', 'a,b', '1,,2', '-1,2', '1.5']) {
      expect(parseActivity(bad), String(bad)).toBeNull()
    }
    expect(parseActivity(Array(30).fill(3).join(','))).toHaveLength(MAX_COMMITS)
  })

  test('the commits are named only by hashes that cover every group drawn', () => {
    expect(parseHashes('9cf64e4,bd6433f')).toEqual(['9cf64e4', 'bd6433f'])
    expect(parseHashes('9cf64e4\nbd6433f0aa\n')).toEqual(['9cf64e4', 'bd6433f'])
    for (const bad of [undefined, '', 'xyz1234', '9cf64e', '9CF64E4']) {
      expect(parseHashes(bad), String(bad)).toBeNull()
    }
    expect(readGitHashes(() => 'true')).toBeNull()
    const lines = [5, 6, 7, 8, 9, 10, 11, 12, 13]
    const hashes = lines.map((_, index) => `abcdef${index}`)
    expect(streakCommits(lines, hashes)).toEqual(
      lines.map((changed, index) => ({ hash: hashes[index], lines: changed })),
    )
    // The recipe, no hashes, or fewer hashes than groups: no group is named.
    expect(streakCommits(lines.slice(1), hashes)).toBeNull()
    expect(streakCommits(lines, null)).toBeNull()
    expect(streakCommits(lines, hashes.slice(1))).toBeNull()
  })

  test('readGitActivity: null for a shallow clone or a failing git, the counts otherwise', () => {
    const shallow = (args: readonly string[]) => (args[0] === 'rev-parse' ? 'true\n' : '')
    expect(readGitActivity(shallow)).toBeNull()
    expect(
      readGitActivity(() => {
        throw new Error('not a git repository')
      }),
    ).toBeNull()
    const full = (args: readonly string[]) =>
      args[0] === 'rev-parse' ? 'false\n' : '\x1e\n 1 file changed, 2 insertions(+)\n'
    expect(readGitActivity(full)).toEqual([2])
  })

  test('on this repository: a shallow clone gives null, the full history one count per commit', () => {
    const repo = process.cwd()
    const sourceIsShallow = git(repo)(['rev-parse', '--is-shallow-repository']).trim() === 'true'
    // os.tmpdir() honours TMPDIR (team convention: the scratch directory).
    const dir = mkdtempSync(join(tmpdir(), 'qa-barcode-'))
    try {
      execFileSync('git', [
        'clone',
        '--quiet',
        '--depth',
        '1',
        `file://${repo}`,
        join(dir, 'shallow'),
      ])
      expect(readGitActivity(git(join(dir, 'shallow')))).toBeNull()
      if (sourceIsShallow) {
        // CI without fetch-depth: 0: the build must draw the recipe, which the page test checks.
        expect(readGitActivity(git(repo))).toBeNull()
      } else {
        // An independent count of the same history: the newest non-merge commits, 24 at most.
        const commits = Number(git(repo)(['rev-list', '--no-merges', '--count', 'HEAD']).trim())
        const counts = readGitActivity(git(repo))!
        expect(counts).toHaveLength(Math.min(MAX_COMMITS, commits))
        expect(counts.every((n) => Number.isInteger(n) && n >= 0)).toBe(true)
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

/**
 * The activity the build should have drawn, by the build's own rule (vite.config.ts):
 * BUILD_ACTIVITY when it is set and not blank (the web server builds with this same environment;
 * malformed gives null), otherwise git at the commit shown in the HUD, or at HEAD when the build
 * left the commit out (dirty tree: HEAD is the build's history in CI and in a normal run, which
 * builds right before testing). Blank or absent BUILD_ACTIVITY both mean "ask git".
 */
function expectedActivity(commit: string | undefined): number[] | null {
  const fromEnv = process.env.BUILD_ACTIVITY?.trim()
  if (fromEnv) return parseActivity(fromEnv)
  const run = git(process.cwd())
  return readGitActivity((args) =>
    run(args[0] === 'log' && commit ? [...GIT_LOG_ARGS.slice(0, -1), commit] : args),
  )
}

test('the hero draws the build’s commits and the colophon says how many, or neither', async ({
  page,
}) => {
  await openHome(page)
  const hud = fold((await page.locator('.hero__hud').textContent()) ?? '')
  const commit = hud.match(/COMMIT ([0-9a-f]{7})\b/)?.[1]
  const pattern = streakPattern(expectedActivity(commit))
  const hero = page.locator('.hero .streaks')
  const contact = page.locator('#contact .streaks')
  await expect(hero).toHaveAttribute('aria-hidden', 'true')
  // Contact always keeps the recipe.
  await expect(contact).not.toHaveClass(/streaks--data/)
  expect(await contact.getAttribute('style')).toBeNull()
  const row = page
    .locator('#colophon .colophon__row')
    .filter({ has: page.locator('dt', { hasText: /^Stries$/ }) })
  const style = (name: string) =>
    hero.evaluate((el, n) => el.style.getPropertyValue(n).trim(), name)

  if (pattern === null) {
    test.info().annotations.push({ type: 'barcode', description: 'no data: BRAND recipe' })
    await expect(hero).not.toHaveClass(/streaks--data/)
    expect(await hero.getAttribute('style')).toBeNull()
    await expect(row).toHaveCount(0)
    // The recipe: one 44 px period, drifting by 44 px in 9 s.
    const feed = await hero.evaluate((el) =>
      getComputedStyle(el).getPropertyValue('--streak-period').trim(),
    )
    expect(feed).toBe('44px')
    return
  }
  test.info().annotations.push({ type: 'barcode', description: `${pattern.commits} commits` })
  await expect(hero).toHaveClass(/streaks--data/)
  expect(await style('--streak-period')).toBe(`${pattern.period}px`)
  expect(await style('--feed-duration')).toBe(`${pattern.feedDuration}ms`)
  expect(await style('--streak-bars-image')).toBe(pattern.bars)
  expect(await style('--streak-magenta-image')).toBe(pattern.magenta)
  expect(await style('--streak-cyan-image')).toBe(pattern.cyan)
  // The colophon's sentence states the true number (copy.md K-STREAKS).
  await expect(row).toHaveCount(1)
  expect(fold((await row.locator('dd > p').textContent()) ?? '')).toBe(
    `Les stries du haut de page sont les ${pattern.commits} derniers commits de ce dépôt, le plus récent à gauche : un groupe de traits par commit, d'autant plus espacé que le commit a changé de lignes.`,
  )
  // The drift keeps the recipe's speed: one tile per feed duration (C1 ≥ 73 s with data).
  const feed = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => (a.effect as KeyframeEffect | null)?.target instanceof Element)
      .filter((a) =>
        ((a.effect as KeyframeEffect).target as Element).matches('.hero .streaks__feed'),
      )
      .map((a) => Number(a.effect!.getComputedTiming().duration)),
  )
  // The browser reads the duration back from seconds: equal to the millisecond, not to the bit.
  expect(feed).toHaveLength(1)
  expect(feed[0]).toBeCloseTo(pattern.feedDuration, 3)
  expect(pattern.feedDuration).toBeGreaterThanOrEqual(73_636)
})

test('the streaks can be read: the colophon lists their commits, the pointer names one', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openHome(page)
  const listed = await page
    .locator('#colophon .colophon__commits li')
    .evaluateAll((items) => items.map((item) => (item.textContent ?? '').trim()))
  const readout = page.locator('.hero__streaks')
  if (listed.length === 0) {
    // The recipe, or a build that could not name its commits: nothing to read.
    test.info().annotations.push({ type: 'barcode', description: 'no named commits' })
    await page.locator('.hero .streaks').hover()
    await expect(page.locator('.streak-mark')).toHaveCount(0)
    return
  }
  // The list is the build's own history: git's hashes and line counts, newest first.
  const run = git(process.cwd())
  const hud = fold((await page.locator('.hero__hud').textContent()) ?? '')
  const commit = hud.match(/COMMIT ([0-9a-f]{7})\b/)?.[1]
  // The log is read at the commit the HUD shows (HEAD when the build left it out).
  const at = (args: readonly string[]) =>
    run(args[0] === 'log' && commit ? [...args.slice(0, -1), commit] : args)
  if (!process.env.BUILD_ACTIVITY?.trim()) {
    const hashes = readGitHashes(at)!
    const lines = readGitActivity(at)!
    expect(listed).toEqual(
      lines.map((n, index) => `${hashes[index]} ${n} ${n < 2 ? 'ligne' : 'lignes'}`),
    )
  }
  await expect(readout).toHaveText(`STRIES · ${listed.length} COMMITS`)
  // The pointer on the block names the group under it, frames it, and rests the drift.
  const block = (await page.locator('.hero .streaks').boundingBox())!
  await page.mouse.move(block.x + block.width / 2, block.y + block.height / 2)
  const mark = page.locator('.streak-mark')
  await expect(mark).toHaveCount(1)
  const text = fold((await readout.textContent()) ?? '')
  const named = text.match(/^STRIE · COMMIT ([0-9a-f]{7}) · (\d+) LIGNES?$/)
  expect(named, text).not.toBeNull()
  expect(listed).toContain(
    `${named![1]} ${named![2]} ${Number(named![2]) < 2 ? 'ligne' : 'lignes'}`,
  )
  const frame = (await mark.boundingBox())!
  expect(frame.x).toBeLessThanOrEqual(block.x + block.width / 2)
  expect(frame.x + frame.width).toBeGreaterThan(block.x + block.width / 2)
  expect(frame.width).toBeLessThanOrEqual(64)
  expect(
    await page
      .locator('.hero .streaks__feed')
      .evaluate((el) => getComputedStyle(el).animationPlayState),
  ).toBe('paused')
  // Off the block: the count again, no frame.
  await page.mouse.move(block.x - 200, block.y + block.height / 2)
  await expect(mark).toHaveCount(0)
  await expect(readout).toHaveText(`STRIES · ${listed.length} COMMITS`)
  // No room beside the role line under 1100px: the line is not shown, the list still is.
  await page.setViewportSize({ width: 1000, height: 800 })
  await expect(readout).toBeHidden()
})
