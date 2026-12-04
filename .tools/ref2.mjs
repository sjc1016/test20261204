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
const form = p.locator('.block-card').first()
// 必填
const setIn = async (label, val) => {
  const it = form.locator('.el-form-item').filter({ has: p.locator(`label:text-is("${label}")`) }).first()
  await it.locator("input").first().fill(String(val)); await it.locator('input').first().blur(); await p.waitForTimeout(100)
}
await setIn('本厂色号', 'AAL(2)200'); await setIn('供应商号', 'SKC01-2483'); await setIn('供应商名称', '金高丽')
await form.locator('.el-form-item').filter({ hasText: '线别' }).first().locator('.el-select').click()
await p.waitForTimeout(400); await p.locator('.el-select-dropdown__item:visible:has-text("4")').first().click(); await p.waitForTimeout(300)
// 色种
const sel = form.locator('.picker-select input').first()
await sel.click(); await sel.fill('2483'); await p.waitForTimeout(700)
await p.locator('.el-select-dropdown__item:visible').first().click(); await p.waitForTimeout(400)
await form.locator('.picker-amount input').fill('210.40'); await form.locator('.picker-amount input').blur()
await form.locator('button:has-text("＋ 添加")').click(); await p.waitForTimeout(600)
// 色板三组
for (const [label, v] of [['系统色板 L 值',78.32],['系统色板 A 值',2.41],['系统色板 B 值',76.50],['现场取色板 L 值',78.30],['现场取色板 A 值',2.39],['现场取色板 B 值',76.42],['型材板 L 值',78.28],['型材板 A 值',2.44],['型材板 B 值',76.61]]) await setIn(label, v)
await p.waitForTimeout(600)
const dE = await form.locator('.el-form-item').filter({ hasText: '△E 值' }).first().locator('input').inputValue()
console.log('自动算出的 △E:', dE)
await form.locator('button:has-text("提交")').click(); await p.waitForTimeout(3000)
console.log('提交提示:', await p.locator('.el-message').allInnerTexts())
const first = (await p.locator('.block-card').nth(1).locator('.el-table__body tr').first().innerText()).replace(/\s+/g,' ')
console.log('列表首行:', first.slice(0, 100))
// 回读服务端
const id = first.match(/PF\d+/)?.[0]
const list = await (await fetch('http://127.0.0.1:8899/api/sci/recipes?current=1&size=5')).json()
const row = list.data.records[0]
console.log('服务端字段数:', Object.keys(row).length, '| color_08:', row.color_08, '| 色板:', [row.system_panel_l, row.profile_panel_b], '| △E:', row.delta_e)
// 编辑回填检查
await p.locator('.block-card').nth(1).locator('button:has-text("编辑")').first().click(); await p.waitForTimeout(2500)
const drawer = p.locator('.el-drawer').filter({ hasText: '编辑配方' }).last()
console.log('编辑抽屉 · 已添加色种行:', await drawer.locator('.pigment-table .el-table__body tr').count())
console.log('编辑抽屉 · 本厂色号回填:', await drawer.locator('.el-form-item').filter({ hasText: '本厂色号' }).first().locator('input').inputValue())
await p.screenshot({ path: '/tmp/r-4-edit.png' })
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
