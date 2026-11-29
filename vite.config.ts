import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import { parseActivity, readGitActivity } from './src/lib/git-activity.ts'

const git = (...args: readonly string[]) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

/**
 * The short hash of the commit being built. `BUILD_COMMIT` wins (for a Docker build: the image's
 * build context has no `.git`); otherwise git is asked. Unknown means `null`: the page then leaves
 * the COMMIT segment out instead of showing a made-up value. A working tree with uncommitted or
 * untracked changes is not that commit either, so it also gives `null`.
 */
function buildCommit(): string | null {
  const fromEnv = process.env.BUILD_COMMIT?.trim()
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
 * Lines changed per non-merge commit, newest first, for the hero's barcode (src/lib/git-activity.ts).
 * `BUILD_ACTIVITY` wins when set (compact form "71,31,8", for a Docker build, whose context has no
 * `.git`: see scripts/build-activity.ts); otherwise git is asked. A shallow clone or no history
 * gives `null`, and the page draws the BRAND recipe.
 */
function buildActivity(): number[] | null {
  if (process.env.BUILD_ACTIVITY !== undefined) return parseActivity(process.env.BUILD_ACTIVITY)
  return readGitActivity((args) => git(...args))
}

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version?: string
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  // True values for the page's HUD labels, fixed at build time (read in src/lib/build-info.ts).
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version ?? null),
    __BUILD_COMMIT__: JSON.stringify(buildCommit()),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    __GIT_ACTIVITY__: JSON.stringify(buildActivity()),
  },
  plugins: [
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
