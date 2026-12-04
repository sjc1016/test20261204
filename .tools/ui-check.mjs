import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(6000)
console.log('首屏标题:', await p.locator('.block-title, .section-title, h3').first().innerText().catch(() => 'N/A'))
// token 是否生效
const tk = await p.evaluate(() => {
  const cs = getComputedStyle(document.documentElement)
  const btn = document.querySelector('.el-button')
  const smBtn = document.querySelector('.el-button--small')
  const row = document.querySelector('.el-table__row')
  return {
    space: cs.getPropertyValue('--space-3').trim(),
    fontSizeBody: cs.getPropertyValue('--font-size-body').trim(),
    controlSm: cs.getPropertyValue('--control-height-sm').trim(),
    elSizeSmall: cs.getPropertyValue('--el-component-size-small').trim(),
    btnH: btn ? Math.round(btn.getBoundingClientRect().height) : null,
    smBtnH: smBtn ? Math.round(smBtn.getBoundingClientRect().height) : null,
    rowH: row ? Math.round(row.getBoundingClientRect().height) : null,
    density: document.querySelector('.ui-table')?.getAttribute('data-density') || document.querySelector('[data-density]')?.getAttribute('data-density')
  }
})
console.log('tokens/尺寸:', JSON.stringify(tk))
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
