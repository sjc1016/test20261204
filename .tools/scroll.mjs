import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(3000)
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(6000)
const chain = await p.evaluate(() => {
  let el = document.querySelector('.recipe-page')
  const out = []
  while (el && el !== document.documentElement) {
    const cs = getComputedStyle(el)
    out.push({
      cls: (el.className || el.tagName).toString().slice(0, 60),
      h: Math.round(el.getBoundingClientRect().height),
      sh: el.scrollHeight,
      overflow: cs.overflowY,
      height: cs.height
    })
    el = el.parentElement
  }
  return out
})
console.log(chain.map(c => `${c.cls} | h=${c.h} sh=${c.sh} overflow=${c.overflow} height=${c.height}`).join('\n'))
await b.close()
