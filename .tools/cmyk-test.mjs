import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)) })
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(6000)

const form = p.locator('.recipe-form')
// 必填
const fill = async (label, val) => {
  const item = form.locator('.el-form-item').filter({ hasText: label }).first()
  const i = item.locator('input').first(); await i.fill(String(val)); await i.blur(); await p.waitForTimeout(120)
}
await fill('本厂色号', 'CMYK-TEST-1'); await fill('供应商号', 'SUP-CMYK'); await fill('供应商名称', '金高丽')
// 线别
await form.locator('.el-form-item').filter({ hasText: '线别' }).first().locator('.el-select').click(); await p.waitForTimeout(400)
await p.locator('.el-select-dropdown__item:visible:has-text("4")').first().click(); await p.waitForTimeout(300)

const card = form.locator('.sec-card').filter({ hasText: '六、CMYK' }).first()
const nums = card.locator('.cmyk-num input')
const vals = [10, 20, 30, 40, 11.5, 18, 27.25, 45]
for (let i = 0; i < 8; i++) { await nums.nth(i).fill(String(vals[i])); await nums.nth(i).blur(); await p.waitForTimeout(70) }
// 负值必须被压成 0
await nums.nth(0).fill('-9'); await nums.nth(0).blur(); await p.waitForTimeout(300)
console.log('负值 →', await nums.nth(0).inputValue())
await nums.nth(0).fill('10'); await nums.nth(0).blur(); await p.waitForTimeout(200)
console.log('差值行:', (await card.locator('.cmyk-cell.is-diff').allInnerTexts()).map(s => s.trim()).filter(Boolean).join(' '))

await form.locator('.action-bar button:has-text("提交")').click(); await p.waitForTimeout(3000)
console.log('提示:', (await p.locator('.el-message').allInnerTexts()).join(' | '))

// 服务端核对
const list = await (await fetch('http://127.0.0.1:8899/api/recipe/list?page=1&pageSize=5')).json()
const first = (list.data?.records || list.data?.list || [])[0]
const rid = first?.recipe_no
const det = await (await fetch(`http://127.0.0.1:8899/api/recipe/detail?recipe_no=${encodeURIComponent(rid)}`)).json()
const row = det.data || det
console.log('服务端', rid, '字段数', Object.keys(row).length,
  '| sampled', [row.sampled_c, row.sampled_m, row.sampled_y, row.sampled_k].join(','),
  '| profile', [row.profile_c, row.profile_m, row.profile_y, row.profile_k].join(','),
  '| diff', [row.profile_c_diff, row.profile_m_diff, row.profile_y_diff, row.profile_k_diff].join(','))

console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
