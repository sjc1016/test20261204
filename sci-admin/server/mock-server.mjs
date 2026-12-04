/**
 * 调漆辅助系统 · 本地 Mock 接口服务（零依赖）
 * 真实项目由 Python 单服务提供同样的 /api/sci/* 接口，这里模拟以便前端独立运行。
 * 启动：node server/mock-server.mjs  （端口 8899，vite 代理 /api -> 8899）
 */
import http from 'node:http'
import { URL } from 'node:url'

const PORT = Number(process.env.MOCK_PORT || 8899)
const db = JSON.parse(
  await import('node:fs/promises').then((fs) =>
    fs.readFile(new URL('./mock-data.json', import.meta.url), 'utf-8')
  )
)

const ok = (data, msg = 'success') => ({ code: 0, msg, data })
const fail = (msg = 'error', code = 400) => ({ code, msg, data: null })

function paginate(list, params) {
  const current = Number(params.get('current') || 1)
  const size = Number(params.get('size') || 20)
  const start = (current - 1) * size
  return { records: list.slice(start, start + size), current, size, total: list.length }
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = ''
    req.on('data', (c) => (raw += c))
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        resolve({})
      }
    })
  })
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

/** ---------- 色漆配方录入表（color_recipe） ---------- */
// 演示用内存表；真实项目这里是 MySQL 的 color_recipe 表
if (!db.recipes) db.recipes = []

const pad2 = (n) => String(n).padStart(2, '0')
function genRecipeNo() {
  const d = new Date()
  const ts = `${pad2(d.getFullYear() % 100)}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`
  return `PF${ts}${pad2(Math.floor(Math.random() * 100))}`
}
/** 唯一冲突则重生成随机码，最多 20 次（唯一索引 uk_recipe_no） */
function allocRecipeNo() {
  for (let i = 0; i < 20; i++) {
    const no = genRecipeNo()
    if (!db.recipes.some((r) => r.recipe_no === no)) return no
  }
  return null
}
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100
const labSum = (v) => round2(v)

/** 服务端兜底校验：与 SQL 的 CHECK 约束保持一致 */
function validateRecipe(body) {
  for (const p of ['system_panel', 'sampled_panel', 'profile_panel']) {
    const l = Number(body[`${p}_l`] || 0)
    if (l < 0 || l > 100) return `${p}_l 必须在 0~100 之间`
  }
  if (Number(body.delta_e || 0) < 0) return 'delta_e 必须 ≥ 0'
  if (body.line_no != null && ![3, 4, 5].includes(Number(body.line_no))) return 'line_no 只能是 3/4/5'
  if (body.status != null && ![1, 2, 3].includes(Number(body.status))) return 'status 只能是 1/2/3'
  for (const k of Object.keys(body)) {
    if (/^(color_\d{2}|sand_cup|matting_agent_cup|varnish_percent|sampled_[cmyk]|profile_[cmyk])$/.test(k)) {
      if (Number(body[k]) < 0) return `${k} 不能为负`
    }
  }
  return null
}

/** 表结构白名单：87 个字段，杜绝前端多带的嵌套字段落库 */
const RECIPE_COLUMNS = (() => {
  const cols = ['id', 'recipe_no', 'entry_time', 'status', 'factory_color_no', 'supplier_no', 'supplier_name', 'color_category', 'color_series', 'color_name', 'line_no', 'primer_gallon']
  for (let i = 1; i <= 46; i++) cols.push(`color_${pad2(i)}`)
  cols.push(
    'sand_cup', 'matting_agent_cup', 'varnish_percent',
    'system_panel_l', 'system_panel_a', 'system_panel_b',
    'sampled_panel_l', 'sampled_panel_a', 'sampled_panel_b',
    'profile_panel_l', 'profile_panel_a', 'profile_panel_b',
    'delta_l', 'delta_a', 'delta_b', 'delta_e',
    'sampled_c', 'sampled_m', 'sampled_y', 'sampled_k',
    'profile_c', 'profile_m', 'profile_y', 'profile_k',
    'profile_c_diff', 'profile_m_diff', 'profile_y_diff', 'profile_k_diff',
    'trial_result'
  )
  return cols
})()

/** 入库前的字段整理：只保留 87 列 + 补默认值 + 重算 △ 值 / 差值 */
function normalizeRecipe(body) {
  const row = {}
  for (const k of RECIPE_COLUMNS) row[k] = body[k]
  for (let i = 1; i <= 46; i++) {
    const k = `color_${pad2(i)}`
    row[k] = round2(row[k] ?? 0)
  }
  for (const p of ['system_panel', 'sampled_panel', 'profile_panel']) {
    row[`${p}_l`] = round2(row[`${p}_l`] ?? 0)
    row[`${p}_a`] = round2(row[`${p}_a`] ?? 0)
    row[`${p}_b`] = round2(row[`${p}_b`] ?? 0)
  }
  row.primer_gallon = round2(row.primer_gallon ?? 5)
  row.sand_cup = round2(row.sand_cup ?? 0)
  row.matting_agent_cup = round2(row.matting_agent_cup ?? 0)
  row.varnish_percent = round2(row.varnish_percent ?? 0)
  // △ = 型材板 − 系统色板（页面里也会算一次，后端以自己算的为准）
  row.delta_l = labSum(row.profile_panel_l - row.system_panel_l)
  row.delta_a = labSum(row.profile_panel_a - row.system_panel_a)
  row.delta_b = labSum(row.profile_panel_b - row.system_panel_b)
  row.delta_e = round2(Math.sqrt(row.delta_l ** 2 + row.delta_a ** 2 + row.delta_b ** 2))
  // 型材板 CMYK 差值 = 型材板 − 现场取色板（可正可负）
  row.profile_c_diff = labSum(row.profile_c - row.sampled_c)
  row.profile_m_diff = labSum(row.profile_m - row.sampled_m)
  row.profile_y_diff = labSum(row.profile_y - row.sampled_y)
  row.profile_k_diff = labSum(row.profile_k - row.sampled_k)
  for (const k of ['sampled_c', 'sampled_m', 'sampled_y', 'sampled_k', 'profile_c', 'profile_m', 'profile_y', 'profile_k']) {
    row[k] = round2(row[k] ?? 0)
  }
  row.trial_result = row.trial_result ? Number(row.trial_result) : null
  row.line_no = row.line_no ? Number(row.line_no) : null
  row.status = Number(row.status || 1)
  return row
}

const routes = [
  ['POST', /^\/api\/auth\/login$/, async () => ok({ token: 'mock-token-sci', refreshToken: 'mock-refresh' })],
  ['GET', /^\/api\/user\/info$/, async () => ok(db.user)],

  ['GET', /^\/api\/sci\/dashboard$/, async () => ok(db.dashboard)],

  ['GET', /^\/api\/sci\/tasks\/current$/, async () => ok(db.currentTask)],
  ['POST', /^\/api\/sci\/tasks\/([^/]+)\/adopt$/, async (m) => {
    // 仅做演示：每次启动从 mock-data.json 读初始状态，采纳后原地标记
    db.currentTask.status = '已采纳建议 · 待称量'
    db.currentTask.statusType = 'success'
    return ok({ taskNo: m[1], printTicket: 'SC-20261203-0031' }, '建议已采纳，称量单已生成')
  }],
  ['POST', /^\/api\/sci\/tasks\/([^/]+)\/adjust$/, async (m) => ok({ taskNo: m[1] }, '已转人工调整')],


  /* ---------- 色漆配方录入表 ---------- */
  ['GET', /^\/api\/sci\/recipes\/next-no$/, async () => ok({ recipeNo: allocRecipeNo() })],
  ['GET', /^\/api\/sci\/recipes$/, async (m, body, params) => {
    let list = db.recipes.slice().sort((a, b) => (a.entry_time < b.entry_time ? 1 : -1))
    const keyword = (params.get('keyword') || '').trim().toLowerCase()
    const status = params.get('status') || ''
    const lineNo = params.get('lineNo') || ''
    if (keyword) {
      list = list.filter((r) =>
        [r.recipe_no, r.factory_color_no, r.supplier_no, r.supplier_name, r.color_name, r.color_series]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(keyword))
      )
    }
    if (status) list = list.filter((r) => String(r.status) === String(status))
    if (lineNo) list = list.filter((r) => String(r.line_no) === String(lineNo))
    return ok(paginate(list, params))
  }],
  ['GET', /^\/api\/sci\/recipes\/(\d+)$/, async (m) => {
    const row = db.recipes.find((r) => String(r.id) === m[1])
    return row ? ok(row) : fail('配方不存在', 404)
  }],
  ['POST', /^\/api\/sci\/recipes$/, async (m, body) => {
    const bad = validateRecipe(body)
    if (bad) return fail(bad)
    const recipeNo = allocRecipeNo()
    if (!recipeNo) return fail('配方编号生成失败，请重试')
    const row = normalizeRecipe(body)
    row.id = db.recipes.reduce((x, r) => Math.max(x, r.id), 0) + 1
    row.recipe_no = recipeNo
    row.entry_time = new Date().toISOString().slice(0, 19).replace('T', ' ')
    db.recipes.push(row)
    return ok(row, row.status === 2 ? '配方已提交' : '配方已保存为草稿')
  }],
  ['PUT', /^\/api\/sci\/recipes\/(\d+)$/, async (m, body) => {
    const idx = db.recipes.findIndex((r) => String(r.id) === m[1])
    if (idx < 0) return fail('配方不存在', 404)
    const bad = validateRecipe(body)
    if (bad) return fail(bad)
    const old = db.recipes[idx]
    if (old.status === 3) return fail('已作废的配方不可修改')
    const row = normalizeRecipe({ ...old, ...body })
    row.id = old.id
    row.recipe_no = old.recipe_no
    row.entry_time = old.entry_time
    db.recipes[idx] = row
    return ok(row, row.status === 2 ? '配方已提交' : '配方已保存')
  }],
  ['DELETE', /^\/api\/sci\/recipes\/(\d+)$/, async (m) => {
    const row = db.recipes.find((r) => String(r.id) === m[1])
    if (!row) return fail('配方不存在', 404)
    row.status = 3
    return ok({ id: row.id, status: 3 }, '配方已作废')
  }],

  ['GET', /^\/api\/sci\/records$/, async (m, body, params) => {
    let list = db.records
    const keyword = (params.get('keyword') || '').trim()
    const status = params.get('status') || ''
    if (keyword) {
      list = list.filter(
        (r) =>
          r.taskNo.includes(keyword) ||
          (r.vendorColorNo || '').includes(keyword) ||
          r.time.includes(keyword)
      )
    }
    if (status === 'ongoing') list = list.filter((r) => !r.confirmed)
    if (status === 'done') list = list.filter((r) => r.confirmed)
    return ok(paginate(list, params))
  }],
  ['POST', /^\/api\/sci\/records$/, async (m, body) => {
    const id = Math.max(...db.records.map((r) => r.id)) + 1
    const row = {
      id,
      taskNo: body.taskNo || `NEW-${Date.now()}`,
      round: 0,
      type: '原漆素板',
      time: '12-03 11:30',
      vendorColorNo: body.vendorColorNo || '—',
      target: '—',
      result: '—',
      dE: null,
      judge: '—',
      visual: '—',
      confirmed: false,
      integrity: '待补全',
      integrityType: 'warning',
      action: '工作台'
    }
    db.records.unshift(row)
    return ok(row, '调漆任务已创建')
  }],

  ['GET', /^\/api\/sci\/colors$/, async (m, body, params) => {
    let list = db.colors
    const keyword = (params.get('keyword') || '').trim().toLowerCase()
    const effect = params.get('effect') || ''
    if (keyword) {
      list = list.filter(
        (c) =>
          c.vendorColorNo.toLowerCase().includes(keyword) ||
          (c.factoryColorNo || '').toLowerCase().includes(keyword)
      )
    }
    if (effect) list = list.filter((c) => c.effect === effect)
    return ok({ records: list, current: 1, size: 50, total: list.length })
  }],
  ['POST', /^\/api\/sci\/colors$/, async (m, body) => {
    const row = {
      id: db.colors.length + 1,
      vendorColorNo: body.vendorColorNo || '未命名',
      factoryColorNo: body.factoryColorNo || '—',
      family: `${body.family || '待补'} / ${body.colorName || '—'}`,
      effect: body.effect || '砂纹',
      formula: body.formula || '暂无确认配方',
      confirmCount: 0,
      lastConfirm: '—',
      deMedian: null,
      deType: 'info'
    }
    db.colors.push(row)
    return ok(row, '色号档案已保存')
  }],
  ['POST', /^\/api\/sci\/colors\/nearest$/, async () => ok(db.nearest)],
  ['GET', /^\/api\/sci\/colors\/([^/]+)\/history$/, async (m) =>
    ok(db.records.filter((r) => r.vendorColorNo === m[1]))
  ],

  ['GET', /^\/api\/sci\/checks$/, async () =>
    ok({ instrument: db.instrument, base: db.checkBase, records: db.checks })
  ],
  ['POST', /^\/api\/sci\/checks$/, async (m, body) => {
    const reading = { L: Number(body.L), a: Number(body.a), b: Number(body.b) }
    const b0 = db.checkBase
    const dE = Number(
      Math.sqrt(
        Math.pow(reading.L - b0.L, 2) + Math.pow(reading.a - b0.a, 2) + Math.pow(reading.b - b0.b, 2)
      ).toFixed(2)
    )
    const normal = dE <= db.instrument.threshold
    const row = {
      id: Math.max(...db.checks.map((c) => c.id)) + 1,
      date: body.date || '2026-12-03',
      board: body.board || '灰瓷板',
      L: reading.L,
      a: reading.a,
      b: reading.b,
      dE,
      result: normal ? '正常' : '偏差大',
      checker: body.checker || '张三',
      action: normal ? '—' : '请重新黑白校正后复测，仍超差就报修'
    }
    db.checks.unshift(row)
    return ok(row, normal ? `点检已提交：正常（ΔE ${dE}）` : `点检已提交：偏差大（ΔE ${dE}）`)
  }],

  ['GET', /^\/api\/sci\/calibration\/summary$/, async () =>
    ok({ kpis: db.calibration.kpis, criteria: db.calibration.criteria })
  ],
  ['GET', /^\/api\/sci\/calibration\/boards$/, async (m, body, params) => {
    let list = db.calibration.boards
    const batch = params.get('batch') || ''
    const status = params.get('status') || ''
    if (batch) list = list.filter((b) => b.batch === batch)
    if (status) list = list.filter((b) => b.status === status)
    return ok(paginate(list, params))
  }],

  ['GET', /^\/api\/sci\/pigments$/, async (m, body, params) => {
    let list = db.pigments
    const keyword = (params.get('keyword') || '').trim().toLowerCase()
    const type = params.get('type') || ''
    const vendor = params.get('vendor') || ''
    if (keyword) {
      list = list.filter(
        (p) =>
          p.code.toLowerCase().includes(keyword) ||
          p.name.includes(keyword) ||
          p.alias.includes(keyword)
      )
    }
    if (type) list = list.filter((p) => p.type === type)
    if (vendor) list = list.filter((p) => p.vendor === vendor)
    return ok({ records: list, current: 1, size: 50, total: list.length })
  }],
  ['GET', /^\/api\/sci\/batches$/, async (m, body, params) => {
    let list = db.batches
    const vendor = params.get('vendor') || ''
    if (vendor) list = list.filter((b) => b.vendor === vendor)
    return ok({ records: list, current: 1, size: 50, total: list.length })
  }],

  ['GET', /^\/api\/sci\/model\/current$/, async () => ok(db.model)],
  ['POST', /^\/api\/sci\/model\/rebuild$/, async (m, body) =>
    ok({ jobId: 'JOB-' + Date.now(), mode: body.mode || 'dry-run' }, '重估任务已提交，完成后需人工审核')
  ]
]

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
  if (req.method === 'OPTIONS') return res.writeHead(204).end()

  for (const [method, pattern, handler] of routes) {
    if (req.method !== method) continue
    const m = url.pathname.match(pattern)
    if (!m) continue
    const body = method === 'GET' ? {} : await readBody(req)
    try {
      const result = await handler(m, body, url.searchParams)
      await delay(180)
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(result))
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(fail(String(e))))
    }
    return
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(fail(`未找到接口 ${url.pathname}`, 404)))
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[mock-server] 调漆辅助系统 mock 接口已启动: http://0.0.0.0:${PORT}`)
})
