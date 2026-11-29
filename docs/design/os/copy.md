# Desktop copy

Every visible or spoken text of `/os` and of the way to it, as in `src/content/fr.ts` (`os`). Source "UI": an interface label written for this page. All of them are **proposals until Matthieu rereads them**. The windows' contents are the home page's texts (`docs/design/home/copy.md`) and are not repeated here.

| ID           | Text                                                                                                | Where                                     | Source |
| ------------ | --------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------ |
| O-TITLE      | `Bureau · Matthieu Chane`                                                                           | `<title>`, hidden `h1`                    | UI     |
| O-DESC       | `Le bureau du site de Matthieu Chane : parcours, stack, projet et contact, chacun dans sa fenêtre.` | meta description                          | UI     |
| N-CLOSE      | `Fermer la fenêtre et ouvrir le bureau`                                                             | home title bar, close link (`aria-label`) | UI     |
| O-ICONS      | `Applications du bureau`                                                                            | icons `<nav>` (`aria-label`)              | UI     |
| O-APP-1      | `CV` (icon, menu) · `01 CV` (window, task)                                                          | app `cv`                                  | UI     |
| O-APP-2      | `Stack` · `02 Stack`                                                                                | app `stack`                               | UI     |
| O-APP-3      | `Projet` · `03 Projet`                                                                              | app `projet`                              | UI     |
| O-APP-4      | `Contact` · `04 Contact`                                                                            | app `contact`                             | UI     |
| O-SITE       | `Site`                                                                                              | icon back to the home page                | UI     |
| O-W-MIN      | `Réduire {title}`                                                                                   | window control (`aria-label`)             | UI     |
| O-W-MAX      | `Agrandir {title}`                                                                                  | window control (`aria-label`)             | UI     |
| O-W-RESTORE  | `Restaurer {title}`                                                                                 | the same control while maximised          | UI     |
| O-W-CLOSE    | `Fermer {title}`                                                                                    | window control (`aria-label`)             | UI     |
| O-W-BAR      | `{title} : flèches pour déplacer, Maj + flèches pour redimensionner`                                | title bar (`aria-label`)                  | UI     |
| O-T-LABEL    | `Barre des tâches`                                                                                  | taskbar `<nav>` (`aria-label`)            | UI     |
| O-T-LAUNCHER | `Applications`                                                                                      | launcher button (`aria-label`)            | UI     |
| O-T-BACK     | `Retour au site`                                                                                    | last item of the launcher                 | UI     |

`{title}` is the app's title without its rank (`Fermer CV`). The rank in `01 CV` is the app's place in `os.apps`, on two digits, as the boot's windows are named. Labels are set in capitals by CSS; the text itself is in sentence case.

The taskbar's values are the home page's HUD texts (`H-HUD-*`): `VERSION x.y.z // BORDEAUX HH:MM`, and `BORDEAUX · EUROPE/PARIS` while the clock does not run.
