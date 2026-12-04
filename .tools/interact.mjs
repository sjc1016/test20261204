import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } })
const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))})
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
await p.waitForTimeout(1000)
const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
await p.mouse.move(h.x+h.width/2, h.y+h.height/2); await p.mouse.down()
for (let i=1;i<=20;i++){ await p.mouse.move(h.x+h.width/2+((box.width-h.width+6)*i)/20, h.y+h.height/2); await p.waitForTimeout(12) }
await p.mouse.up(); await p.waitForTimeout(300)
await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)

// 1) 工作台：采纳建议
await p.goto('http://127.0.0.1:3006/?r=1#/sci/workbench'); await p.waitForTimeout(2500)
await p.locator('button:has-text("采纳并打印称量单")').click()
await p.waitForTimeout(1500)
const msg1 = await p.locator('.el-message').allInnerTexts().catch(()=>[])
const tag1 = await p.locator('.el-tag').filter({hasText:'已采纳'}).allInnerTexts().catch(()=>[])
console.log('adopt msg:', msg1, '| status tag:', tag1)
await p.screenshot({path:'/tmp/i-adopt.png'})

// 2) 记录页：搜索 + 新任务弹窗
await p.goto('http://127.0.0.1:3006/?r=2#/sci/records'); await p.waitForTimeout(2500)
await p.locator('input[placeholder="任务号 / 色号 / 日期"]').fill('SKC01-19')
await p.locator('button:has-text("查询")').click(); await p.waitForTimeout(1500)
const rows = await p.locator('.el-table__body tr').count()
console.log('search rows:', rows)
await p.locator('button:has-text("新建调漆任务")').click(); await p.waitForTimeout(1200)
await p.screenshot({path:'/tmp/i-newtask.png'})
const dialog = await p.locator('.el-dialog').isVisible()
console.log('dialog visible:', dialog)
await p.locator('.el-dialog__headerbtn').click(); await p.waitForTimeout(500)

// 3) 点检：改一个超阈值读数看实时判定
await p.goto('http://127.0.0.1:3006/?r=3#/sci/inspection'); await p.waitForTimeout(2500)
const lInput = p.locator('.el-form-item').filter({hasText:'L'}).locator('input').first()
await lInput.fill('63.10')
await p.waitForTimeout(600)
const judge = await p.locator('.live-judge').innerText()
console.log('live judge:', judge.replace(/\s+/g,' '))
await p.locator('button:has-text("提交点检")').click(); await p.waitForTimeout(1800)
console.log('after submit msg:', await p.locator('.el-message').allInnerTexts().catch(()=>[]))
await p.screenshot({path:'/tmp/i-check.png'})

// 4) 查配方：切到 LAB 找最近配方
await p.goto('http://127.0.0.1:3006/?r=4#/sci/formula'); await p.waitForTimeout(2500)
await p.locator('.el-radio-button:has-text("按目标 LAB")').click(); await p.waitForTimeout(1200)
const near = await p.locator('.el-table__body tr').count()
console.log('nearest rows:', near)
await p.locator('button:has-text("历史")').first().click().catch(()=>{})
await p.waitForTimeout(1200)
await p.screenshot({path:'/tmp/i-nearest.png'})
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
