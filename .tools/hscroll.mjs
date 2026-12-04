import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width/2, h.y + h.height/2); await p.mouse.down()
for (let i=1;i<=20;i++){ await p.mouse.move(h.x+h.width/2+((box.width-h.width+6)*i)/20, h.y+h.height/2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.locator('.el-menu-item:has-text("配方")').first().click(); await p.waitForTimeout(4500)
const r = await p.evaluate(() => {
  const wrap = [...document.querySelectorAll('.el-scrollbar__wrap, .el-table__body-wrapper')].map(w => ({ sw: w.scrollWidth, cw: w.clientWidth })).filter(x => x.sw > 0)
  return { max: Math.max(...wrap.map(w => w.sw - w.cw)) }
})
console.log('横向溢出(px):', r.max)
await b.close()
