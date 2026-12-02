# matthieu-chane-website

The personal website of Matthieu Chane: a one-page site, in French, shown as the first window of a small desktop.

Not deployed: there is no domain, no hosting and no published image. The Docker setup in `infra/` is for running the production build locally.

## Stack

- [TanStack Start](https://tanstack.com/start) (React 19, Vite 8, Nitro): every page is prerendered to HTML at build time; Nitro serves the result from `.output/`.
- [Tailwind CSS 4](https://tailwindcss.com) and [Coreloom UI](https://github.com/Eldenn/coreloom-ui) components, listed in `coreloom.json`.
- [three.js](https://threejs.org) for the 3D brain of the Skills app, loaded only when that window opens. Its model is `src/components/os/brain.glb`.
- TypeScript, Prettier.
- Fonts self-hosted with [Fontsource](https://fontsource.org): Big Shoulders Display, Chakra Petch, JetBrains Mono. No font is loaded from a third party at runtime.
- Node 22 and pnpm, pinned with [mise](https://mise.jdx.dev).

## Commands

```sh
mise install          # Node and pnpm at the pinned versions
mise run dev          # development server on http://localhost:3000
mise run check        # format check, type check, prerendered build (what CI runs)
mise run infra:up     # production image with Docker Compose on http://localhost:3000
mise run infra:down   # stop it
```

Without mise: `pnpm install`, `pnpm dev`, `pnpm format:check`, `pnpm typecheck`, `pnpm build`, `pnpm start`.

Coreloom components are copied into the repository and owned by it. To update them from a local clone of coreloom-ui: `mise run coreloom:sync ../coreloom-ui`, then review the diff.

The Coreloom UI pictures of the Projects section come from its public Storybook: `node scripts/capture-coreloom-ui.mjs` takes them again into `public/projects/coreloom-ui/`.

## Releases

Pull request titles follow [Conventional Commits](https://www.conventionalcommits.org) and PRs are squash-merged. On every push to `main`, the Release workflow (`.github/workflows/release.yml`) turns the `feat`, `fix` and `perf` commits since the last release into [Changesets](https://github.com/changesets/changesets) and keeps a `chore(release): vX.Y.Z` pull request up to date on the `chore/release` branch (version bump and `CHANGELOG.md`). Merging that pull request tags `vX.Y.Z` and publishes the GitHub release. Nothing is deployed.

CI (`.github/workflows/ci.yml`) runs on every pull request: format check, type check, build, and a Docker image build that is not pushed.

## Licence

No licence yet.
