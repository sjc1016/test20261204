import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1280, height: 1000 } })
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(6000)
const card = p.locator('.sec-card').filter({ hasText: '六、CMYK' }).first()
await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
await card.screenshot({ path: '/tmp/cmyk-before.png' })
console.log('card', JSON.stringify(await card.boundingBox()))
const info = await p.evaluate(() => {
  const card = [...document.querySelectorAll('.sec-card')].find(c => c.innerText.includes('六、CMYK'))
  const t = card.querySelector('.el-table__body-wrapper, .el-scrollbar__wrap')
  const tw = card.querySelector('table')
  const inp = card.querySelector('.el-input-number')
  const iw = inp.querySelector('.el-input')
  const rect = e => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } }
  return { cardW: Math.round(card.getBoundingClientRect().width), tableW: Math.round(tw.getBoundingClientRect().width), wrapW: t ? Math.round(t.getBoundingClientRect().width) : null, inp: rect(inp), inpInner: rect(iw), scrollX: t ? t.scrollWidth : null }
})
console.log('measure', JSON.stringify(info))
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
