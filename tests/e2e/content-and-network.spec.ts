// Runtime requests and content: same origin only, the copy deck facts, no e-mail or phone.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { expect, test } from '@playwright/test'

import { openHome, scrollThrough } from './support/home'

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
  await page.locator('.motion-toggle--nav').click()
  await page.locator('.motion-toggle--nav').click()
  await page.waitForTimeout(2_000)
  expect(foreign).toEqual([])
  expect(failed).toEqual([])
  expect(errors).toEqual([])
})

/** Visible text with French no-break spaces folded to plain spaces. */
const fold = (text: string) =>
  text
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

test('the page states the facts of the copy deck', async ({ page }) => {
  await openHome(page)
  // textContent: innerText would return the CSS uppercase of the HUD and the h3s.
  const body = fold((await page.locator('body').textContent()) ?? '')
  const facts = [
    // Hero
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
    'Bordeaux (Cenon), France',
    'Français natif, anglais professionnel',
    'Licence pro TLWTM, Université de Poitiers (2019-2020)',
    'BTS SIO (2017-2019)',
    'React / React Native / TypeScript / JavaScript / Node.js / PHP / Symfony / MySQL / Redis / Java Android / Datadog / Git',
    // Pillars
    'Du code solide, des agents IA utiles, et une signature visuelle.',
    // Project
    '03 // PROJET PHARE // EN COURS',
    'Draw your software architectures in UML, and share them with a link.',
    "L'IA propose, l'humain valide.",
    "Le projet est en cours : plusieurs fonctions de l'assistant sont derrière des feature flags désactivés par défaut.",
    'AdonisJS v7 / React 19 / TypeScript strict / pnpm / Turborepo',
    'LICENCE MIT // OPEN SOURCE',
    // Contact
    'Ouvert aux postes et aux missions freelance : software engineer, spécialiste IA agentique, lead tech',
  ]
  const missing = facts.filter((fact) => !body.includes(fact))
  expect(missing).toEqual([])

  // The six career entries, most recent start first, with machine-readable dates.
  const dates = await page
    .locator('.log time')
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

  // Exactly the four networks, with rel="me".
  const links = await page
    .locator('.contact__links a')
    .evaluateAll((els) => els.map((el) => [el.getAttribute('href'), el.getAttribute('rel')]))
  expect(links).toEqual([
    ['https://linkedin.com/in/matthieu-chane-wen-ching', 'me noopener noreferrer'],
    ['https://github.com/Eldenn', 'me noopener noreferrer'],
    ['https://x.com/matthieu_chane', 'me noopener noreferrer'],
    ['https://instagram.com/matthieu_chane', 'me noopener noreferrer'],
  ])
  await expect(page.locator('a[href*="coreloom-uml"]')).toHaveAttribute(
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
  const links = await page.locator('a[href]').evaluateAll((els) =>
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

test('no e-mail, phone, invented number or other project in the page', async ({ page }) => {
  await openHome(page)
  const html = await page.content()
  const text = fold(await page.locator('body').innerText())
  expect(html).not.toMatch(/mailto:|tel:/i)
  expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)
  // French phone numbers, with or without separators or +33.
  expect(text).not.toMatch(/(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/)
  // "coreloom" appears only as "Coreloom UML".
  expect(text.match(/coreloom(?! UML)/gi) ?? []).toEqual([])
  expect(text).not.toMatch(/\b(stars?|étoiles|utilisateurs actifs|téléchargements)\b/i)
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
