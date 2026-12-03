// Runtime requests and content: same origin only, the copy deck facts, no e-mail or phone.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { expect, test } from '@playwright/test'

import { fold, openHome, scrollThrough } from './support/home'

test('no request leaves the site origin, and none fails', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const foreign: string[] = []
  const failed: string[] = []
  const errors: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol === 'data:' || url.protocol === 'blob:') return
    if (url.origin !== origin) foreign.push(request.url())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`)
  })
  page.on('requestfailed', (request) => failed.push(`failed ${request.url()}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  await openHome(page)
  await scrollThrough(page)
  await page.waitForTimeout(2_000)
  expect(foreign).toEqual([])
  expect(failed).toEqual([])
  expect(errors).toEqual([])
})

test('the page states the facts of the copy deck', async ({ page }) => {
  await openHome(page)
  // textContent: innerText would return the CSS uppercase of the HUD and the h3s.
  const body = fold((await page.locator('body').textContent()) ?? '')
  // copy.md v2. Removed in v2 and asserted absent below: the pillars (R-*), the eyebrows
  // (P-, J-EYEBROW), the HUD meta line of the project and the diagram texts (J-FIG-*).
  const facts = [
    // Hero
    'LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI',
    'Software with taste.',
    "Je conçois des produits et des systèmes d'IA agentique qui fonctionnent en production et qui ont une vraie identité visuelle.",
    'STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE',
    // Career
    "J'ai plus de 7 ans d'expérience en développement web et mobile.",
    'Neat Protect, insurtech, Bordeaux',
    'Dotmind, agence digitale, Bordeaux',
    'OpenClassrooms',
    'Clients directs',
    'CRITT Informatique',
    'Fullstack Developer',
    'Full Stack Developer',
    'Analyste programmeur',
    "Direction technique de la plateforme, architecture, revue de code, standards de livraison, monitoring et réponse aux incidents avec Datadog, DevOps et automatisation des mises en production, encadrement de l'équipe.",
    "J'encadre trois développeurs et je tiens la direction technique de la plateforme : les gestionnaires de sinistres ont migré leurs outils vers notre nouvelle application de gestion de sinistres.",
    "J'ai construit la plateforme en petite équipe, de sa première version à un produit utilisé et mis en production chaque jour.",
    "J'ai accompagné des étudiants en développement web jusqu'à leurs soutenances : deux ans à expliquer des choix techniques à des non-experts.",
    "J'ai livré des applications web et mobiles créées de zéro pour les clients de l'agence, sur des cycles courts et plusieurs projets à la fois.",
    'Je mène seul chaque application web ou mobile, du recueil du besoin à la passation.',
    "J'ai construit des applications web et mobiles, de l'analyse à la livraison.",
    'Ma façon de travailler',
    "Le besoin d'abord.",
    'Livrer puis surveiller.',
    'Une seule tête pour le front, le back et le mobile.',
    'Expliquer simplement.',
    'Bordeaux (Cenon), France',
    'Français natif, anglais professionnel',
    'Licence pro TLWTM, Université de Poitiers (2019-2020)',
    'BTS SIO (2017-2019)',
    'React / React Native / TypeScript / JavaScript / Node.js / PHP / Symfony / MySQL / Redis / Java Android / Datadog / Git',
    // Project
    'Draw your software architectures in UML, and share them with a link.',
    "Coreloom UML est un outil de conception logicielle. On y dessine ses architectures en UML (C4, déploiement, classes, séquence, états, entité-relation, cas d'usage, activité, composants, paquets), écrites en Mermaid, PlantUML ou JSON et rendues en direct, puis on les partage par un lien : privé, public, ou protégé par un code.",
    "La partie IA agentique : un assistant d'espace de travail qui tourne sur le modèle de l'utilisateur. Il lit les vues d'une architecture et propose des modifications sous forme de diffs à accepter, refuser ou annuler. En mode auto, il propose des actions sur les projets, toujours mises en attente et appliquées seulement quand le propriétaire les accepte.",
    "Il peut aussi lancer une recherche web, résumer des fichiers joints, lire, dans un bac à sable, le dépôt GitHub suivi par un projet, et générer des conventions d'agents pour plusieurs outils de développement.",
    "Le projet est en cours : plusieurs fonctions de l'assistant sont derrière des feature flags désactivés par défaut.",
    'AdonisJS v7 / React 19 / TypeScript strict / pnpm / Turborepo',
    'Monorepo : une API, une application web et un CLI.',
    'Open source, licence MIT.',
    // Demo panel (the state texts are checked by demo.spec.ts)
    "L'IA propose, l'humain valide.",
    "Rien n'est appliqué sans accord.",
    "Simulation : aucun modèle n'est appelé, la vue est un exemple fictif.",
    "L'assistant propose d'ajouter une classe Paiement liée à Commande.",
    "Vue d'exemple : un diagramme de classes en Mermaid.",
    'Diff en attente de votre décision.',
    // Contact
    'Ouvert aux postes et aux missions freelance : software engineer, spécialiste IA agentique, lead tech',
    // Colophon (the rows are checked by colophon.spec.ts)
    'Comment ce site est fait.',
    "La direction artistique n'est pas un métier séparé : c'est ma manière de faire le reste.",
    // Footer
    'Code source : github.com/Eldenn/matthieu-chane-website',
  ]
  const missing = facts.filter((fact) => !body.includes(fact))
  expect(missing).toEqual([])
  const removed = [
    'Du code solide, des agents IA utiles, et une signature visuelle.',
    'PROJET PHARE',
    'LICENCE MIT // OPEN SOURCE',
    'SOFTWARE WITH TASTE',
    'Diagramme de séquence',
    'PREUVE // CE SITE',
  ]
  expect(removed.filter((text) => body.includes(text))).toEqual([])

  // The six career entries, most recent start first, with machine-readable dates.
  const dates = await page
    .locator('#parcours .log time')
    .evaluateAll((els) => els.map((el) => el.getAttribute('datetime')))
  expect(dates).toEqual([
    '2024-04',
    '2023-04',
    '2024-04',
    '2023-03',
    '2025-05',
    '2021-07',
    '2023-04',
    '2020-09',
    '2019-06',
    '2020-09',
  ])

  // Exactly the e-mail address and the four networks, with rel="me".
  const links = await page
    .locator('#contact .contact__links a')
    .evaluateAll((els) => els.map((el) => [el.getAttribute('href'), el.getAttribute('rel')]))
  expect(links).toEqual([
    ['mailto:matthieu.chanewenc@gmail.com', 'me noopener noreferrer'],
    ['https://linkedin.com/in/matthieu-chane-wen-ching', 'me noopener noreferrer'],
    ['https://github.com/Eldenn', 'me noopener noreferrer'],
    ['https://x.com/matthieu_chane', 'me noopener noreferrer'],
    ['https://instagram.com/matthieu_chane', 'me noopener noreferrer'],
  ])
  await expect(page.locator('#projets a[href*="coreloom-uml"]')).toHaveAttribute(
    'href',
    'https://github.com/Eldenn/coreloom-uml',
  )

  // Document metadata.
  await expect(page).toHaveTitle('Matthieu Chane · Software engineer, IA agentique, lead tech')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.locator('h1 img')).toHaveAttribute('alt', 'Matthieu Chane')
})

test('external links open in the same tab; the four networks keep rel="me"', async ({
  page,
  baseURL,
}) => {
  await openHome(page)
  const origin = new URL(baseURL!).origin
  // The site's links; the other windows repeat some of them.
  const links = await page.locator('#app-site a[href]').evaluateAll((els) =>
    els.map((el) => ({
      href: (el as HTMLAnchorElement).href,
      target: el.getAttribute('target'),
      rel: el.getAttribute('rel') ?? '',
      text: el.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    })),
  )
  const external = links.filter((link) => new URL(link.href).origin !== origin)
  expect(external.length).toBeGreaterThanOrEqual(6)
  // spec: no new tab, so no target at all (nor a "(nouvel onglet)" mention).
  expect(external.filter((link) => link.target !== null)).toEqual([])
  expect(await page.locator('[target]').count()).toBe(0)
  expect(links.filter((link) => /nouvel onglet/i.test(link.text))).toEqual([])
  const networks = /^https:\/\/(linkedin\.com|github\.com\/Eldenn$|x\.com|instagram\.com)/
  const social = external.filter((link) => networks.test(link.href))
  expect(social).toHaveLength(4)
  for (const link of social) expect(link.rel.split(/\s+/), link.href).toContain('me')
})

test('no phone, no e-mail but the contact one, no invented number in the page', async ({
  page,
}) => {
  await openHome(page)
  const html = await page.content()
  const text = fold(await page.locator('body').innerText())
  expect(html).not.toMatch(/tel:/i)
  // copy.md C-MAIL is the only address, in the contact links only.
  expect([...new Set(text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi))]).toEqual([
    'matthieu.chanewenc@gmail.com',
  ])
  expect(await page.locator('a[href^="mailto:"]:not(.contact__links a)').count()).toBe(0)
  // French phone numbers, with or without separators or +33.
  expect(text).not.toMatch(/(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/)
  expect(text).not.toMatch(/\b(stars?|étoiles|utilisateurs actifs|téléchargements)\b/i)
})

test('the Coreloom UI captures are served by the site and link to their stories', async ({
  page,
}) => {
  await openHome(page)
  const list = page.getByRole('list', { name: 'Captures du Storybook de Coreloom UI' })
  await list.scrollIntoViewIfNeeded()
  const captures = await list.locator('a').evaluateAll(async (links) =>
    Promise.all(
      links.map(async (a) => {
        const img = a.querySelector('img')!
        await img.decode()
        return {
          name: a.textContent,
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          src: img.getAttribute('src'),
          alt: (img.getAttribute('alt') ?? '').length > 20,
          // The attributes are the file's real size, so the reserved box has the picture's ratio.
          sized:
            img.naturalWidth === Number(img.getAttribute('width')) &&
            img.naturalHeight === Number(img.getAttribute('height')),
        }
      }),
    ),
  )
  const story = 'https://eldenn.github.io/coreloom-ui/storybook/?path=/story/'
  const expected = [
    ['Dashboard', 'blocks-dashboard--overview', 'dashboard'],
    ['Chat', 'blocks-ai-chat--conversation-story', 'chat'],
    ['Diagram editor', 'blocks-diagrams-diagram-editor--default', 'diagram-editor'],
  ]
  expect(captures).toEqual(
    expected.map(([name, id, file]) => ({
      name,
      href: story + id,
      target: null,
      src: `/projects/coreloom-ui/${file}.png`,
      alt: true,
      sized: true,
    })),
  )
})

test('the Duelheim captures are served by the site and link to the game', async ({ page }) => {
  await openHome(page)
  const list = page.getByRole('list', { name: 'Captures de Duelheim en combat' })
  await list.scrollIntoViewIfNeeded()
  const captures = await list.locator('a').evaluateAll(async (links) =>
    Promise.all(
      links.map(async (a) => {
        const img = a.querySelector('img')!
        await img.decode()
        return {
          name: a.textContent,
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          src: img.getAttribute('src'),
          alt: (img.getAttribute('alt') ?? '').length > 20,
          sized:
            img.naturalWidth === Number(img.getAttribute('width')) &&
            img.naturalHeight === Number(img.getAttribute('height')),
        }
      }),
    ),
  )
  expect(captures).toEqual(
    [
      ['Aperçu de combo', 'apercu-combo'],
      ['Ruée', 'ruee'],
      ['Cataclysme', 'cataclysme'],
    ].map(([name, file]) => ({
      name,
      href: 'https://play.duelheim.io/',
      target: null,
      src: `/projects/duelheim/${file}.webp`,
      alt: true,
      sized: true,
    })),
  )
})

test('the build values of the HUD are true', async ({ page }) => {
  await openHome(page)
  const version = JSON.parse(readFileSync('package.json', 'utf8')).version as string
  const hud = fold((await page.locator('.hero__hud').textContent()) ?? '')
  expect(hud).toContain(`VERSION ${version}`)
  // The build leaves the commit out when its working tree is dirty; when shown, it is a real one.
  const commit = hud.match(/COMMIT ([0-9a-f]{7})\b/)?.[1]
  if (commit) execFileSync('git', ['cat-file', '-e', `${commit}^{commit}`])
  else expect(hud).not.toContain('COMMIT')
  expect(hud).toMatch(/BUILD \d{4}-\d{2}-\d{2}\b/)
})
