# Homepage motion system

Status: motion spec v3 (true boot log, ticket #6), to implement with `spec.md` (layout, tokens) and `copy.md` (texts). The decision to animate the page heavily is taken; BRAND §11 is proposed to be rewritten accordingly in `../motion-rules-proposal.md`.

Changes in v3: a first-visit boot log, **B1** (§3.1): a small night cartouche in the hero, over the box of the L5 elements, whose lines are only true values (build data, or steps measured in the visitor's browser) and whose step bar fills only at real events. At most 1.5s from the first paint, skippable by any key or pointer, never under reduced motion, a stored pause or on later visits. Rule 7 is amended to allow this one log, rule 4 gets one narrow exception, L5 is chained after B1 when B1 plays, and the end of the load sequence is now counted from the first paint (it was counted from the navigation start, which cut L5 short on slow phones). §6, §7, §8, §9 and §10 are updated accordingly. After the design QA of the first build (v3.1), the rules changed in four ways:

- the measured lines form a timeline, sorted by the time they state;
- only whole lines are shown, and the build lines are always kept;
- the step bar and B-SKIP move to the top of the cartouche;
- the exit cap is 1000ms, so the theoretical end is 1420ms, leaving 80ms of margin.

Changes in v2: C6 (proposal loop) and S5 (diagram draw) are removed with the sequence diagram; the project demo moves only when the visitor acts (H6). S4 applies to the project panel only (the pillar cards are gone). The hero streaks can be drawn from commit data (§2, "Data streaks"), which makes the C1 period and duration variables. The flash budget (§8) is recomputed for the densest data streaks.

---

## 0. Idea and rules

**The brand is made in front of you.** Motion performs the brand's own motifs, the way a print shop or a workbench would produce them: streaks that come into register and occasionally slip, a corner that gets cut, titles printed by a write head, one rule drawn and kept alive as the availability signal. The project's principle is not animated: the visitor applies it. Nothing moves to decorate a void.

Rules that every animation below follows:

1. **Never the logo.** The logo files are only faded and translated as a whole, once, at load (L3). No glitch, clip, mask, filter, recolour, skew or per-letter motion on them, ever.
2. **Never the text you have to read.** No glitch, shake, scramble or typewriter on body text, links, the status line, the demo's code or HUD values. Headings may be revealed once (S2); they never glitch.
3. **Resting state = BRAND state.** Every animation starts from or returns to the static design of `spec.md`. Paused, reduced motion, no support: the page is the brand guide's still image.
4. **Hidden "from" states only inside the motion gate.** Content is visible in plain CSS; the hidden starting frames exist only inside `@media (prefers-reduced-motion: no-preference)` and, for scroll-driven ones, `@supports (animation-timeline: view())`. One narrow exception: the B1 cartouche (§3.1) may cover, for at most 1.5s on a first visit, the box of the L5 elements while they are in their hidden from-state, and empty yellow; never visible content, never the logo, never a focused element. Without JavaScript it is never shown.
5. **Compositor first.** `transform` and `opacity`. Exceptions are named and justified per animation.
6. **Two clocks.** Interactions (hover, focus, press, the demo's decisions) keep BRAND's original timing: 150 to 250ms, ease-out. Ambient motion (continuous, scroll, glitch) is where the page is heavy.
7. **Not synthwave, not a game.** No perspective grid, no sunset, no neon flicker, no RGB-split text, no random hexadecimal. No fake boot log: the one boot log allowed is B1 (§3.1). Each of its lines states a value read at build time or measured in the visitor's browser when it is shown, appears whole at the event it describes, and is left out when the value is unknown. Every HUD value is true.
8. **Nothing decides for the visitor.** No animation plays a decision, a click or a typing on its own.

### Motion tokens

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1); /* reveals, hovers, demo (Coreloom's ease-out) */
  --ease-register: cubic-bezier(0.16, 1, 0.3, 1); /* the snap into register: fast, hard landing */
  --dur-press: 80ms;
  --dur-hover: 160ms; /* inside BRAND's 150 to 250ms */
  --dur-demo: 200ms; /* demo state changes, inside BRAND's 150 to 250ms */
  --dur-reveal: 480ms;
  --streak-period: 44px; /* one repeat of the streak pattern: 44px (recipe) or the data tile width (§2) */
  --feed-duration: 9s; /* C1: one period of drift; 9s for 44px, scaled with the period (§2) */
}
```

`--ease-in-out` (used only by the C6 token) is removed.

---

## 1. Inventory

| ID  | Name                 | Element                                                                   | Trigger                           | Properties                                         | Duration / frequency                                 | Paused by control                           | Reduced motion                          |
| --- | -------------------- | ------------------------------------------------------------------------- | --------------------------------- | -------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------- | --------------------------------------- |
| L1  | Registration         | Hero streak layers                                                        | Load                              | transform, opacity                                 | 520ms, once                                          | Skipped if stored paused                    | None, static                            |
| L2  | Role line print      | Hero role HUD                                                             | Load                              | clip-path (one-shot)                               | 360ms, once                                          | Skipped if stored paused                    | None                                    |
| L3  | Logo arrival         | Hero `h1` image (whole)                                                   | Load                              | opacity, transform                                 | 560ms, once                                          | Skipped if stored paused                    | None                                    |
| L4  | Hero copy lift       | Tagline, sentence                                                         | Load                              | opacity, transform                                 | 320ms, once                                          | Skipped if stored paused                    | None                                    |
| L5  | Action and telemetry | CTA, live HUD block                                                       | Load                              | opacity, transform                                 | 320ms, once (200ms, chained after B1 when B1 plays)  | Skipped if stored paused                    | None                                    |
| B1  | Boot log             | Hero cartouche over the L5 box: log lines, step bar                       | Load, first visit only            | clip-path (exit, one-shot)                         | shown ≤ 1000ms, exit 180ms, then L5; ≤ 1420ms        | Never shown if stored paused; Pause ends it | Never shown                             |
| C1  | Paper feed           | Streak layers (hero, contact)                                             | Continuous                        | transform                                          | `--feed-duration` per period (9s per 44px), infinite | Yes                                         | None, static streaks                    |
| C2  | Scan gap             | Streak blocks (hero, contact)                                             | Continuous                        | transform                                          | 9s cycle, infinite                                   | Yes                                         | None                                    |
| C3  | Status caret         | Hero status line caret                                                    | Continuous                        | opacity (stepped)                                  | 2.4s period                                          | Yes (caret shown solid)                     | Solid caret                             |
| C4  | Carrier              | Magenta rule (contact)                                                    | Continuous                        | opacity                                            | 4s per half cycle                                    | Yes                                         | Static, full glow                       |
| C5  | Bordeaux clock       | Hero live HUD                                                             | Continuous (text, once a minute)  | text content                                       | every minute                                         | Yes (static label)                          | Static label                            |
| S1  | Retract              | Hero streak block                                                         | Scroll (hero exit)                | transform                                          | scroll-linked                                        | Yes                                         | None                                    |
| S2  | Write head           | Night `h2` titles                                                         | Scroll (entry)                    | clip-path, transform, opacity (the head only)      | scroll-linked, once per pass                         | Yes                                         | None                                    |
| S3  | Playhead             | Career line and markers                                                   | Scroll (log in view)              | transform; background-color on markers             | scroll-linked                                        | Yes                                         | None, markers outlined                  |
| S4  | Corner cut           | Project panel                                                             | Scroll (entry)                    | clip-path, transform                               | scroll-linked                                        | Yes                                         | None, cut at rest                       |
| S6  | Rule draw            | Magenta rule                                                              | Scroll (entry)                    | transform                                          | scroll-linked                                        | Yes                                         | None, drawn                             |
| S7  | Streak return        | Contact streak block                                                      | Scroll (entry)                    | transform                                          | scroll-linked                                        | Yes                                         | None                                    |
| S8  | Block lift           | Section intros, career entries, project text, contact list, colophon rows | Scroll (entry)                    | transform                                          | scroll-linked                                        | Yes                                         | None                                    |
| H1  | Nav link             | Nav links                                                                 | Hover, focus                      | color                                              | 160ms                                                | No (user-driven)                            | Instant                                 |
| H2  | Recut                | Primary and on-signal buttons                                             | Hover, focus, press               | background-color, clip-path; transform on press    | 160ms, press 80ms                                    | No                                          | Instant colour, no recut, no press move |
| H3  | Underline            | Text links                                                                | Hover, focus                      | text-decoration-thickness                          | 160ms                                                | No                                          | Instant                                 |
| H4  | Out-link             | Contact links                                                             | Hover, focus                      | color, transform (arrow)                           | 160ms                                                | No                                          | Instant colour, arrow still             |
| H5  | Toggle               | Pause control                                                             | Click, Enter, Space               | background-color, color                            | 160ms                                                | No                                          | Instant                                 |
| H6  | Decision             | Demo view lines, sketch, ghost buttons                                    | Click, Enter, Space on a decision | color, opacity, transform (entering lines); stroke | 200ms, once per action                               | No (user-driven)                            | Instant                                 |
| G1  | Slip                 | One coloured streak layer                                                 | Occasional                        | transform (stepped)                                | 90ms, ≥ 3s apart                                     | Yes                                         | Never                                   |
| G2  | Tear                 | A horizontal band of a streak block                                       | Occasional                        | opacity, transform (stepped); static clip-path     | 110ms, ≥ 3s apart                                    | Yes                                         | Never                                   |

Removed in v2: **C6** Proposal loop and **S5** Diagram draw (the sequence diagram is gone; a demo that decides on its own would contradict "l'humain valide"). The IDs are not reused.

Elements that never animate: the three logo files, body paragraphs, the status line text, the demo's status text and code text (they change in place), contact link texts, HUD values (they change only when the true value changes), the colophon swatches, the footer.

---

## 2. Continuous effects

### Streak structure (hero and contact)

The BRAND recipe (§7.2, §7.3) is split into layers that, at rest, reproduce it pixel for pixel:

```html
<div class="streaks" aria-hidden="true">
  <!-- mask-image: BRAND mask recipe; overflow: clip -->
  <div class="streaks__fade"></div>
  <!-- linear-gradient(90deg, transparent, var(--nuit) 45%) ; static -->
  <div class="streaks__feed">
    <!-- C1 drift wrapper -->
    <div class="streaks__bars"></div>
    <!-- nuit 0 9px, transparent 9px 44px -->
    <div class="streaks__slip streaks__slip--magenta"><div class="streaks__magenta"></div></div>
    <!-- transparent 0 13px, magenta 13px 17px, transparent 17px 44px -->
    <div class="streaks__slip streaks__slip--cyan"><div class="streaks__cyan"></div></div>
    <!-- transparent 0 31px, cyan 31px 33px, transparent 33px 44px -->
  </div>
  <div class="streaks__tear"></div>
  <!-- G2, a static copy of the three bar layers, hidden -->
  <div class="streaks__scan"></div>
  <!-- C2 -->
</div>
```

On petrol (contact) replace `--nuit` by `--signal` and the fade by `linear-gradient(90deg, transparent, var(--signal) 55%)` (§7.3). Each bar layer is `position: absolute; top: 0; bottom: 0; left: calc(-1 * var(--streak-period)); width: calc(100% + 2 * var(--streak-period))` so that its pattern phase is identical to the recipe at `translateX(0)` and it can travel one period without showing an edge. The wrappers (`__feed`, `__slip`) separate the continuous drift (C1) from the glitch offset (G1), so the two never fight over the same `transform`.

### Data streaks (hero only)

In the hero, the streaks are drawn from the commits of this repository when the build has its history. Contact always uses the recipe.

**What is kept from §7.2, exactly:** the three colours, the stripe widths (nuit 9px, magenta 4px, cyan 2px), the stripe positions inside a group (nuit at 0, magenta at 13px, cyan at 31px from the group's start), the mask (`mask-image`, its 57px rhythm, unchanged and still on `.streaks`), the fade layer, the right edge, the width (`min(30%, 360px)`, 14% under 700px). **What changes:** only the trailing transparent gap of each group, so the group's period. One group = one commit.

**Input.** The non-merge commits of the repository, newest first (`git log --no-merges --no-renames --shortstat`, or the same data given in `BUILD_ACTIVITY`, see the source order below). For commit `i`: `lines_i` = insertions + deletions of its shortstat line (a binary file counts 0). `--no-renames` makes the count independent of the machine's git rename settings.

**Rules** (the generator is a pure, deterministic function `lines[] → streaks | null`, testable without a page):

1. **Threshold.** Fewer than **9** commits → `null` (fallback). 9 × 40px = 360px, the widest block: below 9 commits the tile could be narrower than the block and the same commits would show twice side by side.
2. **Selection.** The newest `n = min(count, 24)` commits. 24 × 64px = 1536px at most, which bounds the layer size.
3. **Period of a group.** `P_i = 40 + Math.round(2 × Math.log2(clamp(lines_i, 1, 4096)))` in px. Integer by construction, range **40 to 64px**: 1 line → 40, 2 → 42, 19 → 48, 100 → 53, 4096 or more → 64. The log scale keeps a 6,000-line commit from crushing the others; the fixed cap (4096 = 2¹²) keeps every period stable when new commits arrive. The minimum 40px is set by the flash budget (§8); the recipe's 44px sits inside the range.
4. **Order.** Newest commit on the **left** of the tile. The C1 drift goes towards the right edge: the newest commits enter from the left, the oldest leave at the right edge, like paper fed through the screen.
5. **Positions.** `x_0 = 0`, `x_{i+1} = x_i + P_i`. Group `i`: nuit `[x_i, x_i + 9)`, magenta `[x_i + 13, x_i + 17)`, cyan `[x_i + 31, x_i + 33)`, transparent up to `x_i + P_i`. Every stop is an integer number of px, so the bars are crisp at rest (no anti-aliased half pixel).
6. **Tile.** `W = Σ P_i`, integer, between 360 and 1536px.
7. **Output.** Three gradient images and two numbers, set as custom properties in the inline `style` of the hero `.streaks` (the same value on the server and the client: no hydration mismatch):
   - `--streak-bars-image: linear-gradient(90deg, var(--nuit) 0 9px, transparent 9px 48px, var(--nuit) 48px 57px, …)`, and likewise `--streak-magenta-image`, `--streak-cyan-image`, each covering `[0, W)` with two-position colour stops;
   - `--streak-period: <W>px`;
   - `--feed-duration: <round(W × 9000 / 44)>ms`, so the drift speed stays the recipe's (44px per 9s, ≈ 4.9px/s). Range 73,636ms (W = 360) to 314,182ms (W = 1536).
   - Each bar layer then uses `background-image: var(--streak-…-image); background-size: var(--streak-period) 100%; background-repeat: repeat-x`. With the layer's `left: calc(-1 * var(--streak-period))`, the tile's start (newest commit) sits on the block's left edge at `translateX(0)`.
8. **No date in the data.** The output depends only on the line counts: the build stays reproducible for a given history (no build time, no commit date, no author in the page).

**Source order** (frontend, `spec`-side requirement only): the `BUILD_ACTIVITY` build variable if set (the line counts, newest first), else `git` in the build context, refused if the clone is shallow (`git rev-parse --is-shallow-repository` is `true`), else `null`. Injected at build (`define`), never fetched at runtime.

**Fallback** (`null`): the hero uses the BRAND recipe exactly as before: `--streak-period: 44px`, `--feed-duration: 9s`, the recipe's `repeating-linear-gradient` layers. The colophon's "Stries" row (`copy.md` K-STREAKS) is not rendered.

**The colophon sentence** says `n` (`copy.md` K-STREAKS). No text in the hero: the hero has no room for a third motif and streaks never carry text (§7 l.268).

### C1 Paper feed

- Element: `.streaks__feed` in the hero and in contact.
- Trigger: continuous, starts after L1 (hero) or when the block is in view (contact).
- Property: `transform: translateX(0) → translateX(var(--streak-period))`, the three bar layers move together, so the stripes stay in register; the mask on the parent stays still, which makes the half-tone bands of the mask (`.5`, `.15` alpha) slide across the stripes, like paper under a fixed screen.
- Duration and easing: `var(--feed-duration)` per period, `linear`, `infinite`. Recipe: 44px in 9s. Data: W px in `W × 9000 / 44` ms. In both cases about 4.9px per second: perceptible, never fast.
- Direction: towards the right edge (the paper leaves the page).
- Paused by control: yes (`animation: none`, back to the resting pattern: recipe or data tile at `translateX(0)`).
- Reduced motion: none; the streaks are static.
- Off screen: `animation-play-state: paused` while the block is out of view (§9).

### C2 Scan gap

- Element: `.streaks__scan`, a full-size box whose `::before` is a 2px horizontal bar in the section's background colour (`--signal` in the hero, `--petrole` in contact, which is now on petrol: `spec.md` §2.8). It reads as a gap travelling down through the bars, not as a light: no glow, no extra colour.
- Property: `transform: translateY(-2px) → translateY(100%)` of the box (100% of its own height, so the bar crosses the whole block).
- Duration: 9s cycle: travel 0 to 7s `linear`, then parked below the block 7 to 9s. Independent of the streak period.
- Area: 2px × streak width, about 720px² at most: far below any flash threshold.
- Paused by control: yes. Reduced motion: none.

### C3 Status caret

- Element: a `0.6em × 1em` block in `--nuit` after the hero status HUD (`aria-hidden="true"`, a `<span>` with background, not a glyph).
- Property: `opacity: 1 ↔ 0`, `steps(1)`: 1.2s visible, 1.2s hidden, period 2.4s. One transition every 1.2s, so never two opposite changes in one second.
- Paused by control: yes, caret stays visible. Reduced motion: visible, still.

### C4 Carrier (the magenta rule)

- Element: the single magenta rule in contact (§7.6 recipe, glow included).
- Property: `opacity: 1 → .72`, `ease-in-out`, 4s, `infinite alternate`. The line never disappears; the only glow of the page breathes slowly, because it is the status signal ("ouvert").
- Paused by control: yes, opacity 1. Reduced motion: opacity 1.
- Why opacity and not `box-shadow`: animating the shadow repaints every frame; opacity is composited.

### C5 Bordeaux clock and the true HUD

The hero HUD block shows only true values:

| Segment    | Source                                                                                                                           | Example                                                | Updates                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `VERSION`  | `version` field of `package.json`, injected at build                                                                             | `VERSION 0.1.0`                                        | at each build                                                                                |
| `COMMIT`   | `git rev-parse --short=7 HEAD` at build                                                                                          | `COMMIT 3f9c2ab`                                       | at each build                                                                                |
| `BUILD`    | build date, UTC, `AAAA-MM-JJ`                                                                                                    | `BUILD 2026-11-28`                                     | at each build                                                                                |
| `BORDEAUX` | current time in `Europe/Paris`, `Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })` | `BORDEAUX 14:32`                                       | each minute, on the minute (`setTimeout` to the next minute, not `setInterval` every second) |
| `STATUT`   | the official status, short form (`copy.md` H-HUD-STATUS)                                                                         | `STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE` | never (content)                                                                              |

- If a build value is unknown (for example no `.git` in a Docker build context), the segment is **omitted**, never replaced by a placeholder. Pass them as build arguments when building in a container.
- Prerendered HTML and every non-running state (JS off, paused, reduced motion) show the static label `BORDEAUX · EUROPE/PARIS` instead of a time: a frozen clock would be false.
- The clock container has no `aria-live` (a time read aloud every minute would be noise). The text changes in place; no animation on the digits (no flip, no scramble).
- Paused by control: yes, back to the static label. Reduced motion: static label.

### C6 (removed in v2)

The proposal loop of the project diagram is removed: it played the owner's decision without the visitor. Its replacement, the demo, moves only on the visitor's action (H6).

---

## 3. Load sequence (hero, ≤ 1.1s from the first paint, plays once)

The yellow background, the layout and the text are in the first paint. Nothing on the yellow flashes in; the hero never fades from dark to yellow.

**Time origin.** Every delay below, and the end of the sequence, is counted from the **first paint** (t0), not from the navigation start: the CSS animations start when their elements are first rendered, which is the first paint. On a slow phone the first paint comes about 0.9s after the navigation start (measured: FCP ≈ 874ms, mobile profile, CPU ×4, 1.6 Mb/s, 150ms RTT), so an end computed from the navigation start (`INTRO_END_MS - performance.now()`) set `data-intro="done"` while L5 was still running and cut it short. The runtime takes t0 from the `first-paint` entry (`PerformanceObserver`, type `paint`, buffered), or the first `animationstart` of L1 when that entry is not available, and sets `data-intro="done"` at t0 + 1100ms without B1, at the end of B1's chained L5 with B1 (§3.1). The first glitch stays at least 2.5s after that real end.

| ID  | Element                  | From                                                                                               | To                           | Delay        | Duration                       | Easing                                                                         |
| --- | ------------------------ | -------------------------------------------------------------------------------------------------- | ---------------------------- | ------------ | ------------------------------ | ------------------------------------------------------------------------------ |
| L1  | Streak layers            | bars `opacity 0`; magenta slip `translateX(28px)`, cyan slip `translateX(-20px)`, both `opacity 0` | resting pattern, in register | 0ms          | opacity 160ms; transform 520ms | opacity `linear`; transform `--ease-register`                                  |
| L2  | Role line HUD            | `clip-path: inset(0 100% 0 0)`                                                                     | `inset(0)`                   | 120ms        | 360ms                          | `steps(24, end)`: printed left to right like a print head, 24 steps over 360ms |
| L3  | Logo `<img>` (whole)     | `translateY(24px)` (no opacity: LCP, see the note below)                                           | `translateY(0)`              | 200ms        | 560ms                          | `--ease-out`                                                                   |
| L4  | Tagline, then sentence   | `opacity 0; translateY(12px)`                                                                      | rest                         | 520ms, 600ms | 320ms                          | `--ease-out`                                                                   |
| L5  | CTA, then live HUD block | `opacity 0; translateY(8px)`                                                                       | rest                         | 760ms, 820ms | 320ms                          | `--ease-out`                                                                   |

- L1 is the "registration": the coloured layers land on the dark bars, the way a second and third screen-print pass land on the first. It works the same on the data tile (the offsets are absolute, not per period). C1 starts at 520ms.
- L2 uses `clip-path` (a paint property) on a single 12px line for 360ms, once: negligible. The text is fully readable at the end and is never clipped again.
- All load animations use `animation-fill-mode: both` inside the motion gate (§7), so without the gate the elements are simply visible.
- If the stored preference is "paused" (§6), the load sequence is skipped: the hero appears in its final state.
- LCP note: measurement said otherwise (Lighthouse mobile LCP 2.7s with the logo at opacity 0 for 200ms, then fading in), so L3 has no opacity: the logo paints in the first frame and only settles by translate.
- When B1 plays (§3.1), L1 to L4 are unchanged; L5 is held in its from-state (`opacity 0; translateY(8px)`) while `data-boot="playing"`, then chained after B1's exit: CTA at E + 180ms, live HUD block at E + 220ms, 200ms each, `--ease-out`, so the sequence ends at E + 420ms ≤ 1420ms (E ≤ 1000ms, §3.1). Skipped or paused B1: L5 is at its end at once.

### 3.1 B1 Boot log (first visit only)

**What it is.** A small night cartouche, printed in the hero where the CTA and the live HUD will land, that lists what this page really is (its build) and what the visitor's browser really did to show it (page received, logo decoded, fonts loaded, interface ready), then leaves its place to the true HUD. It is the user's "terminal and loading bar" made true: no line is invented, nothing is typed letter by letter, no number has no source.

**Form** (layout, sizes and tokens: `spec.md` §2.4.1).

- A `--nuit` block with `--signal` lines and one `--acier` line (B-SKIP), no radius, no shadow, no glow, no border.
- Box: top and left = the CTA's top and left; width `min(360px, up to 8px before the streak block)`; height ≤ 220px and the box ends at least 16px above the hero's bottom. It never touches the streaks, the logo, the role line, the tagline or the sentence.
- Area ≤ 360 × 220 = 79,200 px², under the general-flash area (87,296 px², §8). Measured on the v2 layout: 52,122 px² at 360px, 61,623 at 400, 69,227 at 768, 52,414 at 1280, 54,934 at 1440.
- It is in the **first painted frame**: the inline `<head>` script decides and sets `data-boot="playing"` on `<html>` before the first paint, and the cartouche is visible only under that attribute inside the motion gate. So it makes exactly one visible change, its exit: never a pair, never a flash.
- Without JavaScript, under reduced motion, with a stored pause, on later visits: the attribute is never set and the cartouche is never shown (`display: none` by default). The page is complete.

**Lines** (texts, sources and absence rules: `copy.md` §3.1; IDs B-1 to B-6, B-SKIP).

- Each line is one value: the build date and commit, the number of commits drawn by the streaks, the time the HTML was received, the time the hero logo was decoded, the number of BRAND font families loaded, the time the interface was hydrated. Times are ms since the navigation start (`performance.now()` timebase), rounded.
- A line appears **whole**, in one frame, **at the event it describes**: B-1 and B-2 are true at t0 and are there in the first frame; B-3 to B-6 appear when their event happens, or at t0 when it already happened before the first paint. No cadence, no slot, no delay is added between lines: on a warm load the whole log is there at once, because it is.
- **Order: a timeline.** The build lines B-1 then B-2 come first (they describe the page itself, not a moment). The measured lines come after them, **sorted by the time they state**, earliest at the top. A line whose time is earlier than lines already shown is inserted at its place, in one frame. Example: the logo can be decoded (B-4, 711ms) before the head script reads the end of the HTML response (B-3, 300ms, read at `DOMContentLoaded`). B-3 is then inserted above B-4, because a log whose times go backwards reads as a bug. B-5 states no time: it sorts by the time its first value was measured, and it keeps that place when its count rises. The head script reads `responseEnd` as early as it is known (it may check it during parsing, not only at `DOMContentLoaded`), so B-3 is shown close to its time.
- **Whole lines only, build lines kept.** A line is never cut by the edge of its area. When the lines do not all fit (in v2 layout terms: 4 lines fit at 1280 × 800, 1280 × 720 and 1440 × 900; 6 at 768; 7 at 360 and 400, see `spec.md` §2.4.1), B-1 and B-2 stay. The measured lines that are shown are the **newest** ones that fit, still in timeline order; the oldest measured lines are left out whole, at once, without animation. The box does not grow, and no line is scrolled by a transform. The selection must be whole-line by construction, for example a wrapping column clipped by the box's width. That needs no layout read in script: the current `--boot-scroll` measurement is removed.
- A value that is unknown, or not known before the exit, removes its line (never a placeholder, never "…", never 0). B-5 counts families when the fonts' `loadingdone` event fires; if a later `loadingdone` raises the count before the exit, the number changes in place (a true value changing, like the HUD), the line does not move.
- B-SKIP (`Passer : touche ou clic`) is always present while the cartouche is. It sits at the **top**, under the step bar and above the lines (`spec.md` §2.4.1), so the means to skip stays on the first screen even when the bottom of the cartouche is under the fold.

**Step bar.**

- Six segments in a row, one per real step: page received (B-3), logo decoded (B-4), one per BRAND family (Big Shoulders Display, Chakra Petch, JetBrains Mono: a family counts when at least one of its `FontFace` is `loaded`), interface ready (B-6).
- A segment is filled at once, at its event: done = filled `--signal`; to do = 1px `--acier` outline, empty. The state is carried by the shape (outline or fill), not by the colour alone.
- No percentage, no timer, no interpolation, no jump to full at the end. If a step has not happened at the exit, its segment stays outlined. Measured today: the three font segments fill together (one `loadingdone` batch of 6 faces); on a warm load every segment is filled in the first frame or almost.
- `document.fonts.ready` is not a step: it resolves before the stylesheet declares any face (measured 9 to 184ms).

**Timeline** (t0 = first paint, §3).

| Time                   | What                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| 0                      | Cartouche in the first frame with B-1, B-2, B-SKIP and every step already done; L1 to L4 start as in §3 |
| at each event          | its line appears whole, its segment fills                                                               |
| E                      | exit starts; `E = clamp(last step + 250ms, 800ms, 1000ms)`                                              |
| E to E + 180ms         | exit: `clip-path: inset(0) → inset(0 100% 0 0)`, `steps(12, end)`, the print head of L2 going back      |
| E + 180ms to E + 420ms | L5 chained (CTA at E + 180, HUD at E + 220, 200ms each)                                                 |
| E + 420ms (≤ 1420ms)   | `data-boot="done"`, `data-intro="done"`                                                                 |

- `last step` = the latest of the six steps. The 800ms floor is a reading time, not a measurement: the bar stays true.
- The cap of E is **1000ms**, held by a timer of the inline script itself, so a bundle that fails or hydrates late never keeps the cartouche on screen. In theory the end is then at 1000 + 180 + 240 = 1420ms at most. That leaves 80ms of timer lateness under the 1500ms limit. With the earlier cap of 1080ms, the frontend measured ends at 1424 to 1501ms on the throttled mobile profile.
- Exit (180ms) and L5 (240ms) are not shortened: the exit is 12 print steps of 15ms, and L5 is the interaction clock (150 to 250ms).
- Measured references (ms since navigation, base build):
  - Desktop, cold: t0 ≈ 185 and every step is done by then (hydration ≈ 184), so E = t0 + 800 (the floor) and the end is at t0 + 1220.
  - Mobile, cold: t0 ≈ 874, fonts ≈ 1580, hydration ≈ 1620 (t0 + 746). The rule gives t0 + 996, under the cap, so E ≈ t0 + 996 and the end is ≈ t0 + 1416 (≈ 2290 from navigation).
  - Any hydration later than t0 + 750 hits the cap: the cartouche then leaves with the "interface" segment still outlined.
- The end is driven by the script's timers and milestones, never by `animationend`.

**Skip.**

- Any `keydown` (modifier keys included), `pointerdown`, `wheel`, `touchmove` or `focusin`, anywhere on the page, ends B1 at once: the cartouche is removed in the same task (no exit animation) and L5 is put at its end. `data-boot="skipped"`.
- No `preventDefault`, no `stopPropagation`: the key or the pointer does what it would have done. A Tab moves the focus normally, after the synchronous removal, so the focused element is never under the cartouche (WCAG 2.4.11). A click on a link follows it.
- **No skip button.** A focusable "Passer" would take the head of the Tab order before the skip link, then disappear under the focus, and inside an `aria-hidden` container it would be an axe violation. The means is said by the visible line B-SKIP.
- Pause pressed during B1: B1 jumps to its end, `data-boot="done"`, L5 at its end (the stored pause also cancels L1 to L5 by CSS, §6). Note: a pointer or key press on the pause control already ends B1 through the skip listeners (`reason` click or key) before the toggle runs; the result is the same.

**When it plays, memory.**

- It plays only if all hold: the path is `/` (the home page); `prefers-reduced-motion` is not `reduce`; `mc-motion` is not `paused`; `mc-boot` is absent; the URL has no fragment (a visitor arriving on `#contact` asked for a section, not for the hero); `document.hidden` is false.
- `mc-boot = "seen"` is written **when the decision to play is taken**, so a reload during the log does not replay it; it is not written when B1 does not play. If storage throws, nothing is remembered and B1 plays on each load (decision D7; `boot.ts:90`).
- Reduced motion switched on during B1: the script listens for `change` on the `prefers-reduced-motion: reduce` media query (`reduce()` in `src/lib/boot.ts`). B1 then jumps to its end as with Pause: the cartouche is removed at once, L5 is put at its end, `data-boot="done"` and `data-intro="done"` are set at once, and `mc:boot` `end` has `reason` `pause`.

**Accessibility.**

- The cartouche is `aria-hidden="true"` and `inert`, has no live region and announces nothing. Its build values duplicate the HUD, which stays in the accessibility tree; its timings are not useful aloud; an announcement at load would cut the start of the reading. For a screen reader there is nothing to skip and nothing is blocked.
- It never holds or traps the focus, contains nothing focusable, and the Tab order of the page is unchanged.
- WCAG 2.2.2: under 5s, so not a "moving content" to pause; Pause ends it anyway. WCAG 2.3.1: one change, §8.

**LCP.** The logo stays the LCP element (L3 unchanged, translate only, painted in the first frame). Every line is its own element (`<li>`), there is no bare text in the container: one line is at most about 236 × 17 ≈ 4,000 px² of text, far under the logo (about 23,000 px² at 360px, 30,000 at 412px). The plain background of the cartouche is not an LCP candidate.

**Test hooks** (contract with QA, values exact).

- `<html data-boot="playing|done|skipped">`; absent when B1 does not play.
- `CustomEvent('mc:boot')` on `document`, `detail.phase` ∈ `start | line | progress | end`; `line` → `id`; `progress` → `value` (0 to 1, done steps / 6) and `source`; `end` → `reason` ∈ `complete | cap | click | key | wheel | touch | focus | pause`; every event → `at = performance.now()`.
- Each line: `data-boot-line="<id>"` and `data-source` ∈ `build.date | build.commit | streaks.count | nav.responseEnd | logo.decode | fonts.loaded | hydration`. The bar: `html[data-boot-progress]` (done steps / 6), `html[data-boot-steps]` (the done steps, space-separated), and one segment per step with `data-step` ∈ `nav | logo | font-display | font-text | font-mono | ui`. The bar node itself carries no value: the head script never writes into React's markup.
- Storage key `mc-boot`, value `seen`.
- The line texts are built by a pure function (`bootLines(labels, facts)`, `src/lib/boot-log.ts`), so a `null` fact can be shown to remove its line without a page.

**Code boundary.** The cartouche markup is rendered and prerendered by React (texts from `src/content/`), hidden by default. The inline script never writes into a node React owns (attributes and custom properties on `<html>` only, or another means without hydration mismatch, the frontend's choice). The React runtime reports the "interface ready" step and handles Pause.

---

## 4. Scroll-driven animations

All of them use CSS scroll-driven animations, no JavaScript and no scroll listener. They are wrapped in:

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    html:not([data-motion='paused']) .reveal-lift {
      animation: lift linear both; /* the shorthand first ... */
      animation-timeline: view(); /* ... then the timeline: the shorthand resets it */
      animation-range: entry 0% entry 100%;
    }
  }
}
@keyframes lift {
  from {
    transform: translateY(16px);
  }
}
```

**No scroll-linked fade on text.** A scroll-linked animation stops wherever the reader stops scrolling, so an opacity ramp would leave text faint (below WCAG contrast) and a link reached with Tab nearly invisible. Reveals of text move or clip, never fade, and each one is complete once its element is wholly on screen (`entry 100%`).

**Fallback:** in browsers without `animation-timeline` (at the time of writing, Firefox without its flag) none of these rules apply and every element is in its final state from the start. There is no IntersectionObserver polyfill: the content is visible without it, the page just moves less.

All scroll-driven animations are scroll-linked (they follow the scroll position, forward and backward), so there is no duration; the "range" says when they run.

### S1 Retract (hero exit)

- `.hero { view-timeline: --hero block; }`, the hero `.streaks` uses `animation-timeline: --hero; animation-range: exit 0% exit 100%`.
- `transform: scaleX(1) → scaleX(.4)`, `transform-origin: right center`, `linear`. The streak block withdraws into the right edge as the Signal mode leaves the screen; the moving layers keep drifting inside it. Unchanged with data streaks (it scales the block, not the pattern).
- Compositor-only.

### S2 Write head (Night `h2`)

- Each `h2` in Night sections, the colophon's included (set `width: fit-content; max-width: 100%; position: relative` so the head travels the text's width, not the column's). Range `entry 0% entry 100%` of its own `view()`: the title is whole as soon as it is wholly on screen.
- The text: `clip-path: inset(0 100% 0 0) → inset(0 0 0 0)`.
- The head: `h2::after`, `position: absolute; inset: 0;` with a 6px `--signal` bar on its left edge (`border-left`), `transform: translateX(0) → translateX(100%)` with `opacity: 1` until 90% of the range, then `0`. The yellow bar leads the reveal, then disappears. It is not a cursor that stays and blinks.
- Why `clip-path` is acceptable: one heading at a time, a box of at most 1080 × 140px, painted only while the user scrolls through a short range, never looping.
- Headings are only revealed; they never glitch, shake or scramble. With the eyebrows gone, S2 is how every Night section opens.

### S3 Playhead (career)

- The log's left line: a `--signal` 1px line over the `--petrole-trait` line, `transform: scaleY(0) → scaleY(1)`, `transform-origin: top`. Timeline: `view-timeline: --log block` on the `<ol>`, range `cover 20% cover 80%`.
- Each entry's 8px marker: `background-color: transparent → var(--signal)`, `border-color: var(--acier) → var(--signal)`, on the entry's own `view()`, range `entry 100% cover 50%`, keyframes stepped at the end (`0%, 95% { … } 100% { … }`) so the marker fills when the playhead passes it, not gradually.
- `background-color` on an 8px square is a negligible paint. Decorative (`aria-hidden`), the dates carry the information.

### S4 Corner cut (project panel)

- The project panel only (`.card.project__panel`): `transform: translateY(16px) → translateY(0)` on the panel, and on its background and border layers (`::before`, `::after`) the clip-path goes from a square corner to the 18px cut:

```css
@keyframes corner-cut {
  from {
    clip-path: polygon(0 0, 100% 0, 100% 100%, 100% 100%, 0 100%);
  }
  to {
    clip-path: polygon(0 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%);
  }
}
```

- Same number of points on both polygons, so it interpolates. Range `entry 0% entry 100%`; the cut lands last (keyframe `from` at 40% of the range). No stagger any more (one panel).
- The clip-path is on the pseudo-element layers, never on the panel itself, so the demo buttons' focus outlines are never clipped (`spec.md` §4.5).
- Why `clip-path` is acceptable: one box, one-shot per pass, scroll-linked; the motif being made is the point of the page.

### S5 (removed in v2)

The diagram draw is removed with the sequence diagram. The demo's sketch is drawn at rest (no `stroke-dashoffset`).

### S6 Rule draw (contact)

- The magenta rule: `transform: scaleX(0) → scaleX(1)`, `transform-origin: left`, range `entry 20% cover 40%`. Then C4 takes over. The glow scales with it; compositor-only.

### S7 Streak return (contact)

- The contact `.streaks`: `transform: scaleX(.4) → scaleX(1)`, `transform-origin: right`, range `entry 0% cover 40%` of the contact section. Compositor-only.

### S8 Block lift

- Section intro paragraphs, career entries, project text blocks, the contact list, the colophon's intro and each colophon row: `transform: translateY(16px) → 0`, range `entry 0% entry 100%`. Short travel, no horizontal motion, no scale. Compositor-only.
- Never applied to the status line in contact: it is visible as soon as the section is. Never applied inside the demo panel (the panel moves as a whole with S4).

---

## 5. Hover, focus, press, decisions

Interactions keep BRAND's original timing: 160ms (`--dur-hover`) or 200ms (`--dur-demo`), `--ease-out`. Focus outlines are never animated: they appear instantly.

- **H1 Nav link:** `color: var(--os) → var(--signal)` on `:hover` and `:focus-visible`.
- **H2 Recut:** on `.btn-primary` hover and focus, the `::before` background goes `--signal → --os` and its clip-path recuts the corner from 11px to 16px (`--cut-sm` with 16px). On `:active`, `transform: translateY(1px)` for 80ms. On the hero outline button, hover fills `--nuit` with `--signal` text; no recut (it has no cut corner).
- **H3 Underline:** text links `text-decoration-thickness: 1px → 2px`.
- **H4 Out-link:** contact links, network name `--os → --signal`, arrow icon `transform: translate(2px, -2px)`.
- **H5 Toggle:** the pause control's indicator square switches outline/fill and its text colour (§6).
- **H6 Decision (project demo):** triggered only by the visitor's click, Enter or Space on a decision button (`spec.md` §2.7.1). One state change per action, no chaining, no delay, no timer.
  - `accept`: the four proposed lines lose their `+` sign and go `--cyan → --os` (`color`, 200ms); the dashed left border of `.demo__added` disappears at once; in the sketch the Paiement box and its link go `--cyan` dashed → `--acier` solid (`stroke`, 200ms; `stroke-dasharray` switches at once).
  - `reject`, `undo`: the proposed lines and the Paiement group are removed at once (no exit animation: the DOM reflects the state immediately, and the reserved height of the code block keeps the layout still).
  - `reset`: the proposed lines and the Paiement group come back with `opacity: 0 → 1` and `transform: translateY(4px) → 0`, 200ms. The text is fully opaque at the end; it is never left faint (the animation is time-based, not scroll-linked).
  - Ghost buttons: hover and focus `color` and inset border `--platine/--acier → --os`, 160ms (as H-rules). No fill.
  - The status text changes in place, never animated.
  - Implementation: CSS transitions on the classes that `data-state` sets, inside `@media (prefers-reduced-motion: no-preference)`; outside the gate, no `transition` is declared.
  - Paused by control: no. Like H1 to H5, it is direct feedback to the visitor's own action, 200ms at most, no loop (WCAG 2.2.2 covers motion that starts automatically).
  - Reduced motion: every change is instant.
- Reduced motion (all H): colours change instantly (`transition: none`), no recut animation (the hover recut still applies as a static state), no arrow move, no press move, no line lift.

---

## 6. Pause control

**What it is:** a toggle button, keyboard operable, state announced, choice remembered. It satisfies WCAG 2.2.2 (pause, stop, hide) for every movement that lasts more than 5 seconds.

**Placement:** in the nav band, at the far right after the links and a 1px `--petrole-trait` divider; under 600px on the first nav row, opposite the monogram. A second instance in the footer, because the nav is not sticky. Both instances share one state. In the tab order it comes right after the nav links, so a keyboard user reaches it within seven Tab presses from the top (skip link, monogram, four links, pause).

**Markup:**

```html
<button type="button" class="motion-toggle" aria-pressed="false">
  <span class="motion-toggle__box" aria-hidden="true"></span>
  <span class="motion-toggle__label"
    >Pause<span class="motion-toggle__more"> des animations</span></span
  >
</button>
```

- Accessible name: "Pause des animations" (fixed; the label never changes with the state, `aria-pressed` carries the state). Screen readers announce, for example, "Pause des animations, bouton bascule, non enfoncé" / "enfoncé".
- Visible text: "PAUSE DES ANIMATIONS" (JetBrains Mono 12px uppercase, `letter-spacing: .14em`); under 600px only "PAUSE" is visible, " des animations" stays in the accessible name (`.motion-toggle__more` visually hidden), so the visible label is contained in the name (WCAG 2.5.3).
- State, not by colour alone: not pressed = 10 × 10px square, 1.5px `--acier` outline, text `--os`; pressed = square filled `--signal`, text `--signal`. The square's shape change (outline vs fill) carries the state with the colour.
- Size: min 44 × 44px hit area.
- Focus: cyan outline (§4.5 of `spec.md`).

**Behaviour:**

- `aria-pressed="true"` = animations paused. On click: toggle both instances, set `document.documentElement.dataset.motion = "paused"` (or remove it), write the preference.
- **Persistence:** `localStorage` key `mc-motion`, values `paused` or `running`. If storage throws (private mode, disabled), the state lives in memory for the visit.
- **Before first paint:** a tiny inline script in `<head>` reads the key and sets `data-motion="paused"` on `<html>`, so a paused visitor never sees one frame of motion. The prerendered HTML ships `aria-pressed="false"`; the client sets the real value on hydration. (If a Content Security Policy is added later, this inline script needs a hash.) This script never touches the demo (`data-demo-ready` is React's, `spec.md` §2.7.1).

**What it stops:**

| Stopped                           | How                                                                                                                                                                        |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1 to C5 (all continuous effects) | `html[data-motion="paused"]` selectors set `animation: none`, elements return to their resting state (the BRAND still), not frozen mid-frame                               |
| C5 clock                          | timer cleared, static label `BORDEAUX · EUROPE/PARIS`                                                                                                                      |
| G1, G2 (glitches)                 | scheduler stopped, pending event cancelled, any running WAAPI animation `cancel()`ed                                                                                       |
| S1 to S8 (scroll-driven)          | the scroll-driven rules are scoped to `html:not([data-motion="paused"])`; content shows in its final state                                                                 |
| L1 to L5 (load)                   | not replayed on the next visit when the stored state is paused; if pressed during the 1.1s intro, the intro jumps to its end                                               |
| B1 (boot log)                     | never shown when the stored state is paused; if pressed while it plays, B1 jumps to its end: cartouche removed at once, L5 at its end, `data-boot="done"` (`reason` pause) |

Not stopped: H1 to H6 (direct feedback to the user's own action, 200ms at most, no loop). The demo stays fully usable while paused.

**Reduced motion:** when `prefers-reduced-motion: reduce` matches, the control is hidden (`display: none` in both places) because nothing moves; the OS setting wins and the page does not offer to turn motion back on.

---

## 7. Reduced motion

`@media (prefers-reduced-motion: reduce)` gives a calm, complete page:

- No load sequence: the hero is in its final state at first paint.
- No boot log: B1 never plays under `reduce` (decided by the inline script before the first paint), and `mc-boot` is not written, so a visitor who later turns the setting off sees it once. If `reduce` starts to match while B1 plays, B1 jumps to its end (as with Pause).
- No continuous effect: streaks are static (data tile or recipe at rest), no scan gap, the caret is solid, the magenta rule is drawn at full glow, the clock shows `BORDEAUX · EUROPE/PARIS`.
- No scroll-driven animation: every element is in place.
- No glitch: the scheduler never starts (checked with `matchMedia`, and it listens for changes of the media query).
- Hover, focus and demo decisions: changes are instant; no movement (no arrow nudge, no press offset, no recut transition, no line lift). The demo works the same, its states switch at once.
- `scroll-behavior: smooth` for anchor links only under `no-preference`; `auto` under `reduce`.
- The pause control is hidden.

Implementation note: Coreloom's `theme.css` forces `animation-duration: 1ms; animation-iteration-count: 1` on everything under `reduce`. This spec does not rely on it: every animation and every transition is declared only inside `@media (prefers-reduced-motion: no-preference)`, and every base style is the resting state, so whether or not that rule exists the page is static and complete. Do not declare `animation` outside the gate, otherwise the Coreloom rule would play it once for 1ms and, for scroll-driven ones, the timeline would still apply.

---

## 8. Glitches and the flash budget

### What a glitch is here

A glitch is a **misregistration**: one pass of the print slips and snaps back. It happens only on decorative streak blocks. Never on text, never on the logo, never on HUD values, never on the hero copy, never in the demo, never as a loop.

**G1 Slip.**

- Element: `.streaks__slip--cyan` or `.streaks__slip--magenta` (never the dark/yellow bars layer: its stripes are 9px wide and a slip would change too much area, see below).
- Property: `transform: translateX(d)` then back, `steps(1)`: offset applied at once, held 90ms, removed at once. `d` ∈ {±6, ±8, ±12}px for cyan, {±4, ±6}px for magenta. Unchanged with data streaks (the offsets do not depend on the period).
- Implemented with the Web Animations API on the slip wrapper (the drift runs on the parent, so the two transforms add up without conflict).

**G2 Tear.**

- Element: `.streaks__tear`, a static copy of the three bar layers in register (with data, the same three images and `--streak-period`), `opacity: 0` at rest.
- Before the event, its `clip-path: inset(<top> 0 <bottom> 0)` is set once (not animated) to a horizontal band whose height is 3 to 10% of the block height, at a random position between 10% and 85% from the top.
- Event: `opacity: 0 → 1` and `transform: translateX(±10px)` at once, held 110ms, then `opacity: 0` at once.
- It looks like a strip of paper that jumped sideways. The `clip-path` is set while the layer is invisible, so it costs nothing visible; only opacity and transform change during the event.

### Scheduler (one for the whole page)

- One event at a time, page-wide.
- Candidates: streak blocks currently at least 20% visible (IntersectionObserver). Hero and contact only.
- First event no earlier than 2.5s after the real end of the load sequence, counted from the first paint (§3): not before about 3.6s after the first paint, about 4.0s when B1 played.
- Next event: random delay, uniform between 5s and 11s after the end of the previous one. **Hard floor: 3000ms between the starts of two events**, enforced in code regardless of the random draw.
- Choice: slip cyan 35%, slip magenta 25%, tear 40%.
- **Height guard:** a magenta slip is skipped (a tear is drawn instead) on a block taller than 1090px (measured once per resize with a ResizeObserver, never per frame). See the area check below.
- Never runs when: paused, reduced motion, `document.hidden`, no candidate visible.
- Test hook: while an event runs, its streak block carries `data-glitch="slip"` or `"tear"`, and each event starts with a `CustomEvent('mc:glitch')` on `document` (`detail`: `kind`, `target` class, `duration`, `keyframe`).

### Flash budget (WCAG 2.3.1, three flashes)

Definitions used (WCAG 2.2): a flash is a pair of opposing changes in relative luminance of 10% or more where the darker state is below 0.80. It counts as a general flash only above about 25% of a 10° visual field, taken as **341 × 256 = 87,296 px²** (WCAG's reference for a 1024 × 768 screen). A red flash involves saturated red: R / (R + G + B) ≥ 0.8.

**Count, worst case, in any one-second window:**

| Source               | Opposing changes                                                   | Spacing                                              | Max flashes in any 1s                                                                                             |
| -------------------- | ------------------------------------------------------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| G1 or G2 (one event) | 2 (on, off)                                                        | 90 to 110ms                                          | 1                                                                                                                 |
| Next glitch event    | 2                                                                  | ≥ 3000ms after the previous start                    | 0 in the same second                                                                                              |
| C3 caret             | 1 change every 1.2s                                                | 1.2s                                                 | 0 (never two opposite changes within 1s)                                                                          |
| C1, C2               | continuous slow motion, no on/off state                            |                                                      | 0                                                                                                                 |
| H6 demo state change | 1 per visitor action                                               | as fast as the visitor clicks                        | 0: every change is below the area threshold (below), so it is never a general flash, however fast                 |
| B1 cartouche         | 1 change (its exit; it is in the first frame, so it never appears) | once per first visit; ≥ 2.5s before the first glitch | 0: a single dark → yellow change is not a pair, and its area is ≤ 79,200 px² < 87,296 px² anyway; no red          |
| B1 lines, step bar   | 1 per element (appears, or fills), never back before the exit      | at real events                                       | 0: each line is ≈ 4,000 px² of glyphs, each segment ≤ 60 × 6 px; all of it leaves with the cartouche's one change |

**Worst case: 1 flash per second, and at most 1 every 3 seconds.** The limit is 3 per second.

**Area, worst case.** Streak block at its largest: 360px wide, assumed 1000px high. With data streaks the densest case is every group at the minimum period `P_min`.

How many stripes of one colour can change area during a slip: a stripe of width `w` moved by `d ≥ w` changes `2w` px of width (its old place and its new place do not overlap; every slip offset is ≥ the stripe width: magenta 4 or 6 ≥ 4, cyan 6, 8 or 12 ≥ 2). A stripe takes part if its old or new place meets the 360px window, so its start lies in an open interval of length `360 + w + 2d`. Starts are `P_min` apart, so at most `⌈(360 + w + 2d) / P_min⌉` stripes take part.

- Magenta, `w = 4`, `d = 6`: interval 376px. Area = 8px × 1000px × `⌈376 / P_min⌉`. Under 87,296 px² requires `⌈376 / P_min⌉ ≤ 10`, so `P_min ≥ 37.6`, so **`P_min ≥ 38px`**. Chosen: **40px** (margin of 2px over the bound). At 40px: ⌈376 / 40⌉ = 10 stripes → **80,000 px²**. At 37px it would be ⌈10.2⌉ = 11 stripes → 88,000 px²: over.
- Cyan, `w = 2`, `d = 12`: interval 386px. At 40px: ⌈386 / 40⌉ = 10 stripes × 4px × 1000px = **40,000 px²**.
- Tear: unchanged, band at most 10% of the height: 360 × 100px ≈ **36,000 px²** (whole band, upper bound, whatever the density).

| Event                                 | Recipe (44px)                    | Data, densest (40px)     | Below 87,296 px²?                       |
| ------------------------------------- | -------------------------------- | ------------------------ | --------------------------------------- |
| Slip cyan, 12px                       | ⌈386/44⌉ = 9 × 4 × 1000 = 36,000 | 10 × 4 × 1000 = 40,000   | yes                                     |
| Slip magenta, 6px                     | ⌈376/44⌉ = 9 × 8 × 1000 = 72,000 | 10 × 8 × 1000 = 80,000   | yes                                     |
| Tear, 10% band, 10px shift            | 36,000                           | 36,000                   | yes                                     |
| Slip of the 9px dark bars (forbidden) | 9 × 18 × 1000 = 162,000          | 10 × 18 × 1000 = 180,000 | no, which is why that layer never slips |

(v1 counted 8 stripes per 360px for the recipe; the exact count with the offsets is 9, so the v1 figures were slightly low. Both stay under the threshold.)

These are upper bounds: they ignore the mask, which lowers half of the stripes to 50% or 15% alpha, and they count the whole height. **Height bound:** 87,296 / (8 × 10) = 1091px, hence the scheduler's guard (no magenta slip on a block taller than 1090px). The cyan slip stays under the threshold up to 2182px, the tear at any height (it is 10% of the height but the width is fixed: 36 × height ≤ 87,296 up to 2424px; above that the tear band is capped at 240px high).

**Demo (H6), area of one state change**, at its largest (panel at its widest, 480px; code block ≈ 400px wide inside):

- the four proposed lines: 4 × 21px (13px × 1.6) × 400px ≈ 33,600 px² (upper bound: only the glyphs change, cyan → os or appear/disappear);
- the sketch's Paiement box and link: ≤ 130 × 48 units ≈ 6,240 px² at scale 1.25 ≈ 9,750 px² (only strokes change);
- the status line: 2 lines × 26px × 432px ≈ 22,500 px² (glyphs only);
- the button row: 44 × 432px ≈ 19,000 px² (text and 1px borders only, no fill).

Sum ≈ 84,850 px², an upper bound that counts whole boxes although only glyphs and 1px strokes change; the real changed area is a small fraction of it. No `--signal` fill, no background change anywhere in the demo (`spec.md` §2.7.1). So no state change is a general flash, at any click rate. At a 400px viewport every term is smaller (panel 320px inside).

**Red flash:** the palette has no red. The most red colour, `--magenta` `#FF2E9E`, has R / (R + G + B) = 255 / 459 ≈ 0.56, under 0.8: not a saturated red. No red flash is possible.

**No large-area change at all:** the yellow and petrol fields never change; nothing fades the page or a section from dark to light or back. The B1 cartouche (§3.1), under the general-flash area, is the only dark block that ever leaves the yellow field, once, on a first visit; it is never drawn after the first paint, so it never makes a light → dark → light pair.

---

## 9. Performance

- **Compositor-only by default:** `transform` and `opacity`. Exceptions, each bounded:
  - `clip-path`: L2 (one line, once), S2 (one heading at a time, scroll-linked), S4 (one panel, scroll-linked), H2 (one button, 160ms), G2 (set while invisible, not animated), B1 exit (one box, once per first visit).
  - `background-color`: S3 markers (8px), hovers.
  - `color` and SVG `stroke`: H6 (a few lines and one box, 200ms, on the visitor's action).
  - `background-position` is **not** used: the streak drift moves oversized layers with `transform`, because animating `background-position` repaints the whole block every frame. This holds for the data tile: the layer is `W + block width + W` wide (at most 1536 + 360 + 1536 = 3432px) and moves by `transform` only.
- **`will-change: transform`** only on the moving streak wrappers (`__feed`, `__scan`, at most 4 elements) and only while they run: the rule lives in the same selector as the running animation, so paused, reduced motion or off-screen blocks drop it. Nowhere else. No `will-change` on text.
- **Off-screen work stops:** an IntersectionObserver sets `data-inview` on each streak block; out of view, continuous animations get `animation-play-state: paused` and the glitch scheduler ignores the block. The demo has no continuous work, so it needs no in-view flag.
- **No layout reads in scroll handlers.** There are no scroll handlers: scroll-linked motion is CSS (`view()`, `view-timeline`), visibility is IntersectionObserver. No `getBoundingClientRect`, `offsetTop` or `scrollY` in a loop. If any JS needs a measured size (the scheduler's height guard), measure once on resize (ResizeObserver) and cache it.
- **Timers:** the clock uses one `setTimeout` to the next minute; the glitch scheduler one `setTimeout` per event. The demo uses none. No `setInterval`, no permanent `requestAnimationFrame` loop. Timers are cleared when the tab is hidden (`visibilitychange`) and on pause.
- **Build-time data:** the streak data is computed at build and inlined; there is no runtime request and no runtime computation beyond setting the inline style.
- **No library:** CSS animations and transitions, CSS scroll-driven animations and the Web Animations API cover everything. The motion script (pause control, clock, glitch scheduler, in-view flags) is one dependency-free module, target under 3 kB gzipped, loaded after hydration; the page is complete without it.
- **B1 inline script** (`src/lib/boot.ts`, `bootHeadScript`): it runs in `<head>` on every load, before the first paint.
  - Size: target ≤ 2 kB gzip. Measured: 4,111 bytes raw, 1,846 bytes gzip. It is not in the client bundle: the client reads its text back from `#mc-boot-script`.
  - When B1 does not play, it returns after the play decision (a few storage and media-query reads, and the path).
  - When B1 plays, it adds:
    - capture listeners on `window` for `keydown`, `pointerdown`, `wheel`, `touchmove` and `focusin`, all passive;
    - a `change` listener on the `prefers-reduced-motion: reduce` media query;
    - one `MutationObserver` on `document`, with `childList` and `subtree` (to find the logo and rescan `responseEnd`) and `attributes` filtered to `data-motion` and `data-motion-ready`;
    - one `PerformanceObserver` on `paint` (buffered), when supported;
    - the fonts' `loadingdone` listener;
    - a `DOMContentLoaded` listener, when the document is still loading;
    - three timers: the exit, the end after the exit, and the 3s fallback for t0.
  - At the end, `end()` removes all of the above: the 5 input listeners, the `change` listener, `loadingdone` and `DOMContentLoaded`; it disconnects both observers and clears the three timers.
  - What is left after the end is one-shot: the timer that sets `data-intro="done"` after L5, the double `requestAnimationFrame` fallback for t0 (only without the paint API), and the logo's `decode()` promise, whose callback does nothing once B1 has ended.
  - No `requestAnimationFrame` loop, no layout read: the cartouche's box is pure CSS (`spec.md` §2.4.1).
  - Like `motionHeadScript`, a Content Security Policy would need its hash.
- **B1 paint:** its exit `clip-path` is one box of at most 79,200 px², 12 steps over 180ms, once per first visit (listed with the other `clip-path` exceptions above).
- **Containment:** `contain: layout paint` on each `.streaks` block; it is `position: absolute` and `pointer-events: none`.
- **Budget check:** in Chrome DevTools Performance with 4× CPU throttling, scrolling the whole page and idling 30s on the hero must show no long frame caused by motion and no layout or style recalculation per frame from the continuous effects (only composite, plus the bounded paints listed above).

---

## 10. Tests the implementation should pass

- With `prefers-reduced-motion: reduce` emulated: no element moves at load, on scroll or over time; the page is complete; the pause control is hidden; the demo's state changes are instant (no running animation or transition before and after each decision).
- With the pause control pressed: nothing moves on the page except hover feedback and the demo's 200ms decision feedback; reload: still paused, no motion at first paint; both instances show `aria-pressed="true"`.
- Keyboard only: the pause control is reachable, toggles with Enter and Space, focus is visible.
- In a browser without `animation-timeline` support: every section is visible and in place.
- Count glitch events over 60s on the hero: none closer than 3s apart; none on text, logo or demo.
- At 400px wide: no horizontal scroll at any point of the load sequence or of a glitch (`overflow: clip` on hero and contact).
- Screen reader: the HUD clock is not announced every minute; the demo's status is not announced at load and is announced once per decision.
- Demo: over 20s with no input, `data-state` stays `pending` and no element of the demo animates (no automatic decision).
- Continuous animations: every infinite animation has a duration ≥ 2s and fewer than 3 changes per second (the C1 duration with data is 73s or more). The test that targeted `[data-diagram]` must target the streak blocks instead, so it never passes on an empty set.
- Data streaks: the generator returns `null` for fewer than 9 commits and for a shallow clone; for a given list of line counts it returns the same images, `--streak-period` (= Σ P_i) and `--feed-duration` (= round(W × 9000 / 44) ms) every time; every period is an integer in [40, 64]; with `null`, the hero uses the recipe and the colophon has no "Stries" row.
- Flash area: the sum of the boxes whose fill or colour changes between two demo states stays under 87,296 px² at 400 and 1280px; no demo element has a `--signal` background.
- Load sequence end: `data-intro="done"` is set no earlier than the first paint + 1100ms (without B1), measured on a throttled mobile profile too, so L5 is never cut short.
- **B1 Boot log** (§3.1):
  - First visit (empty storage, no fragment): `data-boot="playing"` is on `<html>` before the first paint and the cartouche is in the first screenshot; the run ends with `data-boot="done"`; the cartouche is gone and L5 at rest no later than the first paint + 1500ms; `mc-boot` is `seen`.
  - Second visit, stored pause, `prefers-reduced-motion: reduce`, URL with a fragment: no `data-boot`, no cartouche at any time, the page is complete in the first screenshot.
  - Without JavaScript: the cartouche is never visible, the CTA and the HUD are visible.
  - Skip: a click, and a key (Tab, Escape, a letter), each end B1 at once with `data-boot="skipped"` and the matching `reason`; after a Tab the focus is on the skip link, visible and not covered.
  - Pause pressed during B1: `data-boot="done"`, no cartouche, L5 at rest.
  - Truth: every visible line has `data-boot-line` and `data-source`; its text equals `bootLines(labels, facts)` for the facts measured in the page; for each fact set to `null` (no data streaks, no navigation entry, logo decode rejected, no font, hydration after the exit), `bootLines` drops exactly its line, and with no commit B-1 becomes `Build {date}` (pure-function test, no page). No line contains a hexadecimal string other than the build's commit (B-1, equal to `buildInfo.commit`).
  - Lines and bar are driven by events: no line appears before its `mc:boot` `line` event; `html[data-boot-progress]` only increases, never reaches 1 by a timer, and stays below 1 if a step did not happen before the exit.
  - Timeline and whole lines:
    - The visible measured lines are in increasing order of the time they state, after B-1 and B-2.
    - Every visible line's box is wholly inside the cartouche's line area, at 1280 × 720, 1280 × 800, 1440 × 900, 768, 400 and 360px.
    - B-1, B-2 (when it exists), B-SKIP and the bar are visible in each case.
    - B-SKIP and the bar are inside the first screen at 360 × 740 and 1280 × 720.
  - Exit cap: the exit starts no later than the first paint + 1000ms (`mc:boot` `end` or `data-boot-exit`, plus timer lateness).
  - Test note: Playwright's fake clock (`page.clock.install()`) replaces `performance`, so `getEntriesByType('navigation')` returns nothing. B-3 is then absent and its segment stays outlined, and the run ends by `cap`. This is true behaviour for a missing navigation entry, not a bug. A test that checks B-3 runs without the fake clock.
  - Accessibility: the cartouche is `aria-hidden="true"` and `inert`, contains nothing focusable, no live region; axe passes while it plays; the Tab order is unchanged.
  - Area and flashes: the cartouche box is ≤ 360 × 220px and ≤ 87,296 px² at 360, 400, 768, 1280 and 1440px; it never intersects the logo, the role line, the tagline, the sentence or the streak block; no horizontal scroll.
  - LCP: the LCP element is still the hero logo; every line is its own element.
