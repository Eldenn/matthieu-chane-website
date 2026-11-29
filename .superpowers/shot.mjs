import { chromium } from '@playwright/test'
const [url, out, w, h] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: +w || 1280, height: +h || 800 } })
await p.goto(url)
await p.waitForTimeout(600)
await p.screenshot({ path: out })
await b.close()
