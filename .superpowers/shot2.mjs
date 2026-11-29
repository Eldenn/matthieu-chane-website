import { chromium } from '@playwright/test'
const [out, w, h, ...ids] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: +w, height: +h } })
await p.goto('http://127.0.0.1:4321/os')
await p.locator('.os[data-os-ready]').waitFor()
for (const id of ids) {
  if (id.startsWith('@')) await p.locator(id.slice(1)).click()
  else await p.locator(`.os-icon[data-app="${id}"]`).click()
}
await p.waitForTimeout(400)
await p.screenshot({ path: out })
await b.close()
