import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1024, height: 900 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(10) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(5000)
console.log(JSON.stringify(await p.evaluate(() => {
  const card = [...document.querySelectorAll('.sec-card')].find(c => c.innerText.includes('六、CMYK'))
  const num = card.querySelector('.cmyk-num')
  const wr = num.querySelector('.el-input__wrapper')
  const inp = num.querySelector('input')
  const inc = num.querySelector('.el-input-number__increase')
  const cs = e => { const s = getComputedStyle(e); return { w: s.width, pad: s.padding, bw: s.borderWidth, pos: s.position, of: Math.round(e.getBoundingClientRect().width), ch: s.boxSizing } }
  return { num: cs(num), wrapper: cs(wr), input: cs(inp), inc: cs(inc), outer: num.outerHTML.slice(0, 400) }
}), null, 1))
await b.close()
