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
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(7000)
// 板块一
await p.screenshot({ path: '/tmp/p1-create.png' })
// 板块二（滚到列表）
await p.locator('.block-card').nth(1).scrollIntoViewIfNeeded(); await p.waitForTimeout(1000)
await p.screenshot({ path: '/tmp/p2-list.png' })
// 查看抽屉
await p.locator('.block-card').nth(1).locator('button:has-text("查看")').nth(3).click(); await p.waitForTimeout(1500)
await p.screenshot({ path: '/tmp/p3-view.png' })
// 编辑抽屉
await p.locator('.el-drawer button:has-text("改为编辑")').click(); await p.waitForTimeout(2000)
await p.screenshot({ path: '/tmp/p4-edit.png' })
await b.close()
