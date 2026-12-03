# Desktop copy

Every visible or spoken text of the desktop, as in `src/content/fr.ts` (`os`). Source "UI": an interface label written for this page. All of them are **proposals until Matthieu rereads them**. The windows' contents are the home page's texts (`docs/design/home/copy.md`) and are not repeated here.

| ID            | Text                                                                                                                      | Where                                                                             | Source |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------ |
| O-ICONS       | `Applications du bureau`                                                                                                  | icons `<nav>` (`aria-label`)                                                      | UI     |
| O-APP-1       | `CV` (icon, menu) · `01 CV` (window, task)                                                                                | app `cv`                                                                          | UI     |
| O-APP-2       | `Skills` · `02 Skills`                                                                                                    | app `skills`                                                                      | UI     |
| O-APP-3       | `Projets` · `03 Projets`                                                                                                  | app `projet`                                                                      | UI     |
| O-APP-4       | `Contact` · `04 Contact`                                                                                                  | app `contact`                                                                     | UI     |
| O-SITE        | `Site`                                                                                                                    | icon, launcher item, window title of the site                                     | UI     |
| O-W-MIN       | `Réduire {title}`                                                                                                         | window control (`aria-label`)                                                     | UI     |
| O-W-MAX       | `Agrandir {title}`                                                                                                        | window control (`aria-label`)                                                     | UI     |
| O-W-RESTORE   | `Restaurer {title}`                                                                                                       | the same control while maximised                                                  | UI     |
| O-W-CLOSE     | `Fermer {title}`                                                                                                          | window control (`aria-label`)                                                     | UI     |
| O-W-BAR       | `{title} : flèches pour déplacer, Maj + flèches pour redimensionner`                                                      | title bar (`aria-label`)                                                          | UI     |
| O-T-LABEL     | `Barre des tâches`                                                                                                        | taskbar `<nav>` (`aria-label`)                                                    | UI     |
| O-P-SLOT      | `CRT-{rank}`                                                                                                              | Projets: a cartridge's code, `{rank}` its place in `projects.items` on two digits | UI     |
| O-P-READER    | `Lecteur`                                                                                                                 | Projets: the reader's status bar                                                  | UI     |
| O-P-LOADING   | `Chargement {name}`                                                                                                       | the same, `{name}` the loaded project                                             | UI     |
| O-P-OK        | `OK`                                                                                                                      | the same, once loaded                                                             | UI     |
| O-CV-PORTRAIT | `Portrait de Matthieu Chane, imprimé en sérigraphie sur fond jaune : cheveux longs, lunettes rondes, moustache en crocs.` | CV: the portrait on the sheet (`alt`)                                             | UI     |
| O-T-LAUNCHER  | `Applications`                                                                                                            | launcher button (`aria-label`)                                                    | UI     |

`{title}` is the app's title without its rank (`Fermer CV`). The rank in `01 CV` is the app's place in `os.apps`, on two digits, as the boot's windows are named. Labels are set in capitals by CSS; the text itself is in sentence case.

## Skills

The groups and skills of the Skills app (`skills` in `src/content/fr.ts`). Source: Matthieu's CV (2026-12), whose group names and practices are in English; the French below is a translation, a proposal until he rereads it. Product names are kept as they are.

| ID     | Group            | Skills                                                                                                                                        |
| ------ | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| O-SK-1 | `Back-end`       | `Node.js` · `TypeScript` · `JavaScript` · `NestJS` · `AdonisJS` · `API REST` · `Conception d'API` · `Zod` · `MikroORM`                        |
| O-SK-2 | `Front-end`      | `React` · `Next.js` · `React Native` · `Vite` · `TanStack` · `shadcn/ui`                                                                      |
| O-SK-3 | `Data`           | `PostgreSQL` · `Redis` · `MongoDB` · `MySQL`                                                                                                  |
| O-SK-4 | `Cloud & DevOps` | `Docker` · `Kubernetes` · `Terraform` · `Infrastructure as Code` · `CI/CD` · `Datadog` · `Linux`                                              |
| O-SK-5 | `IA`             | `Claude Code` · `Assistants de code IA` · `Agents IA` · `LLM`                                                                                 |
| O-SK-6 | `Pratiques`      | `Architecture logicielle` · `Revue de code` · `Tests unitaires et d'intégration` · `Dette technique` · `Mentorat` · `Pair programming` · `XP` |
| O-SK-7 | `Aussi pratiqué` | `PHP` · `Symfony` · `Strapi` · `Sass` · `Socket.io` · `Java / Android` · `jQuery` · `UML` · `Merise`                                          |

The taskbar's values are the home page's HUD texts (`H-HUD-*`): `VERSION x.y.z // BORDEAUX HH:MM`, and `BORDEAUX · EUROPE/PARIS` while the clock does not run.
