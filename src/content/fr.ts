// French content, the site's first language. Every text comes from docs/design/home/copy.md
// (IDs in the comments), which sources each one in the brand guide. frenchSpacing() only adds the
// no-break spaces of French typography (before ":", ";", "?", "!").
import { frenchSpacing } from './typography'
import { TO_COMPLETE, type SiteContent } from './types'

const description =
  "Ingénieur logiciel et lead tech à Bordeaux : des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle."

export const fr = frenchSpacing<SiteContent>({
  lang: 'fr',
  meta: {
    title: 'Matthieu Chane · Software engineer, IA agentique, lead tech', // M-TITLE
    description, // M-DESC
    ogType: 'website',
    ogLocale: 'fr_FR',
    ogUrl: TO_COMPLETE, // M-OG-URL: the site is not online yet
    ogImage: TO_COMPLETE, // M-OG-IMAGE: no 1200 × 630 image exists yet
    ogImageAlt: TO_COMPLETE,
    canonical: TO_COMPLETE, // M-CANONICAL
    twitterCard: 'summary_large_image',
    twitterCreator: '@matthieu_chane',
  },
  skipLink: 'Aller au contenu',
  nav: {
    label: 'Navigation principale',
    links: [
      { label: 'Parcours', href: '#parcours' },
      { label: 'Projets', href: '#projets' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  hud: {
    version: 'VERSION',
    commit: 'COMMIT',
    build: 'BUILD',
    clockLabel: 'BORDEAUX',
    clockStatic: 'BORDEAUX · EUROPE/PARIS',
    timeZone: 'Europe/Paris',
    separatorSignal: ' · ',
    separatorNight: ' // ',
  },
  hero: {
    role: { text: 'LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI', lang: 'en' },
    logoAlt: 'Matthieu Chane',
    tagline: { text: 'Software with taste.', lang: 'en' },
    positioning:
      "Je conçois des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle.",
    cta: { label: 'Voir les projets', href: '#projets' },
    status: 'STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE',
    streaks: {
      count: (commits) => `STRIES · ${commits} COMMITS`, // H-STREAKS
      commit: (hash, lines) =>
        `STRIE · COMMIT ${hash} · ${lines} ${lines < 2 ? 'LIGNE' : 'LIGNES'}`, // H-STREAK
    },
  },
  // B1, the first-visit boot log: each value is filled in by src/lib/boot-log.ts (build values)
  // or measured by the head script (src/lib/boot.ts). Sentence case: .boot sets the capitals.
  boot: {
    build: 'Build {date}', // B-1 without a commit
    buildCommit: 'Build {date} · {commit}', // B-1
    streaks: 'Stries : {n} commits', // B-2
    page: 'Page reçue à {t} ms', // B-3
    logo: 'Logo décodé à {t} ms', // B-4
    fonts: 'Polices : {k}/{n} chargées', // B-5
    ui: 'Interface prête à {t} ms', // B-6
    skip: 'Passer : touche ou clic', // B-SKIP
    title: 'Démarrage', // B-TITLE
    // B-TERM-*: the title of each terminal window
    terms: { build: 'Build', net: 'Réseau', assets: 'Ressources', ui: 'Interface' },
    // B-STEP-*: under each segment of the bar, 5 characters at most (six fit in 400px)
    steps: {
      nav: 'Page',
      logo: 'Logo',
      'font-display': 'Titre',
      'font-text': 'Texte',
      'font-mono': 'Mono',
      ui: 'UI',
    },
  },
  career: {
    title: 'Parcours',
    intro: "J'ai plus de 7 ans d'expérience en développement web et mobile.",
    entries: [
      {
        id: 'neat-lead',
        track: 'employee',
        short: 'NEAT · LEAD TECH',
        start: { label: 'Avr. 2024', datetime: '2024-04' },
        end: { label: "aujourd'hui" },
        title: { text: 'Lead Tech', lang: 'en' },
        organisation: 'Neat Protect, insurtech, Bordeaux',
        // P-1-OUTCOME
        outcome:
          "J'encadre trois développeurs et je tiens la direction technique de la plateforme : les gestionnaires de sinistres ont migré leurs outils vers notre nouvelle application de gestion de sinistres.",
        details:
          "Direction technique de la plateforme, architecture, revue de code, standards de livraison, monitoring et réponse aux incidents avec Datadog, DevOps et automatisation des mises en production, encadrement de l'équipe.",
      },
      {
        id: 'neat-dev',
        track: 'employee',
        short: 'NEAT · DEV',
        start: { label: 'Avr. 2023', datetime: '2023-04' },
        end: { label: 'avr. 2024', datetime: '2024-04' },
        title: { text: 'Fullstack Developer', lang: 'en' },
        organisation: 'Neat Protect',
        // P-2-OUTCOME
        outcome:
          "J'ai construit la plateforme en petite équipe, de sa première version à un produit utilisé et mis en production chaque jour.",
      },
      {
        id: 'openclassrooms',
        track: 'mentor',
        short: 'OPENCLASSROOMS',
        start: { label: 'Mars 2023', datetime: '2023-03' },
        end: { label: 'mai 2025', datetime: '2025-05' },
        title: { text: 'Mentor' },
        organisation: 'OpenClassrooms',
        // P-3-OUTCOME
        outcome:
          "J'ai accompagné des étudiants en développement web jusqu'à leurs soutenances : deux ans à expliquer des choix techniques à des non-experts.",
      },
      {
        id: 'dotmind',
        track: 'employee',
        short: 'DOTMIND',
        start: { label: 'Juil. 2021', datetime: '2021-07' },
        end: { label: 'avr. 2023', datetime: '2023-04' },
        title: { text: 'Full Stack Developer', lang: 'en' },
        organisation: 'Dotmind, agence digitale, Bordeaux',
        // P-4-OUTCOME
        outcome:
          "J'ai livré des applications web et mobiles créées de zéro pour les clients de l'agence, sur des cycles courts et plusieurs projets à la fois.",
      },
      {
        id: 'freelance',
        track: 'freelance',
        short: 'CLIENTS DIRECTS',
        start: { label: 'Sept. 2020', datetime: '2020-09' },
        end: { label: "aujourd'hui" },
        title: { text: 'Développeur freelance' },
        organisation: 'Clients directs',
        // P-5-OUTCOME
        outcome:
          'Je mène seul chaque application web ou mobile, du recueil du besoin à la passation.',
      },
      {
        id: 'critt',
        track: 'employee',
        short: 'CRITT',
        start: { label: 'Juin 2019', datetime: '2019-06' },
        end: { label: 'sept. 2020', datetime: '2020-09' },
        title: { text: 'Analyste programmeur' },
        organisation: 'CRITT Informatique',
        // P-6-OUTCOME
        outcome: "J'ai construit des applications web et mobiles, de l'analyse à la livraison.",
      },
    ],
    tracks: {
      label: 'Frise du parcours',
      lanes: { employee: 'Salarié', freelance: 'Freelance', mentor: 'Mentor' },
    },
    portrait: {
      alt: 'Portrait de Matthieu Chane, imprimé en sérigraphie sur fond jaune : cheveux longs, lunettes rondes, moustache en crocs.',
      src: '/brand/portrait-signal.webp',
      width: 640,
      height: 640,
    },
    way: {
      title: 'Ma façon de travailler',
      items: [
        "Le besoin d'abord.",
        'Livrer puis surveiller.',
        'Une seule tête pour le front, le back et le mobile.',
        'Expliquer simplement.',
      ],
    },
    facts: [
      { term: 'Base', values: ['Bordeaux (Cenon), France'] },
      { term: 'Langues', values: ['Français natif, anglais professionnel'] },
      {
        term: 'Formation',
        values: ['Licence pro TLWTM, Université de Poitiers (2019-2020)', 'BTS SIO (2017-2019)'],
      },
      {
        term: 'Stack',
        mono: true,
        values: [
          'React / React Native / TypeScript / JavaScript / Node.js / PHP / Symfony / MySQL / Redis / Java Android / Datadog / Git',
        ],
      },
    ],
  },
  projects: {
    title: 'Projets',
    items: [
      {
        name: 'Coreloom UML',
        slogan: {
          text: 'Draw your software architectures in UML, and share them with a link.',
          lang: 'en',
        },
        paragraphs: [
          "Coreloom UML est un outil de conception logicielle. On y dessine ses architectures en UML (C4, déploiement, classes, séquence, états, entité-relation, cas d'usage, activité, composants, paquets), écrites en Mermaid, PlantUML ou JSON et rendues en direct, puis on les partage par un lien : privé, public, ou protégé par un code.",
          "La partie IA agentique : un assistant d'espace de travail qui tourne sur le modèle de l'utilisateur. Il lit les vues d'une architecture et propose des modifications sous forme de diffs à accepter, refuser ou annuler. En mode auto, il propose des actions sur les projets, toujours mises en attente et appliquées seulement quand le propriétaire les accepte.",
          "Il peut aussi lancer une recherche web, résumer des fichiers joints, lire, dans un bac à sable, le dépôt GitHub suivi par un projet, et générer des conventions d'agents pour plusieurs outils de développement.",
        ],
        status:
          "Le projet est en cours : plusieurs fonctions de l'assistant sont derrière des feature flags désactivés par défaut.",
        stack: 'AdonisJS v7 / React 19 / TypeScript strict / pnpm / Turborepo',
        monorepo: 'Monorepo : une API, une application web et un CLI.',
        meta: 'Open source, licence MIT.',
        cta: {
          label: 'Voir le dépôt',
          hiddenLabel: ' Coreloom UML sur GitHub',
          href: 'https://github.com/Eldenn/coreloom-uml',
        },
      },
      // From the README of Eldenn/coreloom-ui: proposals until Matthieu rereads them.
      {
        name: 'Coreloom UI',
        slogan: {
          text: 'React components and blocks on shadcn/ui, in the Coreloom look.',
          lang: 'en',
        },
        paragraphs: [
          "Coreloom UI est une bibliothèque de composants et de blocs React, construits sur shadcn/ui, Radix et Tailwind CSS v4. Ils s'installent avec la CLI shadcn : le code arrive dans le projet et lui appartient.",
          "Elle couvre les formulaires, les tableaux, les graphiques, les éditeurs de code et de texte, les diagrammes UML, et les pièces d'une interface d'IA : saisie de prompt, appels d'outils, plans d'agents. Des blocs assemblent des écrans entiers, et un starter les relie sans backend.",
        ],
        stack: 'React / TypeScript / shadcn/ui / Radix / Tailwind CSS v4',
        meta: 'Open source, licence MIT.',
        cta: {
          label: 'Voir le dépôt',
          hiddenLabel: ' Coreloom UI sur GitHub',
          href: 'https://github.com/Eldenn/coreloom-ui',
        },
        // Taken from the project's public Storybook by scripts/capture-coreloom-ui.mjs.
        captures: {
          label: 'Captures du Storybook de Coreloom UI', // U-CAP-LABEL
          items: [
            {
              name: { text: 'Dashboard', lang: 'en' },
              alt: "Bloc tableau de bord : quatre indicateurs, la courbe des déploiements par jour et l'activité récente.",
              src: '/projects/coreloom-ui/dashboard.png',
              width: 1280,
              height: 800,
              href: 'https://eldenn.github.io/coreloom-ui/storybook/?path=/story/blocks-dashboard--overview',
            },
            {
              name: { text: 'Chat', lang: 'en' },
              alt: "Bloc de conversation avec une IA : un appel d'outil attend l'accord de l'utilisateur, au-dessus de la saisie du prompt.",
              src: '/projects/coreloom-ui/chat.png',
              width: 800,
              height: 500,
              href: 'https://eldenn.github.io/coreloom-ui/storybook/?path=/story/blocks-ai-chat--conversation-story',
            },
            {
              name: { text: 'Diagram editor', lang: 'en' },
              alt: 'Éditeur de diagrammes : le code Mermaid à gauche, le diagramme de classes à droite.',
              src: '/projects/coreloom-ui/diagram-editor.png',
              width: 1280,
              height: 800,
              href: 'https://eldenn.github.io/coreloom-ui/storybook/?path=/story/blocks-diagrams-diagram-editor--default',
            },
          ],
        },
      },
      // From duelheim.io (2026-12-03), the stack from the game's repository: proposals until Matthieu rereads them.
      {
        name: 'Duelheim', // D-NAME
        slogan: { text: 'La demeure du duel tactique' }, // D-SLOGAN
        paragraphs: [
          'Duelheim est un jeu de duels tactiques au tour par tour, sur une grille isométrique. Les parties durent quelques minutes : chaque tour est limité dans le temps et, avant de lancer un sort, le jeu montre son résultat (dégâts, combo, points de vie restants).', // D-WHAT
          'Huit classes aux styles opposés ont chacune leurs sorts et un coup spécial à charger en combat. Un sort pose un état sur la cible, un autre en tire profit : ce sont les combos. Treize arènes changent le plan de jeu : la hauteur allonge les sorts, obstacles et falaises font mal à qui y est poussé.', // D-PLAY
          "On y joue seul contre le bot ou en ligne contre d'autres joueurs, sur Android ou dans le navigateur.", // D-WHERE
        ],
        status:
          "Le jeu est en développement : l'équilibrage et le contenu évoluent à chaque version.", // D-STATUS
        stack: 'TypeScript / Phaser / Colyseus / Capacitor / AdonisJS / PostgreSQL', // D-STACK
        meta: 'Android 7.0 ou plus récent (APK), ou dans le navigateur.', // D-META
        cta: {
          label: 'Voir le site',
          hiddenLabel: ' de Duelheim',
          href: 'https://duelheim.io/',
        },
        // The game's own screenshots, copied from duelheim.io; each links to the game in the browser.
        captures: {
          label: 'Captures de Duelheim en combat', // D-CAP-LABEL
          items: [
            {
              name: { text: 'Aperçu de combo' },
              alt: "Combat en jeu : l'Élémentaliste vise un Gardien avec Boule de feu ; l'aperçu annonce 20 dégâts, combo, PV 130 → 110.",
              src: '/projects/duelheim/apercu-combo.webp',
              width: 1600,
              height: 720,
              href: 'https://play.duelheim.io/',
            },
            {
              name: { text: 'Ruée' },
              alt: 'Ruée du Brutalisateur : il fonce au contact et fragilise sa cible.',
              src: '/projects/duelheim/ruee.webp',
              width: 1600,
              height: 720,
              href: 'https://play.duelheim.io/',
            },
            {
              name: { text: 'Cataclysme' },
              alt: "Coup spécial de l'Élémentaliste : Cataclysme.",
              src: '/projects/duelheim/cataclysme.webp',
              width: 1600,
              height: 720,
              href: 'https://play.duelheim.io/',
            },
          ],
        },
      },
    ],
    demo: {
      title: "L'IA propose, l'humain valide.", // J-PRINCIPLE-H3
      principle: "Rien n'est appliqué sans accord.", // J-PRINCIPLE
      note: "Simulation : aucun modèle n'est appelé, la vue est un exemple fictif.", // J-DEMO-NOTE
      proposal: "L'assistant propose d'ajouter une classe Paiement liée à Commande.", // J-DEMO-PROPOSAL
      viewLabel: "Vue d'exemple : un diagramme de classes en Mermaid.", // J-DEMO-VIEW
      addedLabel: 'Lignes proposées :', // J-DEMO-ADDED-SR
      // J-DEMO-CODE-1 to -6
      view: [
        'classDiagram',
        '  Client --> Commande',
        '  class Commande {',
        '    +date',
        '    +total',
        '  }',
      ],
      // J-DEMO-CODE-7 to -10
      proposed: ['  Commande --> Paiement', '  class Paiement {', '    +montant', '  }'],
      sketch: ['Client', 'Commande', 'Paiement'],
      decisions: {
        accept: 'Accepter', // J-DEMO-B-ACCEPT
        reject: 'Refuser', // J-DEMO-B-REJECT
        undo: 'Annuler', // J-DEMO-B-UNDO
        reset: 'Revoir la proposition', // J-DEMO-B-RESET
      },
      status: {
        pending: 'Diff en attente de votre décision.', // J-DEMO-S-PENDING
        accepted: 'Diff accepté : la classe Paiement est ajoutée à la vue.', // J-DEMO-S-ACCEPTED
        rejected: "Diff refusé : la vue n'a pas changé.", // J-DEMO-S-REJECTED
        undone: "Diff annulé : la vue revient à son état d'avant.", // J-DEMO-S-UNDONE
      },
    },
  },
  contact: {
    title: 'Contact',
    status:
      'Ouvert aux postes et aux missions freelance : software engineer, spécialiste IA agentique, lead tech',
    listLabel: 'Coordonnées',
    links: [
      {
        name: 'E-mail',
        address: 'matthieu.chanewenc@gmail.com',
        href: 'mailto:matthieu.chanewenc@gmail.com',
      },
      {
        name: 'LinkedIn',
        address: 'linkedin.com/in/matthieu-chane-wen-ching',
        href: 'https://linkedin.com/in/matthieu-chane-wen-ching',
      },
      { name: 'GitHub', address: 'github.com/Eldenn', href: 'https://github.com/Eldenn' },
      { name: 'X', address: '@matthieu_chane', href: 'https://x.com/matthieu_chane' },
      {
        name: 'Instagram',
        address: '@matthieu_chane',
        href: 'https://instagram.com/matthieu_chane',
      },
    ],
  },
  colophon: {
    title: 'Colophon', // K-H2
    lead: 'Comment ce site est fait.', // K-LEAD
    intro:
      "La direction artistique n'est pas un métier séparé : c'est ma manière de faire le reste.", // K-INTRO
    fonts: {
      term: 'Polices', // K-T-FONTS
      lead: 'Trois polices libres, aucune autre.', // K-FONTS-LEAD
      items: [
        { name: 'Big Shoulders Display', font: 'display', role: ' : les titres.' }, // K-FONT-1
        { name: 'Chakra Petch', font: 'text', role: ' : le texte courant.' }, // K-FONT-2
        {
          name: 'JetBrains Mono',
          font: 'mono',
          role: ' : le code, les dates et les valeurs de build.',
        }, // K-FONT-3
      ],
    },
    colours: {
      term: 'Couleurs', // K-T-COLOURS
      lead: 'Dix couleurs, pas une de plus.', // K-COLOURS-LEAD
      // K-C-1 to K-C-10, in BRAND §3's order
      items: [
        { name: 'Signal', hex: '#F7E600', token: '--signal' },
        { name: 'Cyan', hex: '#19E3E6', token: '--cyan' },
        { name: 'Magenta', hex: '#FF2E9E', token: '--magenta' },
        { name: 'Nuit', hex: '#06121A', token: '--nuit' },
        { name: 'Pétrole', hex: '#0B1A22', token: '--petrole' },
        { name: 'Pétrole clair', hex: '#11262F', token: '--petrole-clair' },
        { name: 'Pétrole trait', hex: '#1E3945', token: '--petrole-trait' },
        { name: 'Os', hex: '#E9EEF0', token: '--os' },
        { name: 'Platine', hex: '#C5CDD1', token: '--platine' },
        { name: 'Acier', hex: '#7E96A3', token: '--acier' },
      ],
    },
    motion: {
      term: 'Mouvement', // K-T-MOTION
      // K-MOTION
      text: "Le mouvement rejoue la fabrication de la marque : les stries se calent, le coin se coupe, les titres s'impriment. Tout s'arrête si votre système demande moins d'animations. Aucun effet ne clignote plus de trois fois par seconde.",
    },
    motifs: {
      term: 'Motifs', // K-T-MOTIFS
      lead: 'Deux motifs au plus par section, en plus du logo :', // K-MOTIFS-LEAD
      // K-M-1 to K-M-7
      items: [
        'Navigation : aucun.',
        'Haut de page : stries sur jaune, étiquettes HUD.',
        'Parcours : aucun.',
        'Projets : coin coupé.',
        'Contact : stries sur pétrole, ligne magenta.',
        'Colophon : aucun.',
        'Pied de page : étiquettes HUD.',
      ],
    },
    streaks: {
      term: 'Stries', // K-T-STREAKS
      // K-STREAKS; a function, so frenchSpacing() is applied to its result here.
      text: (commits) =>
        frenchSpacing(
          `Les stries du haut de page sont les ${commits} derniers commits de ce dépôt, le plus récent à gauche : un groupe de traits par commit, d'autant plus espacé que le commit a changé de lignes.`,
        ),
      commit: (lines) => `${lines} ${lines < 2 ? 'ligne' : 'lignes'}`, // K-STREAK-COMMIT
    },
  },
  // docs/design/os/copy.md (O-SK-*): the skills of Matthieu's CV, group by group
  skills: {
    groups: [
      {
        id: 'backend',
        label: 'Back-end',
        items: [
          'Node.js',
          'TypeScript',
          'JavaScript',
          'NestJS',
          'AdonisJS',
          'API REST',
          "Conception d'API",
          'Zod',
          'MikroORM',
        ],
      },
      {
        id: 'frontend',
        label: 'Front-end',
        items: ['React', 'Next.js', 'React Native', 'Vite', 'TanStack', 'shadcn/ui'],
      },
      { id: 'data', label: 'Data', items: ['PostgreSQL', 'Redis', 'MongoDB', 'MySQL'] },
      {
        id: 'devops',
        label: 'Cloud & DevOps',
        items: [
          'Docker',
          'Kubernetes',
          'Terraform',
          'Infrastructure as Code',
          'CI/CD',
          'Datadog',
          'Linux',
        ],
      },
      {
        id: 'ai',
        label: 'IA',
        items: ['Claude Code', 'Assistants de code IA', 'Agents IA', 'LLM'],
      },
      {
        id: 'practices',
        label: 'Pratiques',
        items: [
          'Architecture logicielle',
          'Revue de code',
          "Tests unitaires et d'intégration",
          'Dette technique',
          'Mentorat',
          'Pair programming',
          'XP',
        ],
      },
      {
        id: 'past',
        label: 'Aussi pratiqué',
        items: [
          'PHP',
          'Symfony',
          'Strapi',
          'Sass',
          'Socket.io',
          'Java / Android',
          'jQuery',
          'UML',
          'Merise',
        ],
      },
    ],
  },
  // docs/design/os/copy.md: proposals until Matthieu rereads them
  os: {
    iconsLabel: 'Applications du bureau',
    apps: [
      { id: 'cv', label: 'CV', title: 'CV' },
      { id: 'skills', label: 'Skills', title: 'Skills' },
      { id: 'projet', label: 'Projets', title: 'Projets' },
      { id: 'contact', label: 'Contact', title: 'Contact' },
      { id: 'site', label: 'Site', title: 'Site' },
    ],
    window: {
      minimize: (title) => `Réduire ${title}`,
      maximize: (title) => `Agrandir ${title}`,
      restore: (title) => `Restaurer ${title}`,
      close: (title) => `Fermer ${title}`,
      bar: (title) => `${title}\u00a0: flèches pour déplacer, Maj + flèches pour redimensionner`,
    },
    taskbar: { label: 'Barre des tâches', launcher: 'Applications' },
    projects: {
      slot: (rank) => `CRT-${rank}`,
      reader: 'Lecteur',
      loading: (name) => `Chargement ${name}`,
      ok: 'OK',
    },
  },
  footer: {
    logoAlt: 'Matthieu Chane',
    copyright: (year) => `© ${year} Matthieu Chane`,
    tagline: { text: 'Software with taste.', lang: 'en' },
    source: {
      label: 'Code source : ',
      linkText: 'github.com/Eldenn/matthieu-chane-website',
      href: 'https://github.com/Eldenn/matthieu-chane-website',
    },
    legal: TO_COMPLETE, // F-LEGAL: editor and host, Matthieu's call
  },
})
