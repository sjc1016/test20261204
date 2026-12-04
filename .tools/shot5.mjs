import { chromium } from 'playwright'
const b = await chromium.launch()
const errs = []
for (const w of [1600, 1280, 1024, 860]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  p.on('pageerror', e => errs.push(`${w} ${e.message}`))
  p.on('console', m => { if (m.type() === 'error') errs.push(`${w} ${m.text().slice(0,140)}`) })
  await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000)
  const h = await p.locator('.dv_handler').boundingBox(); const box = await p.locator('.drag_verify').boundingBox()
  await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down()
  for (let i = 1; i <= 20; i++) { await p.mouse.move(h.x + h.width / 2 + ((box.width - h.width + 6) * i) / 20, h.y + h.height / 2); await p.waitForTimeout(10) }
  await p.mouse.up(); await p.waitForTimeout(300)
  await p.locator('button:has-text("登录")').first().click(); await p.waitForTimeout(4000)
  await p.goto(`http://127.0.0.1:3006/?r=${Date.now()}#/sci/recipe`); await p.waitForTimeout(5000)
  const card = p.locator('.sec-card').filter({ hasText: '六、CMYK' }).first()
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400)
  const nums = card.locator('.cmyk-num input')
  const vals = [10, 20, 30, 40, 11.5, 18, 27.25, 45]
  for (let i = 0; i < 8; i++) { await nums.nth(i).fill(String(vals[i])); await nums.nth(i).blur(); await p.waitForTimeout(50) }
  console.log(w, JSON.stringify(await p.evaluate(() => {
    const card = [...document.querySelectorAll('.sec-card')].find(c => c.innerText.includes('六、CMYK'))
    const one = card.querySelector('.cmyk-num')
    return {
      cardW: Math.round(card.querySelector('.cmyk-scroll').clientWidth),
      cell: Math.round(one.getBoundingClientRect().width),
      textW: Math.round(one.querySelector('input').clientWidth),
      clipped: one.querySelector('input').scrollWidth > one.querySelector('input').clientWidth,
      scrollX: card.querySelector('.cmyk-scroll').scrollWidth - card.querySelector('.cmyk-scroll').clientWidth,
      diffs: [...card.querySelectorAll('.cmyk-cell.is-diff .mono')].map(e => e.textContent)
    }
  })))
  await card.screenshot({ path: `/tmp/cmyk-v2-${w}.png` })
  await p.close()
}
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none')
await b.close()
