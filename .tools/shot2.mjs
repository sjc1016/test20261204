import { chromium } from 'playwright'
const b = await chromium.launch()
for (const w of [1440, 1180, 1024, 900]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1000)
  const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
  await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
  for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(10) }
  await p.mouse.up(); await p.waitForTimeout(300)
  await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
  await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(5000)
  const card = p.locator('.sec-card').filter({ hasText: '六、CMYK' }).first()
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
  const m = await p.evaluate(() => {
    const card = [...document.querySelectorAll('.sec-card')].find(c => c.innerText.includes('六、CMYK'))
    const wrap = card.querySelector('.el-table__body-wrapper') || card.querySelector('.el-scrollbar__wrap')
    const tbl = card.querySelector('table')
    const tnum = card.querySelector('.el-input-number')
    return { cardW: Math.round(card.getBoundingClientRect().width), tblW: Math.round(tbl.getBoundingClientRect().width), wrapW: Math.round(wrap.getBoundingClientRect().width), wrapScroll: wrap.scrollWidth, numW: Math.round(tnum.getBoundingClientRect().width) }
  })
  console.log(w, JSON.stringify(m))
  await card.screenshot({ path: `/tmp/cmyk-${w}.png` })
  await p.close()
}
await b.close()
