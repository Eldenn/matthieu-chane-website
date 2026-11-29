# Desktop ("OS") design spec

Status: as built, first version (the skeleton). Companion files: `copy.md` (every visible text), `motion.md` (every animation). Test plan: `docs/test-plans/os.md`.

Brand reference: `BRAND.md` and `docs/design/home/spec.md` (quoted as "home §N"). The home page's rules apply here unless this file says otherwise.

## 1. Intent

The home page is the short version of Matthieu's profile. Its nav band is a window title bar, as if the page were a window of an operating system. Closing that window shows the desktop behind it, at `/os`: an OS in the brand's style, where each icon opens a window holding one part of the profile in more detail.

Why: the curious visitor gets something to explore, and the detail (full CV, stack, projects, later skills, lab, music, a terminal) has a place to live without making the home page longer. The recruiter who closes nothing reads the same page as before.

This version is the **skeleton**: the desktop, the window manager and four windows filled from content the site already had. The detailed content comes later, one app at a time (§9).

## 2. Goals, non-goals, anti-goals

**Goals**

- It behaves like an OS: several windows open at once, moved, stacked, minimised, maximised, resized, closed; a taskbar; a launcher.
- Adding an app is one entry in the content and one component for its body (§9).
- The home page stays as it is for someone who does not close it.
- WCAG 2.2 AA, usable with the keyboard alone, usable without JavaScript.

**Non-goals (this version)**

- The detailed content of the apps, and the apps Skills, Lab, Terminal, My Music.
- Remembering the windows between visits (no storage, as on the home page).
- Several windows of the same app, snapping to screen halves, virtual desktops, a context menu, draggable icons, a wallpaper setting.
- The boot screen on `/os`: it plays only on a first visit to `/` (`src/lib/boot.ts`).
- English.

**Anti-goals** (it fails if it does this, even if it works)

- Decoration that pretends: a control that does nothing, a fake file, a fake process, a made-up value. Every value shown is true (home §1, §4.7).
- An empty window or a visible `TO_COMPLETE` in production.
- A visitor stuck on the desktop with no obvious way back to the page.
- A look outside the brand: no rounded corner, no gradient wallpaper, no colour outside the ten, no synthwave (home §1).
- A heavier home page: `/` loads neither the desktop's script nor its stylesheet.

## 3. Approaches considered

1. **Same page.** The page is a window over the desktop; closing hides it with script. In-place effect, but no desktop without JavaScript, no back button, and the home page carries the whole OS.
2. **A second page `/os`, windows shown by CSS `:target`.** Works without JavaScript and each window has a URL, but one window at a time and nothing moves.
3. **A window manager.** Several windows, moved and stacked, with a taskbar. The most work, and the hardest to keep accessible and usable at 400px.

**Chosen: 3, on the route of 2, with 2 as what the page is before its script runs.** Matthieu asked for OS behaviour and several windows at once, which makes 3 the behaviour. The desktop lives on its own route, which keeps the back button, a shareable address and a light home page; and the `:target` windows of 2 are the state of the page without JavaScript.

What Matthieu decided: the title bar on the home page and its close leading to the desktop; a cyberpunk-style OS with icons, each opening a window on a part of his profile in more detail; OS behaviour with several windows at once; a skeleton first. The rest of this file is this design's proposal.

## 4. Routes and layout

- `/`: the home page. Its header is the title bar (home §2.3), drawn as a window's: edge to edge, the title tab `05 SITE` (the same `.window-tab`), and one window control, close, the windows' cross, a link to `/os`. No minimise or maximise there: they would do nothing.
- `/os`: the desktop (`src/routes/os.tsx`). No site header, no site footer. `<title>` and description from `os.meta`; `<meta name="robots" content="noindex">` while the windows only repeat the home page (open point 2).
- The root layout renders the skip link, the route and the boot screen. Each route brings its own `<main id="contenu">`: the home route between `SiteHeader` and `SiteFooter`, the desktop alone.
- The desktop's stylesheet (`src/styles/os.css`) is linked by the `/os` route's `head`, and its components are that route's chunk.

## 5. The desktop

```
┌──────────────────────────────────────────────────────────┐
│ ▣ CV      ┌─ 01 CV ─────────────────── _ ▢ ✕ ┐           │
│ ▣ STACK   │ …                                │           │
│ ▣ PROJET  │        ┌─ 04 CONTACT ───── _ ▢ ✕ ┐           │
│ ▣ CONTACT │        │ …                       │           │
│ ▣ SITE    └────────│                         │           │
│                    └─────────────────────────┘           │
├──────────────────────────────────────────────────────────┤
│ [M]  01 CV  04 CONTACT            VERSION 1.4.0 // BORDEAUX 14:32 │
└──────────────────────────────────────────────────────────┘
```

### 5.1 DOM contract

```html
<main id="contenu" class="os" data-os data-os-ready>   <!-- data-os-ready: set by React after hydration -->
  <h1 class="sr-only">Bureau · Matthieu Chane</h1>
  <div class="os-desk">                                 <!-- the area the windows live in -->
    <nav class="os-icons" aria-label="Applications du bureau">
      <ul role="list">
        <li><a class="os-icon" href="#cv" data-app="cv"><svg aria-hidden="true" /><span>CV</span></a></li>
        <!-- one per app, content order, then the way back: -->
        <li><a class="os-icon" href="/" data-app="site">…Site</a></li>
      </ul>
    </nav>
    <section class="os-window" id="cv" data-app="cv" aria-labelledby="os-title-cv"
             role="dialog" data-active="true" data-maximized="false" style="left; top; width; height; z-index">
      <header class="os-window__bar" role="group" tabindex="0" aria-label="CV : flèches pour déplacer, …">
        <h2 class="os-window__title" id="os-title-cv">01 CV</h2>
        <div class="os-window__controls">
          <button class="os-window__control" data-control="minimize" aria-label="Réduire CV">
          <button class="os-window__control" data-control="maximize" aria-label="Agrandir CV">
          <button class="os-window__control" data-control="close" aria-label="Fermer CV">
        </div>
      </header>
      <div class="os-window__body" tabindex="0">…</div>
      <span class="os-window__resize" aria-hidden="true"></span>
    </section>
    <!-- one section per app, in content order; this order never changes -->
  </div>
  <nav class="os-taskbar" aria-label="Barre des tâches">
    <div class="os-launcher-wrap">
      <button class="os-launcher" aria-haspopup="menu" aria-expanded="false" aria-controls="os-menu" aria-label="Applications">
      <ul class="os-menu" id="os-menu" role="menu" hidden>
        <li role="none"><button role="menuitem" data-app="cv">CV</button></li>
        <li role="none"><a role="menuitem" href="/">Retour au site</a></li>
      </ul>
    </div>
    <ul class="os-taskbar__windows" role="list">
      <li><button class="os-task" data-app="cv" aria-pressed="true">01 CV</button></li>
    </ul>
    <p class="os-taskbar__values hud">VERSION x.y.z // BORDEAUX HH:MM</p>
  </nav>
</main>
```

### 5.2 Icons, taskbar, launcher

- **On arrival** the desktop is empty: the icons, the taskbar, no window (unless the address has a hash, §6). Focus is not moved.
- **Icons**: a column on the left; a desk too short for it wraps them into more columns and scrolls to them, and the launcher menu scrolls too (400% zoom). One per app, plus "Site", a link to `/`. A single click, tap or Enter opens the app (a double click is not asked of a web or touch visitor). Opening an app that is already open brings its window to the front, and restores it if it was minimised.
- **Taskbar**: at the bottom. Left: the launcher, on the monogram. Middle: one button per open window, in opening order; the active one is a filled, cut `--signal` tab, the others an outlined tab (shape and colour), and `aria-pressed` says it. Right: true values only, in HUD style, reusing the home page's (version, Bordeaux clock via `HudClock`). Under 700px the values are hidden: the band is for the launcher and the windows.
  - A task button brings a background or minimised window to the front; on the active window it minimises it.
- **Launcher**: a menu on the monogram listing every app and "Retour au site". It is how an app is opened when a maximised window covers the icons. Menu-button pattern: click, Enter, Space or ArrowUp opens it with focus on the first item; ArrowUp and ArrowDown move, wrapping; Escape closes and returns focus to the launcher; choosing an item, clicking outside or tabbing out closes it.
- **Apps in this version**, all from existing content through the home page's own components (`src/components/os/apps.tsx`):
  - CV: the career log, "Ma façon de travailler", the facts (not the tracks chart).
  - Stack: the stack facts and the project's stack.
  - Projet: the project's texts and its repository link (the interactive demo stays on the home page).
  - Contact: the status and the four links.

## 6. Windows

All of a window's state is in one pure reducer, `src/lib/os-windows.ts`, in memory, reset on reload. One window per app.

| Action                              | Result                                                                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Open                                | Appears at the next cascade position, at the default size, on top, active; focus moves to its title bar.                            |
| Click or focus inside               | Becomes the active window and goes on top.                                                                                          |
| Drag the title bar                  | Moves the window (pointer events with capture; ends on release, cancel or lost capture).                                            |
| Drag the bottom-right corner        | Resizes it.                                                                                                                         |
| Arrow keys on the focused title bar | Move it by 16px; with Shift, resize it by 16px.                                                                                     |
| Minimise                            | Leaves the desk, stays in the taskbar; the next window in the stack becomes active; focus goes to its task button.                  |
| Maximise / restore                  | Fills the desk above the taskbar, then returns to its previous place and size. Also on a double click of the title bar.             |
| Close                               | Leaves the desk and the taskbar; the next window becomes active; focus goes to its title bar, or to the app's icon if none is left. |
| Desk resized                        | Every window is brought back inside it. Not under 700px, where no window floats: the places are kept for when there is room again.  |

Constants (all in `os-windows.ts`): default size `min(560, desk.w − 48)` × `min(420, desk.h − 48)`; cascade from `(136, 24)`, clear of the icon column, `+32, +32` per window, starting again after six; minimum size 280 × 200, or the desk if it is smaller; the title bar never leaves the desk: `x` in `[48 − w, desk.w − 48]`, `y` in `[0, desk.h − 44]`.

- The active window is told from the others by more than colour: its title tab is filled `--signal` and cut; the others are outlined.
- Escape does not close a window (it does not in an OS); it only closes the launcher.
- `/os#cv` opens that app's window at load, maximised, in the place `:target` already showed it, with no entrance and no focus move. A hash that names no app, or cannot be decoded, is ignored. The windows do not write to the history: back leaves the desktop.
- The windows sit in `.os-desk`, its own stacking context: no window passes over the taskbar.

**Under 700px** (`(width < 700px)`): no floating windows. Every open window fills the desk; no drag, no resize, no arrow-key move, no maximise control. The taskbar and the launcher switch between windows. Crossing 700px keeps the windows open; above it they float again where they were. While a window fills the desk (under 700px, or maximised) the icons it covers are `inert`, and its title bar is not a tab stop and says nothing about arrows: it cannot move.

## 7. Before the script, and semantics

- The prerendered `/os` is already the desktop, so nothing moves at hydration and no head script is needed: the same `100dvh` ground, icons and taskbar, and no window showing. Each app is a `<section>`, hidden by CSS unless it is the `:target`.
- Without JavaScript, or with the bundle blocked, the icons are plain links to `#cv`, `#stack`…: the targeted section shows as one window filling the desk, and its close control is a link to `/os`. One window at a time, nothing moves, but every content is reachable and no control is dead. The controls that need script (minimise, maximise, resize, task buttons, launcher) are not rendered until `data-os-ready`.
- Hydrated, a window is a named, non-modal `role="dialog"` (no focus trap, nothing `inert` behind). Its title bar is a focusable group whose name says what the arrows do. Its body is focusable so that a body that scrolls and holds no link can be scrolled with the keyboard.
- DOM order of the windows is the apps' order in the content and never changes; the stack is only `z-index`. Tab order stays stable.
- Targets are 44 × 44px at least: icons, window controls, task buttons, launcher, menu items.
- Focus rings follow home §4.5 (cyan, 2px), drawn inside the element where the desk would clip them. A cut corner is never on a focusable element.

## 8. Look

The brand, with the boot windows (home §2.4.1) as the model. A proposal for Matthieu to adjust.

- Ground: `--nuit`, with the wallpaper: a printed circuit of dim `--petrole-trait` tracks at 45° and 90° travelled by small cyan, magenta and yellow pulses, with a band that slips out of register now and then (`motion.md` O3, O4). No streaks (they belong to the hero and Contact), no gradient.
- Window: `--petrole` panel, no radius, no `box-shadow`; floating, the same box 6px down and right in flat `--cyan`, as the boot windows; a title tab `0n NAME` with the small cut corner; a 1px `--petrole-trait` line under the bar; body in the home page's type scale.
- Icons: a 48px outlined tile (`--acier`, `--signal` on hover and focus) with a 1.5px-stroke pictogram and a mono 12px uppercase label; inline SVG in `src/components/os/icons.tsx`, one colour treatment for all.
- Taskbar: `--petrole` band, 1px `--petrole-trait` on top. Launcher menu: `--petrole-clair`, 1px `--petrole-trait`.
- Motifs on this page: cut corner (title tabs, active task) and HUD labels (taskbar values). The circuit is not a brand motif: it is this page's ground.

## 9. Adding an app

1. Add its id to `OsAppId` and an entry to `os.apps` (id, label, title) in `src/content/`.
2. Write its body component and add it to `APP_BODIES` in `src/components/os/apps.tsx`; draw its pictogram in `icons.tsx`.
3. Add its texts to `copy.md`. Every fact it shows lives in `src/content/`.

An app listed in the content with no body is not shown.

## 10. Open points

1. **WCAG 2.5.7 (dragging movements).** Moving and resizing by drag have a keyboard alternative (arrows on the title bar) and no single-pointer one. This version's reading: what the visitor must be able to do with a single pointer is reach and read every window, which the taskbar (bring to front) and maximise give in one click each; free placement is a convenience. If a stricter reading is wanted, add move and resize buttons to the window.
2. `noindex` on `/os` until the detailed content exists: Matthieu's call.
3. The French UI labels of `copy.md` are proposals until Matthieu rereads them.
4. Under 700px the taskbar shows no live value (version, clock): they did not fit beside the launcher and a task button at 400px.
