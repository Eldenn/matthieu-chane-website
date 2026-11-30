# syntax=docker/dockerfile:1
# The site's image, for a local run only (the site is not deployed). Build from the repository root:
#   docker build -f infra/Dockerfile .
# or run it with Docker Compose: mise run infra:up (infra/compose.yaml + infra/compose.local.yaml).

FROM node:22-alpine AS build
WORKDIR /app
# pnpm at the version pinned in package.json ("packageManager") and mise.toml.
RUN npm install --global --no-fund --no-audit pnpm@12.13.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# The commit shown in the page's HUD and the hero's barcode data. The build context has no .git
# (Dockerfile.dockerignore), so pass them in:
#   --build-arg BUILD_COMMIT="$(git rev-parse --short=7 HEAD)"
#   --build-arg BUILD_ACTIVITY="$(node --experimental-strip-types scripts/build-activity.ts)"
#   --build-arg BUILD_ACTIVITY_HASHES="$(node --experimental-strip-types scripts/build-activity.ts --hashes)"
# Without them, the page leaves the COMMIT segment out and draws the BRAND streak recipe
# (vite.config.ts).
ARG BUILD_COMMIT=
ARG BUILD_ACTIVITY=
ARG BUILD_ACTIVITY_HASHES=
RUN pnpm build

# Runtime: only the Nitro output, which bundles its own dependencies.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", ".output/server/index.mjs"]
