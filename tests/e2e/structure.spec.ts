// Structure of the v2 page (spec.md §2, §2.5, §4.7, §6): the navigation and its anchors, the
// career log's one line per entry and its fallback, the HUD regime.
import { expect, test } from '@playwright/test'

import { fold, openHome, SECTION_IDS } from './support/home'

test('the nav lists Parcours, Projets, Contact and every in-page link has a target', async ({
  page,
}) => {
  await openHome(page)
  const nav = await page
    .locator('nav[aria-label="Navigation principale"] .nav-link')
    .evaluateAll((els) => els.map((el) => [el.textContent?.trim(), el.getAttribute('href')]))
  expect(nav).toEqual([
    ['Parcours', '#parcours'],
    ['Projets', '#projets'],
    ['Contact', '#contact'],
  ])
  const sections = await page
    .locator('#contenu > section[id]:not([hidden])')
    .evaluateAll((els) => els.map((el) => el.id))
  expect(sections).toEqual(['top', ...SECTION_IDS])
  // Every href="#…" of the page resolves to an element; no #piliers is left anywhere.
  const dangling = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute('href')!.slice(1))
      .filter((id) => id !== '' && document.getElementById(decodeURIComponent(id)) === null),
  )
  expect(dangling).toEqual([])
  await expect(page.locator('#piliers, [href="#piliers"]')).toHaveCount(0)
  // One h2 per section, in order, named by aria-labelledby (the colophon is there, hidden).
  const heads = await page
    .locator('#contenu > section[aria-labelledby]')
    .evaluateAll((els) =>
      els.map((el) => document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent),
    )
  expect(heads).toEqual(['Parcours', 'Projets', 'Contact', 'Colophon'])
  await expect(page.locator('#contenu h2')).toHaveCount(4)
})

test('each career entry shows its outcome, then its details when it has some', async ({ page }) => {
  await openHome(page)
  const entries = await page.locator('#parcours .log > li').evaluateAll((items) =>
    items.map((li) => ({
      title: li.querySelector('h3')?.textContent ?? '',
      outcome: li.querySelector('.log__outcome')?.textContent ?? null,
      details: li.querySelector('.log__outcome + .log__details')?.textContent ?? null,
      paragraphs: li.querySelectorAll('p').length,
      lists: li.querySelectorAll('ul, ol').length,
    })),
  )
  // copy.md §4: every entry has its outcome (P-n-OUTCOME); only Lead Tech has details after it.
  const folded = (text: string | null) => text && fold(text)
  expect(
    entries.map((e) => ({ ...e, outcome: folded(e.outcome), details: folded(e.details) })),
  ).toEqual([
    {
      title: 'Lead Tech',
      outcome:
        "J'encadre trois développeurs et je tiens la direction technique de la plateforme : les gestionnaires de sinistres ont migré leurs outils vers notre nouvelle application de gestion de sinistres.",
      details:
        "Direction technique de la plateforme, architecture, revue de code, standards de livraison, monitoring et réponse aux incidents avec Datadog, DevOps et automatisation des mises en production, encadrement de l'équipe.",
      paragraphs: 4,
      lists: 0,
    },
    {
      title: 'Fullstack Developer',
      outcome:
        "J'ai construit la plateforme en petite équipe, de sa première version à un produit utilisé et mis en production chaque jour.",
      details: null,
      paragraphs: 3,
      lists: 0,
    },
    {
      title: 'Mentor',
      outcome:
        "J'ai accompagné des étudiants en développement web jusqu'à leurs soutenances : deux ans à expliquer des choix techniques à des non-experts.",
      details: null,
      paragraphs: 3,
      lists: 0,
    },
    {
      title: 'Full Stack Developer',
      outcome:
        "J'ai livré des applications web et mobiles créées de zéro pour les clients de l'agence, sur des cycles courts et plusieurs projets à la fois.",
      details: null,
      paragraphs: 3,
      lists: 0,
    },
    {
      title: 'Développeur freelance',
      outcome:
        'Je mène seul chaque application web ou mobile, du recueil du besoin à la passation.',
      details: null,
      paragraphs: 3,
      lists: 0,
    },
    {
      title: 'Analyste programmeur',
      outcome: "J'ai construit des applications web et mobiles, de l'analyse à la livraison.",
      details: null,
      paragraphs: 3,
      lists: 0,
    },
  ])
  await expect(page.locator('.log__duties')).toHaveCount(0)
})

test('an outcome line has the style of spec §2.5', async ({ page }) => {
  // A 200-character outcome, longer than any real one, put where the component puts them, to read
  // the site's own CSS on it (the 62ch cap shows only on a long line).
  await openHome(page)
  const style = await page
    .locator('#parcours .log > li')
    .first()
    .evaluate((li) => {
      const p = document.createElement('p')
      p.className = 'log__outcome'
      p.textContent = 'x'.repeat(200)
      const org = li.querySelector('.log__org')!
      org.after(p)
      const s = getComputedStyle(p)
      const ch = (() => {
        const probe = document.createElement('span')
        probe.textContent = '0'
        probe.style.position = 'absolute'
        p.append(probe)
        const width = probe.getBoundingClientRect().width
        probe.remove()
        return width
      })()
      const result = {
        family: s.fontFamily
          .split(',')[0]!
          .trim()
          .replace(/^["']|["']$/g, ''),
        weight: s.fontWeight,
        size: s.fontSize,
        color: s.color,
        maxWidthCh: Math.round(parseFloat(s.maxWidth) / ch),
        label: getComputedStyle(p, '::before').content,
      }
      p.remove()
      return result
    })
  expect(style).toEqual({
    family: 'Chakra Petch',
    weight: '600',
    size: '17px',
    color: 'rgb(233, 238, 240)', // --os
    maxWidthCh: 62,
    label: 'none', // no "Résultat :" before it
  })
})

test('no placeholder, no empty element, no dangling line anywhere in the page', async ({
  page,
}) => {
  await openHome(page)
  const html = await page.content()
  expect(html).not.toMatch(/à compléter|TO_COMPLETE/i)
  // No empty paragraph or list item (whitespace only counts as empty), decorative nodes aside.
  const empty = await page.evaluate(() =>
    [...document.querySelectorAll('body p, body li, body dd, body dt, body h2, body h3')]
      .filter((el) => !el.closest('[aria-hidden="true"]'))
      .filter((el) => (el.textContent ?? '').trim() === '' && !el.querySelector('img, svg'))
      .map((el) => el.outerHTML.slice(0, 80)),
  )
  expect(empty).toEqual([])
  // spec.md §6: no career line ends with "—" or ":" (a label left without its value).
  const dangling = await page
    .locator('.log p')
    .evaluateAll((els) =>
      els.map((el) => (el.textContent ?? '').trim()).filter((t) => /[—:]$/.test(t)),
    )
  expect(dangling).toEqual([])
})

test('career dates: 13 px or more, platine, tabular, never in the HUD style', async ({ page }) => {
  await openHome(page)
  const dates = await page.locator('#parcours .log__dates').evaluateAll((els) =>
    els.map((el) => {
      const s = getComputedStyle(el)
      return {
        fontSize: parseFloat(s.fontSize),
        color: s.color,
        numeric: s.fontVariantNumeric,
        inHud: el.closest('.hud') !== null || el.classList.contains('hud'),
        times: el.querySelectorAll('time').length,
      }
    }),
  )
  expect(dates).toHaveLength(6)
  for (const date of dates) {
    expect(date.fontSize).toBeGreaterThanOrEqual(13)
    expect(date).toMatchObject({
      color: 'rgb(197, 205, 209)',
      numeric: 'tabular-nums',
      inHud: false,
    })
    expect(date.times).toBeGreaterThanOrEqual(1)
  }
})

test('HUD regime: no "0n //" eyebrow, the HUD style only on the four true-data uses', async ({
  page,
}) => {
  await openHome(page)
  const text = fold((await page.locator('body').textContent()) ?? '')
  expect(text.match(/\b\d{2} \/\//g) ?? []).toEqual([])
  await expect(page.locator('.eyebrow, .section-eyebrow, .section-head__eyebrow')).toHaveCount(0)
  // spec.md §4.7: role line, status line, hero build line (with the clock), the streaks' line when
  // the hero draws commits, and footer build line. The hero's status and build lines share the
  // .hero__hud block.
  const huds = await page.locator('#app-site .hud').evaluateAll((els) =>
    els.map((el) => ({
      where: el.closest('.hero') ? 'hero' : el.closest('footer') ? 'footer' : 'elsewhere',
      text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
    })),
  )
  const streaks = huds.length === 4 ? huds.splice(2, 1) : []
  expect(huds.map((h) => h.where)).toEqual(['hero', 'hero', 'footer'])
  for (const line of streaks) {
    expect(line.where).toBe('hero')
    expect(line.text).toMatch(/^STRIES · \d+ COMMITS$/)
  }
  expect(huds[0]!.text).toBe('LEAD TECH · SOFTWARE ENGINEER · AGENTIC AI')
  expect(huds[1]!.text).toMatch(
    /^STATUT · OUVERT AUX POSTES ET AUX MISSIONS FREELANCE.*VERSION \S+.*BUILD \d{4}-\d{2}-\d{2}.*BORDEAUX/,
  )
  expect(huds[2]!.text).toMatch(
    /^VERSION \S+ \/\/ (COMMIT [0-9a-f]{7} \/\/ )?BUILD \d{4}-\d{2}-\d{2}$/,
  )
  // The converted texts are plain text now (spec.md §4.7).
  for (const selector of ['.facts dt', '.project__meta', '.site-footer__tagline']) {
    const inHud = await page
      .locator(selector)
      .evaluateAll((els) => els.filter((el) => el.closest('.hud')).length)
    expect(inHud, selector).toBe(0)
  }
  const terms = await page
    .locator('#parcours .facts dt')
    .evaluateAll((els) => els.map((el) => [el.textContent, getComputedStyle(el).textTransform]))
  expect(terms).toEqual([
    ['Base', 'none'],
    ['Langues', 'none'],
    ['Formation', 'none'],
    ['Stack', 'none'],
  ])
  await expect(page.locator('.site-footer__tagline')).toHaveText('Software with taste.')
  expect(
    await page
      .locator('.site-footer__tagline')
      .evaluate((el) => getComputedStyle(el).textTransform),
  ).toBe('none')
})
