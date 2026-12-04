import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)

await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`)
await p.waitForTimeout(7000)
console.log('板块数（.block-card）:', await p.locator('.block-card').count())
const sc = await p.evaluate(() => {
  const el = document.scrollingElement || document.documentElement
  return { scrollH: el.scrollHeight, clientH: el.clientHeight, canScroll: el.scrollHeight > el.clientHeight }
})
console.log('页面滚动:', JSON.stringify(sc))
const lb = await p.locator('.block-card').nth(1).boundingBox()
console.log('显示配方板块高度:', Math.round(lb?.height || 0))
console.log('板块标题:', (await p.locator('.block-title').allInnerTexts()).join(' + '))
await p.screenshot({ path: '/tmp/t1-top.png' })
// 新增板块字段数
const snTop = await p.locator('.block-card').first().locator('.sn').count()
console.log('新增板块字段序号数:', snTop)
// 显示板块表格
await p.locator('.block-card').nth(1).scrollIntoViewIfNeeded(); await p.waitForTimeout(800)
const t = await p.locator('.block-card').nth(1).locator('.el-scrollbar__wrap').first().evaluate(el => ({ sw: el.scrollWidth, cw: el.clientWidth }))
console.log('表格宽度: sw=%d cw=%d 溢出=%s', t.sw, t.cw, t.sw > t.cw)
console.log('表头列:', (await p.locator('.block-card').nth(1).locator('.el-table__header th').allInnerTexts()).map(x=>x.trim()).filter(Boolean).join(' | '))
console.log('列表行数:', await p.locator('.block-card').nth(1).locator('.el-table__body tr').count())
await p.screenshot({ path: '/tmp/t2-list.png' })

// 搜索
const kw = p.locator('.filter-keyword input')
await kw.fill('PF26120309'); await p.locator('button:has-text("查询")').click(); await p.waitForTimeout(1500)
console.log('搜索 PF26120309 行数:', await p.locator('.block-card').nth(1).locator('.el-table__body tr').count())
await p.locator('button:has-text("重置")').click(); await p.waitForTimeout(1500)
console.log('重置后行数:', await p.locator('.block-card').nth(1).locator('.el-table__body tr').count())
// 分页
const pager = await p.locator('.el-pagination').innerText().catch(() => '')
console.log('分页器:', pager.replace(/\s+/g, ' '))
// 查看
await p.locator('.block-card').nth(1).locator('button:has-text("查看")').first().click(); await p.waitForTimeout(1500)
const viewRows = await p.locator('.el-drawer .el-table__body tr').count()
console.log('查看抽屉字段行数:', viewRows, '| 首行:', (await p.locator('.el-drawer .el-table__body tr').first().innerText()).replace(/\s+/g, ' '))
await p.screenshot({ path: '/tmp/t3-view.png' })
// 切编辑
await p.locator('.el-drawer button:has-text("改为编辑")').click(); await p.waitForTimeout(2000)
console.log('编辑抽屉字段序号数:', await p.locator('.el-drawer .sn').count())
await p.screenshot({ path: '/tmp/t4-edit.png' })
await p.keyboard.press('Escape'); await p.waitForTimeout(1000)
// 直接编辑按钮
await p.locator('.block-card').nth(1).locator('button:has-text("编辑")').first().click(); await p.waitForTimeout(2000)
console.log('直接编辑 → 抽屉标题:', (await p.locator('.el-drawer__header').filter({ hasText: '编辑配方' }).last().innerText()).replace(/\s+/g, ' ').slice(0, 50))
await p.keyboard.press('Escape'); await p.waitForTimeout(1000)
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
