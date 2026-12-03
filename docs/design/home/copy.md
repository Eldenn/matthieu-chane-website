# Homepage copy deck (French)

Status: copy deck v2 (anti-slop, wave 1), with `spec.md` v2; v3 adds the boot log texts B-1 to B-6 and B-SKIP (§3.1, ticket #6); v4 adds B-TITLE, B-TERM-\* and B-STEP-\* for the full-screen boot, and removes the pause control (N-PAUSE, F-PAUSE).

Every visible text of the page, with its source. Source format: `§section l.line` in `BRAND.md` v1.7 (the brand reference file of the brand kit). "README l.N" means the Coreloom UML README (`github.com/Eldenn/coreloom-uml`, file `README.md`, as read on 2026-11-29), which BRAND §1 l.49 names as the source for any other claim about the project. "UI" means an interface label that states no fact about Matthieu (navigation, buttons, accessible names, the demo's fictional example). "Build" means a value computed at build time or at runtime, never typed by hand.

Voice (§2 l.80 to l.95): first person singular, no "nous", short sentences, no exclamation mark, no emoji, no game slang, no superlative. Where BRAND writes in the third person ("il conçoit"), the copy switches to the first person without changing the content (§2 l.92). Interface texts may address the visitor as "vous".

Content lives in `src/content/fr.ts` (typed by a shared interface, so an English file can be added later). The IDs below can be used as keys.

**Removed in v2**: P-EYEBROW, the whole pillars section (R-EYEBROW, R-H2, R-LEAD, R-OSS, R-1, R-2, R-3), J-EYEBROW, the diagram texts (J-FIG-CAPTION, J-FIG-L1 to -L3, J-FIG-M1, -M2, J-FIG-B1 to -B3, J-FIG-NOTE), the P-1 duties list. **Added**: P-1-OUTCOME to P-6-OUTCOME, J-DEMO-\*, K-\* (colophon), N-4 Colophon. **Changed**: N-2, N-3, N-4, P-1 details, the P-F terms, J-META, F-TAG.

---

## 1. Document

| ID             | Text                                                                                                                                                                                                 | Source                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| M-LANG         | `<html lang="fr">`                                                                                                                                                                                   | UI; French content first (§2 l.96 is a proposal for social networks, the site is French by decision) |
| M-TITLE        | `Matthieu Chane · Software engineer, IA agentique, lead tech`                                                                                                                                        | Name §1 l.29; the three roles in the required order §1 l.55                                          |
| M-DESC         | `Ingénieur logiciel et lead tech à Bordeaux : des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle.` (about 159 characters; keep ≤ 160) | Positioning §1 l.13; Bordeaux §1 l.30                                                                |
| M-OG-TITLE     | same as M-TITLE                                                                                                                                                                                      |                                                                                                      |
| M-OG-DESC      | same as M-DESC                                                                                                                                                                                       |                                                                                                      |
| M-OG-TYPE      | `website`                                                                                                                                                                                            | UI                                                                                                   |
| M-OG-LOCALE    | `fr_FR`                                                                                                                                                                                              | UI                                                                                                   |
| M-OG-URL       | `[à compléter]`                                                                                                                                                                                      | Site not online yet §1 l.74, §15 l.419                                                               |
| M-OG-IMAGE     | `[à compléter]` (1200 × 630, Signal mode; no existing file has this size, §10 l.338 to l.345)                                                                                                        | §10                                                                                                  |
| M-OG-IMAGE-ALT | `[à compléter]` (depends on the image)                                                                                                                                                               |                                                                                                      |
| M-CANONICAL    | `[à compléter]`                                                                                                                                                                                      | §15 l.419                                                                                            |
| M-TW-CARD      | `summary_large_image`                                                                                                                                                                                | UI                                                                                                   |
| M-TW-CREATOR   | `@matthieu_chane`                                                                                                                                                                                    | §1 l.74                                                                                              |
| M-SKIP         | `Aller au contenu`                                                                                                                                                                                   | UI                                                                                                   |

---

## 2. Navigation

| ID      | Text                                                                             | Source |
| ------- | -------------------------------------------------------------------------------- | ------ |
| N-LABEL | `aria-label="Navigation principale"`                                             | UI     |
| N-1     | `Parcours` → `#parcours`                                                         | UI     |
| N-2     | `Projets` → `#projets`                                                           | UI     |
| N-3     | `Contact` → `#contact`                                                           | UI     |
| N-4     | `Colophon` → `#colophon` (not shown while the section is hidden, `spec.md` §2.9) | UI     |

The v1 link `Piliers` → `#piliers` is removed.

---

## 3. Hero (Signal mode)

| ID           | Text                                                                                                                                                                            | Source                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| H-ROLE       | `LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI` (`lang="en"`, separator `·` on yellow)                                                                                             | HUD example §7 l.275; descriptive line §1 l.72; separator on yellow §7 l.275  |
| H-H1         | Image `alt="Matthieu Chane"` (the `h1`)                                                                                                                                         | Brand name §1 l.29; logotype §5 l.193                                         |
| H-TAG        | `Software with taste.` (`lang="en"`, with the full stop, never translated)                                                                                                      | §1 l.72                                                                       |
| H-POS        | `Je conçois des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle.`                                                 | §1 l.13, switched to the first person (§2 l.92)                               |
| H-PORTRAIT   | Image `alt="Portrait de Matthieu Chane, imprimé en sérigraphie sur fond jaune : cheveux longs, lunettes rondes, moustache en crocs."` (from 1200px; also on the CV app's sheet) | UI, a proposal until Matthieu rereads it                                      |
| H-CTA        | `Voir les projets` → `#projets`                                                                                                                                                 | UI                                                                            |
| H-HUD-STATUS | `STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE`                                                                                                                          | Official status §1 l.55, its first words unchanged; the full line is C-STATUS |
| H-HUD-BUILD  | `VERSION {version} · COMMIT {hash7} · BUILD {AAAA-MM-JJ}`                                                                                                                       | Build (true values, §2 l.95, §7 l.275). A missing value removes its segment.  |
| H-HUD-CLOCK  | Running: `BORDEAUX {HH:MM}` (Europe/Paris time). Static (no JS, reduced motion): `BORDEAUX · EUROPE/PARIS`                                                                      | Bordeaux §1 l.30; time computed at runtime                                    |
| H-STREAKS    | `STRIES · {n} COMMITS` (beside the streak block, only with commit data and from 1100px)                                                                                         | Build (`n` = number of commits drawn)                                         |
| H-STREAK     | `STRIE · COMMIT {hash7} · {n} LIGNES` (`LIGNE` under 2), in place of H-STREAKS while the pointer is on a group of streaks                                                       | Build (the commit that group draws)                                           |

The hero streaks have no text on them (no text on streaks, §7 l.268). What they encode is said in the colophon (K-STREAKS, K-STREAK-COMMIT) and, where there is room, in a HUD line beside the block (H-STREAKS, H-STREAK).

---

## 3.1 Boot log (`B1`, first visit only)

Behaviour: `motion.md` §3.1. Layout: `spec.md` §2.4.1. These texts are the keys of `src/content/fr.ts`, word for word. They are written in sentence case and shown in capitals by the `.hud` style. Every line is 26 characters at most, so it never wraps at 360px.

Rules for every line:

- Each line states one true value, read at build time or measured in the visitor's browser. It is never typed letter by letter.
- A line appears whole, in the window of its source, when its value is shown (the display queue of `motion.md` §3.1). A line is never cut.
- An unknown value removes its line: no placeholder, no "…", no 0.
- Times are in ms since the navigation start (`performance.now()` timebase), rounded to the integer, written without a thousands separator (`1620`).
- A line's text is produced by `bootLines(labels, facts)` in `src/lib/boot-log.ts`.

| ID     | Text (template)                                                                 | Source (`data-source`)                                                                                                                                                                                                                                                | Absent when                                                                                   |
| ------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| B-1    | `Build {AAAA-MM-JJ} · {hash7}`; `Build {AAAA-MM-JJ}` when the commit is unknown | Build: `buildInfo.date` and `buildInfo.commit` (`src/lib/build-info.ts:21-26`), injected by `vite.config.ts` (`define`) (`build.date`, `build.commit`)                                                                                                                | never (the build date is always known); the `· {hash7}` part is dropped when `commit` is null |
| B-2    | `Stries : {n} commits`                                                          | Build: `dataStreaks.commits` (`src/lib/build-info.ts:32`, `src/lib/git-activity.ts:108`), 9 to 24 (`streaks.count`)                                                                                                                                                   | `dataStreaks` is null (recipe streaks, no colophon "Stries" row either)                       |
| B-3    | `Page reçue à {t} ms`                                                           | Browser: `performance.getEntriesByType('navigation')[0].responseEnd` (`nav.responseEnd`)                                                                                                                                                                              | no navigation entry, or `responseEnd` is 0                                                    |
| B-4    | `Logo décodé à {t} ms`                                                          | Browser: the time `decode()` of the hero logo `<img>` resolves (`logo.decode`)                                                                                                                                                                                        | `decode()` rejects, or has not resolved before the exit                                       |
| B-5    | `Polices : {k}/3 chargées`                                                      | Browser: the number of BRAND families (Big Shoulders Display, Chakra Petch, JetBrains Mono) with at least one `FontFace` whose `status` is `loaded`, counted on the fonts' `loadingdone` event; not `document.fonts.ready`, which resolves too early (`fonts.loaded`) | no BRAND family loaded before the exit (k = 0 is never shown)                                 |
| B-6    | `Interface prête à {t} ms`                                                      | Browser: the effect of the React shell has run, which marks the end of hydration (`src/routes/__root.tsx:66`) (`hydration`)                                                                                                                                           | the effect runs after the exit                                                                |
| B-SKIP | `Passer : touche ou clic`                                                       | UI. Any key or pointer press ends the log (`motion.md` §3.1). Not a button. It sits on the first line of the screen, on the right.                                                                                                                                    | never, while the cartouche is shown                                                           |

Labels of the screen (v4), keys `boot.title`, `boot.terms.*`, `boot.steps.*`:

| ID       | Text                                           | Use                                                                |
| -------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| B-TITLE  | `Démarrage`                                    | First line of the screen, left                                     |
| B-TERM-* | `Build`, `Réseau`, `Ressources`, `Interface`   | Window titles, shown as `01 BUILD` to `04 INTERFACE`               |
| B-STEP-* | `Page`, `Logo`, `Titre`, `Texte`, `Mono`, `UI` | Under each segment of the bar; 5 characters at most (six in 400px) |

The percentage is not a text: it is the count of steps shown, drawn by CSS (`017%` to `100%`).

Rendered example, mobile, cold load. The times are the medians the frontend measured on the base build (CPU ×4, 1.6 Mb/s, 150ms RTT). The build values stay templates here, because on the page they are always the ones of the build:

`BUILD {AAAA-MM-JJ} · {HASH7}`, `STRIES : {N} COMMITS`, `PAGE REÇUE À 271 MS`, `LOGO DÉCODÉ À 837 MS`, `POLICES : 3/3 CHARGÉES`, `INTERFACE PRÊTE À 1620 MS`, then `PASSER : TOUCHE OU CLIC` in `--acier`.

Voice (BRAND §2): French, plain words for what was measured, no game slang, no role-play, no "SYSTEM ONLINE", no decorative English. "Build" and "commits" are the terminal words the brand allows (§2 l.89), and they are also the HUD's own words.

---

## 4. Career (`#parcours`)

| ID      | Text                                                              | Source  |
| ------- | ----------------------------------------------------------------- | ------- |
| P-H2    | `Parcours`                                                        | UI      |
| P-INTRO | `J'ai plus de 7 ans d'expérience en développement web et mobile.` | §1 l.31 |

No eyebrow (v1 P-EYEBROW `01 // DEPUIS 2019` is removed; the earliest date is in the log, P-6).

### Tracks (the chart above the log)

| ID        | Text                | Use                                     |
| --------- | ------------------- | --------------------------------------- |
| P-T-LABEL | `Frise du parcours` | Accessible name of the chart            |
| P-T-L1    | `Salarié`           | Lane label                              |
| P-T-L2    | `Freelance`         | Lane label                              |
| P-T-L3    | `Mentor`            | Lane label                              |
| P-T-1     | `NEAT · LEAD TECH`  | Band label of P-1 (id `neat-lead`)      |
| P-T-2     | `NEAT · DEV`        | Band label of P-2 (id `neat-dev`)       |
| P-T-3     | `OPENCLASSROOMS`    | Band label of P-3 (id `openclassrooms`) |
| P-T-4     | `DOTMIND`           | Band label of P-4 (id `dotmind`)        |
| P-T-5     | `CLIENTS DIRECTS`   | Band label of P-5 (id `freelance`)      |
| P-T-6     | `CRITT`             | Band label of P-6 (id `critt`)          |

Band labels are short names of the organisation line, not new facts. A band's link reads its label, then the entry's title, organisation and dates, to a screen reader. Year ticks are computed, not copy.

### Log (ordered list, most recent start first)

| ID  | Dates (displayed / `datetime`)                  | Title (`h3`)                         | Organisation line                    | Details (fallback line)                                                                                                                                                                                                   | Source  |
| --- | ----------------------------------------------- | ------------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| P-1 | `Avr. 2024 — aujourd'hui` / `2024-04`           | `Lead Tech` (`lang="en"`)            | `Neat Protect, insurtech, Bordeaux`  | `Direction technique de la plateforme, architecture, revue de code, standards de livraison, monitoring et réponse aux incidents avec Datadog, DevOps et automatisation des mises en production, encadrement de l'équipe.` | §1 l.32 |
| P-2 | `Avr. 2023 — avr. 2024` / `2023-04`, `2024-04`  | `Fullstack Developer` (`lang="en"`)  | `Neat Protect`                       | none                                                                                                                                                                                                                      | §1 l.33 |
| P-3 | `Mars 2023 — mai 2025` / `2023-03`, `2025-05`   | `Mentor`                             | `OpenClassrooms`                     | none                                                                                                                                                                                                                      | §1 l.35 |
| P-4 | `Juil. 2021 — avr. 2023` / `2021-07`, `2023-04` | `Full Stack Developer` (`lang="en"`) | `Dotmind, agence digitale, Bordeaux` | none                                                                                                                                                                                                                      | §1 l.36 |
| P-5 | `Sept. 2020 — aujourd'hui` / `2020-09`          | `Développeur freelance`              | `Clients directs`                    | none                                                                                                                                                                                                                      | §1 l.34 |
| P-6 | `Juin 2019 — sept. 2020` / `2019-06`, `2020-09` | `Analyste programmeur`               | `CRITT Informatique`                 | none                                                                                                                                                                                                                      | §1 l.37 |

Note: the two job titles keep BRAND's spellings ("Fullstack Developer" at Neat Protect, "Full Stack Developer" at Dotmind). P-1's details are BRAND §1 l.32's list written as one sentence, words unchanged, first letter capitalised and a full stop added.

### Outcomes (one line per entry, `outcome` field)

| ID          | Text                                                                                                                                                                                                | Source                                                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| P-1-OUTCOME | `J'encadre trois développeurs et je tiens la direction technique de la plateforme : les gestionnaires de sinistres ont migré leurs outils vers notre nouvelle application de gestion de sinistres.` | Matthieu (2026-11-30): team size and the claims handlers' migration |
| P-2-OUTCOME | `J'ai construit la plateforme en petite équipe, de sa première version à un produit utilisé et mis en production chaque jour.`                                                                      | CV (2026), confirmed by Matthieu: used and deployed every day       |
| P-3-OUTCOME | `J'ai accompagné des étudiants en développement web jusqu'à leurs soutenances : deux ans à expliquer des choix techniques à des non-experts.`                                                       | CV (2026)                                                           |
| P-4-OUTCOME | `J'ai livré des applications web et mobiles créées de zéro pour les clients de l'agence, sur des cycles courts et plusieurs projets à la fois.`                                                     | CV (2026)                                                           |
| P-5-OUTCOME | `Je mène seul chaque application web ou mobile, du recueil du besoin à la passation.`                                                                                                               | CV (2026)                                                           |
| P-6-OUTCOME | `J'ai construit des applications web et mobiles, de l'analyse à la livraison.`                                                                                                                      | CV (2026)                                                           |

Rendering rule (`spec.md` §2.5): after its organisation each entry shows its outcome, then its details sentence if it has one (only P-1 does). Writing guide: one sentence, first person, a verb of action, a number when one exists (§2 l.87), no superlative. Sources: Matthieu's CV (2026) and his answers of 2026-11-30; the wording is adapted to the site, the facts are his.

### Way of working

| ID       | Text                                                  | Source                    |
| -------- | ----------------------------------------------------- | ------------------------- |
| P-WAY-H3 | `Ma façon de travailler`                              | §1 l.40                   |
| P-WAY-1  | `Le besoin d'abord.`                                  | §1 l.40 ("dans ses mots") |
| P-WAY-2  | `Livrer puis surveiller.`                             | §1 l.40                   |
| P-WAY-3  | `Une seule tête pour le front, le back et le mobile.` | §1 l.40                   |
| P-WAY-4  | `Expliquer simplement.`                               | §1 l.40                   |

### Facts (description list)

| ID        | Term (`dt`, text, not HUD) | Value (`dd`)                                                                                                              | Source  |
| --------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------- |
| P-F-BASE  | `Base`                     | `Bordeaux (Cenon), France`                                                                                                | §1 l.30 |
| P-F-LANG  | `Langues`                  | `Français natif, anglais professionnel`                                                                                   | §1 l.30 |
| P-F-EDU   | `Formation`                | `Licence pro TLWTM, Université de Poitiers (2019-2020)` and `BTS SIO (2017-2019)`                                         | §1 l.38 |
| P-F-STACK | `Stack`                    | `React / React Native / TypeScript / JavaScript / Node.js / PHP / Symfony / MySQL / Redis / Java Android / Datadog / Git` | §1 l.39 |

---

## 5. (removed in v2)

The pillars section and its texts (R-\*) are removed. Where each pillar is now shown: Engineering in the career log (§4), agentic AI in the project demo (§6), art direction in the colophon (§8). The sentence of R-3 on art direction moves to K-INTRO.

---

## 6. Projects (`#projets`)

| ID        | Text                                                                                                                                                                                                                                                                                                                                                                  | Source                                                    |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| J-H2      | `Projets`                                                                                                                                                                                                                                                                                                                                                             | UI                                                        |
| J-NAME    | `Coreloom UML` (`h3`)                                                                                                                                                                                                                                                                                                                                                 | README                                                    |
| J-SLOGAN  | `Draw your software architectures in UML, and share them with a link.` (`lang="en"`)                                                                                                                                                                                                                                                                                  | §1 l.48                                                   |
| J-WHAT    | `Coreloom UML est un outil de conception logicielle. On y dessine ses architectures en UML (C4, déploiement, classes, séquence, états, entité-relation, cas d'usage, activité, composants, paquets), écrites en Mermaid, PlantUML ou JSON et rendues en direct, puis on les partage par un lien : privé, public, ou protégé par un code.`                             | §1 l.44                                                   |
| J-AGENT   | `La partie IA agentique : un assistant d'espace de travail qui tourne sur le modèle de l'utilisateur. Il lit les vues d'une architecture et propose des modifications sous forme de diffs à accepter, refuser ou annuler. En mode auto, il propose des actions sur les projets, toujours mises en attente et appliquées seulement quand le propriétaire les accepte.` | §1 l.45 (first three sentences)                           |
| J-AGENT-2 | `Il peut aussi lancer une recherche web, résumer des fichiers joints, lire, dans un bac à sable, le dépôt GitHub suivi par un projet, et générer des conventions d'agents pour plusieurs outils de développement.`                                                                                                                                                    | §1 l.45 (the list of named third-party tools is left out) |
| J-STATUS  | `Le projet est en cours : plusieurs fonctions de l'assistant sont derrière des feature flags désactivés par défaut.`                                                                                                                                                                                                                                                  | §1 l.49                                                   |
| J-STACK   | `AdonisJS v7 / React 19 / TypeScript strict / pnpm / Turborepo`                                                                                                                                                                                                                                                                                                       | §1 l.47                                                   |
| J-MONO    | `Monorepo : une API, une application web et un CLI.`                                                                                                                                                                                                                                                                                                                  | §1 l.47                                                   |
| J-META    | `Open source, licence MIT.` (text, not HUD)                                                                                                                                                                                                                                                                                                                           | §1 l.42                                                   |
| J-CTA     | Visible `Voir le dépôt`; `aria-label="Voir le dépôt Coreloom UML sur GitHub"`; `href="https://github.com/Eldenn/coreloom-uml"`                                                                                                                                                                                                                                        | §1 l.42                                                   |

### 6.1 Coreloom UI

Source: the README of `Eldenn/coreloom-ui`. The French texts are proposals until Matthieu rereads them.

| ID       | Text                                                                                                                                                                                                                                                                                      | Source |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| U-NAME   | `Coreloom UI` (`h3`)                                                                                                                                                                                                                                                                      | README |
| U-SLOGAN | `React components and blocks on shadcn/ui, in the Coreloom look.` (`lang="en"`)                                                                                                                                                                                                           | README |
| U-WHAT   | `Coreloom UI est une bibliothèque de composants et de blocs React, construits sur shadcn/ui, Radix et Tailwind CSS v4. Ils s'installent avec la CLI shadcn : le code arrive dans le projet et lui appartient.`                                                                            | README |
| U-SCOPE  | `Elle couvre les formulaires, les tableaux, les graphiques, les éditeurs de code et de texte, les diagrammes UML, et les pièces d'une interface d'IA : saisie de prompt, appels d'outils, plans d'agents. Des blocs assemblent des écrans entiers, et un starter les relie sans backend.` | README |
| U-STACK  | `React / TypeScript / shadcn/ui / Radix / Tailwind CSS v4`                                                                                                                                                                                                                                | README |
| U-META   | `Open source, licence MIT.`                                                                                                                                                                                                                                                               | README |
| U-CTA    | Visible `Voir le dépôt`; `aria-label="Voir le dépôt Coreloom UI sur GitHub"`; `href="https://github.com/Eldenn/coreloom-ui"`                                                                                                                                                              | UI     |

Captures (`spec.md` §2.7.2), taken from the public Storybook on 2026-11-30:

| ID          | Name (`lang="en"`) | `alt`                                                                                                                     | Story                                     |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| U-CAP-LABEL | —                  | `aria-label="Captures du Storybook de Coreloom UI"` on the list                                                           | —                                         |
| U-CAP-1     | `Dashboard`        | `Bloc tableau de bord : quatre indicateurs, la courbe des déploiements par jour et l'activité récente.`                   | `blocks-dashboard--overview`              |
| U-CAP-2     | `Chat`             | `Bloc de conversation avec une IA : un appel d'outil attend l'accord de l'utilisateur, au-dessus de la saisie du prompt.` | `blocks-ai-chat--conversation-story`      |
| U-CAP-3     | `Diagram editor`   | `Éditeur de diagrammes : le code Mermaid à gauche, le diagramme de classes à droite.`                                     | `blocks-diagrams-diagram-editor--default` |

Each links to `https://eldenn.github.io/coreloom-ui/storybook/?path=/story/<story>`. Source: Matthieu (2026-11-30, the Storybook as the illustration of Coreloom UI); the choice of the three stories is a proposal.

### 6.2 Duelheim

Source: the game's site, `https://duelheim.io/`, read on 2026-12-03; the stack is read from the game's repository. The French texts are proposals until Matthieu rereads them.

| ID       | Text                                                                                                                                                                                                                                                                                                        | Source     |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| D-NAME   | `Duelheim` (`h3`)                                                                                                                                                                                                                                                                                           | site       |
| D-SLOGAN | `La demeure du duel tactique`                                                                                                                                                                                                                                                                               | site       |
| D-WHAT   | `Duelheim est un jeu de duels tactiques au tour par tour, sur une grille isométrique. Les parties durent quelques minutes : chaque tour est limité dans le temps et, avant de lancer un sort, le jeu montre son résultat (dégâts, combo, points de vie restants).`                                          | site       |
| D-PLAY   | `Huit classes aux styles opposés ont chacune leurs sorts et un coup spécial à charger en combat. Un sort pose un état sur la cible, un autre en tire profit : ce sont les combos. Treize arènes changent le plan de jeu : la hauteur allonge les sorts, obstacles et falaises font mal à qui y est poussé.` | site       |
| D-WHERE  | `On y joue seul contre le bot ou en ligne contre d'autres joueurs, sur Android ou dans le navigateur.`                                                                                                                                                                                                      | site       |
| D-STATUS | `Le jeu est en développement : l'équilibrage et le contenu évoluent à chaque version.`                                                                                                                                                                                                                      | site       |
| D-STACK  | `TypeScript / Phaser / Colyseus / Capacitor / AdonisJS / PostgreSQL`                                                                                                                                                                                                                                        | repository |
| D-META   | `Android 7.0 ou plus récent (APK), ou dans le navigateur.`                                                                                                                                                                                                                                                  | site       |
| D-CTA    | Visible `Voir le site`; `aria-label="Voir le site de Duelheim"`; `href="https://duelheim.io/"` (the repository is private)                                                                                                                                                                                  | UI         |

Captures (`spec.md` §2.7.2), the site's own screenshots, copied on 2026-12-03; the names are French, so they carry no `lang`:

| ID          | Name              | `alt`                                                                                                                  | File                |
| ----------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------- |
| D-CAP-LABEL | —                 | `aria-label="Captures de Duelheim en combat"` on the list                                                              | —                   |
| D-CAP-1     | `Aperçu de combo` | `Combat en jeu : l'Élémentaliste vise un Gardien avec Boule de feu ; l'aperçu annonce 20 dégâts, combo, PV 130 → 110.` | `apercu-combo.webp` |
| D-CAP-2     | `Ruée`            | `Ruée du Brutalisateur : il fonce au contact et fragilise sa cible.`                                                   | `ruee.webp`         |
| D-CAP-3     | `Cataclysme`      | `Coup spécial de l'Élémentaliste : Cataclysme.`                                                                        | `cataclysme.webp`   |

Each links to the game in the browser, `https://play.duelheim.io/`. The choice of the three screenshots is a proposal.

No eyebrow (v1 J-EYEBROW `03 // PROJET PHARE // EN COURS` is removed; "en cours" is in J-STATUS). No user count, no star count, no download count, no "production-ready", no mention of the project it derives from (§1 l.49, l.51).

### Demo panel (`spec.md` §2.7.1)

| ID                | Text                                                                    | Source                                                                          |
| ----------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| J-PRINCIPLE-H3    | `L'IA propose, l'humain valide.` (the panel's `h3`, names the group)    | §1 l.46                                                                         |
| J-PRINCIPLE       | `Rien n'est appliqué sans accord.`                                      | §1 l.46                                                                         |
| J-DEMO-NOTE       | `Simulation : aucun modèle n'est appelé, la vue est un exemple fictif.` | UI (honesty: §1 l.22 "pas des démos", §2 l.94)                                  |
| J-DEMO-PROPOSAL   | `L'assistant propose d'ajouter une classe Paiement liée à Commande.`    | Mechanism §1 l.45 ("propose des modifications sous forme de diffs"); example UI |
| J-DEMO-VIEW       | `Vue d'exemple : un diagramme de classes en Mermaid.`                   | Class diagrams and Mermaid §1 l.44; example UI                                  |
| J-DEMO-ADDED-SR   | `Lignes proposées :` (visually hidden, before the proposed lines)       | UI                                                                              |
| J-DEMO-B-ACCEPT   | `Accepter`                                                              | §1 l.45; README l.63 ("accept")                                                 |
| J-DEMO-B-REJECT   | `Refuser`                                                               | §1 l.45; README l.63 ("reject")                                                 |
| J-DEMO-B-UNDO     | `Annuler` (shown only after Accepter)                                   | §1 l.45; README l.63-64 ("undo")                                                |
| J-DEMO-B-RESET    | `Revoir la proposition`                                                 | UI                                                                              |
| J-DEMO-S-PENDING  | `Diff en attente de votre décision.` (prerendered in the status region) | UI; principle §1 l.46                                                           |
| J-DEMO-S-ACCEPTED | `Diff accepté : la classe Paiement est ajoutée à la vue.`               | UI                                                                              |
| J-DEMO-S-REJECTED | `Diff refusé : la vue n'a pas changé.`                                  | UI                                                                              |
| J-DEMO-S-UNDONE   | `Diff annulé : la vue revient à son état d'avant.`                      | UI; README l.63-64 ("undo")                                                     |

### Demo view (code, not translated; fictional example, `white-space: pre`)

| ID             | Line                      | Part                             |
| -------------- | ------------------------- | -------------------------------- |
| J-DEMO-CODE-1  | `classDiagram`            | view                             |
| J-DEMO-CODE-2  | `  Client --> Commande`   | view                             |
| J-DEMO-CODE-3  | `  class Commande {`      | view                             |
| J-DEMO-CODE-4  | `    +date`               | view                             |
| J-DEMO-CODE-5  | `    +total`              | view                             |
| J-DEMO-CODE-6  | `  }`                     | view                             |
| J-DEMO-CODE-7  | `  Commande --> Paiement` | proposed (pending: prefixed `+`) |
| J-DEMO-CODE-8  | `  class Paiement {`      | proposed                         |
| J-DEMO-CODE-9  | `    +montant`            | proposed                         |
| J-DEMO-CODE-10 | `  }`                     | proposed                         |

Sketch labels (SVG, `aria-hidden`): `Client`, `Commande`, `Paiement` (same identifiers as the code).

The example names (Client, Commande, Paiement) are invented on purpose and said to be fictional (J-DEMO-NOTE): they describe no project of Matthieu's and no screen of the real product.

---

## 7. Contact (`#contact`)

| ID           | Text                                                                                                                                       | Source                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| C-H2         | `Contact`                                                                                                                                  | UI                                              |
| C-STATUS     | `Ouvert aux postes et aux missions freelance : software engineer, spécialiste IA agentique, lead tech` (exact wording, no added full stop) | §1 l.55                                         |
| C-LIST-LABEL | `aria-label="Coordonnées"` on the list                                                                                                     | UI                                              |
| C-MAIL       | Name `E-mail`, address `matthieu.chanewenc@gmail.com`, `href="mailto:matthieu.chanewenc@gmail.com"`, `rel="me"`, first of the list         | Matthieu (2026-11-30), who agreed to publish it |
| C-LI         | Name `LinkedIn`, address `linkedin.com/in/matthieu-chane-wen-ching`, `href="https://linkedin.com/in/matthieu-chane-wen-ching"`, `rel="me"` | §1 l.74                                         |
| C-GH         | Name `GitHub`, address `github.com/Eldenn`, `href="https://github.com/Eldenn"`, `rel="me"`                                                 | §1 l.74                                         |
| C-X          | Name `X`, address `@matthieu_chane`, `href="https://x.com/matthieu_chane"`, `rel="me"`                                                     | §1 l.74 (handle to quote on X and Instagram)    |
| C-IG         | Name `Instagram`, address `@matthieu_chane`, `href="https://instagram.com/matthieu_chane"`, `rel="me"`                                     | §1 l.74                                         |

No phone number (§1 l.76). The e-mail address is published with Matthieu's agreement (2026-11-30).

---

## 8. Colophon (`#colophon`)

| ID              | Text                                                                                                                                                                                                                                        | Source                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| K-H2            | `Colophon`                                                                                                                                                                                                                                  | UI                                                                                                     |
| K-LEAD          | `Comment ce site est fait.`                                                                                                                                                                                                                 | UI                                                                                                     |
| K-INTRO         | `La direction artistique n'est pas un métier séparé : c'est ma manière de faire le reste.`                                                                                                                                                  | §1 l.57, switched to the first person (§2 l.92); to validate by Matthieu                               |
| K-T-FONTS       | `Polices` (`dt`)                                                                                                                                                                                                                            | UI                                                                                                     |
| K-FONTS-LEAD    | `Trois polices libres, aucune autre.`                                                                                                                                                                                                       | §4 l.160, l.185                                                                                        |
| K-FONT-1        | `Big Shoulders Display` (set in Big Shoulders Display 800) then ` : les titres.`                                                                                                                                                            | §4 l.176 to l.178                                                                                      |
| K-FONT-2        | `Chakra Petch` (set in Chakra Petch 600) then ` : le texte courant.`                                                                                                                                                                        | §4 l.179                                                                                               |
| K-FONT-3        | `JetBrains Mono` (set in JetBrains Mono) then ` : le code, les dates et les valeurs de build.`                                                                                                                                              | §4 l.180, l.181; dates and build values `spec.md` §2.5, §4.7                                           |
| K-T-COLOURS     | `Couleurs` (`dt`)                                                                                                                                                                                                                           | UI                                                                                                     |
| K-COLOURS-LEAD  | `Dix couleurs, pas une de plus.`                                                                                                                                                                                                            | §3 l.108 ("pas une de plus"); count of the list l.113 to l.126 (BRAND says "Onze", lists ten: see §10) |
| K-C-1 to K-C-10 | Name and hex, in this order: `Signal` `#F7E600`, `Cyan` `#19E3E6`, `Magenta` `#FF2E9E`, `Nuit` `#06121A`, `Pétrole` `#0B1A22`, `Pétrole clair` `#11262F`, `Pétrole trait` `#1E3945`, `Os` `#E9EEF0`, `Platine` `#C5CDD1`, `Acier` `#7E96A3` | §3 l.113 to l.126 (names from the token names, accents restored)                                       |
| K-T-MOTION      | `Mouvement` (`dt`)                                                                                                                                                                                                                          | UI                                                                                                     |
| K-MOTION        | `Le mouvement rejoue la fabrication de la marque : les stries se calent, le coin se coupe, les titres s'impriment. Tout s'arrête si votre système demande moins d'animations. Aucun effet ne clignote plus de trois fois par seconde.`      | UI: describes `motion.md` §0, §6, §8 (true by construction); to validate by Matthieu                   |
| K-T-MOTIFS      | `Motifs` (`dt`)                                                                                                                                                                                                                             | UI                                                                                                     |
| K-MOTIFS-LEAD   | `Deux motifs au plus par section, en plus du logo :`                                                                                                                                                                                        | §7 l.245                                                                                               |
| K-M-1           | `Navigation : aucun.`                                                                                                                                                                                                                       | `spec.md` §2.1                                                                                         |
| K-M-2           | `Haut de page : stries sur jaune, étiquettes HUD.`                                                                                                                                                                                          | `spec.md` §2.1                                                                                         |
| K-M-3           | `Parcours : aucun.`                                                                                                                                                                                                                         | `spec.md` §2.1                                                                                         |
| K-M-4           | `Projets : coin coupé.`                                                                                                                                                                                                                     | `spec.md` §2.1                                                                                         |
| K-M-5           | `Contact : stries sur pétrole, ligne magenta.`                                                                                                                                                                                              | `spec.md` §2.1                                                                                         |
| K-M-6           | `Colophon : aucun.`                                                                                                                                                                                                                         | `spec.md` §2.1                                                                                         |
| K-M-7           | `Pied de page : étiquettes HUD.`                                                                                                                                                                                                            | `spec.md` §2.1                                                                                         |
| K-T-STREAKS     | `Stries` (`dt`; the whole row exists only with commit data)                                                                                                                                                                                 | UI                                                                                                     |
| K-STREAKS       | `Les stries du haut de page sont les {n} derniers commits de ce dépôt, le plus récent à gauche : un groupe de traits par commit, d'autant plus espacé que le commit a changé de lignes.`                                                    | Build (`n` = number of commits drawn, 9 to 24, `motion.md` §2); UI                                     |
| K-STREAK-COMMIT | `{hash7} {n} lignes` (`ligne` under 2), one item per commit drawn, newest first; the list exists only when the build names the commits                                                                                                      | Build; UI                                                                                              |

The colophon makes no claim about Matthieu beyond K-INTRO (BRAND §1 l.57). Every other sentence describes this page and is true by construction; if the page changes, the sentence changes with it.

---

## 9. Footer

| ID      | Text                                                                                                              | Source                                  |
| ------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| F-LOGO  | `logotype-horizontal-petrole.svg`, `alt="Matthieu Chane"`                                                         | §1 l.29, §5 l.203                       |
| F-COPY  | `© {année du build} Matthieu Chane`                                                                               | Name §1 l.29; year = build year (build) |
| F-TAG   | `Software with taste.` (`lang="en"`, text with its full stop, not a HUD label)                                    | §1 l.72 (full stop in a text)           |
| F-BUILD | `VERSION {version} // COMMIT {hash7} // BUILD {AAAA-MM-JJ}`                                                       | Build (§2 l.95)                         |
| F-SRC   | `Code source : github.com/Eldenn/matthieu-chane-website`, link `https://github.com/Eldenn/matthieu-chane-website` | The repository is public                |
| F-LEGAL | `Mentions légales` (editor and host)                                                                              | `[à compléter]`: see open questions     |

---

## 10. Accessible names and hidden texts (summary)

| Element                                                                                 | French text                                                                     |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Skip link                                                                               | `Aller au contenu`                                                              |
| `<nav>`                                                                                 | `aria-label="Navigation principale"`                                            |
| Hero `h1` image                                                                         | `alt="Matthieu Chane"`                                                          |
| Project button                                                                          | `aria-label="Voir le dépôt Coreloom UML sur GitHub"`                            |
| Demo group                                                                              | `role="group"`, `aria-labelledby` → J-PRINCIPLE-H3                              |
| Demo status                                                                             | `role="status"`, holds J-DEMO-S-\* (visible), prerendered with J-DEMO-S-PENDING |
| Demo proposed lines                                                                     | visually hidden J-DEMO-ADDED-SR before them; the `+` signs are `aria-hidden`    |
| Demo buttons                                                                            | their visible text (J-DEMO-B-\*), no `aria-label`                               |
| Contact list                                                                            | `aria-label="Réseaux"`                                                          |
| Footer logo                                                                             | `alt="Matthieu Chane"`                                                          |
| Sections                                                                                | `aria-labelledby` → their `h2` (no extra label)                                 |
| Streaks, scan gap, rule, career year ticks, caret, arrows, demo sketch, colour swatches | `aria-hidden="true"`, no text                                                   |
| Boot screen B1 (§3.1)                                                                   | `aria-hidden="true"` and `inert`; no live region, no announcement, no button    |

---

## 11. Fields `[à compléter]` and questions for Matthieu

1. **Site URL**: canonical, `og:url` (M-OG-URL, M-CANONICAL). BRAND §15 l.419.
2. **Open Graph image** (1200 × 630) and its alt text (M-OG-IMAGE, M-OG-IMAGE-ALT). No file of this size in the kit.
3. **Legal notice** (F-LEGAL): a public French site published by a freelancer usually needs a legal notice (editor, host). Host unknown, no deployment yet; whether to show it, and what Matthieu wants to publish there, is his call (BRAND §1 l.76 forbids publishing his e-mail or address without his agreement).
4. ~~Six outcomes~~ Provided on 2026-11-30 (§4).
5. **To validate**: K-INTRO (his sentence on art direction in the first person) and K-MOTION (the motion sentence of the colophon).
6. **To confirm** (non-blocking): "Annuler" undoes an accepted diff (README l.63-64), which is how the demo works.
7. **To correct in BRAND**: §3 l.108 says "Onze couleurs" and lists ten. The page says "Dix couleurs" (K-COLOURS-LEAD) until Matthieu names an eleventh colour or corrects BRAND.

Everything else on the page is either sourced in BRAND, in the Coreloom UML README, an interface label, or computed at build time.
