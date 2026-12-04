import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message.slice(0,140)))
p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0,140)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width/2, h.y + h.height/2); await p.mouse.down()
for (let i=1;i<=20;i++){ await p.mouse.move(h.x+h.width/2+((box.width-h.width+6)*i)/20, h.y+h.height/2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)

// 1. 配方页（token 化后的列表全貌）
await p.locator('.el-menu-item:has-text("配方")').first().click(); await p.waitForTimeout(4000)
await p.screenshot({ path: '/home/user/sci-admin/docs/screenshots/16-token-recipe-list.png' })

// 2. 显示配方卡片（表格密度 compact + 操作按钮 sm）
const list = p.locator('.block-card').nth(1)
await list.scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
await list.screenshot({ path: '/home/user/sci-admin/docs/screenshots/17-token-recipe-table.png' })

// 3. 抽屉档位验证（查看抽屉 md / lg）
await list.locator('button:has-text("查看")').first().click(); await p.waitForTimeout(2000)
const d = await p.evaluate(() => {
  const ds = [...document.querySelectorAll('.el-drawer')].filter(e => e.offsetParent !== null)
  const el = ds[ds.length - 1]
  return { w: Math.round(el.getBoundingClientRect().width), size: el.getAttribute('data-size') }
})
console.log('抽屉宽度档位:', JSON.stringify(d))
await p.screenshot({ path: '/home/user/sci-admin/docs/screenshots/18-token-drawer.png' })

const m = await p.evaluate(() => {
  const btn = document.querySelector('.ui-button')
  return {
    btnH: btn ? Math.round(btn.getBoundingClientRect().height) : null,
    density: document.querySelector('[data-density]')?.getAttribute('data-density')
  }
})
console.log('控件/密度:', JSON.stringify(m))
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
