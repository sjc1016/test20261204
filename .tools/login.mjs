import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1500, height: 950 } })
p.on('console', m => { if (m.type()==='error') console.log('[err]', m.text().slice(0,200)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
await p.screenshot({ path: '/tmp/login.png', fullPage: true })
console.log(p.url())
await b.close()
