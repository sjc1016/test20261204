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
  const out = []
  let e = num.querySelector('input')
  while (e && e !== card) {
    const s = getComputedStyle(e)
    out.push({ cls: e.className.slice(0, 40), w: s.width, pad: s.padding, minW: s.minWidth, display: s.display, of: Math.round(e.getBoundingClientRect().width) })
    e = e.parentElement
  }
  return out
}), null, 1))
await b.close()
