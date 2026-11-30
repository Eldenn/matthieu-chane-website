# Career section: parallel tracks

Date: 2026-11-29. Status: approved by Matthieu, built. Two points changed while building, marked below. Replaces `spec.md` §2.5's log layout.

## Intent

Matthieu asked for a career section that is creative, original and does not read as generated. The current one is the standard template: a vertical line, square markers, stacked entries. It also flattens what is specific to this career: three activities run side by side (freelance since 2020, mentoring from 2023 to 2025 next to Neat Protect, and the move from developer to Lead Tech inside one company).

The section should show those overlaps at a glance, from the real dates, with nothing invented.

## Goals, non-goals, anti-goals

- Goal: a visitor sees in one look that several activities run in parallel, and for how long.
- Goal: every length on screen is computed from the entries' `datetime` values and the build date.
- Goal: the same content with and without JavaScript, and under reduced motion.
- Non-goal: writing the six outcomes. They stayed `[à compléter]` then; Matthieu provided them on 2026-11-30.
- Non-goal: changing "Ma façon de travailler" or the facts list.
- Anti-goal: a decorative chart. No band, tick or colour without a value behind it.
- Anti-goal: hidden content. No detail that needs a click to exist.

## Approaches considered

| Approach            | What it is                                                          | Trade-off                                                                                   |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| A. Parallel tracks  | Time runs horizontally, one band per position, three lanes.         | Shows the overlaps. Most work, mobile needs care. **Picked.**                               |
| B. Annotated story  | Six or seven first-person sentences, dates hung in the left margin. | Strongest voice, least code. Needs text only Matthieu can write; shows overlaps poorly.     |
| C. Career as a diff | Each step shows what was added and removed.                         | Repeats the project demo's gesture and comes close to the "fake terminal" the spec forbids. |

Dropped earlier: a git branch graph (a developer-portfolio cliché) and full-screen scroll storytelling (decorative).

## Design

### Structure

Inside `#parcours`, after the head and intro, in this order:

1. **The tracks**: a chart of three lanes.
2. **The entries**: the six positions as a list, all details visible.
3. **The side content**: "Ma façon de travailler" and the facts, unchanged in content.

At 960px and above, the tracks take the full column width; under them the entries (7fr) and the side content (5fr) keep today's two columns.

### The tracks

```
          2019    2020    2021    2022    2023    2024    2025    2026
Salarié   [ CRITT ][       ][ DOTMIND    ][ NEAT · DEV ][ NEAT · LEAD TECH
Freelance          [ CLIENTS DIRECTS
Mentor                                    [ OPENCLASSROOMS  ]
```

- Three lanes, top to bottom: employee, freelance, mentor. Each entry gets a new `track` field (`'employee' | 'freelance' | 'mentor'`); lane labels are new content strings.
- The axis runs from the earliest start (2019-06) to the build date (`buildInfo.date`). The right edge is therefore a true value, the same one the HUD prints.
- A band's start and end are month indexes computed from `datetime` and passed as CSS custom properties. The chart is a CSS grid with one column per month. No layout JavaScript.
- A band with no end date (`end.datetime` absent) has no right border and runs to the chart's right edge: it is still open.
- Neat Protect is two adjacent bands on the employee lane, separated by a 1px gap. The title change is visible as that joint.
- Each band shows a short label: a new `short` field per entry (for example `CRITT`, `DOTMIND`, `NEAT · DEV`, `NEAT · LEAD TECH`, `CLIENTS DIRECTS`, `OPENCLASSROOMS`).
- Year ticks sit above the lanes, in the existing date style (mono 13px, `--platine`), one per January.
- Colours: closed bands are outlined 1px `--acier` on `--petrole`, label in `--os`. Open bands are filled `--signal` with `--nuit` text, the hero's pairing. The magenta rule and the cut corner are not used, so the motif budget of the section stays "none" and the colophon text does not change.

### Under 960px

(Changed from 700px while building: `NEAT · DEV` does not fit its 12-month band on a narrower horizontal chart.)

The same grid turns: time runs top to bottom, most recent at the top (the order of the list below), and the three lanes become three columns. Only `grid-row` and `grid-column` swap; the custom properties stay the same. Labels stay horizontal inside the bands and may wrap between words; a lane is never narrower than its longest word (`minmax(min-content, 1fr)`), so the three columns are equal where every label fits and, on a narrower screen, the lane of the longest label takes the room from the others instead of cutting a word. No horizontal scroll at 400px.

### Interaction

Bands are not buttons that open a detail: all details are always visible in the list, and each band is a link to its entry (`href="#parcours-…"`). The targeted entry is marked with `:target` (a `--signal` left edge). Reason: nothing is hidden, it needs no JavaScript, and it is identical without it.

- Each link's accessible name is the short label, then the full title, the organisation and the dates (visually hidden text).
- The tracks are a labelled `nav` of links ("Frise du parcours"), so a screen reader gets a table of contents for the entries, then the entries.
- Focus style: the site's existing focus ring. Six more tab stops enter the page order, after the nav.

### The entries

The existing `<ol>`, reverse chronological, with the same content and the same content rule (outcome, then details, each if provided). The vertical line and the square markers are removed. Each entry gets an `id` for the band links. Layout: dates in a left column, title, organisation and line on the right; one column under 700px.

### Motion

S3 (the playhead running down the log line) is removed with the line. Replacement (changed while building, from one `scaleX` per band): at 960px and above the whole chart is printed from its first month to today by one `clip-path` wipe as it enters the view, which is chronological by construction. Under 960px the chart takes the ordinary block reveal. Under `prefers-reduced-motion` the chart is simply there.

### What changes outside the component

- `src/content/types.ts`, `fr.ts`: `track` and `short` on entries, lane labels, the chart's label.
- `site.css`, `motion.css`: the `.log` line, markers and S3 go; the tracks' styles come.
- `spec.md` §2.5, `motion.md` S3, `copy.md` §4, `docs/test-plans/home.md`, `docs/decisions.md`: aligned with this.
- Tests: `structure.spec.ts` and `content-and-network.spec.ts` keep their `.log` checks (the list stays); `keyboard.spec.ts` gains the six links in its tab order.

### Checks to leave behind

- One e2e test: each band's grid span matches its entry's dates (start month, end month, open bands reach the last column).
- One e2e test: every band link targets an existing entry id.
- The existing 400px layout test and the axe test cover the rest.

## Left to the builder

Band height, lane gap, the exact month-to-pixel scale in the vertical layout, the print animation's timing, and the entry ids' naming.
