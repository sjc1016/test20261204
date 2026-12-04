import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const msgs = []
p.on('pageerror', e => msgs.push('PAGEERROR ' + e.message.slice(0, 300)))
p.on('console', m => { if (m.type() === 'error') msgs.push('ERR ' + m.text().slice(0, 300)) })
p.on('requestfailed', r => msgs.push('REQFAIL ' + r.url().slice(0, 120)))
await p.goto('http://127.0.0.1:3006/#/auth/login', { waitUntil: 'domcontentloaded' })
await p.waitForTimeout(6000)
console.log('URL', p.url())
console.log('body text:', (await p.locator('body').innerText()).slice(0, 300).replace(/\n+/g, ' | '))
await p.screenshot({ path: '/tmp/login.png' })
console.log(msgs.slice(0, 12).join('\n') || 'no errors')
await b.close()
