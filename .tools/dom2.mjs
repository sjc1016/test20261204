import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const html = await p.locator('form').first().innerHTML()
const i = html.indexOf('drag')
console.log(html.slice(Math.max(0,i-1500), i+2500))
await b.close()
