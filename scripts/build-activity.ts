// Prints the BUILD_ACTIVITY value of HEAD (lines changed per non-merge commit, newest first, e.g.
// "71,31,8"), or nothing for a shallow clone or no history. For a Docker build, whose context has
// no .git (infra/Dockerfile):
//   docker build -f infra/Dockerfile \
//     --build-arg BUILD_COMMIT="$(git rev-parse --short=7 HEAD)" \
//     --build-arg BUILD_ACTIVITY="$(node --experimental-strip-types scripts/build-activity.ts)" .
// Node 22.6 or later (type stripping). The same functions as the Vite build (vite.config.ts).
import { execFileSync } from 'node:child_process'

import { formatActivity, readGitActivity } from '../src/lib/git-activity.ts'

const activity = readGitActivity((args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }),
)
process.stdout.write(activity ? formatActivity(activity) : '')
