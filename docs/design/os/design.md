# Desktop ("OS") design

Status: design, to approve. Nothing is built yet. Once built, this file is replaced by `spec.md`, `motion.md` and `copy.md` in this folder, as for the home page.

Brand reference: `BRAND.md` and `docs/design/home/spec.md` (quoted as "home §N"). The home page's rules apply here unless this file says otherwise.

## 1. Intent

The home page is the short version of Matthieu's profile. It gets a window title bar at the top, as if the page were a window of an operating system. Closing that window shows the desktop behind it: an OS in the brand's style, where each icon opens a window holding one part of the profile in more detail.

Why: the visitor who is curious gets something to explore, and the detail (full CV, stack, projects, later skills, lab, music, a terminal) has a place to live without making the home page longer. The recruiter who closes nothing reads the same page as today.

This first version is the **skeleton**: the desktop, the window manager and four windows filled from the content the site already has. The detailed content comes later, one app at a time.

## 2. Goals, non-goals, anti-goals

**Goals**

- It behaves like an OS: several windows open at once, moved, stacked, minimised, maximised, resized, closed; a taskbar; a launcher.
- Adding an app later is one entry in the content and one component for its body, nothing else.
- The home page stays as it is for someone who does not close it.
- WCAG 2.2 AA, usable with the keyboard alone, readable without JavaScript.

**Non-goals (this version)**

- The detailed content of the apps, and the apps Skills, Lab, Terminal, My Music.
- Remembering the windows between visits (no storage, as on the home page).
- Several windows of the same app, snapping to screen halves, virtual desktops, a context menu, draggable icons, a wallpaper setting.
- English.

**Anti-goals** (it fails if it does this, even if it works)

- Decoration that pretends: a control that does nothing, a fake file, a fake process, a made-up value. Every value shown is true (home §1, §4.7).
- An empty window or a visible `TO_COMPLETE` in production.
- A visitor stuck on the desktop with no obvious way back to the page.
- A look outside the brand: no rounded corner, no gradient wallpaper, no colour outside the ten, no synthwave (home §1).
- A heavier home page: the desktop's code is not loaded by `/`.

## 3. Constraints

- `AGENTS.md`: every visible text and fact in `src/content/`, read through `useContent()`; brand colours only through tokens; no third-party asset; no `target="_blank"`; no new dependency without need (none is needed here).
- The site is prerendered (`vite.config.ts`, `crawlLinks`): `/os` is reached by a link from `/`, so it is prerendered too, and the build fails if it crashes.
- The root layout (`src/routes/__root.tsx`) wraps every route in the site header and footer. The desktop has neither, so that wrapping has to move (see §6.1).
- The boot screen plays only on a first visit to `/` with no hash (`src/lib/boot.ts`). It is not touched: `/os` never boots. Booting into the desktop would mean reworking the boot's head script (its logo step waits on the hero image) and is out of scope.
- Home §2.3 keeps the nav non-sticky to save height on a 400px screen. The title bar replaces the nav band; it does not add a second band.

## 4. Approaches

1. **Same page.** The page is a window over the desktop; closing hides it with script. In-place effect, but no desktop without JavaScript, no back button, and the home page carries the whole OS.
2. **A second page `/os`, windows shown by CSS `:target`.** Works without JavaScript and each window has a URL, but one window at a time and nothing moves.
3. **A window manager.** Several windows, moved and stacked, with a taskbar. The most work, and the hardest to keep accessible and usable at 400px.

**Chosen: 3, on the route of 2.** Matthieu asked for OS behaviour and several windows at once, which rules out 2's `:target` windows and makes 3 the behaviour. The desktop still lives on its own route `/os`, as in 2: that keeps the back button, a shareable address, a no-JavaScript fallback and a light home page, which 1 gives up.

## 5. What Matthieu decided

- The home page shows an OS-style window bar at the top; closing the window leads to the desktop.
- The desktop is a cyberpunk-style OS with icons; each icon opens a window on a part of his profile, in more detail than the home page.
- It must behave like an OS, and several windows can be open at once.
- This version is the skeleton; the content is filled in afterwards, from material that already exists.

Everything in §6 beyond these four points is a proposal of this document, not something Matthieu specified. He accepted the outline in §6.2 and §6.3 on the condition that it behaves like an OS.

## 6. Design

### 6.1 Routes and layout

- `/` : the home page. Its header becomes the title bar (§6.2). Footer unchanged.
- `/os` : the desktop. No site header, no site footer. The skip link stays and targets the desktop's `<main>`.
- The header and footer leave the root layout and go to the home route (or to a pathless layout route around it). The root keeps the document, the content provider, the skip link, the motion runtime and the boot screen.
- `/os` is its own chunk: check in the build output that `/` does not load the window manager.
- `<title>` and description of `/os` come from the content. `/os` carries `<meta name="robots" content="noindex">` while its windows only repeat the home page; removing it is a content decision for when the detail is in.

### 6.2 The title bar on the home page

- The Night band of home §2.3 (same height, colours, links, monogram), plus, on the right, **one** window control: close.
- Close is a link to `/os` (an `<a>`, so it works without JavaScript), 44 × 44px at least, with a French accessible name that says what happens (for example "Fermer la fenêtre et ouvrir le bureau").
- No minimise and no maximise button on this bar: they would do nothing.
- Under 600px the close control stays on the monogram's row, at the right edge.
- Going to `/os` and back uses a view transition when the browser has one and motion is allowed; otherwise it is an ordinary navigation.

### 6.3 The desktop

```
┌──────────────────────────────────────────────────────────┐
│ ▣ CV                                                     │
│          ┌─ 01 CV ──────────────────── _ ▢ ✕ ┐           │
│ ▣ STACK  │ …                                 │           │
│          │        ┌─ 02 CONTACT ────── _ ▢ ✕ ┐           │
│ ▣ PROJET │        │ …                        │           │
│          └────────│                          │           │
│ ▣ CONTACT         └──────────────────────────┘           │
│ ▣ SITE                                                   │
├──────────────────────────────────────────────────────────┤
│ [M]  01 CV  02 CONTACT        VERSION 1.4.0 · BORDEAUX 14:32 │
└──────────────────────────────────────────────────────────┘
```

- The desktop fills the viewport exactly (`100dvh`), and the page does not scroll; window bodies scroll.
- **On arrival** the desktop is empty: the icons, the taskbar, no window (unless the address has a hash, §6.4). Focus is not moved.
- **Icons**: a column on the left. One per app, plus "Site", a link to `/`. A single click, tap or Enter opens the app (a double click is not asked of a web or touch visitor). Opening an app that is already open brings its window to the front, and restores it if it was minimised.
- **Taskbar**: at the bottom. Left: the launcher, on the monogram. Middle: one button per open window, in opening order, with the active one marked by shape and colour. Right: true values only, reusing the home HUD (version, Bordeaux clock via `HudClock`).
  - Taskbar button: on a background or minimised window it brings it to the front; on the active window it minimises it.
- **Launcher**: a menu opened from the monogram, listing every app and "Retour au site". It is how an app is opened when a maximised window covers the icons. Closes on Escape, on choosing, and on a click outside.
- **Apps in this version**, all from existing content, reusing the home components where they fit:
  - CV: the career log (entries, way of working, facts).
  - Stack: the stack facts and the project's stack.
  - Projet: the project's texts and its repository link (the interactive demo stays on the home page).
  - Contact: the status and the four links.
- The list of apps (id, label, window title, icon name) is in `src/content/`; a map from id to body component is in the code. An app with no body component is not listed.

### 6.4 Windows

State per window: open or not, minimised, maximised, position, size, rank in the stack. One window per app. All of it lives in one reducer, in memory, reset on reload.

| Action                | Result                                                                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open                  | Appears at the next cascade position (each one offset from the previous, as the boot windows are), at a default size that fits the viewport, on top, active, focus moved into it.                                   |
| Click or focus inside | Becomes the active window and goes on top.                                                                                                                                                                          |
| Drag the title bar    | Moves the window. Pointer events with pointer capture; no text selection while dragging. The title bar can never leave the desktop: at least its full height and 48px of its width stay visible, above the taskbar. |
| Resize                | From the bottom-right corner, within a minimum size and the desktop. Native CSS `resize` if it can be styled within the brand, a small pointer handle otherwise.                                                    |
| Minimise              | Leaves the desktop, stays in the taskbar; the next window in the stack becomes active; focus goes to its taskbar button.                                                                                            |
| Maximise / restore    | Fills the desktop above the taskbar, then returns to its previous position and size. Also on a double click of the title bar.                                                                                       |
| Close                 | Removed from the desktop and the taskbar; the next window becomes active; focus goes to it, or to the app's icon if none is left.                                                                                   |
| Viewport resized      | Every window is brought back inside the desktop.                                                                                                                                                                    |

- The active window is told from the others by more than colour (title tab filled `--signal` when active, outlined when not).
- Arrow keys on a focused title bar move the window by a fixed step; with Shift they resize it. So nothing needs a pointer.
- Escape does not close a window (it does not in an OS); it only closes the launcher.
- `/os#cv` opens that app's window at load. The windows do not write to the history: back leaves the desktop.

**Under 700px**: no free-floating windows. Every open window is maximised; no drag, no resize, no maximise button. The icons show when no window is on screen; the taskbar and the launcher switch between windows.

### 6.5 Without JavaScript, and semantics

- The prerendered `/os` is already the desktop, so nothing jumps at hydration and no head script is needed: the same `100dvh` ground, icons and taskbar, and no window showing. Each app is a `<section>` with its heading, hidden by CSS unless it is the `:target`.
- Before hydration, without JavaScript or with the bundle blocked, the icons are plain links to `#cv`, `#stack`…: the targeted section shows as one maximised window, and its close control is a link to `/os`. One window at a time, nothing moves, but every content is reachable and no control is dead. Controls that need script (minimise, maximise, resize, taskbar buttons, launcher) are hidden until a `data-os-ready` attribute is set after hydration, as the demo does.
- Hydrated: the reducer takes over from `:target` (a section targeted at load becomes the first open window, in place) and the sections become the windows. Each is a named, non-modal region (`role="dialog"` with `aria-labelledby`, no focus trap, nothing `inert` behind). The window controls are `<button>`s with French accessible names that include the window's title. The taskbar is a named `<nav>`; the launcher follows the menu-button pattern.
- DOM order of the windows is the order of the apps in the content and never changes; the stack is only `z-index`. Tab order stays stable.
- Dragging is never the only way: keyboard move, maximise, and the taskbar reach everything (WCAG 2.5.7 by offering maximise as the single-pointer way to see a whole window; to confirm in the accessibility pass).
- Targets 44 × 44px for the window controls, taskbar buttons and icons.

### 6.6 Look

The brand, with the boot windows (home §2.4.1) as the model. All of this is a proposal; the look is Matthieu's to adjust on a mockup or on the first build.

- Ground: `--nuit`, plain. No streaks (they belong to the hero and Contact), no gradient.
- Window: `--petrole` panel, no radius, no `box-shadow`; the flat `--cyan` copy 6px down and right, as the boot windows; a title tab `0n NAME` with the small cut corner; body in the home page's type scale.
- Icons: a square outline tile with a 1.5px-stroke pictogram and a mono 12px uppercase label; drawn in the repository as SVG, no icon font, one colour treatment for all (not one colour per app).
- Taskbar: `--petrole` band, 1px `--petrole-trait` on top; values in HUD style because they are true data.
- Motifs on this page: cut corner (title tabs) and HUD labels (taskbar). Nothing else.

### 6.7 Motion

- Open, close, minimise, maximise: 200ms at most, `ease-out`, transform and opacity only; instant under reduced motion. Nothing moves on its own.
- Dragging and resizing follow the pointer directly, with no easing.
- The flash budget of `motion.md` holds: no `--signal` area larger than a title tab lights up.

### 6.8 Content

New `os` block in `SiteContent` (`types.ts`, `fr.ts`): the page's title and description, the title bar's close label, the apps (id, label, title), the labels of the window controls, taskbar, launcher and "Site" entries. All French UI texts are written in `copy.md` of this folder, as proposals for Matthieu to reread. No fact is added: the windows read `career`, `project`, `contact` and `hud` as they are.

### 6.9 Documents changed in the same PR

- `docs/design/home/spec.md` §2.3 and `copy.md` §2 (the nav becomes the title bar).
- `docs/design/os/`: this file becomes `spec.md`, with `copy.md` and `motion.md`.
- `docs/test-plans/`: a plan for `/os`.

## 7. Checks

- A unit check of the window reducer, with no browser: open, focus, close, minimise, maximise and restore, move and resize clamped to the desktop, viewport shrink. It is the one piece of real logic.
- End-to-end on `/os`, on the model of the home page's: axe, keyboard only (open two windows, switch, move, minimise, restore, close, focus lands where §6.4 says), no JavaScript and blocked bundle (each icon shows its section, close returns to the empty desktop), no layout shift at hydration, 400px layout with no horizontal scroll, hydration with no warning, reduced motion.
- End-to-end on `/`: the close link reaches `/os`, back returns; the existing suite still passes.
- `mise run check` and `pnpm test:e2e`.

## 8. Left to the builder

- How the header and footer leave the root layout (home route or pathless layout).
- Native `resize` or a pointer handle, after trying the native one against the brand.
- The exact default sizes, cascade offsets, minimum size and keyboard steps.
- The file split of the desktop's components and styles (a separate stylesheet for `/os` is expected, so `/` does not load it).
- Whether the view transition is the router's or the browser's cross-document one.
- The pictograms.

## 9. Open points

1. WCAG 2.5.7 (dragging): this design treats maximise plus keyboard move as the alternative. If the accessibility pass disagrees, add move buttons to the window.
2. `noindex` on `/os` until the detailed content exists: a proposal, Matthieu's call.
3. The French UI labels are proposals until Matthieu rereads `copy.md`.
