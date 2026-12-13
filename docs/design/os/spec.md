# Desktop ("OS") design spec

Status: as built, first version (the skeleton). Companion files: `copy.md` (every visible text), `motion.md` (every animation). Test plan: `docs/test-plans/os.md`.

Brand reference: `BRAND.md` and `docs/design/home/spec.md` (quoted as "home §N"). The home page's rules apply here unless this file says otherwise.

## 1. Intent

The page is a desktop: an OS in the brand's style, where each icon opens a window holding one part of Matthieu's profile. The site itself, the short version of the profile, is one of its apps, "Site", and it is the one that is open, maximised, when the page loads. A visitor who touches nothing reads the site; one who closes, minimises or restores its window finds the desktop behind it and the other apps.

Why: the curious visitor gets something to explore, and the detail (full CV, skills, projects, later a lab, music, a terminal) has a place to live without making the site longer.

This version is the **skeleton**: the desktop, the window manager, the site as an app and four windows. Three are filled from content the site already had; Skills is the first app with its own content (§5.3). The rest comes later, one app at a time (§9).

## 2. Goals, non-goals, anti-goals

**Goals**

- It behaves like an OS: several windows open at once, moved, stacked, minimised, maximised, resized, closed; a taskbar; a launcher.
- The site is an app like the others: same window, same controls, same place among the icons and in the launcher.
- Everything is at the root, `/`. There is no second page.
- Adding an app is one entry in the content and one component for its body (§9).
- WCAG 2.2 AA, usable with the keyboard alone, usable without JavaScript.

**Non-goals (this version)**

- The detailed content of the other apps, and the apps Lab, Terminal, My Music.
- Remembering the windows between visits (no storage).
- Several windows of the same app, snapping to screen halves, virtual desktops, a context menu, draggable icons, a wallpaper setting.
- A site that lays itself out on its window's width: its breakpoints read the viewport, so in a restored window narrower than the screen it keeps the screen's layout (open point 5).
- English.

**Anti-goals** (it fails if it does this, even if it works)

- Decoration that pretends: a control that does nothing, a fake file, a fake process, a made-up value. Every value shown is true (home §1, §4.7).
- An empty window or a visible `TO_COMPLETE` in production.
- A visitor who closed the site with no obvious way to open it again: its icon and the launcher both do.
- A look outside the brand: no rounded corner, no gradient wallpaper, no colour outside the ten, no synthwave (home §1).

## 3. Approaches considered

1. **A second page `/os`**, reached by closing a title bar drawn on the home page. Built first; it kept the home page light and gave the desktop its own address, but the site was not an app: its bar only imitated a window's, and closing it was a navigation.
2. **One page, the site as a window.** The desktop is the page; the site is its first app, open and maximised. The site scrolls inside its window, and the page carries the whole desktop.

**Chosen: 2**, on Matthieu's decision (2026-11-30): "the site must really be treated as another app; everything at the root and no `/os`; by default it opens on the site, full screen, and I can then close it like the other apps." Before its script runs the page shows one window at a time through CSS `:target` (§7).

What Matthieu decided: a cyberpunk-style OS with icons, each opening a window on a part of his profile in more detail; OS behaviour with several windows at once; a skeleton first; the site as one of the apps, at the root. The rest of this file is this design's proposal.

## 4. Route, addresses and the site's window

- `/` is the only page (`src/routes/index.tsx` renders `Desktop`). The root layout renders the skip link, the route and the boot screen. The desktop's stylesheet (`src/styles/os.css`) is linked by the route's `head`.
- The site is the app `site`, the last of the apps (`05 SITE`). Its window's bar carries the site's nav, `SiteNav` (home §2.3), between the title tab and the controls: an app may put its own nav there (`APP_BARS` in `apps.tsx`). Its window's body is the former home page: the five sections in `<div id="contenu">`, the skip link's target, and `SiteFooter`.
- **The site scrolls in its window's body**, not in the document: the document never scrolls, and the taskbar is always on screen. The in-page anchors (`#parcours`…), the scroll-driven effects and the in-view pauses of the home page work on that scroller unchanged.
- Addresses: `/` opens the site; `/#parcours` (any section) opens the site at that section; `/#app-cv` opens that app alone; `/#bureau` opens the desk with no window. A window's id in the document is `app-<id>`, because the site's sections keep the bare names (`#contact`, `#projet`).
- At load the site (or the app the address names) is maximised, in place, with no entrance and no focus move. On a first visit only, the boot screen leaves on the site's window set back from the desk's edges, icons beside it, before it grows to fill the desk (`motion.md` O2): the one moment that tells a visitor who touches nothing that the page is a desktop. Restored, the site's floating size is large: from the cascade's origin to 24px of the desk's right and bottom edges.
- The boot screen plays over the page on a first visit, as before (`src/lib/boot.ts`). A wheel turn over it skips it; the next one scrolls the site.

## 5. The desktop

```
┌──────────────────────────────────────────────────────────┐
│ ▣ CV      ┌─ 01 CV ─────────────────── _ ▢ ✕ ┐           │
│ ▣ SKILLS  │ …                                │           │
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
<main class="os" data-os data-os-ready>               <!-- data-os-ready: set by React after hydration -->
  <div class="os-desk" id="bureau">                             <!-- the area the windows live in -->
    <nav class="os-icons" aria-label="Applications du bureau">
      <ul role="list">
        <li><a class="os-icon" href="#app-cv" data-app="cv"><svg aria-hidden="true" /><span>CV</span></a></li>
        <!-- one per app, content order, then the way back: -->
        <li><a class="os-icon" href="/" data-app="site">…Site</a></li>
      </ul>
    </nav>
    <section class="os-window" id="cv" data-app="cv" aria-labelledby="os-title-cv"
             role="dialog" data-active="true" data-maximized="false" style="left; top; width; height; z-index">
      <header class="os-window__bar" role="group" tabindex="0" aria-label="CV : flèches pour déplacer, …">
        <h2 class="os-window__title" id="os-title-cv">01 CV</h2>
        <!-- the site's window only: <nav class="site-nav" aria-label="Navigation principale"> -->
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
- **Launcher**: a menu on the monogram listing every app, the site included. It is how an app is opened when a maximised window covers the icons. Menu-button pattern: click, Enter, Space or ArrowUp opens it with focus on the first item; ArrowUp and ArrowDown move, wrapping; Escape closes and returns focus to the launcher; choosing an item, clicking outside or tabbing out closes it.
- **Apps in this version** (`src/components/os/apps.tsx`), from existing content through the home page's own components, except Skills:
  - CV: a file: the career log as a timeline, beside a sheet with "Ma façon de travailler" and the facts (§5.5; not the tracks chart).
  - Skills: every skill of the CV, tied to a 3D brain (§5.3).
  - Projets: a rack of cartridges, one per project, loaded into a reader (§5.4).
  - Contact: the status and the five links, at most 45rem wide. The status has the CV intro's `--signal` left border and follows the app's width (`clamp(17px, 3.6cqi, 24px)`). The e-mail, the app's one action, is a cut card (the CV card's two layers, border `--cyan` on hover) whose address follows the app's width too, so it never breaks in a small window. The four networks are one-line rows (name, address, arrow; 44px high, `border-top: 1px solid var(--petrole-trait)` between them), in two columns from 640px of app width. The whole fits the default window without scrolling.

### 5.3 Skills

Matthieu's request (2026-12-01): in place of the Stack app, a Skills app where all his skills are tied to a 3D brain, cyberpunk style, from a model he provided.

- **Content**: `skills.groups` in `src/content/`: the six groups of his CV in its order (Back-end, Front-end, Data, Cloud & DevOps, IA, Pratiques), then "Aussi pratiqué" (the CV's "Also worked with"). Languages, degrees and certifications are not skills and stay out.
- **The list is the app.** `Skills` (`skills.tsx`) renders a list of groups, each an `h3` and a list of skills set as mono tags. The heading ends with the number of skills in the group, on two digits (`BACK-END · 09`), counted from the content and `aria-hidden`: the list already says it. It is prerendered, read without JavaScript, and the only thing assistive technology gets: the brain and its lines are `aria-hidden`.
- **The brain** is drawn over that list when the app is at least 640px wide and WebGL works. The groups then stand in two columns on each side of it, both aligned left, and a 1px line ties each group's heading to its area of the brain: Front-end to the frontal lobe, Pratiques to the prefrontal cortex, IA to the top, Data to the temporal lobe, Back-end to the back, Cloud & DevOps to the cerebellum, "Aussi pratiqué" to the brain stem. The pairing is this design's call, not anatomy lessons. A line runs level from the heading to the edge of the brain's stage, then makes one bend to a 6px node on the area. The bend is drawn only while the area is in sight on the group's own half of the brain, so that no line crosses the brain; the rest of the time the line stops at the stage, dimmed (`--petrole-trait`).
- **Interaction**: a group is active under the pointer, when it has focus (the groups are focusable while the brain is mounted, and only then) or once tapped, until a tap elsewhere. Its area turns to face the visitor, leaning towards the group's column, and is marked: line and node in `--signal`, a cyan light on the area. In the list its heading becomes the filled, cut `--signal` tab of the active window (§6), its tags take a `--cyan` border and `--os` text, and the other groups go `--acier`. A horizontal drag on the brain turns it (a vertical swipe still scrolls). Nothing here is the only way to read anything.
- **Loading**: three.js and the model (`src/components/os/brain.glb`, 0.9 MB: 30k triangles in meshopt, three 1024px WebP textures) are a separate chunk and a fingerprinted file, cached for good, fetched the first time the Skills window is on screen and wide enough; never with the page, never under 640px. Without WebGL, or if the model fails, the list stays as it is.
- **Window**: Skills opens large, as the site does (§4): the brain needs the room.
- **Colours**: the scene reads `--cyan` and `--signal` from the stylesheet; the model's texture was generated from the brand's colours. The canvas is transparent on the window's `--petrole`.
- Motion: `motion.md` O5.

Approaches considered: (1) real-time 3D with three.js, about 155 kB gzipped, loaded on demand; (2) a pre-rendered turntable of the model with SVG lines, with no dependency but no free rotation and no line that follows an area. **Chosen: 1**, by Matthieu.

### 5.4 Projets

Matthieu's request (2026-12-01): make the Projets app stylish, cyberpunk and original; a project is chosen "as one loads something into a machine".

- **Why**: the app was the home page's project texts stacked in a small window, with no picture and nothing to do. It should be the place where a project is picked up and looked at.
- **Content**: `projects.items`, unchanged; the app adds no fact. New interface labels only (`copy.md`): the cartridge's code `CRT-{rank}`, the reader's name `Lecteur`, the loading line `Chargement {name}` and its `OK`. What illustrates a project on the home page is shown here too, through the home page's own components: the interactive demo of the first project (Matthieu's request, 2026-12-02; each of the two demos has its own state) and the captures of a project that has some.
- **The list is the app.** Prerendered and without JavaScript, every project is in the page in full, one under the other, as before: the same sheets as in the reader. The rack is not rendered.
- **The rack**, once hydrated: a column of cartridges on the left, one per project in the content's order, and the reader on the right. A cartridge is a `--petrole-clair` tile with a 1px `--petrole-trait` border, the cut corner (drawn on a pseudo-element, never on the focusable element), its code in HUD style and the project's name. The column stays in sight while the sheet scrolls. Under 640px of app width the cartridges become a row above the reader.
- **Loading a cartridge**: a click, a tap or the keyboard loads it into the reader, which then shows that project's sheet and no other. The loaded cartridge is told from the others by more than colour: it sits 8px towards the reader, its border is `--cyan`, its code is the filled, cut `--signal` tab of the active window (§6), and `aria-selected` says it. The first cartridge is loaded when the app opens.
- **The reader**: a status bar on top (`LECTEUR`, then `CHARGEMENT {NAME}`, a thin `--cyan` bar and `OK`), and under it the sheet: name, slogan, the texts, the stack as mono tags (the Skills app's tags, from `stack` split on its slashes) and the repository link, then what illustrates it: the demo in the home page's cut card, the captures. From 1000px of app width the sheet is two columns, the text (6fr) and beside it the illustrations (5fr), both starting at the top, so that a picture is in sight with the project's name; under that width the illustrations come after the text. The reader is a `--nuit` screen with a 1px `--petrole-trait` border.
- **Semantics**: the tabs pattern. The rack is a `tablist` named by the section's title, each cartridge a `tab`, the sheet its `tabpanel`; ArrowUp, ArrowDown, ArrowLeft and ArrowRight move and load, wrapping, Home and End go to the ends, and only the loaded cartridge is a tab stop. The status bar is `aria-hidden`: the tab's selected state already says what is loaded.
- **Window**: Projets opens large, as Skills does: the rack and the captures need the room.
- **Motion** (`motion.md` O6): on loading a cartridge, once, about 600ms: the bar fills in eight steps over 400ms while the sheet is held back, then `OK` shows and the sheet is uncovered from the top in 200ms (`--ease-out`). Nothing loops and nothing runs on its own. The cartridge loaded when the app opens plays nothing. Under reduced motion the sheet changes at once.
- **Not in this version**: an empty reader waiting for a first cartridge (a click before any content), a counter in the loading line, sound, a demo for the projects that have none.

Approaches considered: (1) the rack of cartridges and its reader, in React and CSS with no dependency; (2) a console where `> load coreloom-uml` types itself and the project prints as a boot log: long prose in mono reads badly, the captures do not fit, and it takes the place of the terminal app planned for later; (3) a 3D object per project, as the Skills brain: no model exists, and three.js would load for two projects. **Chosen: 1**, by Matthieu.

### 5.5 CV

Matthieu's request (2026-12-02): a CV app styled cyberpunk, easier to read.

- **Content**: `career`; the app adds no fact and no label. The portrait (Matthieu's request, 2026-12-03) is the hero's (home §2.4), here with its hazard bands. The intro, then the log, then the sheet.
- **The log** is a timeline: a 1px `--petrole-trait` line down the left, a 45° diamond on it per entry (outlined `--acier`, filled `--signal` while the position is open). Each entry is a `--petrole-clair` card with the cut corner and a 1px `--petrole-trait` border (on pseudo-elements, as the cartridges), `--cyan` under the pointer. Its top row: the rank on two digits (`aria-hidden`: the list already numbers), the track (`career.tracks.lanes`) as an outlined tab, filled and cut `--signal` while open, and the dates on the right, `--signal` while open. An open position is told by more than colour: the filled diamond and tab, and its end date `aujourd'hui`.
- **The sheet**: a `--nuit` screen with a 1px `--petrole-trait` border, as the Projets reader: Matthieu's portrait (`portrait`, `public/brand/portrait-signal.webp`: a two-colour print on `--signal`, snapped to the brand's colours, 640px for a 252px box, the cut corner, loaded when the CV is first shown), then "Ma façon de travailler" in `--signal`, its items marked with small `--cyan` diamonds, then the facts, their terms in HUD style and the stack as mono tags (the Skills app's tags, split on its slashes).
- **Layout**: from 720px of app width (container query) the sheet stands at 300px to the right of the log and stays in sight while the log scrolls; under it, it follows the log.
- **Window**: CV opens large, as Projets does: the sheet needs the room.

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
- The window open at load is the one §4's addresses name. A hash that names no app, or cannot be decoded, opens the site. The windows do not write to the history.
- The windows sit in `.os-desk`, its own stacking context: no window passes over the taskbar.

**Under 700px** (`(width < 700px)`): no floating windows. Every open window fills the desk; no drag, no resize, no arrow-key move, no maximise control. The taskbar and the launcher switch between windows. Crossing 700px keeps the windows open; above it they float again where they were. While a window fills the desk (under 700px, or maximised) the icons it covers are `inert`, and its title bar is not a tab stop and says nothing about arrows: it cannot move.

## 7. Before the script, and semantics

- The prerendered page is already the desktop with the site filling the desk, so nothing moves at hydration and no head script is needed: the same `100dvh` ground, icons under the window and taskbar. Each app is a `<section>`; before `data-os-ready` CSS shows one of them, filling the desk: the `:target`, else the site, and none when the target is the desk (`#bureau`).
- Without JavaScript, or with the bundle blocked, the icons are plain links to `#app-cv`, `#app-site`…: the targeted section shows as the one window, and its close control is a link to `#bureau`. One window at a time, nothing moves, but every content is reachable and no control is dead. The controls that need script (minimise, maximise, resize, task buttons, launcher) are not rendered until `data-os-ready`.
- Hydrated, a window is a named, non-modal `role="dialog"` (no focus trap, nothing `inert` behind). Its title bar is a focusable group whose name says what the arrows do. Its body is focusable so that a body that scrolls and holds no link can be scrolled with the keyboard; the site's body, a page full of links, is not a tab stop.
- DOM order of the windows is the apps' order in the content and never changes; the stack is only `z-index`. Tab order stays stable.
- Targets are 44 × 44px at least: icons, window controls, task buttons, launcher, menu items.
- Focus rings follow home §4.5 (cyan, 2px), drawn inside the element where the desk would clip them. A cut corner is never on a focusable element.

## 8. Look

The brand, with the boot windows (home §2.4.1) as the model. A proposal for Matthieu to adjust.

- Ground: `--nuit`, with the wallpaper: a printed circuit of dim `--petrole-trait` tracks at 45° and 90°, on three levels of depth (finer, dimmer and slower the further back), travelled by small cyan, magenta and yellow pulses, with a band that slips out of register now and then (`motion.md` O3, O4). No streaks (they belong to the hero and Contact), no gradient.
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
2. The other windows repeat parts of the site in the same document (hidden until opened). When they get their own detailed content the repetition ends.
3. The French UI labels of `copy.md` are proposals until Matthieu rereads them.
4. Under 700px the taskbar shows no live value (version, clock): they did not fit beside the launcher and a task button at 400px.
5. The site's layout follows the viewport, not its window: restored to a floating window on a wide screen it keeps the wide layout in a narrower box. Container queries on the site's breakpoints would fix it; not done in this version.
6. Printing prints what is on screen (one desk high), not the whole site.
