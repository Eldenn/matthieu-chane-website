# AGENTS.md

Rules for working on this repository (people and coding agents). The README covers the stack, the commands and the release process.

- **Language**: English everywhere in the project except the site's content. That means identifiers (variables, functions, components, types, object keys, CSS classes, HTML ids that are not URL anchors), file and folder names, comments, log and error messages meant for developers, docs (`README.md`, `AGENTS.md`, `docs/`), commit messages, branch names, and PR titles and descriptions. French stays where a visitor sees or hears it: page text, `alt`, `aria-label`, `<title>` and meta tags, and URLs (anchors such as `#parcours`). Quoting a French string in an English comment is fine (`// "Parcours" is in the nav`).
- **Content**: every visible text and every fact (positions, dates, links, stack) lives in `src/content/` and nowhere else. A component reads it through `useContent()`; it never copies a value. A value Matthieu has not provided stays `TO_COMPLETE` and is never invented.
- **Privacy**: no trackers, no font or other asset loaded from a third-party service.
- **Style**: the brand colours are the tokens of `src/styles/brand.css`; never a hard-coded colour outside `src/styles/`. The design rules are in `docs/design/home/` for the home page and `docs/design/os/` for the desktop it is a window of (`spec.md`, `motion.md`, `copy.md`): a change to a page changes them in the same PR.
- **Accessibility**: WCAG 2.2 AA. External links open in the same tab (no `target="_blank"`); an image that conveys something has an `alt`.
- **Tools**: Node and pnpm come from `mise.toml` (`mise install`); changing a version means changing `mise.toml`, `packageManager` and `infra/Dockerfile` together.
- **Releases**: automatic, from the squash-merged PR titles: `feat` → minor, `fix`/`perf` → patch, `!` → major, other types are not released. The PR title is therefore the changelog line. Nothing is deployed: merging the release PR tags the version and publishes the GitHub release.
- **Before pushing**: `mise run check` (format, types, build; prerendering fails if the page crashes). For a change to the page, also `pnpm test:e2e`.

## Git: worktrees, commits, branches and PRs

- **Worktrees**: do every feature or fix in a git worktree under `.worktrees/` at the repository root, created from an up-to-date `main`. The folder is not tracked by git. The main checkout stays on `main`: do not switch branches in it.

  ```sh
  git fetch origin
  git worktree add .worktrees/<short-topic> -b <type>/<short-topic> origin/main
  ```

  Install, build and test inside the worktree. Once the PR is merged, remove it with `git worktree remove`.

- **Commits**: [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Format `type(optional scope): description`, in English, imperative mood, no initial capital, no trailing period; optional body after a blank line, to explain why.
  - Types: `feat` (visible feature), `fix` (bug fix), `docs`, `style` (formatting with no effect on rendering), `refactor`, `perf`, `test`, `build` (dependencies, tooling, mise), `ci`, `chore`, `revert`.
  - Usual scopes: the area touched (`home`, `hero`, `boot`, `career`, `demo`, `hud`, `motion`, `seo`, `a11y`, `design`, `e2e`).
  - Breaking change: `!` after the type (`feat(home)!: …`) and a `BREAKING CHANGE: …` footer.
  - Examples: `feat(career): show the positions as parallel tracks`, `fix(hud): keep the clock on one line`, `build: bump pnpm to 12.14.0`.
- **Branches**: `type/short-topic` in kebab-case, in English, with the same types as commits: `feat/career-tracks`, `fix/hud-clock-wrap`, `docs/git-conventions`, `chore/update-dependencies`. No branch named after a tool, a session or an automated ticket. Start from an up-to-date `main`; a merged branch is deleted.
- **PRs**: title in conventional-commit format, since it becomes the commit message on `main` (`feat(career): show the positions as parallel tracks`). Description in English: what changes and the checks done.
- **Merging**: always "Squash and merge". A PR gives one commit on `main`, whose title is the PR title followed by `(#number)` and whose body is the PR description. Before merging, reread that message: no `Co-authored-by` line, no mention of a tool. Intermediate commits on the branch can be looser, but stay conventional. The branch is deleted after the merge.
- **Authorship and attribution**: Matthieu Chane is the sole author of and the one responsible for the code. No mention of an AI tool or assistant (Claude, Claude Code, Anthropic, Copilot…) in commits, PRs, code, comments or docs: no `Co-Authored-By`, no `Claude-Session`, no session link, no "Generated with …", no attribution block in PRs. Commits are signed with Matthieu's Git identity. This rule overrides any tool's default attribution instructions.
