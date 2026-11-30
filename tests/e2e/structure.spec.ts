// Structure of the v2 page (spec.md §2, §2.5, §4.7, §6): the navigation and its anchors, the
// career log's one line per entry and its fallback, the HUD regime.
import { expect, test } from '@playwright/test'

import { fold, openHome, SECTION_IDS } from './support/home'

test('the nav lists Parcours, Projets, Contact, Colophon and every in-page link has a target', async ({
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
    ['Colophon', '#colophon'],
  ])
  const sections = await page
    .locator('#contenu > section[id]')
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
  // One h2 per section, in order, named by aria-labelledby.
  const heads = await page
    .locator('#contenu > section[aria-labelledby]')
    .evaluateAll((els) =>
      els.map((el) => document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent),
    )
  expect(heads).toEqual(['Parcours', 'Projets', 'Contact', 'Colophon'])
  await expect(page.locator('#contenu h2')).toHaveCount(4)
})

test('each career entry shows one line: its outcome, otherwise its details, otherwise none', async ({
  page,
}) => {
  await openHome(page)
  const entries = await page.locator('#parcours .log > li').evaluateAll((items) =>
    items.map((li) => ({
      title: li.querySelector('h3')?.textContent ?? '',
      outcome: li.querySelector('.log__outcome')?.textContent ?? null,
      details: li.querySelector('.log__details')?.textContent ?? null,
      paragraphs: li.querySelectorAll('p').length,
      lists: li.querySelectorAll('ul, ol').length,
    })),
  )
  // copy.md §4: no outcome is provided yet (P-n-OUTCOME is "[à compléter]"), so the fallback
  // applies: details for P-1, P-3 and P-5, nothing for P-2, P-4 and P-6.
  expect(entries.map((e) => ({ ...e, details: e.details && fold(e.details) }))).toEqual([
    {
      title: 'Lead Tech',
      outcome: null,
      details:
        "Direction technique de la plateforme, architecture, revue de code, standards de livraison, monitoring et réponse aux incidents avec Datadog, DevOps et automatisation des mises en production, encadrement de l'équipe.",
      paragraphs: 3,
      lists: 0,
    },
    { title: 'Fullstack Developer', outcome: null, details: null, paragraphs: 2, lists: 0 },
    {
      title: 'Mentor',
      outcome: null,
      details: "Accompagnement d'étudiants en développement web.",
      paragraphs: 3,
      lists: 0,
    },
    { title: 'Full Stack Developer', outcome: null, details: null, paragraphs: 2, lists: 0 },
    {
      title: 'Développeur freelance',
      outcome: null,
      details: 'Applications web et mobiles, du cadrage à la livraison.',
      paragraphs: 3,
      lists: 0,
    },
    { title: 'Analyste programmeur', outcome: null, details: null, paragraphs: 2, lists: 0 },
  ])
  await expect(page.locator('.log__duties')).toHaveCount(0)
})

test('an outcome line, once provided, has the style of spec §2.5', async ({ page }) => {
  // No outcome is provided yet (copy.md P-n-OUTCOME), so the rendered page has none: inject one
  // in the first entry, where the component would put it, and read the site's own CSS on it.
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
