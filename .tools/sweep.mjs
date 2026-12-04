import { chromium } from 'playwright'
const pages = ['workbench','recipe','records','new-color','formula','inspection','dashboard','calibration','pigments','model']
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
for (const pg of pages) {
  const before = errs.length
  await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/${pg}`)
  await p.waitForTimeout(3500)
  const title = await p.locator('.page-title, .art-page-title, h1, .el-breadcrumb').first().innerText().catch(() => '?')
  const rows = await p.locator('.el-table__body tr').count()
  console.log(`${pg.padEnd(14)} rows=${String(rows).padEnd(3)} err=${errs.length - before} | ${title.replace(/\s+/g, ' ').slice(0, 40)}`)
}
console.log('--- ERRORS ---')
console.log(errs.length ? errs.join('\n') : 'none')
await b.close()
