import { chromium } from 'playwright'
const t = process.argv[2]
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
p.on('console', m => { if (['error','warning'].includes(m.type())) console.log('['+m.type()+']', m.text().slice(0,500)) })
p.on('pageerror', e => console.log('[pageerror]', e.message))
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1000)
const h = await p.locator('.dv_handler').boundingBox()
const box = await p.locator('.drag_verify').boundingBox()
const dx = box.width - h.width + 6
await p.mouse.move(h.x + h.width/2, h.y + h.height/2); await p.mouse.down()
for (let i=1;i<=20;i++){ await p.mouse.move(h.x + h.width/2 + (dx*i)/20, h.y + h.height/2); await p.waitForTimeout(15) }
await p.mouse.up(); await p.waitForTimeout(400)
await p.locator('button:has-text("登录")').first().click()
await p.waitForTimeout(4000)
await p.goto('http://127.0.0.1:3006/?r=' + Date.now() + '#/sci/' + t)
await p.waitForTimeout(6000)
await p.screenshot({ path: '/tmp/shot-' + t + '.png', fullPage: true })
await b.close()
