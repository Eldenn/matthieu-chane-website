# Homepage copy deck (French)

Every visible text of the page, with its source. Source format: `§section l.line` in `BRAND.md` v1.7 (the brand reference file of the brand kit). "UI" means an interface label that states no fact about Matthieu (navigation, buttons, accessible names). "Build" means a value computed at build time or at runtime, never typed by hand.

Voice (§2 l.80 to l.95): first person singular, no "nous", short sentences, no exclamation mark, no emoji, no game slang, no superlative. Where BRAND writes in the third person ("il conçoit"), the copy switches to the first person without changing the content (§2 l.92).

Content lives in `src/content/fr.ts` (typed by a shared interface, so an English file can be added later). The IDs below can be used as keys.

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

| ID      | Text                                                                                                                           | Source                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| N-LABEL | `aria-label="Navigation principale"`                                                                                           | UI                          |
| N-HOME  | `aria-label="Matthieu Chane, haut de page"` (monogram link, the `<img>` has `alt=""`)                                          | Brand name §1 l.29          |
| N-1     | `Parcours` → `#parcours`                                                                                                       | UI                          |
| N-2     | `Piliers` → `#piliers`                                                                                                         | UI; "Trois piliers" §1 l.17 |
| N-3     | `Projet` → `#projet`                                                                                                           | UI                          |
| N-4     | `Contact` → `#contact`                                                                                                         | UI                          |
| N-PAUSE | Accessible name `Pause des animations`; visible `PAUSE DES ANIMATIONS` (≥ 600px) or `PAUSE` (< 600px); state by `aria-pressed` | UI (WCAG 2.2.2)             |

---

## 3. Hero (Signal mode)

| ID           | Text                                                                                                                            | Source                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| H-ROLE       | `LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI` (`lang="en"`, separator `·` on yellow)                                             | HUD example §7 l.275; descriptive line §1 l.72; separator on yellow §7 l.275  |
| H-H1         | Image `alt="Matthieu Chane"` (the `h1`)                                                                                         | Brand name §1 l.29; logotype §5 l.193                                         |
| H-TAG        | `Software with taste.` (`lang="en"`, with the full stop, never translated)                                                      | §1 l.72                                                                       |
| H-POS        | `Je conçois des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle.` | §1 l.13, switched to the first person (§2 l.92)                               |
| H-CTA        | `Voir le projet` → `#projet`                                                                                                    | UI                                                                            |
| H-HUD-STATUS | `STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE`                                                                          | Official status §1 l.55, its first words unchanged; the full line is C-STATUS |
| H-HUD-BUILD  | `VERSION {version} · COMMIT {hash7} · BUILD {AAAA-MM-JJ}`                                                                       | Build (true values, §2 l.95, §7 l.275). A missing value removes its segment.  |
| H-HUD-CLOCK  | Running: `BORDEAUX {HH:MM}` (Europe/Paris time). Static (no JS, paused, reduced motion): `BORDEAUX · EUROPE/PARIS`              | Bordeaux §1 l.30; time computed at runtime                                    |

---

## 4. Career (`#parcours`)

| ID        | Text                                                              | Source                               |
| --------- | ----------------------------------------------------------------- | ------------------------------------ |
| P-EYEBROW | `01 // DEPUIS 2019`                                               | Earliest position, June 2019 §1 l.37 |
| P-H2      | `Parcours`                                                        | UI                                   |
| P-INTRO   | `J'ai plus de 7 ans d'expérience en développement web et mobile.` | §1 l.31                              |

### Log (ordered list, most recent start first)

| ID  | Dates (displayed / `datetime`)                  | Title (`h3`)                         | Organisation line                    | Details                                                                                                                                                                                                                                          | Source  |
| --- | ----------------------------------------------- | ------------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| P-1 | `Avr. 2024 — aujourd'hui` / `2024-04`           | `Lead Tech` (`lang="en"`)            | `Neat Protect, insurtech, Bordeaux`  | List: `Direction technique de la plateforme` · `Architecture` · `Revue de code` · `Standards de livraison` · `Monitoring et réponse aux incidents avec Datadog` · `DevOps et automatisation des mises en production` · `Encadrement de l'équipe` | §1 l.32 |
| P-2 | `Avr. 2023 — avr. 2024` / `2023-04`, `2024-04`  | `Fullstack Developer` (`lang="en"`)  | `Neat Protect`                       | none                                                                                                                                                                                                                                             | §1 l.33 |
| P-3 | `Mars 2023 — mai 2025` / `2023-03`, `2025-05`   | `Mentor`                             | `OpenClassrooms`                     | `Accompagnement d'étudiants en développement web.`                                                                                                                                                                                               | §1 l.35 |
| P-4 | `Juil. 2021 — avr. 2023` / `2021-07`, `2023-04` | `Full Stack Developer` (`lang="en"`) | `Dotmind, agence digitale, Bordeaux` | none                                                                                                                                                                                                                                             | §1 l.36 |
| P-5 | `Sept. 2020 — aujourd'hui` / `2020-09`          | `Développeur freelance`              | `Clients directs`                    | `Applications web et mobiles, du cadrage à la livraison.`                                                                                                                                                                                        | §1 l.34 |
| P-6 | `Juin 2019 — sept. 2020` / `2019-06`, `2020-09` | `Analyste programmeur`               | `CRITT Informatique`                 | none                                                                                                                                                                                                                                             | §1 l.37 |

Note: the two job titles keep BRAND's spellings ("Fullstack Developer" at Neat Protect, "Full Stack Developer" at Dotmind).

### Way of working

| ID       | Text                                                  | Source                    |
| -------- | ----------------------------------------------------- | ------------------------- |
| P-WAY-H3 | `Ma façon de travailler`                              | §1 l.40                   |
| P-WAY-1  | `Le besoin d'abord.`                                  | §1 l.40 ("dans ses mots") |
| P-WAY-2  | `Livrer puis surveiller.`                             | §1 l.40                   |
| P-WAY-3  | `Une seule tête pour le front, le back et le mobile.` | §1 l.40                   |
| P-WAY-4  | `Expliquer simplement.`                               | §1 l.40                   |

### Facts (description list)

| ID        | Term (`dt`, HUD) | Value (`dd`)                                                                                                              | Source  |
| --------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------- | ------- |
| P-F-BASE  | `BASE`           | `Bordeaux (Cenon), France`                                                                                                | §1 l.30 |
| P-F-LANG  | `LANGUES`        | `Français natif, anglais professionnel`                                                                                   | §1 l.30 |
| P-F-EDU   | `FORMATION`      | `Licence pro TLWTM, Université de Poitiers (2019-2020)` and `BTS SIO (2017-2019)`                                         | §1 l.38 |
| P-F-STACK | `STACK`          | `React / React Native / TypeScript / JavaScript / Node.js / PHP / Symfony / MySQL / Redis / Java Android / Datadog / Git` | §1 l.39 |

---

## 5. Pillars (`#piliers`)

| ID        | Text                                                                                             | Source                                         |
| --------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| R-EYEBROW | `02 // TROIS PILIERS`                                                                            | §1 l.17                                        |
| R-H2      | `Le croisement`                                                                                  | §1 l.15 ("Ce qui le rend rare. Le croisement") |
| R-LEAD    | `Du code solide, des agents IA utiles, et une signature visuelle.`                               | §1 l.15                                        |
| R-OSS     | `L'open source est la preuve transversale : c'est là que les trois piliers se voient en public.` | §1 l.25                                        |

### Cards

| ID  | Label (HUD) | `h3`                        | Text                                                                                                                                  | Proof                                 | Source                                                                                         |
| --- | ----------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| R-1 | `PILIER 01` | `Engineering` (`lang="en"`) | `Je construis des logiciels fiables et je sais mener une équipe technique.`                                                           | Link `Voir le parcours` → `#parcours` | §1 l.21 (proof: projects, architecture, lead role)                                             |
| R-2 | `PILIER 02` | `IA agentique`              | `Je conçois des agents et des workflows IA utiles, pas des démos.`                                                                    | Link `Voir Coreloom UML` → `#projet`  | §1 l.22; Coreloom UML is the main proof of this pillar §1 l.42                                 |
| R-3 | `PILIER 03` | `Direction artistique`      | `Ce que je livre a une signature visuelle reconnaissable.` then `Ce n'est pas un métier séparé : c'est ma manière de faire le reste.` | HUD `PREUVE // CE SITE`               | §1 l.23 (proof: the branding, the site); §1 l.57 (never a separate job, "sa manière de faire") |

---

## 6. Featured project (`#projet`)

| ID             | Text                                                                                                                                                                                                                                                                                                                                                                  | Source                                                    |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| J-EYEBROW      | `03 // PROJET PHARE // EN COURS`                                                                                                                                                                                                                                                                                                                                      | "Projet phare" §1 l.42; in progress §1 l.42, l.49         |
| J-H2           | `Coreloom UML`                                                                                                                                                                                                                                                                                                                                                        | §1 l.42                                                   |
| J-SLOGAN       | `Draw your software architectures in UML, and share them with a link.` (`lang="en"`)                                                                                                                                                                                                                                                                                  | §1 l.48                                                   |
| J-WHAT         | `Coreloom UML est un outil de conception logicielle. On y dessine ses architectures en UML (C4, déploiement, classes, séquence, états, entité-relation, cas d'usage, activité, composants, paquets), écrites en Mermaid, PlantUML ou JSON et rendues en direct, puis on les partage par un lien : privé, public, ou protégé par un code.`                             | §1 l.44                                                   |
| J-AGENT        | `La partie IA agentique : un assistant d'espace de travail qui tourne sur le modèle de l'utilisateur. Il lit les vues d'une architecture et propose des modifications sous forme de diffs à accepter, refuser ou annuler. En mode auto, il propose des actions sur les projets, toujours mises en attente et appliquées seulement quand le propriétaire les accepte.` | §1 l.45 (first three sentences)                           |
| J-AGENT-2      | `Il peut aussi lancer une recherche web, résumer des fichiers joints, lire, dans un bac à sable, le dépôt GitHub suivi par un projet, et générer des conventions d'agents pour plusieurs outils de développement.`                                                                                                                                                    | §1 l.45 (the list of named third-party tools is left out) |
| J-PRINCIPLE-H3 | `L'IA propose, l'humain valide.`                                                                                                                                                                                                                                                                                                                                      | §1 l.46                                                   |
| J-PRINCIPLE    | `Rien n'est appliqué sans accord.`                                                                                                                                                                                                                                                                                                                                    | §1 l.46                                                   |
| J-STATUS       | `Le projet est en cours : plusieurs fonctions de l'assistant sont derrière des feature flags désactivés par défaut.`                                                                                                                                                                                                                                                  | §1 l.49                                                   |
| J-STACK        | `AdonisJS v7 / React 19 / TypeScript strict / pnpm / Turborepo`                                                                                                                                                                                                                                                                                                       | §1 l.47                                                   |
| J-MONO         | `Monorepo : une API, une application web et un CLI.`                                                                                                                                                                                                                                                                                                                  | §1 l.47                                                   |
| J-META         | `LICENCE MIT // OPEN SOURCE`                                                                                                                                                                                                                                                                                                                                          | §1 l.42                                                   |
| J-CTA          | Visible `Voir le dépôt`; `aria-label="Voir le dépôt Coreloom UML sur GitHub"`; `href="https://github.com/Eldenn/coreloom-uml"`                                                                                                                                                                                                                                        | §1 l.42                                                   |

No user count, no star count, no download count, no "production-ready", no other project, no mention of the project it derives from (§1 l.49, l.51).

### Diagram (SVG, `role="img"`, labelled by its caption)

| ID            | Text                                                                                                                                                       | Source                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| J-FIG-CAPTION | `Diagramme de séquence : l'assistant lit les vues et propose un diff ; le propriétaire l'accepte, le refuse ou l'annule. Rien n'est appliqué sans accord.` | §1 l.45, l.46                           |
| J-FIG-L1      | `Assistant`                                                                                                                                                | §1 l.45                                 |
| J-FIG-L2      | `Vues`                                                                                                                                                     | §1 l.45 ("les vues d'une architecture") |
| J-FIG-L3      | `Propriétaire`                                                                                                                                             | §1 l.45                                 |
| J-FIG-M1      | `lit les vues`                                                                                                                                             | §1 l.45                                 |
| J-FIG-M2      | `propose un diff`                                                                                                                                          | §1 l.45                                 |
| J-FIG-B1      | `Accepter`                                                                                                                                                 | §1 l.45                                 |
| J-FIG-B2      | `Refuser`                                                                                                                                                  | §1 l.45                                 |
| J-FIG-B3      | `Annuler`                                                                                                                                                  | §1 l.45                                 |
| J-FIG-NOTE    | `Rien n'est appliqué sans accord.`                                                                                                                         | §1 l.46                                 |

---

## 7. Contact (`#contact`)

| ID           | Text                                                                                                                                       | Source                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| C-H2         | `Contact`                                                                                                                                  | UI                                           |
| C-STATUS     | `Ouvert aux postes et aux missions freelance : software engineer, spécialiste IA agentique, lead tech` (exact wording, no added full stop) | §1 l.55                                      |
| C-LIST-LABEL | `aria-label="Réseaux"` on the list                                                                                                         | UI                                           |
| C-LI         | Name `LinkedIn`, address `linkedin.com/in/matthieu-chane-wen-ching`, `href="https://linkedin.com/in/matthieu-chane-wen-ching"`, `rel="me"` | §1 l.74                                      |
| C-GH         | Name `GitHub`, address `github.com/Eldenn`, `href="https://github.com/Eldenn"`, `rel="me"`                                                 | §1 l.74                                      |
| C-X          | Name `X`, address `@matthieu_chane`, `href="https://x.com/matthieu_chane"`, `rel="me"`                                                     | §1 l.74 (handle to quote on X and Instagram) |
| C-IG         | Name `Instagram`, address `@matthieu_chane`, `href="https://instagram.com/matthieu_chane"`, `rel="me"`                                     | §1 l.74                                      |

No e-mail address, no phone number (§1 l.76).

---

## 8. Footer

| ID      | Text                                                                                                              | Source                                  |
| ------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| F-LOGO  | `logotype-horizontal-petrole.svg`, `alt="Matthieu Chane"`                                                         | §1 l.29, §5 l.203                       |
| F-COPY  | `© {année du build} Matthieu Chane`                                                                               | Name §1 l.29; year = build year (build) |
| F-TAG   | `SOFTWARE WITH TASTE` (capital label, no full stop)                                                               | §1 l.72                                 |
| F-BUILD | `VERSION {version} // COMMIT {hash7} // BUILD {AAAA-MM-JJ}`                                                       | Build (§2 l.95)                         |
| F-SRC   | `Code source : github.com/Eldenn/matthieu-chane-website`, link `https://github.com/Eldenn/matthieu-chane-website` | The repository is public                |
| F-LEGAL | `Mentions légales` (editor and host)                                                                              | `[à compléter]`: see open questions     |
| F-PAUSE | same as N-PAUSE                                                                                                   | UI                                      |

---

## 9. Accessible names and hidden texts (summary)

| Element                                                         | French text                                          |
| --------------------------------------------------------------- | ---------------------------------------------------- |
| Skip link                                                       | `Aller au contenu`                                   |
| `<nav>`                                                         | `aria-label="Navigation principale"`                 |
| Monogram link                                                   | `aria-label="Matthieu Chane, haut de page"`          |
| Hero `h1` image                                                 | `alt="Matthieu Chane"`                               |
| Pause control                                                   | name `Pause des animations`, `aria-pressed="true     | false"` |
| Project button                                                  | `aria-label="Voir le dépôt Coreloom UML sur GitHub"` |
| Diagram                                                         | `role="img"` + `aria-labelledby` → J-FIG-CAPTION     |
| Contact list                                                    | `aria-label="Réseaux"`                               |
| Footer logo                                                     | `alt="Matthieu Chane"`                               |
| Sections                                                        | `aria-labelledby` → their `h2` (no extra label)      |
| Streaks, scan gap, rule, career line and markers, caret, arrows | `aria-hidden="true"`, no text                        |

---

## 10. Fields `[à compléter]`

1. **Site URL**: canonical, `og:url` (M-OG-URL, M-CANONICAL). BRAND §15 l.419.
2. **Open Graph image** (1200 × 630) and its alt text (M-OG-IMAGE, M-OG-IMAGE-ALT). No file of this size in the kit.
3. **Legal notice** (F-LEGAL): a public French site published by a freelancer usually needs a legal notice (editor, host). Host unknown, no deployment yet; whether to show it, and what Matthieu wants to publish there, is his call (BRAND §1 l.76 forbids publishing his e-mail or address without his agreement).

Everything else on the page is either sourced in BRAND or computed at build time.
