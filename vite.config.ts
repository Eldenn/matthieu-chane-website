import { execFileSync } from 'node:child_process'
import { createReadStream, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import {
  parseActivity,
  parseHashes,
  readGitActivity,
  readGitHashes,
  streakCommits,
  streakPattern,
} from './src/lib/git-activity.ts'

const git = (...args: readonly string[]) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

/** A build variable, trimmed; empty or unset both mean absent. */
function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined
}

/**
 * The short hash of the commit being built. `BUILD_COMMIT` wins (for a Docker build: the image's
 * build context has no `.git`); otherwise git is asked. Unknown means `null`: the page then leaves
 * the COMMIT segment out instead of showing a made-up value. A working tree with uncommitted or
 * untracked changes is not that commit either, so it also gives `null`.
 */
function buildCommit(): string | null {
  const fromEnv = env('BUILD_COMMIT')
  if (fromEnv) return /^[0-9a-f]{7,40}$/i.test(fromEnv) ? fromEnv.slice(0, 7).toLowerCase() : null
  try {
    if (git('status', '--porcelain') !== '') return null
    const hash = git('rev-parse', '--short=7', 'HEAD')
    return /^[0-9a-f]{7}$/.test(hash) ? hash : null
  } catch {
    return null
  }
}

/**
 * Lines changed per non-merge commit, newest first, for the hero's data streaks
 * (src/lib/git-activity.ts). `BUILD_ACTIVITY` wins when set (compact form "71,31,8", for a Docker
 * build, whose context has no `.git`: see scripts/build-activity.ts); otherwise git is asked. A
 * malformed value, a shallow clone or no history gives `null`, and the page draws the BRAND recipe.
 */
function buildActivity(): number[] | null {
  const fromEnv = env('BUILD_ACTIVITY')
  if (!fromEnv) return readGitActivity((args) => git(...args))
  const activity = parseActivity(fromEnv)
  if (!activity) {
    console.warn(
      `[build] BUILD_ACTIVITY is not a comma-separated list of line counts ("${fromEnv.slice(0, 40)}"): the hero streaks fall back to the BRAND recipe.`,
    )
  }
  return activity
}

/**
 * The short hashes of the same commits, newest first, from the same source as buildActivity():
 * `BUILD_ACTIVITY_HASHES` when `BUILD_ACTIVITY` is set, git otherwise. Unknown means `null`: the
 * streaks are still drawn, and no group is named.
 */
function buildHashes(): string[] | null {
  if (env('BUILD_ACTIVITY')) return parseHashes(env('BUILD_ACTIVITY_HASHES'))
  return readGitHashes((args) => git(...args))
}

const activity = buildActivity()

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version?: string
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // True values for the page's HUD labels and the hero's data streaks, fixed at build time (read
  // in src/lib/build-info.ts). The streaks' geometry is computed here, not in the browser.
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version ?? null),
    __BUILD_COMMIT__: JSON.stringify(buildCommit()),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    __DATA_STREAKS__: JSON.stringify(streakPattern(activity)),
    __STREAK_COMMITS__: JSON.stringify(streakCommits(activity, buildHashes())),
  },
  plugins: [
    {
      // In development, Nitro hands Vite only the extensions it knows: a .glb would get the page's
      // 404. Served here, as is, from the project.
      name: 'serve-glb',
      apply: 'serve',
      configureServer(server) {
        const root = resolve(server.config.root) + sep
        server.middlewares.use((req, res, next) => {
          // With a query (`?url`), it is the module that gives the address: Vite's own.
          const file = resolve(root, '.' + decodeURIComponent(req.url ?? ''))
          if (!file.endsWith('.glb') || !file.startsWith(root)) return next()
          res.setHeader('content-type', 'model/gltf-binary')
          createReadStream(file)
            .on('error', () => next())
            .pipe(res)
        })
      },
    },
    tailwindcss(),
    tanstackStart({
      // Every page is rendered to HTML at build time, starting from "/" and following its links:
      // search engines get full pages and the server has almost nothing to render.
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
    }),
    // Builds .output/server/index.mjs, the Node server the Docker image runs (infra/Dockerfile).
    // Pages, scripts and styles are also written gzip- and brotli-compressed, and the server sends the
    // smallest one the browser accepts: about a third of the bytes, with no work per request.
    nitro({ compressPublicAssets: { gzip: true, brotli: true } }),
    react(),
  ],
})
