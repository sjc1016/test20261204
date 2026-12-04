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
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(7000)

const list = p.locator('.block-card').nth(1)
const before = await list.locator('.el-table__body tr').count()
const totalBefore = await list.locator('.block-desc').innerText()
// 在新增板块填最小信息并提交
const setField = async (sn, val) => {
  const item = p.locator('.block-card').first().locator('.el-form-item').filter({ has: p.locator(`.sn:text-is("${sn}")`) }).first()
  const i = item.locator('input').first(); await i.fill(String(val)); await i.blur(); await p.waitForTimeout(100)
}
await setField(5, 'AAL(2)100'); await setField(6, 'SKC01-777777'); await setField(7, '金高丽'); await setField(10, '测试浅灰')
const cell = p.locator('.block-card').first().locator('.pigment-cell').filter({ has: p.locator('.sn:text-is("22")') }).first()
await cell.locator('input').fill('33.30'); await cell.locator('input').blur()
await p.locator('.block-card').first().locator('button:has-text("提交")').click(); await p.waitForTimeout(3000)
console.log('提交提示:', await p.locator('.el-message').allInnerTexts())
console.log('列表条数变化:', totalBefore, '→', await list.locator('.block-desc').innerText())
console.log('行数:', before, '→', await list.locator('.el-table__body tr').count())
console.log('首行:', (await list.locator('.el-table__body tr').first().innerText()).replace(/\s+/g, ' ').slice(0, 80))
// 表单是否清空
const f5 = p.locator('.block-card').first().locator('.el-form-item').filter({ has: p.locator('.sn:text-is("5")') }).first().locator('input').first()
console.log('提交后表单已清空:', (await f5.inputValue()) === '')
await p.screenshot({ path: '/tmp/f1-after-create.png' })

// 编辑首行并保存
await list.locator('button:has-text("编辑")').first().click(); await p.waitForTimeout(2500)
const drawer = p.locator('.el-drawer').filter({ hasText: '编辑配方' }).last()
const dField = async (sn, val) => {
  const item = drawer.locator(`.el-form-item:has(.sn:text-is("${sn}"))`).first()
  const i = item.locator('input').first(); await i.fill(String(val)); await i.blur(); await p.waitForTimeout(100)
}
await dField(10, '测试浅灰-改')
await drawer.locator('button:has-text("提交")').click(); await p.waitForTimeout(2500)
console.log('编辑保存:', await p.locator('.el-message').allInnerTexts())
console.log('刷新后首行:', (await list.locator('.el-table__body tr').first().innerText()).replace(/\s+/g, ' ').slice(0, 80))
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
