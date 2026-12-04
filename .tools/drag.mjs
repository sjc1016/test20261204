import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
p.on('response', r => { if (r.url().includes('/api/auth')) console.log('API', r.status(), r.url()) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1000)
const h = await p.locator('.dv_handler').boundingBox()
const box = await p.locator('.drag_verify').boundingBox()
console.log(h, box)
const bar = p.locator('.dv_progress_bar')
const q = async () => p.evaluate(() => {
  const el = document.querySelector('.drag_verify')
  return { style: el.getAttribute('style'), progress: document.querySelector('.dv_progress_bar').getAttribute('style') }
})
console.log('before', await q())
await p.mouse.move(h.x + h.width/2, h.y + h.height/2)
await p.mouse.down()
for (let i = 1; i <= 12; i++) {
  await p.mouse.move(h.x + h.width/2 + (300 * i) / 12, h.y + h.height/2)
  await p.waitForTimeout(20)
}
await p.waitForTimeout(200)
console.log('during', await q())
await p.mouse.up()
await p.waitForTimeout(800)
console.log('after', await q())
await p.screenshot({ path: '/tmp/drag.png' })
await b.close()
