# Homepage motion system

Status: motion spec v1, to implement with `spec.md` (layout, tokens) and `copy.md` (texts). The decision to animate the page heavily is taken; BRAND §11 is proposed to be rewritten accordingly in `../motion-rules-proposal.md`.

---

## 0. Idea and rules

**The brand is made in front of you.** Motion performs the brand's own motifs, the way a print shop or a workbench would produce them: streaks that come into register and occasionally slip, corners that get cut, titles printed by a write head, one rule drawn and kept alive as the availability signal, a diagram that shows the one principle of the featured project. Nothing moves to decorate a void.

Rules that every animation below follows:

1. **Never the logo.** The logo files are only faded and translated as a whole, once, at load (L3). No glitch, clip, mask, filter, recolour, skew or per-letter motion on them, ever.
2. **Never the text you have to read.** No glitch, shake, scramble or typewriter on body text, links, the status line or HUD values. Headings may be revealed once (S2); they never glitch.
3. **Resting state = BRAND state.** Every animation starts from or returns to the static design of `spec.md`. Paused, reduced motion, no support: the page is the brand guide's still image.
4. **Hidden "from" states only inside the motion gate.** Content is visible in plain CSS; the hidden starting frames exist only inside `@media (prefers-reduced-motion: no-preference)` and, for scroll-driven ones, `@supports (animation-timeline: view())`.
5. **Compositor first.** `transform` and `opacity`. Exceptions are named and justified per animation.
6. **Two clocks.** Interactions (hover, focus, press) keep BRAND's original timing: 150 to 250ms, ease-out. Ambient motion (continuous, scroll, glitch) is where the page is heavy.
7. **Not synthwave, not a game.** No perspective grid, no sunset, no neon flicker, no RGB-split text, no fake boot log, no random hexadecimal. Every HUD value is true.

### Motion tokens

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1); /* reveals, hovers (Coreloom's ease-out) */
  --ease-register: cubic-bezier(0.16, 1, 0.3, 1); /* the snap into register: fast, hard landing */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1); /* the diagram token travelling */
  --dur-press: 80ms;
  --dur-hover: 160ms; /* inside BRAND's 150 to 250ms */
  --dur-reveal: 480ms;
  --streak-period: 44px; /* one repeat of the BRAND streak recipe */
}
```

---

## 1. Inventory

| ID  | Name                 | Element                                               | Trigger                          | Properties                                      | Duration / frequency         | Paused by control        | Reduced motion                          |
| --- | -------------------- | ----------------------------------------------------- | -------------------------------- | ----------------------------------------------- | ---------------------------- | ------------------------ | --------------------------------------- |
| L1  | Registration         | Hero streak layers                                    | Load                             | transform, opacity                              | 520ms, once                  | Skipped if stored paused | None, static                            |
| L2  | Role line print      | Hero role HUD                                         | Load                             | clip-path (one-shot)                            | 360ms, once                  | Skipped if stored paused | None                                    |
| L3  | Logo arrival         | Hero `h1` image (whole)                               | Load                             | opacity, transform                              | 560ms, once                  | Skipped if stored paused | None                                    |
| L4  | Hero copy lift       | Tagline, sentence                                     | Load                             | opacity, transform                              | 320ms, once                  | Skipped if stored paused | None                                    |
| L5  | Action and telemetry | CTA, live HUD block                                   | Load                             | opacity, transform                              | 320ms, once                  | Skipped if stored paused | None                                    |
| C1  | Paper feed           | Streak layers (hero, contact)                         | Continuous                       | transform                                       | 9s per period, infinite      | Yes                      | None, static recipe                     |
| C2  | Scan gap             | Streak blocks (hero, contact)                         | Continuous                       | transform                                       | 9s cycle, infinite           | Yes                      | None                                    |
| C3  | Status caret         | Hero status line caret                                | Continuous                       | opacity (stepped)                               | 2.4s period                  | Yes (caret shown solid)  | Solid caret                             |
| C4  | Carrier              | Magenta rule (contact)                                | Continuous                       | opacity                                         | 4s per half cycle            | Yes                      | Static, full glow                       |
| C5  | Bordeaux clock       | Hero live HUD                                         | Continuous (text, once a minute) | text content                                    | every minute                 | Yes (static label)       | Static label                            |
| C6  | Proposal loop        | Project diagram token and decision boxes              | Continuous                       | transform, opacity, background-color (stepped)  | 16s cycle                    | Yes                      | Static pending state                    |
| S1  | Retract              | Hero streak block                                     | Scroll (hero exit)               | transform                                       | scroll-linked                | Yes                      | None                                    |
| S2  | Write head           | Night `h2` titles                                     | Scroll (entry)                   | clip-path, transform, opacity (the head only)   | scroll-linked, once per pass | Yes                      | None                                    |
| S3  | Playhead             | Career line and markers                               | Scroll (log in view)             | transform; background-color on markers          | scroll-linked                | Yes                      | None, markers outlined                  |
| S4  | Corner cut           | Pillar cards, project panel                           | Scroll (entry)                   | clip-path, transform                            | scroll-linked                | Yes                      | None, cut at rest                       |
| S5  | Diagram draw         | Project diagram strokes                               | Scroll (entry)                   | stroke-dashoffset                               | scroll-linked                | Yes                      | None, drawn                             |
| S6  | Rule draw            | Magenta rule                                          | Scroll (entry)                   | transform                                       | scroll-linked                | Yes                      | None, drawn                             |
| S7  | Streak return        | Contact streak block                                  | Scroll (entry)                   | transform                                       | scroll-linked                | Yes                      | None                                    |
| S8  | Block lift           | Section intros, card text, project text, contact list | Scroll (entry)                   | transform                                       | scroll-linked                | Yes                      | None                                    |
| H1  | Nav link             | Nav links                                             | Hover, focus                     | color                                           | 160ms                        | No (user-driven)         | Instant                                 |
| H2  | Recut                | Primary and on-signal buttons                         | Hover, focus, press              | background-color, clip-path; transform on press | 160ms, press 80ms            | No                       | Instant colour, no recut, no press move |
| H3  | Underline            | Text links                                            | Hover, focus                     | text-decoration-thickness                       | 160ms                        | No                       | Instant                                 |
| H4  | Out-link             | Contact links                                         | Hover, focus                     | color, transform (arrow)                        | 160ms                        | No                       | Instant colour, arrow still             |
| H5  | Toggle               | Pause control                                         | Click, Enter, Space              | background-color, color                         | 160ms                        | No                       | Instant                                 |
| G1  | Slip                 | One coloured streak layer                             | Occasional                       | transform (stepped)                             | 90ms, ≥ 3s apart             | Yes                      | Never                                   |
| G2  | Tear                 | A horizontal band of a streak block                   | Occasional                       | opacity, transform (stepped); static clip-path  | 110ms, ≥ 3s apart            | Yes                      | Never                                   |

Elements that never animate: the three logo files, body paragraphs, the status line text, contact link texts, HUD values (they change only when the true value changes), the footer.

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

### C1 Paper feed

- Element: `.streaks__feed` in the hero and in contact.
- Trigger: continuous, starts after L1 (hero) or when the block is in view (contact).
- Property: `transform: translateX(0) → translateX(var(--streak-period))`, the three bar layers move together, so the stripes stay in register; the mask on the parent stays still, which makes the half-tone bands of the mask (`.5`, `.15` alpha) slide across the stripes, like paper under a fixed screen.
- Duration and easing: 9s per period, `linear`, `infinite`. About 5px per second: perceptible, never fast.
- Direction: towards the right edge (the paper leaves the page).
- Paused by control: yes (`animation: none`, back to the recipe).
- Reduced motion: none; the recipe is static.
- Off screen: `animation-play-state: paused` while the block is out of view (§8).

### C2 Scan gap

- Element: `.streaks__scan`, a full-size box whose `::before` is a 2px horizontal bar in the section's background colour (`--signal` in the hero, `--nuit` in contact). It reads as a gap travelling down through the bars, not as a light: no glow, no extra colour.
- Property: `transform: translateY(-2px) → translateY(100%)` of the box (100% of its own height, so the bar crosses the whole block).
- Duration: 9s cycle: travel 0 to 7s `linear`, then parked below the block 7 to 9s.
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

### C6 Proposal loop (project diagram)

Shows the principle of BRAND §1 ("l'IA propose, l'humain valide", diffs "à accepter, refuser ou annuler"), alternating the two decisions so the diagram does not suggest that every proposal is accepted.

- Elements: the `--signal` square token (10 × 10px) on the "propose un diff" message, and the "Accepter" and "Refuser" boxes on the owner's lifeline. All `aria-hidden` inside the `role="img"` SVG.
- Cycle 16s, two halves of 8s:
  - 0 to 0.4s: token `opacity 0 → 1` at the assistant lifeline.
  - 0.4 to 1.6s: token `translateX` to the owner lifeline, `--ease-in-out`.
  - 1.6 to 5s: token waits at the owner lifeline (pending). Nothing moves.
  - 5s: "Accepter" box (first half) or "Refuser" box (second half) switches to `--signal` fill with `--nuit` text, `steps(1)`.
  - 7.2s: the box switches back, token `opacity 1 → 0` over 0.4s.
  - 7.6 to 8s: rest.
- Properties: `transform`, `opacity` for the token; `background-color`/`fill` and text `fill` for the box (SVG `fill` change, stepped, two changes 2.2s apart, box area about 70 × 24px). The paint is tiny and happens twice per 8s.
- Starts when the panel is at least 60% visible (IntersectionObserver), stops when it leaves.
- Paused by control and reduced motion: static pending state: token visible at the owner lifeline, no box highlighted, the note "Rien n'est appliqué sans accord." visible. This still frame says the principle on its own.

---

## 3. Load sequence (hero, ≤ 1.1s, plays once)

The yellow background, the layout and the text are in the first paint. Nothing on the yellow flashes in; the hero never fades from dark to yellow.

| ID  | Element                  | From                                                                                               | To                  | Delay        | Duration                       | Easing                                                                         |
| --- | ------------------------ | -------------------------------------------------------------------------------------------------- | ------------------- | ------------ | ------------------------------ | ------------------------------------------------------------------------------ |
| L1  | Streak layers            | bars `opacity 0`; magenta slip `translateX(28px)`, cyan slip `translateX(-20px)`, both `opacity 0` | recipe, in register | 0ms          | opacity 160ms; transform 520ms | opacity `linear`; transform `--ease-register`                                  |
| L2  | Role line HUD            | `clip-path: inset(0 100% 0 0)`                                                                     | `inset(0)`          | 120ms        | 360ms                          | `steps(24, end)`: printed left to right like a print head, 24 steps over 360ms |
| L3  | Logo `<img>` (whole)     | `translateY(24px)` (no opacity: LCP, see the note below)                                           | `translateY(0)`     | 200ms        | 560ms                          | `--ease-out`                                                                   |
| L4  | Tagline, then sentence   | `opacity 0; translateY(12px)`                                                                      | rest                | 520ms, 600ms | 320ms                          | `--ease-out`                                                                   |
| L5  | CTA, then live HUD block | `opacity 0; translateY(8px)`                                                                       | rest                | 760ms, 820ms | 320ms                          | `--ease-out`                                                                   |

- L1 is the "registration": the coloured layers land on the dark bars, the way a second and third screen-print pass land on the first. C1 starts at 520ms.
- L2 uses `clip-path` (a paint property) on a single 12px line for 360ms, once: negligible. The text is fully readable at the end and is never clipped again.
- All load animations use `animation-fill-mode: both` inside the motion gate (§7), so without the gate the elements are simply visible.
- If the stored preference is "paused" (§6), the load sequence is skipped: the hero appears in its final state.
- LCP note: measurement said otherwise (Lighthouse mobile LCP 2.7s with the logo at opacity 0 for 200ms, then fading in), so L3 has no opacity: the logo paints in the first frame and only settles by translate.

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
- `transform: scaleX(1) → scaleX(.4)`, `transform-origin: right center`, `linear`. The streak block withdraws into the right edge as the Signal mode leaves the screen; the moving layers keep drifting inside it.
- Compositor-only.

### S2 Write head (Night `h2`)

- Each `h2` in Night sections (set `width: fit-content; max-width: 100%; position: relative` so the head travels the text's width, not the column's). Range `entry 0% entry 100%` of its own `view()`: the title is whole as soon as it is wholly on screen.
- The text: `clip-path: inset(0 100% 0 0) → inset(0 0 0 0)`.
- The head: `h2::after`, `position: absolute; inset: 0;` with a 6px `--signal` bar on its left edge (`border-left`), `transform: translateX(0) → translateX(100%)` with `opacity: 1` until 90% of the range, then `0`. The yellow bar leads the reveal, then disappears. It is not a cursor that stays and blinks.
- Why `clip-path` is acceptable: one heading at a time, a box of at most 1080 × 140px, painted only while the user scrolls through a short range, never looping.
- Headings are only revealed; they never glitch, shake or scramble.

### S3 Playhead (career)

- The log's left line: a `--signal` 1px line over the `--petrole-trait` line, `transform: scaleY(0) → scaleY(1)`, `transform-origin: top`. Timeline: `view-timeline: --log block` on the `<ol>`, range `cover 20% cover 80%`.
- Each entry's 8px marker: `background-color: transparent → var(--signal)`, `border-color: var(--acier) → var(--signal)`, on the entry's own `view()`, range `entry 100% cover 50%`, keyframes stepped at the end (`0%, 95% { … } 100% { … }`) so the marker fills when the playhead passes it, not gradually.
- `background-color` on an 8px square is a negligible paint. Decorative (`aria-hidden`), the dates carry the information.

### S4 Corner cut (pillar cards, project panel)

- Each card: `transform: translateY(16px) → translateY(0)` on the card, and on the card's background and border layers (`::before`, `::after`) the clip-path goes from a square corner to the 18px cut:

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

- Same number of points on both polygons, so it interpolates. Range: card 1 `entry 0% entry 100%`, card 2 `entry 15% entry 100%`, card 3 `entry 30% entry 100%` (the stagger follows the left-to-right reading order). The cut lands last (keyframe `from` at 40% of the range).
- Why `clip-path` is acceptable: three boxes, one-shot per pass, scroll-linked; the motif being made is the point of the page.

### S5 Diagram draw (project)

- Each line of the SVG has `pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset: 1 → 0`. Order: lifelines (range `entry 0% cover 20%`), then "lit les vues", then "propose un diff" (`cover 15% cover 35%`), then the decision boxes' outlines.
- Labels: `opacity 0 → 1` after their line.
- `stroke-dashoffset` is a paint property on a single SVG of at most 480 × 533px, scroll-linked; acceptable.

### S6 Rule draw (contact)

- The magenta rule: `transform: scaleX(0) → scaleX(1)`, `transform-origin: left`, range `entry 20% cover 40%`. Then C4 takes over. The glow scales with it; compositor-only.

### S7 Streak return (contact)

- The contact `.streaks`: `transform: scaleX(.4) → scaleX(1)`, `transform-origin: right`, range `entry 0% cover 40%` of the contact section. The page ends as it started: the streaks come back out of the right edge. Compositor-only.

### S8 Block lift

- Section intro paragraphs, career entries, card texts, project text blocks, the contact list: `transform: translateY(16px) → 0`, range `entry 0% entry 100%`. Short travel, no horizontal motion, no scale. Compositor-only.
- Never applied to the status line in contact: it is visible as soon as the section is.

---

## 5. Hover, focus, press

Interactions keep BRAND's original timing: 160ms (`--dur-hover`), `--ease-out`. Focus outlines are never animated: they appear instantly.

- **H1 Nav link:** `color: var(--os) → var(--signal)` on `:hover` and `:focus-visible`.
- **H2 Recut:** on `.btn-primary` hover and focus, the `::before` background goes `--signal → --os` and its clip-path recuts the corner from 11px to 16px (`--cut-sm` with 16px). On `:active`, `transform: translateY(1px)` for 80ms. On the hero outline button, hover fills `--nuit` with `--signal` text; no recut (it has no cut corner).
- **H3 Underline:** text links `text-decoration-thickness: 1px → 2px`.
- **H4 Out-link:** contact links, network name `--os → --signal`, arrow icon `transform: translate(2px, -2px)`.
- **H5 Toggle:** the pause control's indicator square switches outline/fill and its text colour (§6).
- Reduced motion: colours change instantly (`transition: none`), no recut animation (the hover recut still applies as a static state), no arrow move, no press move.

---

## 6. Pause control

**What it is:** a toggle button, keyboard operable, state announced, choice remembered. It satisfies WCAG 2.2.2 (pause, stop, hide) for every movement that lasts more than 5 seconds.

**Placement:** in the nav band, at the far right after the links and a 1px `--petrole-trait` divider; under 600px on the first nav row, opposite the monogram. A second instance in the footer, because the nav is not sticky. Both instances share one state. In the tab order it comes right after the nav links, so a keyboard user reaches it within six Tab presses from the top.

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
- **Before first paint:** a tiny inline script in `<head>` reads the key and sets `data-motion="paused"` on `<html>`, so a paused visitor never sees one frame of motion. The prerendered HTML ships `aria-pressed="false"`; the client sets the real value on hydration. (If a Content Security Policy is added later, this inline script needs a hash.)

**What it stops:**

| Stopped                           | How                                                                                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| C1 to C6 (all continuous effects) | `html[data-motion="paused"]` selectors set `animation: none`, elements return to their resting state (the BRAND still), not frozen mid-frame |
| C5 clock                          | timer cleared, static label `BORDEAUX · EUROPE/PARIS`                                                                                        |
| G1, G2 (glitches)                 | scheduler stopped, pending event cancelled, any running WAAPI animation `cancel()`ed                                                         |
| S1 to S8 (scroll-driven)          | the scroll-driven rules are scoped to `html:not([data-motion="paused"])`; content shows in its final state                                   |
| L1 to L5 (load)                   | not replayed on the next visit when the stored state is paused; if pressed during the 1.1s intro, the intro jumps to its end                 |

Not stopped: H1 to H5 (direct feedback to the user's own action, 160ms, no loop).

**Reduced motion:** when `prefers-reduced-motion: reduce` matches, the control is hidden (`display: none` in both places) because nothing moves; the OS setting wins and the page does not offer to turn motion back on.

---

## 7. Reduced motion

`@media (prefers-reduced-motion: reduce)` gives a calm, complete page:

- No load sequence: the hero is in its final state at first paint.
- No continuous effect: streaks are the static BRAND recipe, no scan gap, the caret is solid, the magenta rule is drawn at full glow, the diagram shows the pending state, the clock shows `BORDEAUX · EUROPE/PARIS`.
- No scroll-driven animation: every element is in place.
- No glitch: the scheduler never starts (checked with `matchMedia`, and it listens for changes of the media query).
- Hover and focus: colour changes are instant; no movement (no arrow nudge, no press offset, no recut transition).
- `scroll-behavior: smooth` for anchor links only under `no-preference`; `auto` under `reduce`.
- The pause control is hidden.

Implementation note: Coreloom's `theme.css` forces `animation-duration: 1ms; animation-iteration-count: 1` on everything under `reduce`. This spec does not rely on it: every animation is declared only inside `@media (prefers-reduced-motion: no-preference)`, and every base style is the resting state, so whether or not that rule exists the page is static and complete. Do not declare `animation` outside the gate, otherwise the Coreloom rule would play it once for 1ms and, for scroll-driven ones, the timeline would still apply.

---

## 8. Glitches and the flash budget

### What a glitch is here

A glitch is a **misregistration**: one pass of the print slips and snaps back. It happens only on decorative streak blocks. Never on text, never on the logo, never on HUD values, never on the hero copy, never as a loop.

**G1 Slip.**

- Element: `.streaks__slip--cyan` or `.streaks__slip--magenta` (never the dark/yellow bars layer: its stripes are 9px wide and a slip would change too much area, see below).
- Property: `transform: translateX(d)` then back, `steps(1)`: offset applied at once, held 90ms, removed at once. `d` ∈ {±6, ±8, ±12}px for cyan, {±4, ±6}px for magenta.
- Implemented with the Web Animations API on the slip wrapper (the drift runs on the parent, so the two transforms add up without conflict).

**G2 Tear.**

- Element: `.streaks__tear`, a static copy of the three bar layers in register, `opacity: 0` at rest.
- Before the event, its `clip-path: inset(<top> 0 <bottom> 0)` is set once (not animated) to a horizontal band whose height is 3 to 10% of the block height, at a random position between 10% and 85% from the top.
- Event: `opacity: 0 → 1` and `transform: translateX(±10px)` at once, held 110ms, then `opacity: 0` at once.
- It looks like a strip of paper that jumped sideways. The `clip-path` is set while the layer is invisible, so it costs nothing visible; only opacity and transform change during the event.

### Scheduler (one for the whole page)

- One event at a time, page-wide.
- Candidates: streak blocks currently at least 20% visible (IntersectionObserver). Hero and contact only.
- First event no earlier than 2.5s after the end of the load sequence (so not before about 3.6s).
- Next event: random delay, uniform between 5s and 11s after the end of the previous one. **Hard floor: 3000ms between the starts of two events**, enforced in code regardless of the random draw.
- Choice: slip cyan 35%, slip magenta 25%, tear 40%.
- Never runs when: paused, reduced motion, `document.hidden`, no candidate visible.
- Test hook: while an event runs, its streak block carries `data-glitch="slip"` or `"tear"`, and each event starts with a `CustomEvent('mc:glitch')` on `document` (`detail`: `kind`, `target` class, `duration`, `keyframe`).

### Flash budget (WCAG 2.3.1, three flashes)

Definitions used (WCAG 2.2): a flash is a pair of opposing changes in relative luminance of 10% or more where the darker state is below 0.80. It counts as a general flash only above about 25% of a 10° visual field, taken as **341 × 256 = 87,296 px²** (WCAG's reference for a 1024 × 768 screen). A red flash involves saturated red: R / (R + G + B) ≥ 0.8.

**Count, worst case, in any one-second window:**

| Source               | Opposing changes                        | Spacing                           | Max flashes in any 1s                    |
| -------------------- | --------------------------------------- | --------------------------------- | ---------------------------------------- |
| G1 or G2 (one event) | 2 (on, off)                             | 90 to 110ms                       | 1                                        |
| Next glitch event    | 2                                       | ≥ 3000ms after the previous start | 0 in the same second                     |
| C3 caret             | 1 change every 1.2s                     | 1.2s                              | 0 (never two opposite changes within 1s) |
| C6 decision box      | 2 changes per 8s                        | 2.2s apart                        | 0                                        |
| C1, C2               | continuous slow motion, no on/off state |                                   | 0                                        |

**Worst case: 1 flash per second, and at most 1 every 3 seconds.** The limit is 3 per second.

**Area, worst case** (streak block at its largest: 360px wide, assume 1000px high):

| Event                                 | Changed area                                                           | Below 87,296 px²?                       |
| ------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------- |
| Slip cyan, 12px                       | 2px stripe moved: 2 × 2px per stripe × 8 stripes × 1000px ≈ 32,000 px² | yes                                     |
| Slip magenta, 6px                     | 2 × 4px per stripe × 8 stripes × 1000px ≈ 64,000 px²                   | yes                                     |
| Tear, 10% band, 10px shift            | 360 × 100px ≈ 36,000 px² (whole band, upper bound)                     | yes                                     |
| Slip of the 9px dark bars (forbidden) | 2 × 9 × 8 × 1000 ≈ 144,000 px²                                         | no, which is why that layer never slips |

So even the single flash an event can produce stays under the general flash area. If the hero is ever taller than 1300px, cap the slip area by limiting the slip wrapper's height to 1000px (`max-block-size`) or skip magenta slips.

**Red flash:** the palette has no red. The most red colour, `--magenta` `#FF2E9E`, has R / (R + G + B) = 255 / 459 ≈ 0.56, under 0.8: not a saturated red. No red flash is possible.

**No large-area change at all:** the yellow and petrol fields never change; nothing fades the page or a section from dark to light or back.

---

## 9. Performance

- **Compositor-only by default:** `transform` and `opacity`. Exceptions, each bounded:
  - `clip-path`: L2 (one line, once), S2 (one heading at a time, scroll-linked), S4 (three cards and one panel, scroll-linked), H2 (one button, 160ms), G2 (set while invisible, not animated).
  - `stroke-dashoffset`: S5 (one small SVG, scroll-linked).
  - `background-color` / SVG `fill`: S3 markers (8px), C6 decision box (twice per 8s), hovers.
  - `background-position` is **not** used: the streak drift moves oversized layers with `transform`, because animating `background-position` repaints the whole block every frame.
- **`will-change: transform`** only on the moving streak wrappers (`__feed`, `__scan`, at most 4 elements) and only while they run: the rule lives in the same selector as the running animation, so paused, reduced motion or off-screen blocks drop it. Nowhere else. No `will-change` on text.
- **Off-screen work stops:** an IntersectionObserver sets `data-inview` on each streak block and on the diagram panel; out of view, continuous animations get `animation-play-state: paused`, the glitch scheduler ignores the block, C6 stops.
- **No layout reads in scroll handlers.** There are no scroll handlers: scroll-linked motion is CSS (`view()`, `view-timeline`), visibility is IntersectionObserver. No `getBoundingClientRect`, `offsetTop` or `scrollY` in a loop. If any JS animation needs a measured size, measure once on resize (ResizeObserver) and cache it.
- **Timers:** the clock uses one `setTimeout` to the next minute; the glitch scheduler one `setTimeout` per event. No `setInterval`, no permanent `requestAnimationFrame` loop. Timers are cleared when the tab is hidden (`visibilitychange`) and on pause.
- **No library:** CSS animations, CSS scroll-driven animations and the Web Animations API cover everything. The motion script (pause control, clock, glitch scheduler, in-view flags) is one dependency-free module, target under 3 kB gzipped, loaded after hydration; the page is complete without it.
- **Containment:** `contain: layout paint` on each `.streaks` block; it is `position: absolute` and `pointer-events: none`.
- **Budget check:** in Chrome DevTools Performance with 4× CPU throttling, scrolling the whole page and idling 30s on the hero must show no long frame caused by motion and no layout or style recalculation per frame from the continuous effects (only composite, plus the bounded paints listed above).

---

## 10. Tests the implementation should pass

- With `prefers-reduced-motion: reduce` emulated: no element moves at load, on scroll or over time; the page is complete; the pause control is hidden.
- With the pause control pressed: nothing moves on the page except hover feedback; reload: still paused, no motion at first paint; both instances show `aria-pressed="true"`.
- Keyboard only: the pause control is reachable, toggles with Enter and Space, focus is visible.
- In a browser without `animation-timeline` support: every section is visible and in place.
- Count glitch events over 60s on the hero: none closer than 3s apart; none on text or logo.
- At 400px wide: no horizontal scroll at any point of the load sequence or of a glitch (`overflow: clip` on hero and contact).
- Screen reader: the HUD clock is not announced every minute; the diagram is announced once by its caption.
