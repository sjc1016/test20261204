import request from '@/utils/http'
import { buildCreateTableSql } from '@/views/sci/modules/recipe-schema'

/**
 * 调漆辅助系统接口
 * 统一前缀 /api/sci，后端为 Python 单服务；开发环境由 vite 代理到 mock 服务。
 */

export interface KpiItem {
  label: string
  value: number | string
  suffix?: string
  desc?: string
  decimals?: number
  trend?: string
  icon?: string
}

export interface ChartItem {
  label: string
  value: number
  type?: string
}

/** 调漆工作台：当前任务 */
export function fetchCurrentTask() {
  return request.get<any>({ url: '/api/sci/tasks/current' })
}

/** 采纳纠偏建议（打印称量单） */
export function fetchAdoptRecommendation(taskNo: string, plan?: Record<string, any>) {
  return request.post<any>({
    url: `/api/sci/tasks/${encodeURIComponent(taskNo)}/adopt`,
    params: { plan },
    showSuccessMessage: true
  })
}

/** 不采纳建议，转人工调整 */
export function fetchManualAdjust(taskNo: string) {
  return request.post<any>({
    url: `/api/sci/tasks/${encodeURIComponent(taskNo)}/adjust`,
    params: {},
    showSuccessMessage: true
  })
}

/** 调色记录列表 */
export function fetchRecordList(params: Record<string, any>) {
  return request.get<Api.Common.PaginatedResponse<any>>({
    url: '/api/sci/records',
    params
  })
}

/** 新建调漆任务 */
export function fetchCreateRecord(data: Record<string, any>) {
  return request.post<any>({ url: '/api/sci/records', params: data, showSuccessMessage: true })
}

/** 色号档案列表（查配方） */
export function fetchColorList(params: Record<string, any>) {
  return request.get<Api.Common.PaginatedResponse<any>>({ url: '/api/sci/colors', params })
}

/** 保存新色号档案 */
export function fetchSaveColor(data: Record<string, any>) {
  return request.post<any>({ url: '/api/sci/colors', params: data, showSuccessMessage: true })
}

/** 按目标 LAB 找最近配方 */
export function fetchNearestColors(data: Record<string, any>) {
  return request.post<any[]>({ url: '/api/sci/colors/nearest', params: data })
}

/** 某色号的历史任务 */
export function fetchColorHistory(vendorColorNo: string) {
  return request.get<any[]>({
    url: `/api/sci/colors/${encodeURIComponent(vendorColorNo)}/history`
  })
}

/** 仪器点检数据 */
export function fetchCheckData() {
  return request.get<any>({ url: '/api/sci/checks' })
}

/** 提交点检 */
export function fetchSubmitCheck(data: Record<string, any>) {
  return request.post<any>({ url: '/api/sci/checks', params: data, showSuccessMessage: true })
}

/** 标定试验：KPI + 判据 */
export function fetchCalibrationSummary() {
  return request.get<{ kpis: KpiItem[]; criteria: any[] }>({
    url: '/api/sci/calibration/summary'
  })
}

/** 标定试验：板件清单 */
export function fetchBoardList(params: Record<string, any>) {
  return request.get<Api.Common.PaginatedResponse<any>>({
    url: '/api/sci/calibration/boards',
    params
  })
}

/** 色种字典 */
export function fetchPigmentList(params: Record<string, any>) {
  return request.get<Api.Common.PaginatedResponse<any>>({ url: '/api/sci/pigments', params })
}

/** 色种批号台账 */
export function fetchBatchList(params: Record<string, any>) {
  return request.get<Api.Common.PaginatedResponse<any>>({ url: '/api/sci/batches', params })
}

/** 看板 */
export function fetchDashboard() {
  return request.get<any>({ url: '/api/sci/dashboard' })
}

/** 模型版本 */
export function fetchModelCurrent() {
  return request.get<any>({ url: '/api/sci/model/current' })
}

/** 触发月度重估 */
export function fetchModelRebuild(mode: 'dry-run' | 'release' = 'dry-run') {
  return request.post<any>({ url: '/api/sci/model/rebuild', params: { mode }, showSuccessMessage: true })
}

/**
 * 色漆配方录入表（表：color_recipe）
 * 字段与建表 SQL 一一对应，46 个色种为 color_01 ~ color_46
 */
export interface RecipeRow {
  id: number | null
  recipe_no: string
  entry_time: string
  /** 1 草稿 / 2 已提交 / 3 作废 */
  status: 1 | 2 | 3
  factory_color_no: string | null
  supplier_no: string | null
  supplier_name: string | null
  color_category: string | null
  color_series: string | null
  color_name: string | null
  /** 线别 3 / 4 / 5 */
  line_no: 3 | 4 | 5 | null
  primer_gallon: number
  sand_cup: number
  matting_agent_cup: number
  varnish_percent: number
  system_panel_l: number
  system_panel_a: number
  system_panel_b: number
  sampled_panel_l: number
  sampled_panel_a: number
  sampled_panel_b: number
  profile_panel_l: number
  profile_panel_a: number
  profile_panel_b: number
  delta_l: number
  delta_a: number
  delta_b: number
  delta_e: number
  sampled_c: number
  sampled_m: number
  sampled_y: number
  sampled_k: number
  profile_c: number
  profile_m: number
  profile_y: number
  profile_k: number
  profile_c_diff: number
  profile_m_diff: number
  profile_y_diff: number
  profile_k_diff: number
  /** 1 合格 / 2 不合格 */
  trial_result: 1 | 2 | null
  /** 46 个色种，单位 g；键为 color_01 ~ color_46 */
  [pigment: `color_${string}`]: number | any
}

/** 配方录入表：分页列表 */
export function fetchRecipeList(params: Record<string, any>) {
  return request.get<Api.Common.PaginatedResponse<RecipeRow>>({
    url: '/api/sci/recipes',
    params
  })
}

/** 配方详情 */
export function fetchRecipeDetail(id: number | string) {
  return request.get<RecipeRow>({ url: `/api/sci/recipes/${id}` })
}

/** 新建配方（status 1 草稿 / 2 已提交） */
export function fetchCreateRecipe(data: Record<string, any>) {
  return request.post<RecipeRow>({ url: '/api/sci/recipes', params: data })
}

/** 修改配方 */
export function fetchUpdateRecipe(id: number | string, data: Record<string, any>) {
  return request.put<RecipeRow>({ url: `/api/sci/recipes/${id}`, params: data })
}

/** 作废配方（status 置 3，软删除） */
export function fetchVoidRecipe(id: number | string) {
  return request.del<any>({ url: `/api/sci/recipes/${id}`, params: {} })
}

/** 配方编号预览（PF + yyMMddHHmmss + 2 位随机码） */
export function fetchRecipeNo() {
  return request.get<{ recipeNo: string }>({ url: '/api/sci/recipes/next-no' })
}

/** 建表 DDL（由前端字段清单生成，供「字段清单」抽屉里复制/下载） */
export function fetchRecipeDDL() {
  return buildCreateTableSql()
}
