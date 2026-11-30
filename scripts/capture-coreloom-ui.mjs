// Takes the Coreloom UI captures of the Projects section from the public Storybook, in its dark
// theme: the stories listed here, at the size each is drawn for. Run it to refresh them:
//   node scripts/capture-coreloom-ui.mjs
// The page never loads anything from the Storybook: the files are committed under public/.
import path from 'node:path'

import { chromium } from '@playwright/test'

const STORYBOOK = 'https://eldenn.github.io/coreloom-ui/storybook'
const OUT = path.resolve(import.meta.dirname, '../public/projects/coreloom-ui')
/** A story, the file it becomes and the width of its 16:10 viewport; `end` shows its last lines. */
const CAPTURES = [
  { story: 'blocks-dashboard--overview', file: 'dashboard', width: 1280 },
  { story: 'blocks-ai-chat--conversation-story', file: 'chat', width: 800, end: true },
  { story: 'blocks-diagrams-diagram-editor--default', file: 'diagram-editor', width: 1280 },
]

const browser = await chromium.launch()
for (const { story, file, width, end } of CAPTURES) {
  const page = await browser.newPage({
    viewport: { width, height: (width * 10) / 16 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  await page.goto(`${STORYBOOK}/iframe.html?id=${story}&viewMode=story`, {
    waitUntil: 'networkidle',
  })
  await page.evaluate(() => document.fonts.ready)
  if (end) {
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('*')) el.scrollTop = el.scrollHeight
    })
  }
  await page.waitForTimeout(1000)
  await page.screenshot({ path: path.join(OUT, `${file}.png`) })
  await page.close()
  console.log(`${file}.png  ${width} × ${(width * 10) / 16}  ${story}`)
}
await browser.close()
