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

await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe/edit?id=1`)
await p.waitForTimeout(6000)
// 序号徽标总数
const sns = await p.locator('.sn').allInnerTexts()
console.log('页面上序号徽标数（不含清单抽屉）:', sns.length, '首尾:', sns[0], sns[sns.length - 1])
const uniq = [...new Set(sns.map(Number))].sort((a, b) => a - b)
console.log('序号是否连续 1~87:', JSON.stringify(uniq) === JSON.stringify(Array.from({length: 87}, (_, i) => i + 1)), '共', uniq.length)
console.log('字段名标签数（.field-key）:', await p.locator('.field-key').count())
console.log('色种格数:', await p.locator('.pigment-cell').count())
await p.screenshot({ path: '/tmp/s1-top.png' })
// 各分区标题
console.log('分区:', (await p.locator('.card-title').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()).join(' | '))
// 滚到色种区
await p.locator('.pigment-grid').scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
await p.screenshot({ path: '/tmp/s2-pigments.png' })
// △ / CMYK 区
await p.locator('.group-delta').scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
await p.screenshot({ path: '/tmp/s3-delta.png' })
await p.locator('.group-cmyk').scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
await p.screenshot({ path: '/tmp/s4-cmyk.png' })
// 字段清单抽屉：87 行 + 序号
await p.locator('button:has-text("字段清单")').click(); await p.waitForTimeout(1500)
const drawerRows = await p.locator('.el-drawer .el-table__body tr').count()
const firstSn = await p.locator('.el-drawer .el-table__body tr').first().innerText()
const lastSn = await p.locator('.el-drawer .el-table__body tr').last().innerText()
console.log('字段清单行数:', drawerRows, '| 首行:', firstSn.replace(/\s+/g, ' '), '| 末行:', lastSn.replace(/\s+/g, ' '))
await p.screenshot({ path: '/tmp/s5-drawer.png' })
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
