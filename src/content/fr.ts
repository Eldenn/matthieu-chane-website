// French content, the site's first language. Every text comes from docs/design/home/copy.md
// (IDs in the comments), which sources each one in the brand guide. frenchSpacing() only adds the
// no-break spaces of French typography (before ":", ";", "?", "!").
import { frenchSpacing } from './typography'
import { TO_COMPLETE, type SiteContent } from './types'

const description =
  "Ingénieur logiciel et lead tech à Bordeaux : des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle."

export const fr = frenchSpacing<SiteContent>({
  lang: 'fr',
  newTab: '(nouvel onglet)',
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
    homeLabel: 'Matthieu Chane, haut de page',
    links: [
      { label: 'Parcours', href: '#parcours' },
      { label: 'Piliers', href: '#piliers' },
      { label: 'Projet', href: '#projet' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  motionToggle: { short: 'Pause', more: ' des animations' },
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
    cta: { label: 'Voir le projet', href: '#projet' },
    status: 'STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE',
  },
  career: {
    eyebrow: '01 // DEPUIS 2019',
    title: 'Parcours',
    intro: "J'ai plus de 7 ans d'expérience en développement web et mobile.",
    entries: [
      {
        start: { label: 'Avr. 2024', datetime: '2024-04' },
        end: { label: "aujourd'hui" },
        title: { text: 'Lead Tech', lang: 'en' },
        organisation: 'Neat Protect, insurtech, Bordeaux',
        responsibilities: [
          'Direction technique de la plateforme',
          'Architecture',
          'Revue de code',
          'Standards de livraison',
          'Monitoring et réponse aux incidents avec Datadog',
          'DevOps et automatisation des mises en production',
          "Encadrement de l'équipe",
        ],
      },
      {
        start: { label: 'Avr. 2023', datetime: '2023-04' },
        end: { label: 'avr. 2024', datetime: '2024-04' },
        title: { text: 'Fullstack Developer', lang: 'en' },
        organisation: 'Neat Protect',
      },
      {
        start: { label: 'Mars 2023', datetime: '2023-03' },
        end: { label: 'mai 2025', datetime: '2025-05' },
        title: { text: 'Mentor' },
        organisation: 'OpenClassrooms',
        details: "Accompagnement d'étudiants en développement web.",
      },
      {
        start: { label: 'Juil. 2021', datetime: '2021-07' },
        end: { label: 'avr. 2023', datetime: '2023-04' },
        title: { text: 'Full Stack Developer', lang: 'en' },
        organisation: 'Dotmind, agence digitale, Bordeaux',
      },
      {
        start: { label: 'Sept. 2020', datetime: '2020-09' },
        end: { label: "aujourd'hui" },
        title: { text: 'Développeur freelance' },
        organisation: 'Clients directs',
        details: 'Applications web et mobiles, du cadrage à la livraison.',
      },
      {
        start: { label: 'Juin 2019', datetime: '2019-06' },
        end: { label: 'sept. 2020', datetime: '2020-09' },
        title: { text: 'Analyste programmeur' },
        organisation: 'CRITT Informatique',
      },
    ],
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
      { term: 'BASE', values: ['Bordeaux (Cenon), France'] },
      { term: 'LANGUES', values: ['Français natif, anglais professionnel'] },
      {
        term: 'FORMATION',
        values: ['Licence pro TLWTM, Université de Poitiers (2019-2020)', 'BTS SIO (2017-2019)'],
      },
      {
        term: 'STACK',
        mono: true,
        values: [
          'React / React Native / TypeScript / JavaScript / Node.js / PHP / Symfony / MySQL / Redis / Java Android / Datadog / Git',
        ],
      },
    ],
  },
  pillars: {
    eyebrow: '02 // TROIS PILIERS',
    title: 'Le croisement',
    lead: 'Du code solide, des agents IA utiles, et une signature visuelle.',
    openSource:
      "L'open source est la preuve transversale : c'est là que les trois piliers se voient en public.",
    items: [
      {
        label: 'PILIER 01',
        title: { text: 'Engineering', lang: 'en' },
        text: ['Je construis des logiciels fiables et je sais mener une équipe technique.'],
        proof: { kind: 'link', label: 'Voir le parcours', href: '#parcours' },
      },
      {
        label: 'PILIER 02',
        title: { text: 'IA agentique' },
        text: ['Je conçois des agents et des workflows IA utiles, pas des démos.'],
        proof: { kind: 'link', label: 'Voir Coreloom UML', href: '#projet' },
      },
      {
        label: 'PILIER 03',
        title: { text: 'Direction artistique' },
        text: [
          'Ce que je livre a une signature visuelle reconnaissable.',
          "Ce n'est pas un métier séparé : c'est ma manière de faire le reste.",
        ],
        proof: { kind: 'hud', label: 'PREUVE // CE SITE' },
      },
    ],
  },
  project: {
    eyebrow: '03 // PROJET PHARE // EN COURS',
    title: 'Coreloom UML',
    slogan: {
      text: 'Draw your software architectures in UML, and share them with a link.',
      lang: 'en',
    },
    paragraphs: [
      "Coreloom UML est un outil de conception logicielle. On y dessine ses architectures en UML (C4, déploiement, classes, séquence, états, entité-relation, cas d'usage, activité, composants, paquets), écrites en Mermaid, PlantUML ou JSON et rendues en direct, puis on les partage par un lien : privé, public, ou protégé par un code.",
      "La partie IA agentique : un assistant d'espace de travail qui tourne sur le modèle de l'utilisateur. Il lit les vues d'une architecture et propose des modifications sous forme de diffs à accepter, refuser ou annuler. En mode auto, il propose des actions sur les projets, toujours mises en attente et appliquées seulement quand le propriétaire les accepte.",
      "Il peut aussi lancer une recherche web, résumer des fichiers joints, lire, dans un bac à sable, le dépôt GitHub suivi par un projet, et générer des conventions d'agents pour plusieurs outils de développement.",
    ],
    principleTitle: "L'IA propose, l'humain valide.",
    principle: "Rien n'est appliqué sans accord.",
    status:
      "Le projet est en cours : plusieurs fonctions de l'assistant sont derrière des feature flags désactivés par défaut.",
    stack: 'AdonisJS v7 / React 19 / TypeScript strict / pnpm / Turborepo',
    monorepo: 'Monorepo : une API, une application web et un CLI.',
    meta: 'LICENCE MIT // OPEN SOURCE',
    cta: {
      label: 'Voir le dépôt',
      hiddenLabel: ' Coreloom UML sur GitHub',
      href: 'https://github.com/Eldenn/coreloom-uml',
    },
    figure: {
      caption:
        "Diagramme de séquence : l'assistant lit les vues et propose un diff ; le propriétaire l'accepte, le refuse ou l'annule. Rien n'est appliqué sans accord.",
      lifelines: ['Assistant', 'Vues', 'Propriétaire'],
      messages: ['lit les vues', 'propose un diff'],
      decisions: ['Accepter', 'Refuser', 'Annuler'],
      note: "Rien n'est appliqué sans accord.",
    },
  },
  contact: {
    title: 'Contact',
    status:
      'Ouvert aux postes et aux missions freelance : software engineer, spécialiste IA agentique, lead tech',
    listLabel: 'Réseaux',
    links: [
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
  footer: {
    logoAlt: 'Matthieu Chane',
    copyright: (year) => `© ${year} Matthieu Chane`,
    tagline: { text: 'SOFTWARE WITH TASTE', lang: 'en' },
    source: {
      label: 'Code source : ',
      linkText: 'github.com/Eldenn/matthieu-chane-website',
      href: 'https://github.com/Eldenn/matthieu-chane-website',
    },
    legal: TO_COMPLETE, // F-LEGAL: editor and host, Matthieu's call
  },
})
