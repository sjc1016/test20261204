import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const html = await p.locator('form').first().innerHTML().catch(()=> 'no form')
console.log((html||'').slice(0, 3000))
await b.close()
