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
  return [...card.querySelectorAll('.cmyk-num')].slice(0, 2).map(n => ({
    num: Math.round(n.getBoundingClientRect().width),
    input: Math.round(n.querySelector('.el-input').getBoundingClientRect().width),
    inner: Math.round(n.querySelector('input').getBoundingClientRect().width),
    ctrl: Math.round(n.querySelector('.el-input-number__increase').getBoundingClientRect().width)
  }))
})))
await b.close()
