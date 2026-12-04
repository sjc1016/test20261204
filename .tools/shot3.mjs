import { chromium } from 'playwright'
const b = await chromium.launch()
const errs = []
for (const w of [1600, 1280, 1024, 860]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  p.on('pageerror', e => errs.push(`${w} PAGEERROR ${e.message}`))
  p.on('console', m => { if (m.type() === 'error') errs.push(`${w} CONSOLE ${m.text().slice(0,160)}`) })
  await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1000)
  const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
  await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
  for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(10) }
  await p.mouse.up(); await p.waitForTimeout(300)
  await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
  await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(5000)
  const card = p.locator('.sec-card').filter({ hasText: '六、CMYK' }).first()
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
  // 填一组值验证差值
  const nums = card.locator('.cmyk-num input')
  const vals = [10, 20, 30, 40, 11.5, 18, 27.25, 45]
  for (let i = 0; i < 8; i++) { await nums.nth(i).fill(String(vals[i])); await nums.nth(i).blur(); await p.waitForTimeout(60) }
  const m = await p.evaluate(() => {
    const card = [...document.querySelectorAll('.sec-card')].find(c => c.innerText.includes('六、CMYK'))
    const grid = card.querySelector('.cmyk-grid')
    const nums = [...card.querySelectorAll('.cmyk-num')]
    const rect = e => e.getBoundingClientRect()
    return {
      cardW: Math.round(rect(card.querySelector('.cmyk-scroll')).width),
      gridW: Math.round(rect(grid).width),
      gridScroll: card.querySelector('.cmyk-scroll').scrollWidth,
      innerScroll: card.querySelector('.cmyk-scroll').clientWidth,
      overs: nums.map(n => { const r = rect(n); const c = rect(n.parentElement); return Math.round(r.width - c.width) }),
      diffs: [...card.querySelectorAll('.cmyk-cell.is-diff .mono')].map(e => e.textContent)
    }
  })
  console.log(w, JSON.stringify(m))
  await card.screenshot({ path: `/tmp/cmyk-new-${w}.png` })
  if (w === 1280) await p.screenshot({ path: '/tmp/page-new-1280.png' })
  await p.close()
}
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
