# Homepage design spec

Status: design spec v2 (anti-slop, wave 1) plus the v4 full-screen boot B1 (ticket #6, §2.4.1; no pause control), to implement. Companion files: `motion.md` (every animation), `copy.md` (every visible text, with sources), `../motion-rules-proposal.md` (proposed brand rule for animation).

Brand reference: `BRAND.md` v1.7 (sections quoted as §N). When this spec and BRAND disagree, BRAND wins, except on animation, where the decision to animate heavily is taken and `motion.md` applies. Open interpretations are listed at the end of this file.

---

## Changes in v2

What changed from v1, and why. The identity stays (palette, Signal and Night modes, streaks, 45° cuts, fonts, logo files). What read as generic was the skeleton and the tics, so v2 changes structure and content.

1. **The pillars section is removed** (§2.6 of v1, `#piliers`). Three cards claimed three pillars without showing them (BRAND §2 "Montrer, pas vanter"). Each pillar is now proved where it lives: Engineering in the career log (§2.5), agentic AI in the project demo (§2.7), art direction in the colophon (§2.9).
2. **The sequence diagram becomes a demo the visitor drives** (§2.7). The visitor accepts or rejects a proposed diff on a small example view, then can undo an accepted one. Nothing decides on its own: the C6 loop and the S5 draw are removed (`motion.md`). Static, local data: no network, no model, no timer, no storage.
3. **A colophon is added after Contact** (§2.9): fonts, colours, motion rules and motif budget of this very page, as checkable rules. It carries art direction without calling it a job (BRAND §1 l.57).
4. **Career entries get an outcome line** (`outcome`), and the Lead Tech duties list becomes one sentence (§2.5).
5. **The hero streaks encode this repository's commits** (one stripe group per commit, spacing from the lines it changed), with the BRAND recipe as the fallback (`motion.md` §2). Contact keeps the recipe.
6. **HUD regime** (§4.7): HUD style only on values that are true data (role line, status, build, clock). The `0n //` eyebrows are removed; sections open with their `h2`.
7. **Backgrounds alternate** petrol / night again after the removal: Career `--petrole`, Project `--nuit`, Contact `--petrole`, Colophon `--nuit`.
8. **Navigation**: Parcours · Projets · Contact · Colophon.

---

## 1. Concept

**The page is the brand being made in front of you.** Every brand motif is performed once, the way it would be produced in a print shop or on a workbench:

- the streaks arrive misregistered and snap into register (screen-print registration); in the hero they are printed from this repository's own commit log,
- the corner of the project panel gets cut at 45°,
- the section titles are printed by a write head,
- the single magenta rule is drawn, and it is the availability signal,
- the HUD only shows values that are true at build time or right now (version, commit, build date, Bordeaux time, status),
- the project's principle is not described by an animation: the visitor applies it with their own hands.

Direction brief:

- Three adjectives: **sharp, registered, alive.**
- Anti-adjective: **decorative** (nothing moves or glows without a reason it can state).
- References outside web SaaS: screen-print registration marks and press proofs, a book's colophon, site hazard tape (yellow and dark bands), oscilloscope traces, a code review on paper with additions marked in the margin.
- What it is not: synthwave (no perspective grid, no sunset, no neon city), no game citation, no RGB-split text, no fake terminal noise, no fake AI typing. The one boot log of the page, B1 (§2.4.1, `motion.md` §3.1), is not noise: on a first visit it lists only true data (build values, steps measured in the visitor's browser), each line whole, and leaves out what is unknown.

The squint test: a yellow block top left with a huge dark name, dark bands on the right edge, then a long column alternating petrol and night with yellow titles on the left. If the logo is removed, the yellow block, the right-edge streaks and the 45° cut still say "Matthieu Chane".

---

## 2. Page structure

One page, `lang="fr"`. Order and landmarks:

```
<a class="skip-link" href="#contenu">            skip link, first focusable
<header>  <nav aria-label="Navigation principale">   Night band (--nuit)
<main id="contenu">
  <section class="hero" id="top">                 Signal mode (yellow), contains the h1
  <section id="parcours"  aria-labelledby=...>    Night, --petrole
  <section id="projet"    aria-labelledby=...>    Night, --nuit, border-block 1px --petrole-trait
  <section id="contact"   aria-labelledby=...>    Night, --petrole
  <section id="colophon"  aria-labelledby=...>    Night, --nuit, border-top 1px --petrole-trait
</main>
<footer>                                          Night, --petrole, border-top 1px --petrole-trait
```

Rule of the page: one mode per screen (§6). The hero is Signal, everything below is Night. There is no Signal band anywhere else.

No section has an eyebrow (§4.7): each Night section starts with its `h2`.

### 2.1 Motif budget (max two motifs per section besides the logotype, §7 l.245, §13.10)

| Section       | Motif 1                                          | Motif 2             | Logo                                                                                            | Not used here, on purpose                                                |
| ------------- | ------------------------------------------------ | ------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Nav           | none                                             | none                | none                                                                                            | HUD, streaks                                                             |
| Hero (Signal) | Streaks on yellow (§7.2), drawn from commit data | HUD labels (§7.5)   | `logotype-empile-nuit-ombre-cyan.svg` (carries the cyan shadow, §7.4, as part of the logo file) | Cut corner: the hero CTA is the outline button, which has no cut corner  |
| Career        | none                                             | none                | none                                                                                            | HUD (dates are 13px body mono, not HUD), cards                           |
| Projects      | Cut corner (panel, primary button)               | none                | none                                                                                            | HUD (the meta line is a sentence), streaks, rule                         |
| Contact       | Streaks on petrol (§7.3, BRAND recipe)           | Magenta rule (§7.6) | none                                                                                            | HUD                                                                      |
| Colophon      | none                                             | none                | none                                                                                            | Every motif: the colour swatches are samples of the palette, not a motif |
| Footer        | HUD labels (build line)                          | none                | `logotype-horizontal-petrole.svg`                                                               | Tagline in HUD: it is now text                                           |

The magenta rule appears **once on the page**, in Contact. No other glow anywhere. The colophon lists this table in words (§2.9); if this table changes, `copy.md` K-M-\* changes with it.

### 2.2 Composition

- Content column: `max-width: 1080px`, centred, side gutter `max(16px, env(safe-area-inset-*))` (§9).
- Weight on the left: titles, name, body text are all left-aligned and start on the column's left edge. Nothing is centred (§4, §9, §13.4).
- Streaks always glued to the right edge of the **viewport** (not of the column), only in the hero and in Contact. Never text on them (§7, §13.5).
- Vertical rhythm between sections: `padding-block: clamp(56px, 9vw, 104px)` (§9).
- Body text max 62ch (§4: 60 to 65 characters).

### 2.3 Nav

- The site's nav is in the bar of the site's window, between its title tab and its controls (`docs/design/os/spec.md` §4, §5.1): `<nav aria-label="Navigation principale">`. It is not a band of the page: the bar does not scroll, so the links stay on screen while the site does, and the page starts at the hero.
- The list of in-page links, JetBrains Mono 12px, uppercase, `letter-spacing: .14em`, colour `--os`, hover and focus colour `--signal`, no underline (§8). Links, in this order: **Parcours, Projets, Contact** (`copy.md` N-\*); Colophon comes back as the fourth when its section is shown again (§2.9). Every `href="#…"` targets an existing `id`. These are interface labels (BRAND §8 navigation), not HUD. Each link is 44px high, the bar's height.
- No monogram and no link to the top of the page: the monogram is the taskbar's launcher, one band below, and the logotype is the hero's.
- Under 700px, where the window fills the desk: the links take a second row of the bar, under the title tab and the controls, `flex-wrap: wrap`, gap 0 16px. No horizontal scroll.
- In a floating window too narrow for the four links, the list scrolls sideways inside the bar.

### 2.4 Hero (Signal mode)

Structure (top to bottom, all left-aligned):

1. Role line, HUD on yellow: `LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI` (`lang="en"`), JetBrains Mono 700, 12px, `--nuit`, separator `·` on yellow (§7.5).
2. `h1` = the logotype file (see §3.2 for the accessible name).
3. Tagline `Software with taste.` (`lang="en"`), Chakra Petch 600, `clamp(19px, 2.6vw, 26px)`, line-height 1.3, `--nuit`.
4. Positioning sentence, Chakra Petch 400, 17 to 18px, `--nuit`, max 46ch.
5. One CTA, outline button on yellow (§5.4 `.btn-outline-on-signal`): "Voir les projets", to `#projets`.
6. Live HUD block (true values, see `motion.md` §2 C5 and `copy.md` H-HUD-\*): status line with caret, then `VERSION x.y.z · COMMIT abc1234 · BUILD AAAA-MM-JJ · BORDEAUX HH:MM`.
7. With commit data and a hero container of 1100px or more: one HUD line on the role line's row, ending 24px before the streak block, never on it: `STRIES · 24 COMMITS` (`copy.md` H-STREAKS). While the pointer is on a group of streaks it names that group's commit, `STRIE · COMMIT abc1234 · 71 LIGNES` (H-STREAK), and the group is framed over its whole height: 2px `--os` sides and 6px caps, edged in `--nuit` (`motion.md` H7). `--os` is the one colour the streaks do not use. The same facts are in the colophon's list (§2.9) for a visitor with no pointer or a narrower screen, so the line is an addition, not the only way to them.
8. With a hero container of 1200px or more: Matthieu's portrait (`portrait` in `src/content/`, `public/brand/portrait-signal.webp`; Matthieu's request, 2026-12-03), beside the text. It is a two-colour print in a frame: the outline button's 2px `--nuit` line, no cut corner, the ground inside `--signal` exactly as outside. The frame is where the picture ends, so the bust is never cut by an edge that is not drawn (the first version stood it unframed on the hero's bottom edge, and its sides ended in mid-air). Its box runs from the tagline's top to the button's bottom, so it stays under the logo's clear space (§3.3) and is on the first screen whenever the button is; the frame's bottom line continues the button's. It is 188px wide, in a column of its own 24px after the text's, and ends where the hero's content ends, 24px before the streaks. The live HUD (item 6) runs under both columns, so the portrait never makes it wrap. The width is fixed and the box is placed in its grid area without sizing it: its start does not move when the fonts arrive. The frame is drawn once the picture has loaded (always, without script): the hero never shows an empty frame. The right strip of the picture, its own hazard bands, is cropped: the hero's bands are the streaks. It does not move and is not a motif (§2.1): it is a picture, as the logo is. Under 1200px it is not shown and not fetched; the CV app shows it at every width (`docs/design/os/spec.md` §5.5).

Background `--signal`, text `--nuit` only (§3: never cyan or os text on yellow). Streak block at the right edge: `width: min(30%, 360px)` above 700px, `14%` under (§7.2, §9). `overflow: clip` on the hero so moving streak layers never create horizontal scroll.

The streaks are the commits of this repository when the build has the history, the BRAND recipe otherwise (`motion.md` §2, "Data streaks"). Their colours, stripe widths, mask, fade, right edge and width are the recipe's in both cases; only the spacing between stripe groups changes. No text says it in the hero (no text on streaks, and the hero is already at two motifs): the colophon says it (`copy.md` K-STREAKS).

Dosage check (§3): yellow is about 65% of the hero, nuit (logo, text, streak bars) about 25%, cyan and magenta (streak bars, logo shadow) about 10%. Where the portrait is shown it is about 5% of the hero, mostly nuit, taken from the yellow. With data the spacing is 40 to 64px instead of 44px, so the dark share of the streak block is at most the recipe's (9/40 of a group instead of 9/44): the dosage holds.

Logo size and protection zone, which drive the hero's left padding and the streak gap, are in §3.3.

#### 2.4.1 Boot screen (B1, first visit only)

Behaviour and timing: `motion.md` §3.1. Texts: `copy.md` §3.1. As built: `src/components/site/boot-log.tsx` (rendered by the root layout, after the footer), `.boot` in `site.css`, its states and animations in `motion.css`.

**Box.** `position: fixed; inset: 0; z-index: 100`: exactly the viewport, over the whole page (it is outside the hero, whose container query would otherwise be its containing block). `display: none` unless `html[data-boot="playing"]`, inside the motion gate. `aria-hidden="true"`, `inert`, `hidden`.

**Ground.** Eight `--nuit` bands, one eighth of the height each, 1px over the next (no hairline of the page between two). They are what tears off at the exit; each has its rank in the tear (`--boot-i`: 3, 0, 5, 1, 7, 2, 6, 4 from the top).

**Content** (`.boot__screen`, the page column: `max-width: var(--column)`, padding 24px and the gutter), top to bottom:

1. First line: the title B-TITLE in `--signal` (left), B-SKIP in `--acier` (right).
2. The windows (`.boot__desk`, centred in the free height): four `.boot__term`, 340px wide (440px from 900px, the whole column under 356px), in a cascade: each 6px over the one before, shifted by 0, 60%, 22% and 86% of the free width. Their place is reserved from the first frame (`visibility`), so one opening never moves another.
   - A window: `--petrole` panel, no border, no radius; a title tab `0n NAME` in `--nuit` on `--signal` with the small cut corner (`--cut-sm`); its lines in `--os`, the measured values in `--signal`.
   - Its shadow: the same box 6px down and right, flat `--cyan`: the hard shadow of the logotype. It is a second background layer, not a `box-shadow` (the brand has none).
3. The percentage: Big Shoulders Display 900, `clamp(64px, 13vw, 144px)`, `--signal`, tabular digits, three digits and the sign in one text run (`017%`), so it never shifts.
4. The step bar: six segments of equal width, 18px high, 6px apart, each with its name under it (B-STEP-\*). To do: a 1px `--acier` outline, name in `--acier`. Done: filled `--signal`, name in `--signal` (shape and colour).

Type: JetBrains Mono 700, 12px / 18px (14px / 22px in the windows from 900px), `letter-spacing: 0.14em`, capitals.

**Colours.** `--nuit`, `--petrole`, `--signal`, `--os`, `--acier`, `--cyan`, and `--magenta` for the frame that slips when a window opens. Pairs: nuit on signal; os, signal and acier on nuit or petrole (§4.1).

**Small screens.** At 400px the windows take 340px and overlap in a tighter cascade; the six step names fit (5 characters at most). The screen clips what does not fit a very short viewport (`overflow: clip`): the bar and the percentage, at the bottom, always stay.

### 2.5 Career (`#parcours`, Night)

Background `--petrole`.

- Head: `h2` "Parcours" (`--signal`), then the intro paragraph (`--platine`). No eyebrow.
- **The tracks** come first, full width: a chart of three lanes (employee, freelance, mentor) with one band per entry. Design and reasons: `docs/design/home/career-tracks.md`.
  - A `<nav>` named "Frise du parcours" (`copy.md` P-T-LABEL). Each band is a link to its entry in the log (`#parcours-{id}`); its visible text is the short label, and its accessible name is that label followed by the entry's title, organisation and dates (WCAG 2.5.3) (`copy.md` P-T-n).
  - Every position is computed: `trackLayout()` (`src/lib/career-tracks.ts`) turns the entries' `datetime` values and the build date into month lines, passed to CSS as `--s`, `--e`, `--lane` and `--months`. The axis runs from the earliest start to the build month.
  - ≥ 960px: time runs left to right, one grid column per month, year ticks above (the first year at the first month, then one per January; a year with fewer than four months on the axis has no tick), lane labels on the left. Under 960px the same grid turns: time runs up, the latest month on top, lanes are three columns, years on the left.
  - A closed band: 1px `--acier` border, `--os` label, JetBrains Mono 12px (11px under 960px). A band with no end date is filled `--signal` with a `--nuit` label and has no edge on the side of today. Labels and ticks are not `.hud`. No brand motif is used (§2.1).
  - The two Neat Protect entries are two adjacent bands: the joint is the change of title.
- Layout ≥ 960px, under the tracks: two columns `grid-template-columns: 7fr 5fr; gap: 48px`. Left (heavier): the log of positions. Right: "Ma façon de travailler", then a description list (base, languages, training, stack).
- Under 960px: one column, the log first.
- **The log**: an ordered list (`<ol>`), reverse chronological. Each entry, in this order:
  - date range in JetBrains Mono 13px uppercase, `--platine`, tabular figures, `<time datetime="2024-04">`; 13px and not 12px because dates carry information (§12: 11 to 12px HUD never carries essential information alone). It is **not** `.hud` (class `log__dates`).
  - `h3` job title (Big Shoulders Display 800, 28px, uppercase, `--os`),
  - organisation and context line, Chakra Petch 400, 16px, `--platine`,
  - the **outcome** (`outcome`, `copy.md` P-n-OUTCOME): `<p class="log__outcome">`, Chakra Petch 600, 17px, `--os`, max 62ch, no label before it (no "Résultat :"), the sentence stands on its own;
  - then the **details** sentence if the entry has one (only Lead Tech does): `<p class="log__details">`, Chakra Petch 400, 16px, `--platine`;
  - a field that is not provided renders no element (no empty `<p>`, no dash, no "[à compléter]").
  - The Lead Tech duties are no longer a list: they are the details sentence of P-1 (`copy.md`). The `responsibilities` field and the `log__duties` list disappear.
- The log has no line and no markers. Each entry has the `id` its band points to; the targeted entry (`:target`) carries a 2px `--signal` mark on its left. From 700px the dates sit in a 12rem left column; a range too long for it breaks after the dash, never inside a date. Motion: `motion.md` S3 (on the tracks).
- "Ma façon de travailler": `h3` + an unordered list of the four principles, each in Chakra Petch 600, 17px, `--os`. Unchanged: they are Matthieu's own words (BRAND §1 l.40).
- Facts list: `<dl>`, `dt` in **text style**, Chakra Petch 600, 15px, `--acier`, sentence case (`Base`, `Langues`, `Formation`, `Stack`), not HUD; `dd` in Chakra Petch 16px `--os`. Stack values in JetBrains Mono 13px `--platine`, separated by `/`.

### 2.6 (removed in v2)

The pillars section (`#piliers`, three cards "Le croisement") is removed with its texts (`copy.md` R-\*), its link in the nav and the cards' S4 motion. Do not keep an empty anchor `#piliers`.

### 2.7 Projects (`#projets`, Night)

Background `--nuit`, `border-block: 1px solid var(--petrole-trait)` (the "alt" band of the layout model).

- Head: `h2` "Projets". No eyebrow.
- The section lists several projects, one `<article class="project">` each, in the order of `projects.items` (Coreloom UML, Coreloom UI, then Duelheim). Each starts with an `h3`, its name. Between two projects: 64px, a 1px `--petrole-trait` line, 64px. Only the first project has a demo panel; a project with captures (Coreloom UI, Duelheim) shows them in the right column instead (§2.7.2); one with neither is text alone, in the left column. What follows describes one project.
- Layout ≥ 960px: `grid-template-columns: 6fr 5fr; gap: 48px; align-items: start`. Left: text. Right: the demo panel. DOM order: text, then panel (so the tab order reaches "Voir le dépôt" before the demo's buttons).
- Left column, in order: name (`h3`), slogan (English, `lang="en"`, Chakra Petch 600, 20px, `--os`, in a `<p>`), description paragraphs J-WHAT, J-AGENT, J-AGENT-2 (`--platine`), status paragraph J-STATUS when the project has one (explicitly "en cours", feature flags off by default), stack line (JetBrains Mono 13px, `--platine`), monorepo sentence when there is one, the meta sentence `Open source, licence MIT.` (Chakra Petch 16px `--platine`, **not** HUD), primary button "Voir le dépôt" to the project's repository (`.btn-primary`, one per project).
- The principle (`h4` "L'IA propose, l'humain valide." and its sentence) moves from the left column into the panel, where it is applied.
- Under 960px: one column, text then panel.

#### 2.7.1 The demo panel

A card (`.card project__panel`: `--petrole-clair`, 1px `--petrole-trait`, `--cut`, 24px padding; `max-width: 480px`). It holds a small simulation of the one mechanism BRAND §1 l.45 describes: the assistant reads a view and proposes a change as a diff, which the owner accepts or rejects; an accepted diff can be undone (Coreloom UML README l.63-64: "diffs to accept, reject or undo"). It invents no other feature, no number, no UI of the real product. It says that it is a simulation (J-DEMO-NOTE).

**DOM contract** (the frontend codes it, QA tests it; class names are part of the contract):

```html
<div class="card project__panel">
  <div class="demo" data-demo data-state="pending" role="group" aria-labelledby="{id}">
    <!-- data-demo-ready is added by React after hydration (see "Without JS") -->
    <h3 id="{id}" class="demo__title">L'IA propose, l'humain valide.</h3>
    <p class="demo__principle">Rien n'est appliqué sans accord.</p>
    <p class="demo__note">Simulation : aucun modèle n'est appelé, la vue est un exemple fictif.</p>

    <p class="demo__proposal">L'assistant propose d'ajouter une classe Paiement liée à Commande.</p>
    <p class="demo__view-label">Vue d'exemple : un diagramme de classes en Mermaid.</p>
    <div class="demo__code">
      <ol class="demo__lines" role="list">
        <li class="demo__line"><code>classDiagram</code></li>
        <li class="demo__line"><code>{J-DEMO-CODE-2}</code></li>
        <!-- … the six lines of the view, J-DEMO-CODE-1 to -6, leading spaces kept … -->
      </ol>
      <!-- pending only: -->
      <div class="demo__added">
        <p class="sr-only">Lignes proposées :</p>
        <ol class="demo__lines demo__lines--added" role="list">
          <li class="demo__line demo__line--added">
            <span class="demo__sign" aria-hidden="true">+</span><code>{J-DEMO-CODE-7}</code>
          </li>
          <!-- … J-DEMO-CODE-7 to -10 … -->
        </ol>
      </div>
    </div>
    <svg class="demo__sketch" viewBox="0 0 320 96" aria-hidden="true" focusable="false">…</svg>

    <p role="status" class="demo__status">Diff en attente de votre décision.</p>

    <div class="demo__actions">
      <button type="button" class="btn btn-ghost" data-decision="accept">Accepter</button>
      <button type="button" class="btn btn-ghost" data-decision="reject">Refuser</button>
      <button type="button" class="btn btn-ghost" data-decision="undo" hidden>Annuler</button>
      <button type="button" class="btn btn-ghost" data-decision="reset" hidden>
        Revoir la proposition
      </button>
    </div>
  </div>
</div>
```

- `role="group"` named by the panel's `h3` (`aria-labelledby`). No `aria-describedby` on the group. Its id is generated (`useId`): the demo is also in the Projets app (`docs/design/os/spec.md` §5.4).
- `data-state` on `.demo` is always one of `pending`, `accepted`, `rejected`, `undone`. The prerendered HTML ships `pending`.
- The view is real content: lists of lines, readable in `textContent`. The proposed state is said by text (the `+` sign and the hidden label "Lignes proposées :"), never by colour alone, never only by `<ins>`/`<del>` (most screen readers do not read them).
- The SVG sketch is decorative (`aria-hidden="true"`): the code lines carry the same information.
- `role="list"` on the `<ol>`: `list-style: none` removes list semantics in Safari otherwise.
- Behaviour: no network request, no timer, no storage. The state lives in the component and returns to `pending` on reload.

**States** (`copy.md` J-DEMO-\*):

| `data-state` | Code block                                                                                      | Sketch                                                       | Status text (J-DEMO-S-…) | Visible buttons (others `hidden`) |
| ------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------ | --------------------------------- |
| `pending`    | the 6 view lines, then `.demo__added` with the 4 proposed lines, each prefixed `+`, in `--cyan` | Client, Commande; Paiement box and its link dashed, `--cyan` | `PENDING`                | Accepter, Refuser                 |
| `accepted`   | one list of 10 lines in `--os`, no `+`, no `.demo__added` (the change is part of the view)      | three boxes, solid, `--acier` strokes, labels `--os`         | `ACCEPTED`               | Annuler                           |
| `rejected`   | the 6 view lines only (`.demo__added` not rendered)                                             | Client, Commande only                                        | `REJECTED`               | Revoir la proposition             |
| `undone`     | the 6 view lines only                                                                           | Client, Commande only                                        | `UNDONE`                 | Revoir la proposition             |

Transitions: `accept` (pending → accepted), `reject` (pending → rejected), `undo` (accepted → undone), `reset` (rejected or undone → pending). No other transition. "Annuler" exists only after "Accepter": it undoes an accepted diff; it is not a third way of declining a proposal (Refuser does that).

**Focus** (WCAG 2.4.3, 2.4.7): after each action, focus moves by script to the first button of the new set: accept → "Annuler", reject → "Revoir la proposition", undo → "Revoir la proposition", reset → "Accepter". Order inside the handler: **first** make the new set visible, **then** `focus()` its first button, **then** hide the old set. The focused element is never removed nor disabled while it has focus, so focus never falls on `body`. Oracle: `document.activeElement` is the expected button after each action, with Enter, Space and click. Focus style: §4.5 (cyan, 2px, offset 3px).

**Announcement** (WCAG 4.1.3): one single `<p role="status" class="demo__status">` inside the demo, present in the prerendered HTML and **visible**, holding the `pending` sentence. Live regions do not announce their initial content, so nothing is read at load. Each action replaces its text once (no clearing then refilling). No `aria-live` anywhere else in the demo or on the view; nothing points to it with `aria-describedby`.

**Without JS or with the bundle blocked:** the demo shows the complete `pending` state: principle, note, proposal, the view and its proposed lines, the status sentence. The buttons are present but invisible: `.demo:not([data-demo-ready]) .demo__actions { visibility: hidden; }`, so they take their space (no layout shift at hydration) and cannot be focused. `data-demo-ready` is set on `.demo` by React in an effect of the demo component, after hydration. It is **not** set by the inline `<head>` script (that script runs even when the bundle is blocked, which would show dead buttons).

**Layout and type:**

- `h3` "L'IA propose, l'humain valide." Big Shoulders 800, 28px, `--signal`. Then `demo__principle` Chakra Petch 600, 17px, `--os`. Then `demo__note` Chakra Petch 400, 15px, `--acier` (acier on petrole-clair ≈ 5.2:1: verify with a contrast checker).
- `demo__proposal` Chakra Petch 400, 16px, `--platine`. `demo__view-label` Chakra Petch 400, 15px, `--acier`.
- `demo__code` is BRAND's code block (§8): `--nuit` background, 1px `--petrole-trait` border, 16px padding, JetBrains Mono 13px, line-height 1.6, text `--os`; `white-space: pre` on each `<code>` (the indentation is meaningful), `overflow-wrap: anywhere` as a safety. A 2ch gutter on the left of every line holds the `+` (empty for view lines), so lines stay aligned in every state. Proposed lines: `--cyan` text and sign, plus a 1px dashed `--cyan` left border on `.demo__added`. The longest line is 23 characters plus the gutter, about 195px at 13px: it fits the narrowest panel (248px inside the code block at a 360px viewport).
- **Reserved height:** `.demo__code` has `min-block-size` equal to 10 lines (`calc(10 * 1.6em + 32px)`), so rejecting or undoing never moves what follows. The sketch has a fixed aspect ratio. The status line has `min-block-size: 2lh` (its longest sentence wraps on two lines in the narrowest panel). Nothing below the panel moves between states.
- `demo__sketch`: `viewBox="0 0 320 96"`, `width: 100%`, `margin-block: 16px`. Three boxes 88 × 40 units at y = 28: Client (x = 8), Commande (x = 116), Paiement (x = 224); links are horizontal 1.5px lines with an open arrowhead, square caps, sharp angles (§11 icons). Labels Chakra Petch 14 units, `--os`. Strokes `--acier`; in `pending` the Paiement box and its link are `--cyan`, `stroke-dasharray: 4 3`. No fill on any box (the panel colour shows through): no `--signal` area ever lights up in the demo (flash budget, `motion.md` §8).
- `demo__status`: Chakra Petch 600, 16px, `--os`, `margin-block: 16px 12px`.
- `demo__actions`: `display: flex; flex-wrap: wrap; gap: 12px`, `min-block-size: 44px`. `.btn-ghost` (platine text, 1px acier inset border, no cut corner, §8), min 44 × 44px. The two pending buttons fit on one row down to a 360px viewport.
- All texts on `--petrole-clair` or `--nuit` use the §3 pairs (os, platine, acier, cyan). Nothing on yellow.

**Motion:** `motion.md` H6 (user-triggered, 200ms at most, `ease-out`, instant under reduced motion) and S4 (corner cut of the panel on entry). Nothing in the demo moves on its own.

#### 2.7.2 The captures

A project can show pictures of itself (`captures`, `copy.md` U-CAP-\*). Coreloom UI shows three screens of its public Storybook, in its dark theme: the Dashboard block, the Chat block and the Diagram editor block. Duelheim shows three screenshots of the game, taken from its site (`copy.md` D-CAP-\*), each linking to the game in the browser.

- A list (`<ul class="captures">`, named by U-CAP-LABEL) in the right column, two columns with a 16px gap; the first picture spans both. Under 960px it follows the text, same grid.
- Each item is one link (`.capture`) to the story it shows, in the same tab: the picture, then its name (in English with `lang="en"` for Coreloom UI, in French for Duelheim; JetBrains Mono 13px uppercase, `letter-spacing: .14em`, `--os`). Hover and focus: the name and the picture's 1px border turn `--signal`.
- The picture has a French `alt` that says what the screen shows, and the `width` and `height` of its file, so its box is reserved before it loads (`loading="lazy"`). No border-radius on it; the rounded corners inside are the product's.
- The files are in `public/projects/coreloom-ui/` and are served by the site: nothing is loaded from the Storybook (AGENTS: no third-party asset). `node scripts/capture-coreloom-ui.mjs` takes them again. Duelheim's are in `public/projects/duelheim/`, copied from `https://duelheim.io/img/shots/`.
- They are pictures of the real product, not a simulation, and carry no number of their own as a claim: the figures in them are the stories' sample data.

### 2.8 Contact (`#contact`, Night)

Background `--petrole`, `position: relative; overflow: clip`. (v1 had `--nuit`; with the pillars gone the alternation puts Contact on petrol, which is the background the §7.3 recipe is written for.)

- Streaks on petrol (§7.3 recipe, unchanged, no data) at the right edge, `width: min(24%, 280px)`, 14% under 700px. The content gets `padding-right: calc(<streak width> + 24px)` (16px under 700px) so no text ever sits on the streaks.
- `h2` "Contact" (`--signal`), no eyebrow.
- Status line, Chakra Petch 600, `clamp(19px, 2.6vw, 24px)`, `--os`, max 34ch, `text-wrap: balance`: the official French status (`copy.md` C-STATUS). It is body text, not a HUD label, because it is the most important sentence of the page for a recruiter.
- The magenta rule (§7.6), right under the status line, `margin-block: 24px`. Decorative, `aria-hidden="true"`. Motion: `motion.md` S6 and C4.
- The e-mail address and the four networks as a list of five links (`<ul>`), one per row on mobile, two columns ≥ 700px (`grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 32px`). The e-mail is the page's one action: it takes a full row (`grid-column: 1 / -1`) and its address is set in Chakra Petch 600, `clamp(16px, 4.4cqi, 32px)`, `--os`. The four networks follow as ledger rows, two by two, each row with `border-top: 1px solid var(--petrole-trait)` and `padding-block: 16px`. Each link: network name (JetBrains Mono 13px uppercase `--os`, `letter-spacing: .14em`) on the first line, the address (`linkedin.com/in/matthieu-chane-wen-ching`, Chakra Petch 15px `--platine`, `overflow-wrap: anywhere`) on the second, and a 1.5px-stroke arrow icon (`aria-hidden`). Hover and focus: name turns `--signal`, the arrow moves 2px up-right. Whole block is the link, min height 48px.
- Links open in the same tab (no `target="_blank"`, so no "new window" announcement needed). `rel="me"` on all five (identity links); the first is a `mailto:` link.

### 2.9 Colophon (`#colophon`, Night)

**Hidden for now.** The section is rendered with the `hidden` attribute and the nav has no Colophon link (Parcours, Projets, Contact). What follows describes the section as it shows once `hidden` is removed and the link is back.

Background `--nuit`, `border-top: 1px solid var(--petrole-trait)`. Last section of `<main>`: after Contact, so the recruiter's path (project, then contact) is not made longer. Motif budget: **zero** (§2.1).

Why it exists: art direction is one of the three pillars, but it is "never a separate job" (BRAND §1 l.57). Instead of a card that claims it, the colophon states the rules this page obeys, which the visitor can check on the page itself. No adjective, no "I am an art director".

Structure:

```html
<section id="colophon" aria-labelledby="colophon-title" class="section section--nuit">
  <div class="container">
    <h2 id="colophon-title">Colophon</h2>
    <p class="section-intro">Comment ce site est fait.</p>
    <p>La direction artistique n'est pas un métier séparé : c'est ma manière de faire le reste.</p>
    <dl class="colophon">
      <div class="colophon__row">
        <dt>Polices</dt>
        <dd>…</dd>
      </div>
      <div class="colophon__row">
        <dt>Couleurs</dt>
        <dd>…</dd>
      </div>
      <div class="colophon__row">
        <dt>Mouvement</dt>
        <dd>…</dd>
      </div>
      <div class="colophon__row">
        <dt>Motifs</dt>
        <dd>…</dd>
      </div>
      <div class="colophon__row">
        <dt>Stries</dt>
        <dd>…</dd>
      </div>
      <!-- only with commit data -->
    </dl>
  </div>
</section>
```

Content (texts in `copy.md` §8):

- **Polices**: K-FONTS-LEAD, then a `<ul role="list">` of the three fonts, **each name set in its own font**: "Big Shoulders Display" in Big Shoulders 800, 28px, uppercase, `--os`; "Chakra Petch" in Chakra Petch 600, 17px, `--os`; "JetBrains Mono" in JetBrains Mono 400, 15px, `--os`. After each name, its role in Chakra Petch 400, 16px, `--platine` (K-FONT-1 to -3).
- **Couleurs**: K-COLOURS-LEAD, then a `<ul role="list" class="swatches">` of the ten colours, in BRAND's order (§3 l.113 to l.126). Each item: a 16 × 16px swatch (`<span class="swatch" aria-hidden="true">`, background = the token, `outline: 1px solid var(--acier); outline-offset: -1px` so `--nuit` on night and `--petrole` swatches are visible, acier on nuit ≥ 3:1), the colour's name (Chakra Petch 600, 15px, `--os`) and its hex (JetBrains Mono 13px, `--platine`). The name and the hex carry the information; the swatch is a sample. No text is ever set on a swatch. Grid: `grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 8px 24px`.
- **Mouvement**: K-MOTION, one paragraph.
- **Motifs**: K-MOTIFS-LEAD, then a `<ul role="list">` of the sections with their motifs (K-M-1 to -7), which is §2.1 in words. A list and not a table: BRAND §8 sets table headers in HUD style, and this page keeps HUD for data.
- **Stries** (only when the build has commit data, `motion.md` §2): K-STREAKS, one sentence with the number of commits drawn, computed at build. When the hero uses the BRAND recipe, this row is not rendered at all (no empty row, no placeholder). When the build can name the commits, an `<ol class="colophon__commits">` follows: one item per commit drawn, newest first, its short hash in JetBrains Mono 13px `--os` and the lines it changed (K-STREAK-COMMIT), in columns of 170px or more. Plain text, no link: the list adds no tab stop.

Layout: `dl.colophon` is a stack of rows; each `.colophon__row` has `border-top: 1px solid var(--petrole-trait); padding-block: 16px`. From 700px: `display: grid; grid-template-columns: 10rem 1fr; gap: 24px`. Under 700px: `dt` above `dd`, gap 8px. `dt`: Chakra Petch 600, 17px, `--os`, sentence case (not HUD). `dd`: Chakra Petch 400, 16px, `--platine`, max 62ch.

Motion: S2 on the `h2` (as every Night `h2`), S8 on the intro and on each row. Nothing else.

### 2.10 Footer

Background `--petrole`, `border-top: 1px solid var(--petrole-trait)`, `padding-block: 24px`.

Two groups on one row (`justify-content: space-between`), stacked under 700px, then the build line on a row of its own.

- Left: `logotype-horizontal-petrole.svg` at 24px high (about 167px wide, above the 120px threshold), `alt="Matthieu Chane"` (it is not a heading). Under it the tagline as **text**: `Software with taste.` (`lang="en"`, with its full stop, §1 l.72: a full stop in a text), Chakra Petch 600, 15px, `--platine`. Not HUD.
- Right (end-aligned from 700px): `© <build year> Matthieu Chane`, Chakra Petch 15px `--platine`, then the source code link: see `copy.md` F-SRC (the repository is public).
- Last row, full width, `border-top: 1px solid var(--petrole-trait)`, `padding-block-start: 16px`: the HUD build line (`--acier`, 12px): `VERSION x.y.z // COMMIT abc1234 // BUILD AAAA-MM-JJ` (on petrol the separator is `//`).

---

## 3. Logos

### 3.1 Files and placement

Copy the files from the brand kit `assets/logos/` into `public/brand/` with their drawing unchanged: the `<path>` elements, `viewBox`, sizes and colours stay byte for byte as supplied. Only the embedded `<metadata>` block (a content-credentials manifest, not part of the drawing) is removed. Do not run SVGO or any optimiser on them: it would alter the paths. Never inline them to restyle paths; use `<img>`.

| Place            | File                                                                               | Rendered size                                                   | Why                                                                                                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Taskbar launcher | `monogramme-signal.svg`                                                            | 32 × 32px                                                       | Yellow block, nuit letters, on a dark band (§5 "Sur fond pétrole"), in the desktop's taskbar (`docs/design/os/spec.md` §5.2). Monogram because the slot is under 120px wide. |
| Hero `h1`        | `logotype-empile-nuit-ombre-cyan.svg` (viewBox 766 × 410)                          | width `--logo-w` (§3.3), 232px at a 400px viewport, up to 720px | Signal background, large format, always above 48px high, so the cyan-shadow version applies (§5, §7.4).                                                                      |
| Footer           | `logotype-horizontal-petrole.svg` (viewBox 1283 × 184)                             | 24px high, about 167px wide                                     | One line where height is short, on petrol (§5).                                                                                                                              |
| Favicon          | `monogramme-signal.svg` (`<link rel="icon" type="image/svg+xml">`)                 | 16px and up                                                     | Minimum monogram size is 16px (§5).                                                                                                                                          |
| Apple touch icon | `assets/social/avatar-signal.png` resized to 180 × 180 (rasterising, no redrawing) | 180px                                                           | Existing avatar, Signal mode (§10).                                                                                                                                          |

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
| `monogramme-signal.svg`               | 512 × 512  | 264 units for the letters (≈ 0.52 × size) | the block is the full box | 0.5 × size                                  |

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

(At 400px: 58cqi of 400px = 232px; zone 46px; content column gutter therefore 46px in the hero instead of 16px.) Verify these numbers in the browser at 400, 700, 1024, 1280, 1440 px. The data streaks keep the same block width, so this table holds with or without data.

### 3.4 What the logo never does

Never animated in a way that deforms, recolours, skews, slices, masks or splits it. No glitch, no clip reveal, no per-letter motion, no filter, no blend mode, no hover effect. Allowed: opacity and translate of the whole `<img>` (load intro, `motion.md` L3). The cyan shadow is part of the file: never add a CSS shadow to the logo, never fake it in Night mode.

---

## 4. Tokens

All tokens live in a site stylesheet (for example `src/styles/site.css`), imported **after** the Coreloom files. `src/styles/coreloom/` is never edited.

### 4.1 Colours (§3), the only ten

BRAND §3 l.108 announces "Onze couleurs" but lists ten (three bright, four dark, one light, two metals: 3 + 4 + 1 + 2). The page uses these ten and the colophon says "ten" (open point 8).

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
  --type-hud: 12px; /* mono, uppercase, .14 to .16em; only for §4.7 uses */
  --type-code: 13px; /* mono, lh 1.6; also dates, stack and the demo's code */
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

**Important for focus:** `clip-path` also clips the focus outline. So the cut shape is never on a focusable element itself: it is on a `::before` background layer, and the element keeps its outline. The demo's buttons are inside the cut panel: the panel's cut is on its `::before`/`::after` layers, never on `.project__panel` itself, so a focus outline near the bottom right corner is not clipped.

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
} /* the demo's decisions */
.btn-ghost::before {
  clip-path: none;
  --btn-bg: transparent;
}
.btn-ghost:hover {
  --btn-fg: var(--os);
  box-shadow: inset 0 0 0 1px var(--os);
}
```

The `inset` box-shadow of the outline buttons is a 1 to 2px border drawn inside, as in BRAND §8 and the layout model; it is not a drop shadow. The ghost hover changes only the text and border colour (no fill), so no area lights up.

**Card** (used once: the project panel):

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
.card h3 {
  color: var(--signal);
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

### 4.7 HUD regime

BRAND §2 l.95: a HUD label must say something true (a date, a version, a real status). v1 used the HUD style as decoration (eyebrows, card labels, a tagline in capitals); v2 keeps it only where it carries data.

| Use (v1 file)                                               | v2 decision                                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Hero role line `LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI` | **Keep** `.hud`: it is BRAND's own HUD example (§7.5 l.275) and the composition of §6 l.228.          |
| Hero status line `STATUT · …` and its caret                 | **Keep** `.hud`: a real status (§1 l.55). The caret (C3) stays (out of scope of wave 1).              |
| Hero build line `VERSION · COMMIT · BUILD · BORDEAUX`       | **Keep** `.hud`: true values.                                                                         |
| Section eyebrows `01 // DEPUIS 2019`, `02 // …`, `03 // …`  | **Remove**, with the `eyebrow` prop of the section head and the `eyebrow` fields of the content type. |
| Career facts `dt` (`BASE`, `LANGUES`, …)                    | **Convert** to text: Chakra Petch 600, 15px, `--acier`, sentence case (§2.5).                         |
| Project meta `LICENCE MIT // OPEN SOURCE`                   | **Convert** to the sentence `Open source, licence MIT.` (§2.7).                                       |
| Pillar card labels and `PREUVE // CE SITE`                  | **Removed** with the section.                                                                         |
| Footer tagline `SOFTWARE WITH TASTE`                        | **Convert** to the text `Software with taste.` (§2.10).                                               |
| Hero streaks line `STRIES · 24 COMMITS` (2026-11-30)        | **Add** `.hud`: the number of commits drawn, then the commit of the group under the pointer (§2.4).   |
| Footer build line                                           | **Keep** `.hud`: true values.                                                                         |
| Boot log B1 (v3, first visit only, §2.4.1)                  | **Keep** `.hud`: each line is a build value or a browser measurement; unknown = line absent.          |

Not HUD and unchanged: nav links, buttons, the contact network names, the career dates (13px, `log__dates`). They use mono capitals as BRAND §8 interface styles, not as HUD labels.

How a section opens without an eyebrow: the `h2` comes first, printed by the write head (`motion.md` S2), followed by the intro paragraph when there is one. Contact already worked that way in v1.

Oracle: no text on the page matches `/\b\d{2} \/\//` and every `.hud` element is one of the six uses above (four, plus the streaks line with commit data, plus B1 on a first visit).

---

## 5. Responsive rules

| Width             | Changes                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ≥ 960px           | Career 7fr/5fr, project 6fr/5fr (demo panel on the right).                                                                                                                                                                                                                                                                                                                                                          |
| 700 to 959px      | Career and project one column (project: text, then the panel). Streaks `min(30%, 360px)` in hero, `min(24%, 280px)` in contact. Colophon rows `10rem 1fr`.                                                                                                                                                                                                                                                          |
| < 700px           | Streaks 14% wide (§9), hero `--logo-w: 58cqi`, contact padding-right `calc(14% + 16px)`, contact links one per row, colophon `dt` above `dd`.                                                                                                                                                                                                                                                                       |
| < 700px           | Nav on a second row of the window's bar (§2.3).                                                                                                                                                                                                                                                                                                                                                                     |
| 400px (reference) | No horizontal scroll. Hero logo 232px wide, zone 46px. Every heading fits: the longest single word in an `h2` ("PARCOURS", "CORELOOM", "COLOPHON") is under 300px at 38px Big Shoulders. Contact addresses wrap with `overflow-wrap: anywhere`. HUD build line wraps on `·` and `//`. The demo's two pending buttons sit on one row; its longest code line (≈ 195px) fits the code block (≈ 288px inside at 400px). |

Rules:

- No `100vw` widths anywhere (scrollbar overflow on desktop). Use `%`, `cqi`, or the column.
- `overflow: clip` (not `hidden`, so no scroll container is created) on the hero and the contact section, because of the moving streak layers. Never on `html` or `body`: hiding overflow there would hide bugs.
- Touch targets at least 44 × 44px for buttons (the demo's included) and contact links; nav links at least 24 × 24px with 8px spacing (WCAG 2.5.8).
- Test at 400 × 800, 360 × 740, 768 × 1024, 1280 × 800, 1440 × 900, and at 200% zoom on 1280 (equivalent to 640px).

---

## 6. Accessibility checklist (designed in)

- Landmarks: header/nav, main, footer; one `h1` (the logo), one `h2` per section (Parcours, Projets, Contact, Colophon), `h3` inside (career titles, "Ma façon de travailler", the projects' names), `h4` for the demo's principle. No section depends on an eyebrow to be named.
- Skip link to `#contenu`. Every nav `href="#…"` resolves to an existing `id`; there is no `#piliers` any more.
- All text pairs from §3. Body text ≥ 15px. HUD labels never carry essential information alone: the status is in the contact text, dates in the career are 13px body mono (not `.hud`), build info is supplementary.
- Streaks (with or without data), scan lines, rule, the career tracks' year ticks, caret, the demo sketch, the colour swatches: `aria-hidden="true"`. The meaning of the data streaks is said in text in the colophon (K-STREAKS).
- English fragments marked `lang="en"` (role line, hero tagline, footer tagline, slogan, job titles in English).
- Focus visible everywhere (cyan in Night, nuit on yellow), never clipped by a cut corner.
- Information never by colour alone: the demo's proposed lines have a `+` sign and a hidden label; the colour names and hex codes are text next to the swatches.
- **Demo**: native buttons in a named group; focus moved to the first button of the new set, never on `body` (§2.7.1); one `role="status"` region, prerendered with the pending sentence, replaced once per action; no automatic decision ever; without JS, no visible dead button and no layout shift at hydration; transitions instant under reduced motion; no area larger than 87,296 px² changes luminance on a state change (`motion.md` §8).
- **Career**: no element renders "[à compléter]" or `TO_COMPLETE`, no empty `p`/`li`, no line ending with "—" or ":".
- Motion: `motion.md` §7 and §8 (reduced motion, flash budget); there is no pause control since v4 (`motion.md` §6).
- **Boot log B1** (first visit only): `aria-hidden="true"` and `inert`, nothing focusable inside, no live region, no announcement; any key or pointer ends it without `preventDefault`, so the Tab order and the focus are never held or covered; never shown under reduced motion or without JavaScript; it leaves once, each pixel changing once, so it is never a flash (`motion.md` §3.1, §8).
- No `target="_blank"`. No tracker, no third-party request.
- axe (WCAG 2.2 A and AA tags) passes on the page and on each of the four demo states.

---

## 7. Open points and interpretations of BRAND

1. **Focus on yellow.** BRAND §8 says cyan focus "sur tout élément interactif". Cyan on yellow fails WCAG 1.4.11 (about 1.2:1). I use `--nuit` for the outline inside the hero only (same width, offset). To validate.
2. **Hero CTA without cut corner.** The hero already uses streaks and HUD labels; a filled button with a cut corner would make a third motif. The hero CTA is the outline button of the layout model (no cut). The page's single primary button is "Voir le dépôt" in the project section.
3. (Closed: the nav has no monogram since it moved into the window's bar, §2.3.)
4. **Logotype as `h1`.** The hero name is the supplied SVG, not live text in Big Shoulders. The BRAND hero size `clamp(64px, 17vw, 208px)` becomes a width rule for the image (§3.3).
5. **Spacing scale vs explicit values.** BRAND §9 forbids other values but BRAND §8/§9 themselves use 13/22px, 18px, 10 to 11px, and `clamp(56px, 9vw, 104px)`. I keep the explicit component values and use the scale everywhere else.
6. **Nav not sticky.** Chosen for small screens.
7. **"Annuler" means undoing an accepted diff.** BRAND §1 l.45 lists "accepter, refuser ou annuler" without saying what "annuler" does; the Coreloom UML README (l.63-64, "accept, reject or undo") says undo. The demo therefore offers "Annuler" only after "Accepter". To confirm with Matthieu (non-blocking).
8. **Ten colours, not eleven.** BRAND §3 l.108 says "Onze couleurs" and lists ten. The colophon states the count it shows ("Dix couleurs"). To correct in BRAND, or Matthieu names the eleventh colour.
9. **Data streaks are still the §7.2 recipe.** Colours, stripe widths (9/4/2px), positions inside a group (0, 13, 31px), mask, fade, right edge and width are unchanged; only the trailing gap of each group varies (40 to 64px groups instead of 44px). Read as "même recette, autre rythme". To validate.
10. **Outcome, then details.** Every entry has its outcome since 2026-11-30. Lead Tech keeps its duties sentence under it, still without labels, because it names what the role covers; the Mentor and freelance details said less than their outcomes and are removed.
11. **Colophon sentence on art direction.** K-INTRO switches BRAND §1 l.57 to the first person ("ce n'est pas un métier séparé : c'est ma manière de faire le reste"), as the v1 pillar card did. To validate with Matthieu, with K-MOTION.
12. **Tables in HUD style.** BRAND §8 l.319 sets table headers in HUD style. The colophon uses lists instead of a table, so HUD stays reserved for data (§4.7).
13. **Boot log and BRAND §13.7.** BRAND §13.7 forbids "faux texte technique". B1 (§2.4.1) shows only true values, so it does not break the letter of that rule, but it is a terminal-like log the brand never described. An amendment is proposed in `../motion-rules-proposal.md`. To validate with Matthieu.
14. **Duration origin of B1.** It is counted from the first paint, not from the navigation start: 1.5s at most, 1.42s in theory since the exit cap is 1000ms (`motion.md` §3.1). On a slow phone the first paint comes ≈ 0.9s after the navigation start, so the log ends ≈ 2.3s after the navigation start. This is the CTO's decision, raised with the user, and reversible.
