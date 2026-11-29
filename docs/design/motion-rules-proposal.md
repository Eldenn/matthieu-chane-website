# Proposition : nouvelle règle « Animation » pour BRAND.md

Proposition à valider par Matthieu. Elle remplace le point **Animation** de la section 11 de BRAND.md (v1.7), qui dit aujourd'hui : « Rare et brève : 150 à 250 ms, courbe `ease-out`. [...] Interdit : effets de glitch qui clignotent en boucle, texte qui tremble, parallaxe. » Le site a choisi d'être très animé ; cette version décrit exactement ce que fait la page d'accueil (`docs/design/home/motion.md`) et garde les garanties d'accessibilité. Les autres points de la section 11 (images, icônes) ne changent pas.

---

- **Animation.** **[proposé]** Le mouvement montre la marque en train de se fabriquer : les stries se calent comme une sérigraphie, les coins se coupent à 45°, les titres s'impriment, la ligne magenta se trace. Rien ne bouge pour décorer un vide.
  - **Deux horloges.** Les interactions (survol, focus, clic) restent brèves : 150 à 250 ms, courbe `ease-out`. Le mouvement d'ambiance (continu, lié au défilement, glitch) peut être riche, sur le site seulement.
  - **Ce qui peut bouger.** Les stries (défilement lent, recalage), une fente de balayage dans les stries, le caret du statut, la respiration de la ligne magenta, les apparitions au défilement (titres, cartes, blocs de texte), le tracé d'un schéma qui illustre un fait vrai. Les animations au défilement suivent la position de défilement, en CSS (`animation-timeline`), sans écouteur de défilement.
  - **Ce qui ne bouge jamais.** Les fichiers du logo : ni glitch, ni découpe, ni masque, ni filtre, ni recoloration, ni inclinaison, ni lettre isolée. Seul le logo entier peut apparaître en fondu et en translation, une fois, au chargement. Le texte courant, le statut, les liens et les valeurs HUD ne tremblent pas, ne se brouillent pas et ne s'écrivent pas lettre à lettre. Pas de parallaxe de profondeur.
  - **Glitch.** Un glitch est un défaut de calage : une passe de couleur des stries glisse de quelques pixels puis revient, ou une bande horizontale des stries se décale. Uniquement sur les stries, jamais sur du texte ni sur le logo, jamais en boucle rapide. Un seul glitch à la fois sur toute la page, au moins 3 secondes entre deux glitchs (en pratique 5 à 11 secondes), 90 à 110 ms chacun.
  - **Clignotement.** Rien ne clignote plus de trois fois par seconde (WCAG 2.3.1) : au pire un éclair toutes les 3 secondes. Aucune zone qui change d'un coup ne dépasse le seuil de surface d'un éclair général (341 × 256 px sur un écran de 1024 × 768). La couche de barres sombres ou jaunes ne glisse jamais, car elle changerait trop de surface. Aucun éclair rouge possible : la palette n'a pas de rouge, et le magenta n'est pas un rouge saturé. Les grands aplats jaune et pétrole ne changent jamais de couleur.
  - **HUD vivant, mais vrai.** Les valeurs qui changent disent quelque chose de vrai : version, commit, date du build, heure de Bordeaux, statut. Une valeur inconnue disparaît, elle n'est jamais remplacée par un faux texte. Une horloge arrêtée n'est pas affichée.
  - **Bouton de pause.** Un bouton visible « Pause des animations », dans la navigation et dans le pied de page, utilisable au clavier, avec son état annoncé (`aria-pressed`) et mémorisé (`localStorage`). Il arrête tout le mouvement continu, les glitchs, l'horloge et les animations au défilement ; la page revient à son état fixe de marque. Seuls les retours de survol et de focus restent.
  - **Mouvement réduit.** Avec `prefers-reduced-motion: reduce`, la page est calme et complète dès le premier affichage : pas d'animation de chargement, pas de mouvement continu, pas de glitch, pas d'animation au défilement, changements de couleur instantanés au survol et au focus. Le bouton de pause est alors masqué, puisque rien ne bouge.
  - **Sans support.** Un contenu n'est jamais caché en attendant une animation : sans JavaScript, sans `animation-timeline` ou en mouvement réduit, tout est visible et à sa place.
    - **[proposé]** Seule exception, le journal de démarrage de la première visite. Il ne recouvre que des éléments encore dans leur état de départ d'animation (le bouton et le HUD du haut de page) et du jaune vide, au plus 1,5 seconde. Il ne recouvre jamais le logo, un texte visible ou un élément qui a le focus. Il n'apparaît jamais sans JavaScript, en mouvement réduit, quand la pause est mémorisée ou aux visites suivantes.
  - **Performance.** On anime `transform` et `opacity`. `clip-path`, `stroke-dashoffset` et les changements de couleur sont réservés à de petites surfaces, une fois ou au défilement. Pas d'animation de `background-position`, pas de lecture de mise en page pendant le défilement, `will-change` seulement sur les couches de stries en mouvement, mouvements arrêtés hors écran. Pas de bibliothèque d'animation.
  - **Portée.** Cette règle concerne le site. Elle ne change rien aux visuels des réseaux (posts, bannières, avatars).

---

## Amendement proposé de la section 13 (interdits), point 7

Le point 7 de la section 13 de BRAND.md (v1.7) dit aujourd'hui : « Pas d'argot du jeu, pas de jeu de rôle, pas de faux texte technique. » La page d'accueil a un journal de démarrage à la première visite (`docs/design/home/motion.md` §3.1, B1). Ce journal respecte cette règle à la lettre, parce que chaque ligne est vraie. Il vaut mieux l'écrire dans la règle, pour qu'il ne serve pas de précédent à un faux terminal.

- **[proposé]** 7. Pas d'argot du jeu, pas de jeu de rôle, pas de faux texte technique. Un journal de démarrage est permis si chaque ligne est vraie :
  - chaque ligne est une valeur lue au build ou mesurée dans le navigateur au moment où elle s'affiche ;
  - elle s'affiche entière, jamais lettre à lettre ;
  - elle est absente si la valeur est inconnue ;
  - aucun hexadécimal aléatoire, aucune barre de chargement minutée.
