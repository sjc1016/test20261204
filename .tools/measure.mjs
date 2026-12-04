import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width/2, h.y + h.height/2); await p.mouse.down()
for (let i=1;i<=20;i++){ await p.mouse.move(h.x+h.width/2+((box.width-h.width+6)*i)/20, h.y+h.height/2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.locator('.el-menu-item:has-text("配方")').first().click(); await p.waitForTimeout(4000)
const m = await p.evaluate(() => {
  const btns = [...document.querySelectorAll('.ui-button, .ui-button.el-button')]
  const bySize = {}
  btns.forEach(b => { const s = b.getAttribute('data-size'); bySize[s] = Math.round(b.getBoundingClientRect().height) })
  const rows = [...document.querySelectorAll('.ui-table .el-table__row, .art-table .el-table__row')]
  const densities = new Set([...document.querySelectorAll('[data-density]')].map(e => e.getAttribute('data-density')))
  const inputs = [...document.querySelectorAll('.ui-input .el-input__wrapper, .ui-select .el-select__wrapper')].map(e => Math.round(e.getBoundingClientRect().height))
  return {
    btnH: bySize,
    rowH: rows.slice(0, 3).map(r => Math.round(r.getBoundingClientRect().height)),
    densities: [...densities],
    inputH: [...new Set(inputs)],
    sectionTitle: getComputedStyle(document.querySelector('.section-title')).fontSize,
    body: getComputedStyle(document.querySelector('.el-table__cell') || document.body).fontSize
  }
})
console.log(JSON.stringify(m, null, 1))
await p.screenshot({ path: '/tmp/recipe-after.png', fullPage: false })
await b.close()
