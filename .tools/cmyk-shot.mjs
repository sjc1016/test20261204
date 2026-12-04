import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(6000)
const card = p.locator('.sec-card').filter({ hasText: '六、CMYK' }).first()
await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400)
const nums = card.locator('.cmyk-num input')
const vals = [12, 24, 36, 48, 13.2, 22.1, 39.75, 50]
for (let i = 0; i < 8; i++) { await nums.nth(i).fill(String(vals[i])); await nums.nth(i).blur(); await p.waitForTimeout(60) }
await card.screenshot({ path: '/home/user/sci-admin/docs/screenshots/15-recipe-cmyk.png' })
await p.screenshot({ path: '/tmp/page-cmyk-1440.png' })
console.log('saved')
await b.close()
