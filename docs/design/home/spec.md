# Homepage design spec

Status: design spec v1, to implement. Companion files: `motion.md` (every animation), `copy.md` (every visible text, with sources), `../motion-rules-proposal.md` (proposed brand rule for animation).

Brand reference: `BRAND.md` v1.7 (sections quoted as §N). When this spec and BRAND disagree, BRAND wins, except on animation, where the decision to animate heavily is taken and `motion.md` applies. Open interpretations are listed at the end of this file.

---

## 1. Concept

**The page is the brand being made in front of you.** Every brand motif is performed once, the way it would be produced in a print shop or on a workbench:

- the streaks arrive misregistered and snap into register (screen-print registration),
- the corners of the cards get cut at 45°,
- the section titles are printed by a write head,
- the single magenta rule is drawn, and it is the availability signal,
- the HUD only shows values that are true at build time or right now (version, commit, build date, Bordeaux time, status).

Direction brief:

- Three adjectives: **sharp, registered, alive.**
- Anti-adjective: **decorative** (nothing moves or glows without a reason it can state).
- References outside web SaaS: screen-print registration marks and press proofs, site hazard tape (yellow and dark bands), oscilloscope traces, the departure line of a sequence diagram drawn on a whiteboard.
- What it is not: synthwave (no perspective grid, no sunset, no neon city), no game citation, no RGB-split text, no fake terminal noise.

The squint test: a yellow block top left with a huge dark name, dark bands on the right edge, then a long petrol column with yellow titles on the left. If the logo is removed, the yellow block, the right-edge streaks and the 45° cuts still say "Matthieu Chane".

---

## 2. Page structure

One page, `lang="fr"`. Order and landmarks:

```
<a class="skip-link" href="#contenu">            skip link, first focusable
<header>  <nav aria-label="Navigation principale">   Night band (--nuit)
<main id="contenu">
  <section class="hero" id="top">                 Signal mode (yellow), contains the h1
  <section id="parcours"  aria-labelledby=...>    Night mode
  <section id="piliers"   aria-labelledby=...>    Night mode
  <section id="projet"    aria-labelledby=...>    Night mode
  <section id="contact"   aria-labelledby=...>    Night mode
</main>
<footer>                                          Night mode
```

Rule of the page: one mode per screen (§6). The hero is Signal, everything below is Night. There is no Signal band anywhere else.

### 2.1 Motif budget (max two motifs per section besides the logotype, §7, §13.10)

| Section          | Motif 1                            | Motif 2             | Logo                                                                                            | Not used here, on purpose                                               |
| ---------------- | ---------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Nav              | none                               | none                | `monogramme-signal.svg`                                                                         | HUD, streaks                                                            |
| Hero (Signal)    | Streaks on yellow (§7.2)           | HUD labels (§7.5)   | `logotype-empile-nuit-ombre-cyan.svg` (carries the cyan shadow, §7.4, as part of the logo file) | Cut corner: the hero CTA is the outline button, which has no cut corner |
| Career           | HUD labels                         | none                | none                                                                                            | Cards                                                                   |
| Pillars          | Cut corner (cards)                 | HUD labels          | none                                                                                            | Streaks                                                                 |
| Featured project | Cut corner (panel, primary button) | HUD labels          | none                                                                                            | Streaks, rule                                                           |
| Contact          | Streaks on petrol (§7.3)           | Magenta rule (§7.6) | none                                                                                            | HUD eyebrow: the section title has no HUD label                         |
| Footer           | HUD labels                         | none                | `logotype-horizontal-petrole.svg`                                                               |                                                                         |

The magenta rule appears **once on the page**, in Contact. No other glow anywhere.

### 2.2 Composition

- Content column: `max-width: 1080px`, centred, side gutter `max(16px, env(safe-area-inset-*))` (§9).
- Weight on the left: titles, name, body text are all left-aligned and start on the column's left edge. Nothing is centred (§4, §9, §13.4).
- Streaks always glued to the right edge of the **viewport** (not of the column), only in the hero and in Contact. Never text on them (§7, §13.5).
- Vertical rhythm between sections: `padding-block: clamp(56px, 9vw, 104px)` (§9).
- Body text max 62ch (§4: 60 to 65 characters).

### 2.3 Nav

- Band: `background: var(--nuit); border-bottom: 1px solid var(--petrole-trait)` (§8). Not sticky (the page is short, a sticky bar would cost 64 to 104px of a 400px wide phone screen; the pause control is repeated in the footer, see `motion.md` §6).
- Left: link to `#top` wrapping `monogramme-signal.svg` at **32 × 32px**. The link carries `aria-label="Matthieu Chane, haut de page"`; the `<img>` has `alt=""`.
- Right: list of in-page links, JetBrains Mono 12px, uppercase, `letter-spacing: .14em`, colour `--os`, hover and focus colour `--signal`, no underline (§8). Links: Parcours, Piliers, Projet, Contact (`copy.md` N-*).
- Far right, after a 1px `--petrole-trait` vertical divider: the **pause control** (spec in `motion.md` §6).
- Vertical padding: 16px, so the band is 64px high. This is the monogram's protection zone: the M of the monogram is about 52% of its height (264 / 512 units of the viewBox), so about 17px at 32px; 16px of padding plus the band's edge is the closest the scale allows. Horizontally keep at least 24px between the monogram and the first link.
- Under 600px: row 1 = monogram (left) and pause control (right); row 2 = the four links, `flex-wrap: wrap`, gap 8px 16px. No horizontal scroll.

### 2.4 Hero (Signal mode)

Structure (top to bottom, all left-aligned):

1. Role line, HUD on yellow: `LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI` (`lang="en"`), JetBrains Mono 700, 12px, `--nuit`, separator `·` on yellow (§7.5).
2. `h1` = the logotype file (see §3.2 for the accessible name).
3. Tagline `Software with taste.` (`lang="en"`), Chakra Petch 600, `clamp(19px, 2.6vw, 26px)`, line-height 1.3, `--nuit`.
4. Positioning sentence, Chakra Petch 400, 17 to 18px, `--nuit`, max 46ch.
5. One CTA, outline button on yellow (§5.4 `.btn-outline-on-signal`): "Voir le projet", to `#projet`.
6. Live HUD block (true values, see `motion.md` §2 C5 and `copy.md` H-HUD-*): status line with caret, then `VERSION x.y.z · COMMIT abc1234 · BUILD AAAA-MM-JJ · BORDEAUX HH:MM`.

Background `--signal`, text `--nuit` only (§3: never cyan or os text on yellow). Streak block at the right edge: `width: min(30%, 360px)` above 700px, `14%` under (§7.2, §9). `overflow: clip` on the hero so moving streak layers never create horizontal scroll.

Dosage check (§3): yellow is about 65% of the hero, nuit (logo, text, streak bars) about 25%, cyan and magenta (streak bars, logo shadow) about 10%.

Logo size and protection zone, which drive the hero's left padding and the streak gap, are in §3.3.

### 2.5 Career (`#parcours`, Night)

Background `--petrole`.

- Head: HUD eyebrow `01 // DEPUIS 2019` (`--acier`), `h2` "Parcours" (`--signal`), intro paragraph (`--platine`).
- Layout ≥ 960px: two columns `grid-template-columns: 7fr 5fr; gap: 48px`. Left (heavier): the log of positions. Right: "Ma façon de travailler", then a description list (base, languages, training, stack).
- Under 960px: one column, the log first.
- **The log**: an ordered list (`<ol>`), reverse chronological. Each entry:
  - date range in JetBrains Mono 13px uppercase, `--platine`, tabular figures, `<time datetime="2024-04">`; 13px and not 12px because dates carry information (§12: 11 to 12px HUD never carries essential information alone),
  - `h3` job title (Big Shoulders Display 800, 28px, uppercase, `--os`),
  - organisation and context line, Chakra Petch 400, 16px, `--platine`,
  - for Lead Tech only: the responsibilities as a short list, 16px, `--platine`.
- A 1px vertical line in `--petrole-trait` runs on the left of the log, each entry has an 8 × 8px square marker on it (outlined `--acier` 1px). The line and markers are decorative (`aria-hidden="true"`). Motion: `motion.md` S3.
- "Ma façon de travailler": `h3` + an unordered list of the four principles, each in Chakra Petch 600, 17px, `--os`.
- Facts list: `<dl>`, `dt` in HUD style 12px `--acier`, `dd` in Chakra Petch 16px `--os`. Stack values in JetBrains Mono 13px `--platine`, separated by `/`.

### 2.6 Pillars (`#piliers`, Night)

Background `--nuit`, `border-block: 1px solid var(--petrole-trait)` (the "alt" band of the layout model).

- Head: HUD eyebrow `02 // TROIS PILIERS`, `h2` "Le croisement", lead sentence, then the open-source sentence.
- Three cards (§8 card): label (HUD, `--signal`), `h3` (pillar name, `--os`), `p` (message, `--platine`, 15px), then a text link to the proof (cyan, underlined).
- Grid ≥ 960px: **descending widths** `grid-template-columns: 5fr 4fr 3fr; gap: 16px; align-items: start`. The weight sits left, the row thins out towards the right edge. Under 960px: the BRAND grid `repeat(auto-fit, minmax(min(100%, 280px), 1fr))` (§9).
- Cards are not interactive as a whole: no hover effect on the card, only on its link.

### 2.7 Featured project (`#projet`, Night)

Background `--petrole`.

- Head: HUD eyebrow `03 // PROJET PHARE // EN COURS`, `h2` "Coreloom UML".
- Layout ≥ 960px: `grid-template-columns: 6fr 5fr; gap: 48px`. Left: text. Right: the diagram panel.
- Left column, in order: slogan (English, `lang="en"`, Chakra Petch 600, 20px, `--os`, in a `<p>`), description paragraphs (`--platine`), the principle as an `h3` ("L'IA propose, l'humain valide.", Big Shoulders 800, 28px, `--signal`) followed by its sentence, status paragraph (explicitly "en cours", feature flags off by default), stack line (JetBrains Mono 13px, `--platine`), meta HUD (`LICENCE MIT // OPEN SOURCE`, `--acier`), primary button "Voir le dépôt" to `https://github.com/Eldenn/coreloom-uml` (`.btn-primary`, the only primary button of the page).
- Right column: **the sequence diagram panel**. A card (`--petrole-clair`, 1px `--petrole-trait`, `--cut`) containing an SVG UML sequence diagram that illustrates the principle described in §1 of BRAND, nothing more:
  - three lifelines, labelled "Assistant", "Vues", "Propriétaire",
  - messages: "lit les vues" (Assistant → Vues), "propose un diff" (Assistant → Propriétaire), then on the owner's lifeline three boxes "Accepter", "Refuser", "Annuler",
  - a note: "Rien n'est appliqué sans accord.",
  - drawn with 1.5px strokes, square caps, sharp angles (§11 icons), lines `--acier`, lifeline labels Chakra Petch 15 SVG units `--os`, message labels JetBrains Mono 14 SVG units `--platine` (supporting, the same information is in the text), the moving "diff" token `--signal`, the "Accepter" or "Refuser" box filled `--signal` with `--nuit` text when highlighted (`motion.md` C6).
  - `<figure>` with the SVG `role="img"` and `aria-labelledby` pointing to a `<figcaption>` (visible, Chakra Petch 15px, `--platine`): see `copy.md` J-FIG-CAPTION. The SVG text nodes are `aria-hidden` through `role="img"`.
  - `viewBox="0 0 360 400"`, `width: 100%; max-width: 480px`. At a 400px viewport the panel's inner width is 368 − 48 = 320px, scale ≈ 0.89, so 14 units render at about 12.4px: no label may be set under 14 units.
  - It is an illustration, not a screenshot, and is labelled as a diagram. No invented UI, no invented numbers.
- Under 960px: one column, text then diagram.

### 2.8 Contact (`#contact`, Night)

Background `--nuit`, `position: relative; overflow: clip`.

- Streaks on petrol (§7.3 recipe) at the right edge, `width: min(24%, 280px)`, 14% under 700px. The content gets `padding-right: calc(<streak width> + 24px)` (16px under 700px) so no text ever sits on the streaks.
- `h2` "Contact" (`--signal`), **no HUD eyebrow** (motif budget).
- Status line, Chakra Petch 600, `clamp(19px, 2.6vw, 24px)`, `--os`, max 34ch: the official French status (`copy.md` C-STATUS). It is body text, not a HUD label, because it is the most important sentence of the page for a recruiter.
- The magenta rule (§7.6), right under the status line, `margin-block: 24px`. Decorative, `aria-hidden="true"`. Motion: `motion.md` S6 and C4.
- The four links as a list (`<ul>`), one per row on mobile, two columns ≥ 700px (`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 32px`). Each link: network name (JetBrains Mono 13px uppercase `--os`, `letter-spacing: .14em`) on the first line, the address (`linkedin.com/in/matthieu-chane-wen-ching`, Chakra Petch 15px `--platine`, `overflow-wrap: anywhere`) on the second, and a 1.5px-stroke arrow icon (`aria-hidden`). Hover and focus: name turns `--signal`, the arrow moves 2px up-right. Whole block is the link, min height 48px.
- Links open in the same tab (no `target="_blank"`, so no "new window" announcement needed). `rel="me"` on all four (identity links).

### 2.9 Footer

Background `--petrole`, `border-top: 1px solid var(--petrole-trait)`, `padding-block: 24px`.

- Left: `logotype-horizontal-petrole.svg` at 24px high (about 167px wide, above the 120px threshold), `alt="Matthieu Chane"` (it is not a heading). Then `© <build year> Matthieu Chane`, Chakra Petch 15px `--platine`.
- Then HUD lines (`--acier`, 12px): `SOFTWARE WITH TASTE` (§1: no full stop in a capital label), and the build line `VERSION x.y.z // COMMIT abc1234 // BUILD AAAA-MM-JJ` (on petrol the separator is `//`).
- Right (left on mobile, wraps under): the second pause control (same state as the nav one).
- Source code link: see `copy.md` F-SRC (the repository is public).

---

## 3. Logos

### 3.1 Files and placement

Copy the files from the brand kit `assets/logos/` into `public/brand/` with their drawing unchanged: the `<path>` elements, `viewBox`, sizes and colours stay byte for byte as supplied. Only the embedded `<metadata>` block (a content-credentials manifest, not part of the drawing) is removed. Do not run SVGO or any optimiser on them: it would alter the paths. Never inline them to restyle paths; use `<img>`.

| Place            | File                                                                               | Rendered size                                                   | Why                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Nav, left        | `monogramme-signal.svg`                                                            | 32 × 32px                                                       | Yellow block, nuit letters, on a dark band (§5 "Sur fond pétrole"). Monogram because the slot is under 120px wide. |
| Hero `h1`        | `logotype-empile-nuit-ombre-cyan.svg` (viewBox 766 × 410)                          | width `--logo-w` (§3.3), 232px at a 400px viewport, up to 720px | Signal background, large format, always above 48px high, so the cyan-shadow version applies (§5, §7.4).            |
| Footer           | `logotype-horizontal-petrole.svg` (viewBox 1283 × 184)                             | 24px high, about 167px wide                                     | One line where height is short, on petrol (§5).                                                                    |
| Favicon          | `monogramme-signal.svg` (`<link rel="icon" type="image/svg+xml">`)                 | 16px and up                                                     | Minimum monogram size is 16px (§5).                                                                                |
| Apple touch icon | `assets/social/avatar-signal.png` resized to 180 × 180 (rasterising, no redrawing) | 180px                                                           | Existing avatar, Signal mode (§10).                                                                                |

Not used on this page: `logotype-empile-nuit.svg` (fallback if the shadow version is ever refused), `logotype-empile-signal.svg`, `logotype-empile-os.svg`, `logotype-horizontal-nuit.svg`, `logotype-horizontal-os.svg`, `monogramme-inverse.svg`, `monogramme-platine.svg`.

Rule: wherever a logotype slot would be narrower than 120px, use the monogram instead (§5). On this page no logotype slot gets that narrow (the hero logo is 232px wide at a 400px viewport, 209px at 360px).

### 3.2 The `h1` and its accessible name

```html
<h1 class="hero__title">
  <img
    src="/brand/logotype-empile-nuit-ombre-cyan.svg"
    alt="Matthieu Chane"
    width="766"
    height="410"
    fetchpriority="high"
    decoding="async"
  />
</h1>
```

- The heading's accessible name comes from the image's `alt`: screen readers announce "Matthieu Chane, titre de niveau 1". Do not add `aria-label` on the `h1` (it would be redundant) and do not add a visually hidden duplicate (it would be read twice).
- `width`/`height` attributes reserve the box (no layout shift); CSS sets `width: var(--logo-w); height: auto`.
- The image is the LCP element: no `loading="lazy"`, `fetchpriority="high"`, and optionally `<link rel="preload" as="image" href="/brand/logotype-empile-nuit-ombre-cyan.svg">`.
- If the image fails to load, the `alt` text shows in `--nuit` on yellow: acceptable.

### 3.3 Protection zone and hero logo sizing

BRAND §5: clear space equal to the height of the letter M all around, "aucun texte, aucune strie, aucun bord dans cette zone" (`brand-guide.html`).

Measured on the files (path bounding boxes):

| File                                  | viewBox    | M height                                  | Built-in margin           | Clear space to add outside the `<img>` box  |
| ------------------------------------- | ---------- | ----------------------------------------- | ------------------------- | ------------------------------------------- |
| `logotype-empile-nuit-ombre-cyan.svg` | 766 × 410  | 160 units (≈ 0.209 × width)               | 12 to 19 units            | **0.2 × rendered width** on all four sides  |
| `logotype-horizontal-petrole.svg`     | 1283 × 184 | 160 units (≈ 0.87 × height)               | 10 to 20 units            | **0.8 × rendered height** on all four sides |
| `monogramme-signal.svg`               | 512 × 512  | 264 units for the letters (≈ 0.52 × size) | the block is the full box | 0.5 × size (see the nav compromise in §2.3) |

The zone is a rectangle around the logo. An element stacked above or below with a vertical gap at least equal to the zone can share the logo's left edge: the HUD role line above the logo and the tagline below it are therefore left-aligned with it, separated by `gap: calc(var(--logo-w) * .2)`.

Hero sizing (container query units, never `vw`, so a desktop scrollbar can never cause overflow):

```css
.hero {
  container-type: inline-size;
}
.hero__inner {
  --logo-w: min(
    720px,
    48cqi,
    48svh
  ); /* above 700px; the height cap keeps the hero and its button on a laptop's first screen */
  /* clear space to the viewport's left edge: */
  padding-inline-start: max(16px, calc(var(--logo-w) * 0.2 - max(0px, (100cqi - 1080px) / 2)));
}
@container (max-width: 700px) {
  .hero__inner {
    --logo-w: 58cqi;
  } /* streaks are 14% wide here */
}
.hero__title img {
  width: var(--logo-w);
  height: auto;
  display: block;
}
```

Check of the right side (logo + 0.4 × logo must end before the streaks):

| Viewport | Logo  | Logo zone ends at        | Streaks start at |
| -------- | ----- | ------------------------ | ---------------- |
| 400px    | 232px | 46 + 232 + 46 = 324px    | 344px            |
| 700px    | 406px | 81 + 406 + 81 = 568px    | 602px            |
| 1024px   | 491px | 98 + 491 + 98 = 687px    | 717px            |
| 1280px   | 614px | 123 + 614 + 123 = 860px  | 920px            |
| 1440px   | 691px | 196 + 691 + 138 = 1025px | 1080px           |
| 1920px   | 720px | 436 + 720 + 144 = 1300px | 1560px           |

(At 400px: 58cqi of 400px = 232px; zone 46px; content column gutter therefore 46px in the hero instead of 16px.) Verify these numbers in the browser at 400, 700, 1024, 1280, 1440 px.

### 3.4 What the logo never does

Never animated in a way that deforms, recolours, skews, slices, masks or splits it. No glitch, no clip reveal, no per-letter motion, no filter, no blend mode, no hover effect. Allowed: opacity and translate of the whole `<img>` (load intro, `motion.md` L3). The cyan shadow is part of the file: never add a CSS shadow to the logo, never fake it in Night mode.

---

## 4. Tokens

All tokens live in a site stylesheet (for example `src/styles/site.css`), imported **after** the Coreloom files. `src/styles/coreloom/` is never edited.

### 4.1 Colours (§3), the only eleven

```css
:root {
  /* Bright */
  --signal: #f7e600;
  --cyan: #19e3e6;
  --magenta: #ff2e9e;
  /* Dark: petrol blues, never pure black */
  --nuit: #06121a;
  --petrole: #0b1a22;
  --petrole-clair: #11262f;
  --petrole-trait: #1e3945;
  /* Light and metals */
  --os: #e9eef0;
  --platine: #c5cdd1;
  --acier: #7e96a3;
}
```

No other colour value appears in the site stylesheet or components, with one exception required by the brand itself: the magenta rule's glow `rgba(255, 46, 158, .7)` (§7.6), which is `--magenta` at 70% alpha. No `#000`, no `#fff`, no `rgba(0,0,0,…)`, no `color-mix` tints.

Allowed text pairs (§3, and only these): nuit on signal; os, signal, cyan, platine, acier, magenta on petrole (and on nuit or petrole-clair, which are within 1% of petrole's luminance; verify with a contrast checker when a pair is used on petrole-clair). Magenta on signal is decor only, never text.

### 4.2 Typography (§4)

Self-hosted with Fontsource (no Google Fonts request at runtime). Packages to check at install time: `@fontsource/big-shoulders-display` (weights 800, 900), `@fontsource/chakra-petch` (400, 500, 600), `@fontsource/jetbrains-mono` (400, 700) or `@fontsource-variable/jetbrains-mono`. Latin and latin-ext subsets (French accents). `font-display: swap`. Preload only Big Shoulders Display 900 latin (the h2s); the hero name is an SVG and needs no font.

```css
:root {
  --font-display: 'Big Shoulders Display', Impact, 'Arial Narrow', sans-serif;
  --font-text: 'Chakra Petch', 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, Menlo, monospace;

  /* Type scale, BRAND §4 */
  --type-hero: clamp(64px, 17vw, 208px); /* text fallback only; the hero name is the logo SVG */
  --type-h2: clamp(38px, 7vw, 68px); /* 900, uppercase, lh .92, --signal in Night */
  --type-h3: 28px; /* 800, uppercase, lh 1 */
  --type-lead: clamp(
    19px,
    2.6vw,
    26px
  ); /* Chakra Petch 600, lh 1.3: hero tagline, contact status (max 24px there) */
  --type-body: 17px; /* 16 to 18px, lh 1.6 */
  --type-small: 15px; /* card text; never under 15px for running text (§12) */
  --type-hud: 12px; /* mono, uppercase, .14 to .16em */
  --type-code: 13px; /* mono, lh 1.6; also dates and stack */
}
h1,
h2,
h3 {
  text-transform: uppercase;
  font-style: normal;
  text-wrap: balance;
}
h2 {
  font: 900 var(--type-h2)/0.92 var(--font-display);
  letter-spacing: -0.01em;
}
h3 {
  font: 800 var(--type-h3)/1 var(--font-display);
}
body {
  font: 400 var(--type-body)/1.6 var(--font-text);
  color: var(--platine);
  background: var(--petrole);
}
.hud {
  font: 400 var(--type-hud)/1.4 var(--font-mono);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--acier);
}
.hero .hud {
  font-weight: 700;
  color: var(--nuit);
  letter-spacing: 0.14em;
}
```

Body text left-aligned, never justified, never centred.

### 4.3 Spacing (§9, marked [proposé] in BRAND)

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;
  /* Coreloom steps that are not on the brand scale, pulled up to the next brand value */
  --space-5: 24px;
  --space-10: 48px;
  --space-20: 96px;
  --section-pad: clamp(56px, 9vw, 104px); /* §9, explicit rule */
  --gutter: max(16px, env(safe-area-inset-left, 0px));
}
```

Exceptions written explicitly in BRAND and kept: button padding 13px 22px (§8), section padding clamp (§9), the 18px and 10 to 11px corner cuts (§7, §8). Everything else uses the scale.

### 4.4 Shapes

```css
:root {
  --cut: polygon(
    0 0,
    100% 0,
    100% calc(100% - 18px),
    calc(100% - 18px) 100%,
    0 100%
  ); /* blocks, cards */
  --cut-sm: polygon(0 0, 100% 0, 100% 70%, calc(100% - 11px) 100%, 0 100%); /* buttons, §8 */
  /* motion helpers, see motion.md: the cut at rest is 18px; S4 animates from 0 to 18px */
  --cut-at: 18px;
}
* {
  border-radius: 0;
} /* §8 */
/* no box-shadow anywhere except the magenta rule */
```

### 4.5 Components (§8)

**Important for focus:** `clip-path` also clips the focus outline. So the cut shape is never on a focusable element itself: it is on a `::before` background layer, and the element keeps its outline.

```css
.btn {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font: 700 13px/1 var(--font-mono);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding: 13px 22px;
  text-decoration: none;
  border: 0;
  cursor: pointer;
  background: none;
  color: var(--btn-fg);
}
.btn::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--btn-bg);
  clip-path: var(--cut-sm);
  transition: background-color 160ms var(--ease-out);
}
.btn-primary {
  --btn-bg: var(--signal);
  --btn-fg: var(--nuit);
} /* Night, the one primary of the page */
.btn-primary:hover::before {
  --btn-bg: var(--os);
}
.btn-outline-on-signal {
  --btn-fg: var(--nuit);
  box-shadow: inset 0 0 0 2px var(--nuit);
} /* hero; no cut corner */
.btn-outline-on-signal::before {
  --btn-bg: transparent;
  clip-path: none;
}
.btn-outline-on-signal:hover {
  --btn-fg: var(--signal);
}
.btn-outline-on-signal:hover::before {
  --btn-bg: var(--nuit);
}
.btn-secondary {
  --btn-bg: var(--platine);
  --btn-fg: var(--nuit);
} /* not used on this page */
.btn-ghost {
  --btn-fg: var(--platine);
  box-shadow: inset 0 0 0 1px var(--acier);
}
.btn-ghost::before {
  clip-path: none;
  --btn-bg: transparent;
}
```

The `inset` box-shadow of the outline buttons is a 1 to 2px border drawn inside, as in BRAND §8 and the layout model; it is not a drop shadow.

**Card:**

```css
.card {
  position: relative;
  isolation: isolate;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--petrole-clair);
  clip-path: var(--cut);
}
/* the 1px --petrole-trait border is drawn by a second layer so it follows the cut:
   ::after with the same clip-path, background --petrole-trait, and ::before inset by 1px */
.card .label {
  font: 400 12px var(--font-mono);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--signal);
}
.card h3 {
  color: var(--os);
}
.card p {
  color: var(--platine);
  font-size: 15px;
}
```

**Links:** in text `color: var(--cyan); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em`; hover and focus thickness 2px. In navigation: mono uppercase `--os`, hover `--signal`, no underline. No cyan link on yellow: in the hero, the only link is the outline button.

**Focus:**

```css
:focus-visible {
  outline: 2px solid var(--cyan);
  outline-offset: 3px;
} /* §8, everywhere in Night */
.hero :focus-visible {
  outline-color: var(--nuit);
} /* see §7 below */
```

Cyan on yellow is about 1.2:1, which fails the 3:1 required for a focus indicator (WCAG 1.4.11); on yellow the outline is `--nuit` (14.7:1), same width and offset. Never remove the outline.

**Selection:** `::selection { background: var(--signal); color: var(--nuit); }`.

**Skip link:** hidden until focused, then shown top left on `--signal` with `--nuit` text, 13px mono uppercase.

### 4.6 Mapping onto Coreloom semantic tokens

`<html data-theme="dark">`. The site stylesheet redefines the Coreloom variables after the Coreloom files (unlayered, so they win), as the reference project does with its own accent file:

```css
:root,
[data-theme='dark'] {
  --bg-base: var(--nuit);
  --bg-1: var(--petrole);
  --surface-1: var(--petrole-clair);
  --surface-2: var(--petrole-clair);
  --surface-hover: var(--petrole-trait);
  --surface-inset: var(--nuit);
  --fg-1: var(--os);
  --fg-2: var(--platine);
  --fg-muted: var(--acier);
  --fg-faint: var(--acier);
  --fg-on-accent: var(--nuit);
  --border-subtle: var(--petrole-trait);
  --border: var(--petrole-trait);
  --border-strong: var(--acier);
  --border-accent: var(--signal);
  --accent: var(--signal);
  --accent-hover: var(--os);
  --accent-press: var(--signal);
  --accent-fg: var(--signal);
  --accent-subtle: var(--petrole-trait);
  --accent-ring: var(--cyan);
  /* status colours: the palette has no green and no red (§3) */
  --success: var(--cyan);
  --success-subtle: var(--petrole-trait);
  --warning: var(--signal);
  --warning-subtle: var(--petrole-trait);
  --danger: var(--magenta);
  --danger-subtle: var(--petrole-trait);
  --info: var(--cyan);
  --info-subtle: var(--petrole-trait);
  --scrim: var(--nuit);
  --chart-1: var(--signal);
  --chart-2: var(--cyan);
  --chart-3: var(--magenta);
  --chart-4: var(--platine);
  --chart-5: var(--acier);
  /* no shadows, no glows (§8, §3) */
  --shadow-sm: none;
  --shadow-md: none;
  --shadow-lg: none;
  --shadow-xl: none;
  --glow-accent: none;
  --hairline-top: none;
  /* no rounded corners (§8) */
  --radius-xs: 0;
  --radius-sm: 0;
  --radius-md: 0;
  --radius-lg: 0;
  --radius-xl: 0;
  --radius-2xl: 0;
  --radius-pill: 0;
  /* fonts */
  --font-sans: var(--font-text);
  --font-heading: var(--font-display);
}
```

Also redefine `--font-display`, `--font-sans`, `--font-mono` in `:root` (Coreloom declares them in `tokens.css` and in a Tailwind `@theme`; the unlayered override wins). If a Coreloom component draws something this spec forbids (a radius, a shadow, a pill), wrap or restyle it in the site layer; do not touch the Coreloom files.

Note for the implementation: Coreloom's `theme.css` has a reduced-motion rule that forces `animation-duration: 1ms; animation-iteration-count: 1` on everything. It is compatible with this spec only because every animation's **resting state is its CSS base state** and every hidden "from" state lives inside `@media (prefers-reduced-motion: no-preference)`. See `motion.md` §7.

---

## 5. Responsive rules

| Width             | Changes                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ≥ 960px           | Career 7fr/5fr, pillars 5fr/4fr/3fr, project 6fr/5fr.                                                                                                                                                                                                                                                                                                                   |
| 700 to 959px      | All sections one column. Streaks `min(30%, 360px)` in hero, `min(24%, 280px)` in contact.                                                                                                                                                                                                                                                                               |
| < 700px           | Streaks 14% wide (§9), hero `--logo-w: 58cqi`, contact padding-right `calc(14% + 16px)`, contact links one per row.                                                                                                                                                                                                                                                     |
| < 600px           | Nav on two rows (monogram + pause / links).                                                                                                                                                                                                                                                                                                                             |
| 400px (reference) | No horizontal scroll. Hero logo 232px wide, zone 46px. Every heading fits: the longest single word in an `h2` ("PARCOURS", "CROISEMENT", "CORELOOM") is under 300px at 38px Big Shoulders. Contact addresses wrap with `overflow-wrap: anywhere`. HUD build line wraps on `·` and `//` (separators are plain text with normal spaces, so lines break between segments). |

Rules:

- No `100vw` widths anywhere (scrollbar overflow on desktop). Use `%`, `cqi`, or the column.
- `overflow: clip` (not `hidden`, so no scroll container is created) on the hero and the contact section, because of the moving streak layers. Never on `html` or `body`: hiding overflow there would hide bugs.
- Touch targets at least 44 × 44px for the pause control, buttons and contact links; nav links at least 24 × 24px with 8px spacing (WCAG 2.5.8).
- Test at 400 × 800, 360 × 740, 768 × 1024, 1280 × 800, 1440 × 900, and at 200% zoom on 1280 (equivalent to 640px).

---

## 6. Accessibility checklist (designed in)

- Landmarks: header/nav, main, footer; one `h1` (the logo), `h2` per section, `h3` inside. Contact `h2` exists even without an eyebrow.
- Skip link to `#contenu`.
- All text pairs from §3. Body text ≥ 15px. HUD labels never carry essential information alone: the status is in the contact text, dates in the career are 13px body-mono, build info is supplementary.
- Streaks, scan lines, rule, career line and markers, the moving diff token: `aria-hidden="true"`.
- English fragments marked `lang="en"` (tagline, role line, slogan, job titles in English, pillar name "Engineering").
- Focus visible everywhere (cyan in Night, nuit on yellow).
- Information never by colour alone: the pause control state uses shape (outlined vs filled square) and `aria-pressed`; career markers are decorative.
- Motion: `motion.md` §6 to §8 (pause control, reduced motion, flash budget).
- No `target="_blank"`. No tracker, no third-party request.

---

## 7. Open points and interpretations of BRAND

1. **Focus on yellow.** BRAND §8 says cyan focus "sur tout élément interactif". Cyan on yellow fails WCAG 1.4.11 (about 1.2:1). I use `--nuit` for the outline inside the hero only (same width, offset). To validate.
2. **Hero CTA without cut corner.** The hero already uses streaks and HUD labels; a filled button with a cut corner would make a third motif. The hero CTA is the outline button of the layout model (no cut). The page's single primary button is "Voir le dépôt" in the project section.
3. **Monogram protection zone in the nav.** A strict M-height zone around a 32px monogram is about 17px; the nav gives 16px vertically (spacing scale) and 24px horizontally. To validate, or the nav grows to 72px (padding 20px is off-scale).
4. **Logotype as `h1`.** The hero name is the supplied SVG, not live text in Big Shoulders. The BRAND hero size `clamp(64px, 17vw, 208px)` becomes a width rule for the image (§3.3).
5. **Spacing scale vs explicit values.** BRAND §9 forbids other values but BRAND §8/§9 themselves use 13/22px, 18px, 10 to 11px, and `clamp(56px, 9vw, 104px)`. I keep the explicit component values and use the scale everywhere else.
6. **Section titles.** The layout model's "Trois métiers, un seul profil" contradicts BRAND §1 (art direction is never a separate job), so the pillars section is titled "Le croisement" (BRAND §1, "Ce qui le rend rare").
7. **Nav not sticky.** Chosen for small screens; the pause control is therefore duplicated in the footer.
