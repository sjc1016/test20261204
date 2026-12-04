import { chromium } from 'playwright'
import fs from 'fs'
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, acceptDownloads: true })
const p = await ctx.newPage()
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

// 列表导出 87 列 CSV
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(5000)
console.log('列表序号列首格:', await p.locator('.el-table__body tr').first().locator('td').first().innerText())
const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('button:has-text("导出")').click()])
const path = '/tmp/export.csv'
await dl.saveAs(path)
const csv = fs.readFileSync(path, 'utf8').replace(/^\ufeff/, '')
const lines = csv.trim().split('\n')
const header = lines[0].split(',').map(s => s.replace(/^"|"$/g, ''))
console.log('CSV 行数:', lines.length, '| 列数:', header.length)
console.log('第1列:', header[0], '| 第13列:', header[12], '| 第58列:', header[57], '| 第87列:', header[86])
console.log('序号在表头里连续:', header.slice(0, 87).every((h, i) => h.startsWith(String(i + 1) + '.')))

// CMYK / △ 截图
await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe/edit?id=1`); await p.waitForTimeout(6000)
await p.locator('.group-delta').scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
await p.screenshot({ path: '/tmp/e1-delta.png' })
await p.locator('.group-cmyk').scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
await p.screenshot({ path: '/tmp/e2-cmyk.png' })
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
