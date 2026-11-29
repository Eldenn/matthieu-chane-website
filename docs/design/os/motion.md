# Desktop motion

The home page's motion rules apply (`docs/design/home/motion.md`): nothing moves without a reason, nothing loops, nothing over the flash budget. The desktop has two animations and one transition.

| ID  | What                     | When                                                               | How                                                                                                                  |
| --- | ------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| O1  | A window comes on screen | Opened from an icon or the launcher; brought back from the taskbar | `os-open`: opacity 0 → 1 and 8px rise, 200ms, `--ease-out`, once (`os.css`)                                          |
| O2  | Page ↔ desktop           | The title bar's close link; "Site"; "Retour au site"               | The router's view transition: a 200ms cross-fade of the root (`motion.css`). Without the API, an ordinary navigation |

Rules:

- **Not animated**: closing and minimising (the window is gone at once), maximising and restoring, the launcher menu. Dragging and resizing follow the pointer directly, with no easing and no transition.
- The window the address opens (`/os#cv`) has no O1: it was on screen before the script ran.
- **Reduced motion** (`prefers-reduced-motion: reduce`): O1 is not declared, and O2's animations are removed. Everything is instant.
- Nothing on the desktop runs on its own: the only clock is `HudClock`, a text updated on the minute.
- O1 moves a `--petrole` panel; no `--signal` area larger than a title tab appears, so the flash budget holds.
