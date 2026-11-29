# Desktop ("OS") implementation plan

Working file for the branch `feat/os-desktop`. It is deleted in the last task and is not part of the PR. Steps use checkboxes for tracking.

**Goal:** the home page gets a window title bar whose close control leads to `/os`, a desktop with icons, several movable windows, a taskbar and a launcher, filled from the existing content.

**Architecture:** `/os` is a prerendered route that is already the desktop in its HTML; without script the windows are shown one at a time by CSS `:target`. After hydration a pure reducer (`src/lib/os-windows.ts`) owns every window's state and the components only render it and dispatch. The site header and footer move from the root layout to the home route.

**Tech stack:** React 19, TanStack Start/Router (file routes, prerender), plain CSS with the brand tokens, Playwright (the pure-logic tests also live in `tests/e2e/`, as `career-tracks.spec.ts` does). No new dependency.

**Spec:** `docs/design/os/design.md` (quoted as "design §N"). Read it before any task.

## Global constraints

- English for code, comments, docs, commits; French only for what a visitor sees or hears. Conventional commits, scope `os` (or `home` for the title bar). No mention of any tool or assistant anywhere.
- Every visible text, `aria-label` and fact comes from `src/content/` through `useContent()`. No fact is added.
- Colours only through the tokens of `src/styles/brand.css`; no radius, no `box-shadow`, no gradient wallpaper, no `target="_blank"`, no third-party asset, no new dependency, no storage.
- Every control does something. No control is visible before it works (`data-os-ready`).
- `/` must not load the desktop's script or stylesheet.
- Targets 44 × 44px. Motion 200ms at most, `ease-out`, transform and opacity only, instant under `prefers-reduced-motion: reduce`.
- Breakpoint for floating windows: 700px (`(width < 700px)` means every window is maximised).
- Run the pure-logic spec quickly with `pnpm build` once, then `E2E_SKIP_BUILD=1 pnpm test:e2e <file>`. A change to `src/` needs a rebuild before an e2e run.

## Review focus

Conditions the design implies and a visitor will meet; each has its test in the task named.

1. A desktop smaller than a window's minimum size (320 × 400 phone, 400% zoom): the window shrinks to the desktop instead of overflowing. Task 1.
2. The same app opened twice quickly (double click on an icon, icon then launcher): one window, brought to the front. Task 1.
3. A drag that never gets its `pointerup` (pointer leaves the browser, `pointercancel`, touch scroll takes over): the drag ends and the next click works. Task 4.
4. Crossing 700px with windows open (rotation, resized browser): the windows stay open, become maximised, and get their previous place back above 700px. Task 6.
5. `/os#something-that-is-no-app`, and `/os#cv` reloaded: an empty desktop with no error in the first case, the CV window in the second. Task 4.

## File structure

| File                                                                                                    | Responsibility                                                                |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/lib/os-windows.ts` (new)                                                                           | Window state and every rule of design §6.4, pure.                             |
| `src/content/types.ts`, `fr.ts` (modify)                                                                | The `os` block.                                                               |
| `src/routes/__root.tsx`, `src/routes/index.tsx` (modify)                                                | Header, `<main>` and footer move to the home route.                           |
| `src/components/site/site-header.tsx` (modify)                                                          | The close link.                                                               |
| `src/routes/os.tsx` (new)                                                                               | Route, head (title, description, `noindex`, `os.css`), renders `<Desktop />`. |
| `src/components/os/desktop.tsx` (new)                                                                   | Reducer wiring, desk measurement, icons, the list of windows.                 |
| `src/components/os/os-window.tsx` (new)                                                                 | One window: bar, controls, drag, resize, keys.                                |
| `src/components/os/taskbar.tsx` (new)                                                                   | Taskbar, launcher, true values.                                               |
| `src/components/os/apps.tsx` (new)                                                                      | `APP_BODIES`: app id → body component.                                        |
| `src/components/os/icons.tsx` (new)                                                                     | The pictograms (inline SVG, 1.5px stroke, `currentColor`).                    |
| `src/styles/os.css` (new)                                                                               | All desktop styles and motion; linked by the `/os` route only.                |
| `tests/e2e/os-*.spec.ts`, `tests/e2e/support/os.ts` (new)                                               | Tests.                                                                        |
| `docs/design/os/{spec,copy,motion}.md`, `docs/test-plans/os.md`, home `spec.md` §2.3, home `copy.md` §2 | Docs.                                                                         |

---

### Task 1: Window reducer

**Files:**

- Create: `src/lib/os-windows.ts`
- Test: `tests/e2e/os-windows.spec.ts`

**Interfaces — produces:**

```ts
export interface Size {
  w: number
  h: number
}
export interface Rect extends Size {
  x: number
  y: number
}
export interface WindowState {
  id: string
  rect: Rect // the floating place; kept while maximised
  z: number // higher is nearer; the active window is the highest non-minimised
  minimized: boolean
  maximized: boolean
}
export interface DesktopState {
  desk: Size // the area above the taskbar
  windows: WindowState[] // opening order (the taskbar's order)
  nextZ: number
  opened: number // windows opened since load, for the cascade
}
export type DesktopAction =
  | { type: 'open'; id: string } // also: front + restore if already open
  | { type: 'focus'; id: string }
  | { type: 'close'; id: string }
  | { type: 'minimize'; id: string }
  | { type: 'toggleMaximize'; id: string }
  | { type: 'taskbar'; id: string } // active → minimise; otherwise restore + front
  | { type: 'move'; id: string; x: number; y: number }
  | { type: 'resize'; id: string; w: number; h: number }
  | { type: 'desk'; size: Size }
export const MIN_SIZE: Size // { w: 280, h: 200 }
export const BAR_HEIGHT = 44
export const KEEP_VISIBLE = 48
export function initialDesktop(desk: Size): DesktopState
export function desktopReducer(state: DesktopState, action: DesktopAction): DesktopState
export function activeId(state: DesktopState): string | null
```

Rules the tests pin: default size `min(560, desk.w - 48)` × `min(420, desk.h - 48)`, never under 1px and never over the desk; first position `24, 24`, each next one `+32, +32`, back to `24, 24` after six; `x` clamped to `[KEEP_VISIBLE - w, desk.w - KEEP_VISIBLE]`, `y` to `[0, desk.h - BAR_HEIGHT]`; size clamped to `[min(MIN_SIZE, desk), desk]`. An action on an unknown id returns the same state object.

- [ ] **Step 1: Write the failing tests** (plain `test()` with no `page`, as in `career-tracks.spec.ts`)

```ts
const desk = { w: 1000, h: 600 }
const run = (...actions: DesktopAction[]) => actions.reduce(desktopReducer, initialDesktop(desk))
const open = (id: string): DesktopAction => ({ type: 'open', id })
const win = (s: DesktopState, id: string) => s.windows.find((w) => w.id === id)!

test('open: default size, cascade, active on top', () => {
  const s = run(open('cv'), open('stack'))
  expect(win(s, 'cv').rect).toEqual({ x: 24, y: 24, w: 560, h: 420 })
  expect(win(s, 'stack').rect).toEqual({ x: 56, y: 56, w: 560, h: 420 })
  expect(activeId(s)).toBe('stack')
})
test('open twice: one window, brought to the front and restored', () => {
  const s = run(open('cv'), open('stack'), { type: 'minimize', id: 'cv' }, open('cv'))
  expect(s.windows.map((w) => w.id)).toEqual(['cv', 'stack'])
  expect(win(s, 'cv').minimized).toBe(false)
  expect(activeId(s)).toBe('cv')
})
test('the cascade starts again after six windows', () => {
  const s = run(...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(open))
  expect(win(s, 'f').rect.x).toBe(184)
  expect(win(s, 'g').rect.x).toBe(24)
})
test('focus, close, minimise hand the active window to the next in the stack', () => {
  expect(activeId(run(open('cv'), open('stack'), { type: 'focus', id: 'cv' }))).toBe('cv')
  expect(activeId(run(open('cv'), open('stack'), { type: 'close', id: 'stack' }))).toBe('cv')
  expect(activeId(run(open('cv'), open('stack'), { type: 'minimize', id: 'stack' }))).toBe('cv')
  expect(activeId(run(open('cv'), { type: 'close', id: 'cv' }))).toBeNull()
})
test('taskbar: minimises the active window, restores and fronts any other', () => {
  const s = run(open('cv'), open('stack'), { type: 'taskbar', id: 'stack' })
  expect(win(s, 'stack').minimized).toBe(true)
  expect(activeId(run(open('cv'), open('stack'), { type: 'taskbar', id: 'cv' }))).toBe('cv')
  expect(win(desktopReducer(s, { type: 'taskbar', id: 'stack' }), 'stack').minimized).toBe(false)
})
test('maximise keeps the floating place and gives it back', () => {
  const max = run(open('cv'), { type: 'toggleMaximize', id: 'cv' })
  expect(win(max, 'cv').maximized).toBe(true)
  const back = desktopReducer(max, { type: 'toggleMaximize', id: 'cv' })
  expect(win(back, 'cv')).toMatchObject({
    maximized: false,
    rect: { x: 24, y: 24, w: 560, h: 420 },
  })
})
test('move: the title bar never leaves the desk', () => {
  const at = (x: number, y: number) =>
    win(run(open('cv'), { type: 'move', id: 'cv', x, y }), 'cv').rect
  expect(at(-9999, -9999)).toMatchObject({ x: 48 - 560, y: 0 })
  expect(at(9999, 9999)).toMatchObject({ x: 1000 - 48, y: 600 - 44 })
})
test('resize: between the minimum and the desk', () => {
  const to = (w: number, h: number) =>
    win(run(open('cv'), { type: 'resize', id: 'cv', w, h }), 'cv').rect
  expect(to(1, 1)).toMatchObject({ w: 280, h: 200 })
  expect(to(9999, 9999)).toMatchObject({ w: 1000, h: 600 })
})
test('a smaller desk brings every window back inside', () => {
  const s = run(
    open('cv'),
    { type: 'move', id: 'cv', x: 900, y: 500 },
    { type: 'desk', size: { w: 500, h: 300 } },
  )
  expect(win(s, 'cv').rect).toEqual({ x: 452, y: 256, w: 500, h: 300 })
})
test('a desk smaller than the minimum size: the window is the desk', () => {
  const s = desktopReducer(initialDesktop({ w: 200, h: 150 }), open('cv'))
  expect(win(s, 'cv').rect).toMatchObject({ w: 200, h: 150 })
})
test('an unknown id changes nothing', () => {
  const s = run(open('cv'))
  expect(desktopReducer(s, { type: 'close', id: 'nope' })).toBe(s)
})
```

- [ ] **Step 2: Run** `pnpm build && E2E_SKIP_BUILD=1 pnpm test:e2e os-windows` — expected: fails, module not found.
- [ ] **Step 3: Implement `src/lib/os-windows.ts`** to the interface above. One `clamp(rect, desk)` used by `open`, `move`, `resize` and `desk`.
- [ ] **Step 4: Run** the same command — expected: all pass. `pnpm typecheck` passes.
- [ ] **Step 5: Commit** `feat(os): add the window state reducer`

---

### Task 2: Content, layout split and the title bar

**Files:**

- Modify: `src/content/types.ts`, `src/content/fr.ts`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/components/site/site-header.tsx`, `src/styles/site.css` (nav band block), `docs/design/home/spec.md` §2.3, `docs/design/home/copy.md` §2
- Create: `src/routes/os.tsx` (placeholder: `<main id="contenu" class="os">` with an `h1` from `os.meta.title`; replaced in Task 3)
- Test: `tests/e2e/os-entry.spec.ts`

**Interfaces — produces** (in `SiteContent`):

```ts
export type OsAppId = 'cv' | 'stack' | 'projet' | 'contact'
os: {
  meta: {
    title: string
    description: string
  }
  /** Accessible name of the home title bar's close link. */
  close: string
  iconsLabel: string
  apps: {
    id: OsAppId
    label: string
    title: string
  }
  ;[]
  site: string
  window: Record<'minimize' | 'maximize' | 'restore' | 'close' | 'bar', (title: string) => string>
  taskbar: {
    label: string
    launcher: string
    back: string
  }
}
```

French values (proposals, listed in `docs/design/os/copy.md` in Task 7 for Matthieu to reread):

| Key                                            | Text                                                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `meta.title`                                   | `Bureau · Matthieu Chane`                                                                                          |
| `meta.description`                             | `Le bureau du site de Matthieu Chane : parcours, stack, projet et contact, chacun dans sa fenêtre.`                |
| `close`                                        | `Fermer la fenêtre et ouvrir le bureau`                                                                            |
| `iconsLabel`                                   | `Applications du bureau`                                                                                           |
| `apps`                                         | `cv` → `CV` / `CV`; `stack` → `Stack` / `Stack`; `projet` → `Projet` / `Projet`; `contact` → `Contact` / `Contact` |
| `site`                                         | `Site`                                                                                                             |
| `window.minimize / maximize / restore / close` | `Réduire {title}` / `Agrandir {title}` / `Restaurer {title}` / `Fermer {title}`                                    |
| `window.bar`                                   | `{title} : flèches pour déplacer, Maj + flèches pour redimensionner`                                               |
| `taskbar`                                      | `Barre des tâches` / `Applications` / `Retour au site`                                                             |

Layout after this task: root renders `SkipLink`, `<Outlet />`, `BootLog`; the home route renders `<SiteHeader />`, `<main id="contenu">` with its five sections, `<SiteFooter />`; `/os` renders its own `<main id="contenu">`.

Title bar: inside `.site-header__inner`, after the `<nav>`, a router `<Link to="/os" viewTransition className="window-close" aria-label={os.close}>` holding an `aria-hidden` 1.5px-stroke cross. 44 × 44px, `--os`, `--signal` on hover and focus. Under 600px it sits on the monogram's row at the right edge. The band's height stays 64px.

- [ ] **Step 1: Write the failing tests** in `tests/e2e/os-entry.spec.ts`

```ts
test('the title bar closes onto the desktop and back returns', async ({ page }) => {
  await page.goto('/')
  const close = page.getByRole('link', { name: 'Fermer la fenêtre et ouvrir le bureau' })
  const box = (await close.boundingBox())!
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
  expect((await page.locator('.site-header').boundingBox())!.height).toBeLessThanOrEqual(65)
  await close.click()
  await expect(page).toHaveURL(/\/os$/)
  await expect(page.locator('.site-header, footer')).toHaveCount(0)
  await expect(page.locator('main#contenu')).toHaveCount(1)
  await page.goBack()
  await expect(page.locator('h1')).toBeVisible()
})
test('at 400px the close link shares the monogram row and nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 })
  await page.goto('/')
  const close = await page.locator('.window-close').boundingBox()
  const home = await page.locator('.site-nav__home').boundingBox()
  expect(Math.abs(close!.y + close!.height / 2 - (home!.y + home!.height / 2))).toBeLessThan(8)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(400)
})
test('/os is prerendered, named and kept out of search engines', async ({ request }) => {
  const html = await (await request.get('/os')).text()
  expect(html).toContain('<title>Bureau · Matthieu Chane</title>')
  expect(html).toMatch(/<meta name="robots" content="noindex"/)
})
```

- [ ] **Step 2: Run** `pnpm test:e2e os-entry` — expected: fail (no close link).
- [ ] **Step 3: Implement** the content block, the layout split, the placeholder route and the close link. Update home `spec.md` §2.3 (the band is a window title bar; its one control; why no minimise or maximise) and home `copy.md` §2 (new row `N-CLOSE`).
- [ ] **Step 4: Run** `pnpm test:e2e` (whole suite: the layout moved) — expected: all pass, including `structure`, `a11y`, `no-js`, `hydration`, `layout-400`.
- [ ] **Step 5: Commit** `feat(home): turn the nav band into a window title bar`

---

### Task 3: The static desktop (what `/os` is before any script)

**Files:**

- Create: `src/components/os/desktop.tsx`, `os-window.tsx`, `taskbar.tsx`, `apps.tsx`, `icons.tsx`, `src/styles/os.css`, `tests/e2e/support/os.ts`
- Modify: `src/routes/os.tsx`; `src/components/site/career.tsx`, `contact.tsx`, `project.tsx` only to export a part an app body reuses (no copy of markup)
- Test: `tests/e2e/os-static.spec.ts`

**Interfaces — produces** the DOM contract every later task and test relies on:

```html
<main id="contenu" class="os" data-os>
  <!-- data-os-ready is added in Task 4 -->
  <h1 class="sr-only">{os.meta.title}</h1>
  <nav class="os-icons" aria-label="{os.iconsLabel}">
    <ul role="list">
      <li>
        <a class="os-icon" href="#cv" data-app="cv"><svg aria-hidden="true" /><span>CV</span></a>
      </li>
      <!-- one per app, content order, then: -->
      <li><a class="os-icon" href="/" data-app="site">…Site</a></li>
    </ul>
  </nav>
  <section class="os-window" id="cv" data-app="cv" aria-labelledby="os-title-cv">
    <header class="os-window__bar">
      <h2 class="os-window__title" id="os-title-cv">01 CV</h2>
      <!-- rank in content order, two digits -->
      <div class="os-window__controls">
        <a class="os-window__control" data-control="close" href="/os" aria-label="Fermer CV">…</a>
      </div>
    </header>
    <div class="os-window__body">…</div>
  </section>
  <!-- one section per app, content order; this order never changes -->
  <nav class="os-taskbar" aria-label="{os.taskbar.label}">
    <p class="os-taskbar__values hud"><!-- HudSegments: version, HudClock --></p>
  </nav>
</main>
```

- `apps.tsx`: `export const APP_BODIES: Record<OsAppId, React.ComponentType>`; `desktop.tsx` lists `os.apps` filtered to ids present in `APP_BODIES`.
- Bodies: `cv` = the career log, way of working and facts (not the tracks chart); `stack` = the stack facts of `career.facts` and `project.stack`; `projet` = `project` slogan, paragraphs, status, meta and its repository link (no demo); `contact` = status and the four links.
- `os.css`, static rules: `.os` is `100dvh`, `--nuit`, `overflow: clip`, a grid of desk and taskbar. `.os:not([data-os-ready]) .os-window:not(:target) { display: none }`; a targeted one fills the desk. Look: design §6.6 (panel `--petrole`, flat `--cyan` copy 6px down-right as `.boot__term` in `site.css`, title tab with `--cut-sm`). The cut is on a pseudo-element, never on a focusable element (home §4.5).
- `tests/e2e/support/os.ts`: `export const APP_IDS = ['cv', 'stack', 'projet', 'contact']`, `export const osWindow = (page: Page, id: string) => page.locator(`.os-window[data-app="${id}"]`)`.

- [ ] **Step 1: Write the failing tests** in `tests/e2e/os-static.spec.ts`, with `test.use({ javaScriptEnabled: false })`

```ts
test('without JavaScript: an empty desktop that does not scroll', async ({ page }) => {
  await page.goto('/os')
  await expect(page.locator('.os-icon')).toHaveCount(5)
  for (const id of APP_IDS) await expect(osWindow(page, id)).toBeHidden()
  await expect(page.locator('.os-taskbar .hud-clock')).toHaveText('BORDEAUX · EUROPE/PARIS')
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true)
  // No control that needs script is visible.
  await expect(page.locator('button:visible')).toHaveCount(0)
})
test('without JavaScript: each icon shows its window alone, close returns to the desktop', async ({
  page,
}) => {
  await page.goto('/os')
  for (const id of APP_IDS) {
    await page.locator(`.os-icon[data-app="${id}"]`).click()
    await expect(osWindow(page, id)).toBeVisible()
    await expect(osWindow(page, id).locator('.os-window__body')).not.toBeEmpty()
    await expect(page.locator('.os-window:visible')).toHaveCount(1)
    await osWindow(page, id).locator('[data-control="close"]').click()
    await expect(page).toHaveURL(/\/os$/)
  }
})
test('without JavaScript: Site returns to the home page', async ({ page }) => {
  await page.goto('/os')
  await page.locator('.os-icon[data-app="site"]').click()
  await expect(page.locator('.hero')).toBeVisible()
})
```

Add to the same file, with JavaScript on but every `/assets/*.js` request aborted (the technique of `blocked-bundle.spec.ts`): the second test above passes unchanged.

- [ ] **Step 2: Run** `pnpm test:e2e os-static` — expected: fail.
- [ ] **Step 3: Implement.** Link `os.css` from the route's `head().links` with `?url`, so `/` never requests it.
- [ ] **Step 4: Run** `pnpm test:e2e os-static os-entry` — expected: pass. Then check the bundle split: `grep -l "os-window" .output/public/assets/*.js` lists a file that the HTML of `.output/public/index.html` does not reference.
- [ ] **Step 5: Commit** `feat(os): add the desktop page with its windows as plain sections`

---

### Task 4: Windows that open, stack, move, resize and close

**Files:**

- Modify: `src/components/os/desktop.tsx`, `os-window.tsx`, `src/styles/os.css`
- Test: `tests/e2e/os-desktop.spec.ts`

**Interfaces — consumes** Task 1's reducer and Task 3's DOM. **Produces** the hydrated contract:

- `main.os[data-os-ready]` is set in an effect after hydration (not by a head script).
- A closed app's `<section>` has `hidden`. An open one has `role="dialog"`, `data-active="true|false"`, `data-minimized`, `data-maximized`, and inline `left/top/width/height/z-index` from the reducer (none of them when maximised).
- `.os-window__bar` gets `tabindex="0"` and `aria-label={os.window.bar(title)}`.
- Controls become `<button type="button" class="os-window__control" data-control="minimize|maximize|close">` with the names of `os.window`; `maximize` is named by `os.window.restore` while maximised. The close `<a>` of Task 3 is replaced by the button when ready.
- A resize handle `<span class="os-window__resize" aria-hidden="true">` at the bottom-right corner (try CSS `resize: both` first; keep it only if the handle can be drawn within the brand in Chromium and Firefox, otherwise pointer events on the span).
- `desktop.tsx` exposes to Task 5: `state: DesktopState`, `dispatch`, and `openApp(id: OsAppId)` which dispatches `open` then moves focus to that window's bar.

Behaviour to implement, all from design §6.4: the desk size is measured with a `ResizeObserver` on the desk element and sent as `desk`; icon click `preventDefault`s and calls `openApp`; `pointerdown` or `focusin` inside a window dispatches `focus`; the bar drags with `setPointerCapture`, ends on `pointerup`, `pointercancel` and `lostpointercapture`, has `touch-action: none` and sets `user-select: none` on the desktop while dragging; a double click on the bar toggles maximise; arrow keys on the focused bar move by 16px, with Shift resize by 16px; Escape does nothing here. Focus: after `close` or `minimize`, to the new active window's bar, or to the app's icon when none is left. At mount, a `location.hash` naming an app dispatches `open` then `toggleMaximize` for it, without moving focus; any other hash is ignored.

- [ ] **Step 1: Write the failing tests** (viewport 1280 × 800)

```ts
const open = (page: Page, id: string) => page.locator(`.os-icon[data-app="${id}"]`).click()
const z = (page: Page, id: string) =>
  osWindow(page, id).evaluate((el) => Number(getComputedStyle(el).zIndex))

test.beforeEach(async ({ page }) => {
  await page.goto('/os')
  await expect(page.locator('.os[data-os-ready]')).toBeVisible()
})
test('arrival: empty desktop, focus not moved', async ({ page }) => {
  await expect(page.locator('.os-window:visible')).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
})
test('two windows open at once, in a cascade, the last one active and focused', async ({
  page,
}) => {
  await open(page, 'cv')
  await open(page, 'contact')
  await expect(page.locator('.os-window:visible')).toHaveCount(2)
  const a = (await osWindow(page, 'cv').boundingBox())!,
    b = (await osWindow(page, 'contact').boundingBox())!
  expect([b.x - a.x, b.y - a.y]).toEqual([32, 32])
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  await expect(osWindow(page, 'contact').locator('.os-window__bar')).toBeFocused()
  expect(await z(page, 'contact')).toBeGreaterThan(await z(page, 'cv'))
})
test('a click inside a window brings it to the front; reopening does not duplicate', async ({
  page,
}) => {
  await open(page, 'cv')
  await open(page, 'contact')
  await osWindow(page, 'cv')
    .locator('.os-window__bar')
    .click({ position: { x: 8, y: 8 } })
  expect(await z(page, 'cv')).toBeGreaterThan(await z(page, 'contact'))
  await open(page, 'contact')
  await expect(page.locator('.os-window[data-app="contact"]')).toHaveCount(1)
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
})
test('dragging the bar moves the window and cannot lose it', async ({ page }) => {
  await open(page, 'cv')
  const bar = osWindow(page, 'cv').locator('.os-window__title')
  const from = (await osWindow(page, 'cv').boundingBox())!
  await bar.hover()
  await page.mouse.down()
  await page.mouse.move(600, 400, { steps: 5 })
  await page.mouse.up()
  expect((await osWindow(page, 'cv').boundingBox())!.x).toBeGreaterThan(from.x + 100)
  await bar.hover()
  await page.mouse.down()
  await page.mouse.move(5000, 5000, { steps: 5 })
  await page.mouse.up()
  await expect(osWindow(page, 'cv').locator('.os-window__bar')).toBeInViewport()
})
test('a drag with no pointerup ends cleanly', async ({ page }) => {
  await open(page, 'cv')
  const bar = osWindow(page, 'cv').locator('.os-window__bar')
  await osWindow(page, 'cv').locator('.os-window__title').hover()
  await page.mouse.down()
  await page.mouse.move(500, 300)
  await bar.dispatchEvent('pointercancel')
  const at = (await osWindow(page, 'cv').boundingBox())!
  await page.mouse.move(700, 500)
  expect((await osWindow(page, 'cv').boundingBox())!.x).toBe(at.x)
  await page.mouse.up()
  await open(page, 'stack')
  await expect(osWindow(page, 'stack')).toBeVisible()
})
test('maximise fills the desk above the taskbar, restore gives the place back, double click too', async ({
  page,
}) => {
  await open(page, 'cv')
  const before = await osWindow(page, 'cv').boundingBox()
  await page.getByRole('button', { name: 'Agrandir CV' }).click()
  const max = (await osWindow(page, 'cv').boundingBox())!,
    bar = (await page.locator('.os-taskbar').boundingBox())!
  expect([max.x, max.y, max.width, Math.round(max.y + max.height)]).toEqual([
    0,
    0,
    1280,
    Math.round(bar.y),
  ])
  await page.getByRole('button', { name: 'Restaurer CV' }).click()
  expect(await osWindow(page, 'cv').boundingBox()).toEqual(before)
  await osWindow(page, 'cv').locator('.os-window__title').dblclick()
  await expect(osWindow(page, 'cv')).toHaveAttribute('data-maximized', 'true')
})
test('keyboard: arrows move, Shift + arrows resize, Escape closes nothing', async ({ page }) => {
  await open(page, 'cv')
  const a = (await osWindow(page, 'cv').boundingBox())!
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Shift+ArrowRight')
  await page.keyboard.press('Escape')
  const b = (await osWindow(page, 'cv').boundingBox())!
  expect([b.x - a.x, b.y - a.y, b.width - a.width]).toEqual([16, 16, 16])
})
test('resizing from the corner stops at the minimum size', async ({ page }) => {
  await open(page, 'cv')
  const box = (await osWindow(page, 'cv').boundingBox())!
  await page.mouse.move(box.x + box.width - 4, box.y + box.height - 4)
  await page.mouse.down()
  await page.mouse.move(box.x, box.y, { steps: 5 })
  await page.mouse.up()
  const small = (await osWindow(page, 'cv').boundingBox())!
  expect([small.width, small.height]).toEqual([280, 200])
})
test('close: focus goes to the next window, then to the icon', async ({ page }) => {
  await open(page, 'cv')
  await open(page, 'contact')
  await page.getByRole('button', { name: 'Fermer Contact' }).click()
  await expect(osWindow(page, 'cv').locator('.os-window__bar')).toBeFocused()
  await page.getByRole('button', { name: 'Fermer CV' }).click()
  await expect(page.locator('.os-icon[data-app="cv"]')).toBeFocused()
})
test('a smaller viewport brings the windows back inside', async ({ page }) => {
  await open(page, 'cv')
  await page.keyboard.press('ArrowRight')
  const title = osWindow(page, 'cv').locator('.os-window__title')
  await title.hover()
  await page.mouse.down()
  await page.mouse.move(1200, 700, { steps: 5 })
  await page.mouse.up()
  await page.setViewportSize({ width: 800, height: 500 })
  await expect(osWindow(page, 'cv').locator('.os-window__bar')).toBeInViewport()
})
test('hash: an app opens at load, anything else is ignored', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/os#cv')
  await expect(page.locator('.os[data-os-ready]')).toBeVisible()
  await expect(osWindow(page, 'cv')).toBeVisible()
  await page.reload()
  await expect(osWindow(page, 'cv')).toBeVisible()
  await page.goto('/os#nope')
  await expect(page.locator('.os[data-os-ready]')).toBeVisible()
  await expect(page.locator('.os-window:visible')).toHaveCount(0)
  expect(errors).toEqual([])
})
test('hydration moves nothing', async ({ page }) => {
  // Same recorder as layout-stability.spec.ts, on /os and on /os#cv: no layout shift entry.
})
```

For the last test reuse the layout-shift helper of `tests/e2e/layout-stability.spec.ts` (move it to `support/` if it is local to that file) and assert a cumulative shift of 0 on `/os` and `/os#cv`.

- [ ] **Step 2: Run** `pnpm test:e2e os-desktop` — expected: fail.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm test:e2e os-` — expected: all `os-*` specs pass (the static ones still do: nothing visible before `data-os-ready`).
- [ ] **Step 5: Commit** `feat(os): open, stack, move, resize and close windows`

---

### Task 5: Taskbar and launcher

**Files:**

- Modify: `src/components/os/taskbar.tsx`, `desktop.tsx`, `os-window.tsx` (minimise button), `src/styles/os.css`
- Test: `tests/e2e/os-taskbar.spec.ts`

**Interfaces — consumes** `state`, `dispatch`, `openApp` from Task 4. **Produces:**

```html
<nav class="os-taskbar" aria-label="Barre des tâches">
  <button
    class="os-launcher"
    aria-haspopup="menu"
    aria-expanded="false"
    aria-controls="os-menu"
    aria-label="Applications"
  >
    <img src="/brand/monogramme-signal.svg" alt="" />
  </button>
  <ul class="os-menu" id="os-menu" role="menu" hidden>
    <li role="none"><button role="menuitem" data-app="cv">CV</button></li>
    <!-- one per app -->
    <li role="none"><a role="menuitem" href="/">Retour au site</a></li>
  </ul>
  <ul class="os-taskbar__windows" role="list">
    <li><button class="os-task" data-app="cv" aria-pressed="true">01 CV</button></li>
    <!-- opening order; aria-pressed = active -->
  </ul>
  <p class="os-taskbar__values hud">…</p>
</nav>
```

The launcher, the task buttons and the minimise control are hidden until `data-os-ready`. Menu: opens on click, Enter, Space or ArrowUp with focus on the first item; ArrowUp/ArrowDown move with wrap; Escape closes and returns focus to the launcher; choosing an item closes it and calls `openApp`; a `pointerdown` outside closes it. A task button dispatches `taskbar`; after a minimise from the window's own button, focus goes to that window's task button. The active task is told by a filled `--signal` tab against an outlined one, not by colour alone.

- [ ] **Step 1: Write the failing tests**

```ts
test('the taskbar lists open windows in opening order and marks the active one', async ({
  page,
}) => {
  await open(page, 'contact')
  await open(page, 'cv')
  await expect(page.locator('.os-task')).toHaveText(['04 Contact', '01 CV'])
  await expect(page.locator('.os-task[data-app="cv"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.os-task[data-app="contact"]')).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})
test('a task button fronts a background window and minimises the active one', async ({ page }) => {
  await open(page, 'contact')
  await open(page, 'cv')
  await page.locator('.os-task[data-app="contact"]').click()
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  await page.locator('.os-task[data-app="contact"]').click()
  await expect(osWindow(page, 'contact')).toBeHidden()
  await expect(osWindow(page, 'cv')).toHaveAttribute('data-active', 'true')
  await page.locator('.os-task[data-app="contact"]').click()
  await expect(osWindow(page, 'contact')).toBeVisible()
})
test('minimise from the window: it stays in the taskbar and focus goes to its button', async ({
  page,
}) => {
  await open(page, 'cv')
  await page.getByRole('button', { name: 'Réduire CV' }).click()
  await expect(osWindow(page, 'cv')).toBeHidden()
  await expect(page.locator('.os-task[data-app="cv"]')).toBeFocused()
})
test('the launcher opens an app over a maximised window, with the keyboard', async ({ page }) => {
  await open(page, 'cv')
  await page.getByRole('button', { name: 'Agrandir CV' }).click()
  const launcher = page.getByRole('button', { name: 'Applications' })
  await launcher.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitem', { name: 'CV' })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('menuitem', { name: 'Retour au site' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(launcher).toBeFocused()
  await expect(launcher).toHaveAttribute('aria-expanded', 'false')
  await launcher.click()
  await page.getByRole('menuitem', { name: 'Contact' }).click()
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  await expect(page.locator('.os-menu')).toBeHidden()
})
test('a click outside closes the launcher; the clock runs', async ({ page }) => {
  await page.getByRole('button', { name: 'Applications' }).click()
  await page.mouse.click(640, 300)
  await expect(page.locator('.os-menu')).toBeHidden()
  await expect(page.locator('.os-taskbar .hud-clock')).toHaveText(/^BORDEAUX\s\d{2}:\d{2}$/)
})
```

- [ ] **Step 2: Run** `pnpm test:e2e os-taskbar` — expected: fail.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm test:e2e os-` — expected: pass.
- [ ] **Step 5: Commit** `feat(os): add the taskbar and the launcher`

---

### Task 6: Small screens, motion and the passage between page and desktop

**Files:**

- Modify: `src/styles/os.css`, `src/components/os/desktop.tsx`, `os-window.tsx`
- Test: `tests/e2e/os-small.spec.ts`, `tests/e2e/os-motion.spec.ts`

Under 700px (`matchMedia('(width < 700px)')` in script, the same query in CSS): every open window fills the desk whatever its `maximized` flag; no drag, no resize, no arrow-key move; the maximise control and the resize handle are not rendered; the reducer's rects are left untouched, so a wider viewport gives each window its place back. The icons are a grid on the desk, visible when no window is on screen.

Motion (design §6.7): open and restore fade and rise 8px in 200ms `ease-out`; close and minimise are instant (the element is hidden); dragging and resizing have no transition. Everything inside `@media (prefers-reduced-motion: no-preference)`. The view transition between `/` and `/os` is the router's (`viewTransition` on the two links: title bar close, `Site` and `Retour au site`), a 200ms cross-fade, switched off under reduced motion in CSS.

- [ ] **Step 1: Write the failing tests**

```ts
// os-small.spec.ts — test.use({ viewport: { width: 400, height: 800 } })
test('400px: a window fills the desk, with no maximise control and no overflow', async ({
  page,
}) => {
  await open(page, 'cv')
  const box = (await osWindow(page, 'cv').boundingBox())!,
    bar = (await page.locator('.os-taskbar').boundingBox())!
  expect([box.x, box.y, box.width, Math.round(box.y + box.height)]).toEqual([
    0,
    0,
    400,
    Math.round(bar.y),
  ])
  await expect(osWindow(page, 'cv').locator('[data-control="maximize"]')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(400)
})
test('400px: the bar does not drag; the taskbar and the launcher switch windows', async ({
  page,
}) => {
  await open(page, 'cv')
  await page.locator('.os-window__title').first().hover()
  await page.mouse.down()
  await page.mouse.move(200, 400)
  await page.mouse.up()
  expect((await osWindow(page, 'cv').boundingBox())!.y).toBe(0)
  await page.getByRole('button', { name: 'Applications' }).click()
  await page.getByRole('menuitem', { name: 'Contact' }).click()
  await expect(osWindow(page, 'contact')).toHaveAttribute('data-active', 'true')
  await page.locator('.os-task[data-app="cv"]').click()
  await expect(osWindow(page, 'cv')).toHaveAttribute('data-active', 'true')
})
test('400px: closing the last window shows the icons again', async ({ page }) => {
  await open(page, 'cv')
  await page.getByRole('button', { name: 'Fermer CV' }).click()
  await expect(page.locator('.os-icon[data-app="cv"]')).toBeVisible()
})
test('crossing 700px keeps the windows and gives their place back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await open(page, 'cv')
  await open(page, 'contact')
  const before = await osWindow(page, 'cv').boundingBox()
  await page.setViewportSize({ width: 600, height: 800 })
  await expect(page.locator('.os-task')).toHaveCount(2)
  expect((await osWindow(page, 'contact').boundingBox())!.width).toBe(600)
  await page.setViewportSize({ width: 1280, height: 800 })
  expect(await osWindow(page, 'cv').boundingBox()).toEqual(before)
})
// os-motion.spec.ts
test('nothing on the desktop animates on its own, and nothing lasts over 200ms', async ({
  page,
}) => {
  await page.goto('/os')
  await open(page, 'cv')
  const timings = await page.evaluate(() =>
    document.getAnimations().map((a) => a.effect!.getComputedTiming()),
  )
  expect(timings.every((t) => t.iterations !== Infinity && Number(t.duration) <= 200)).toBe(true)
})
test('reduced motion: opening a window runs no animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/os')
  await open(page, 'cv')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})
```

- [ ] **Step 2: Run** `pnpm test:e2e os-small os-motion` — expected: fail.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm test:e2e` — expected: the whole suite passes.
- [ ] **Step 5: Commit** `feat(os): fit small screens and add the window motion`

---

### Task 7: Accessibility pass, documents, final checks

**Files:**

- Create: `tests/e2e/os-a11y.spec.ts`, `docs/design/os/spec.md`, `docs/design/os/copy.md`, `docs/design/os/motion.md`, `docs/test-plans/os.md`
- Delete: `docs/design/os/design.md`, `docs/design/os/plan.md`
- Modify: `README.md` only if it lists the routes or the design docs; `AGENTS.md` Style line to name `docs/design/os/` beside `docs/design/home/`

- [ ] **Step 1: Write the tests** in `tests/e2e/os-a11y.spec.ts`, on the model of `a11y.spec.ts` and `brand-styles.spec.ts`

```ts
for (const [name, setup] of states)
  // 'empty', 'two windows', 'maximised', 'launcher open', '400px with a window'
  test(`axe: no violation, ${name}`, async ({ page }) => {
    await page.goto('/os')
    await setup(page)
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([])
  })
test('every control is at least 44 by 44', async ({ page }) => {
  // .os-icon, .os-task, .os-launcher, .os-window__control, [role="menuitem"], with two windows open
})
test('every colour on the desktop is a brand colour', async ({ page }) => {
  // computed color, background-color, border-color and SVG stroke of every element under .os ∈ BRAND_COLOURS (support/home.ts)
})
test('a window is a named dialog and its controls name it', async ({ page }) => {
  await open(page, 'cv')
  await expect(page.getByRole('dialog', { name: '01 CV' })).toBeVisible()
  for (const name of ['Réduire CV', 'Agrandir CV', 'Fermer CV'])
    await expect(page.getByRole('button', { name })).toBeVisible()
})
test('Tab order follows the DOM whatever the stack', async ({ page }) => {
  await open(page, 'contact')
  await open(page, 'cv') // cv is on top, and first in the DOM
  await page.locator('.os-icon[data-app="site"]').focus()
  await page.keyboard.press('Tab')
  await expect(osWindow(page, 'cv').locator('.os-window__bar')).toBeFocused()
})
test('hydration: no warning on /os and /os#cv', async ({ page }) => {
  /* as hydration.spec.ts */
})
```

- [ ] **Step 2: Run** `pnpm test:e2e os-a11y`, fix what fails in `os.css` or the components, run again until it passes.
- [ ] **Step 3: Decide open point 1 of the design** (WCAG 2.5.7). Dragging has a keyboard alternative but no single-pointer one for _moving_. If this pass keeps the design's reading (maximise is the single-pointer way to reach all of a window), write the reasoning in `spec.md`; otherwise add move buttons to the window and their tests.
- [ ] **Step 4: Write the documents.** `spec.md`: the design as built (structure, DOM contract of Tasks 3 to 5, the reducer's rules and constants, look, small screens, no-script behaviour, open points 2 and 3). `copy.md`: every text of the `os` block with an ID per row, marked as proposals to reread. `motion.md`: the two animations and the view transition, their durations and the reduced-motion rule. `docs/test-plans/os.md`: one line per spec file and what it proves. Delete `design.md` and `plan.md`.
- [ ] **Step 5: Run** `mise run check` and `pnpm test:e2e` — expected: both pass. Then `pnpm start` and try by hand, at 1280px and 400px: open four windows, drag, resize, minimise, maximise, launcher, back to the site, back button.
- [ ] **Step 6: Commit** `docs(os): add the desktop spec, copy, motion and test plan`
