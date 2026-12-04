import { chromium } from 'playwright'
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
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe/edit`); await p.waitForTimeout(6000)

// 按表单顺序填：序号 5~10 文本、11 线别、12 面漆、13 色种
const setField = async (sn, val) => {
  const item = p.locator('.el-form-item').filter({ has: p.locator(`.sn:text-is("${sn}")`) }).first()
  const input = item.locator('input').first()
  await input.fill(String(val)); await input.blur(); await p.waitForTimeout(120)
}
await setField(5, 'AAL(2)099'); await setField(6, 'SKC01-136741'); await setField(7, '金高丽')
await setField(8, '砂纹'); await setField(9, '灰色系'); await setField(10, '中灰')
await p.locator('.el-form-item').filter({ has: p.locator('.sn:text-is("11")') }).first().locator('.el-select').click()
await p.waitForTimeout(400); await p.locator('.el-select-dropdown__item:has-text("4 线")').first().click(); await p.waitForTimeout(300)
await setField(12, '5')
// 色种 color_10（序号22）
const cell = p.locator('.pigment-cell').filter({ has: p.locator('.sn:text-is("22")') }).first()
await cell.locator('input').fill('88.80'); await cell.locator('input').blur()
// 色度 62~70
for (const [sn, v] of [[62,63.20],[63,0.30],[64,1.80],[65,0.10],[66,3.10],[67,2.20],[68,1.50],[69,0.40],[70,0.60]]) await setField(sn, v)
await p.waitForTimeout(500)
const de = await p.locator('.el-form-item').filter({ has: p.locator('.sn:text-is("74")') }).first().locator('input').inputValue()
console.log('△E 实时值:', de)
await p.locator('button:has-text("提交")').first().click(); await p.waitForTimeout(2500)
console.log('提交结果:', await p.locator('.el-message').allInnerTexts())
const sub = (await p.locator('.page-sub').innerText()).replace(/\s+/g, ' ')
console.log('页头:', sub)
// 回读服务端数据核对关键字段
const id = new URL(p.url()).hash.split('id=')[1]
const r = await (await fetch(`http://127.0.0.1:8899/api/sci/recipes/${id}`)).json()
const d = r.data
console.log('服务端核对:', JSON.stringify({ id: d.id, recipe_no: d.recipe_no, line_no: d.line_no, factory: d.factory_color_no, c10: d.color_10, lab: [d.system_panel_l, d.profile_panel_l], delta: [d.delta_l, d.delta_a, d.delta_b, d.delta_e], cmyk_diff: [d.profile_c_diff, d.profile_m_diff, d.profile_y_diff, d.profile_k_diff], trial: d.trial_result, status: d.status }))
console.log('字段总数:', Object.keys(d).length)
await p.screenshot({ path: '/tmp/sub-top.png' })
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
