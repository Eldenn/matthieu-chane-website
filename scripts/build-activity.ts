// Prints the BUILD_ACTIVITY value of HEAD (lines changed per non-merge commit, newest first, e.g.
// "71,31,8"), or nothing for a shallow clone or no history. For a Docker build, whose context has
// no .git (infra/Dockerfile):
//   docker build -f infra/Dockerfile \
//     --build-arg BUILD_COMMIT="$(git rev-parse --short=7 HEAD)" \
//     --build-arg BUILD_ACTIVITY="$(node --experimental-strip-types scripts/build-activity.ts)" \
//     --build-arg BUILD_ACTIVITY_HASHES="$(node --experimental-strip-types scripts/build-activity.ts --hashes)" .
// With --hashes it prints the short hashes of the same commits instead (e.g. "9cf64e4,bd6433f").
// Node 22.6 or later (type stripping). The same functions as the Vite build (vite.config.ts).
import { execFileSync } from 'node:child_process'

import { formatActivity, readGitActivity, readGitHashes } from '../src/lib/git-activity.ts'

const run = (args: readonly string[]) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
if (process.argv.includes('--hashes')) {
  process.stdout.write(readGitHashes(run)?.join(',') ?? '')
} else {
  const activity = readGitActivity(run)
  process.stdout.write(activity ? formatActivity(activity) : '')
}
