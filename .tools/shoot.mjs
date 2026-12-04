import { chromium } from 'playwright'
const targets = process.argv.slice(2)
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } })
const p = await ctx.newPage()
const errs = []
p.on('console', m => { if (m.type()==='error') errs.push(m.text().slice(0,300)) })
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))

async function login() {
  await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1000)
  if (p.url().includes('login')) {
    const h = await p.locator('.dv_handler').boundingBox()
    const box = await p.locator('.drag_verify').boundingBox()
    if (h && box) {
      const dx = box.width - h.width + 6
      await p.mouse.move(h.x + h.width/2, h.y + h.height/2)
      await p.mouse.down()
      for (let i = 1; i <= 20; i++) {
        await p.mouse.move(h.x + h.width/2 + (dx * i) / 20, h.y + h.height/2)
        await p.waitForTimeout(15)
      }
      await p.mouse.up()
      await p.waitForTimeout(600)
    }
    await p.locator('button:has-text("登录")').first().click()
    await p.waitForTimeout(4500)
  }
}
await login()
console.log('url after login:', p.url())
for (const t of targets) {
  await p.goto('http://127.0.0.1:3006/?r=' + Date.now() + '#/sci/' + t)
  await p.waitForTimeout(3000)
  await p.screenshot({ path: '/tmp/shot-' + t + '.png', fullPage: true })
  console.log('shot', t)
}
console.log('--- errors ---\n' + (errs.join('\n') || 'none'))
await b.close()
