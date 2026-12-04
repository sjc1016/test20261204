/**
 * 调漆辅助系统 · 公共常量与工具
 * 颜色语义、ΔE 判定、LAB 展示等统一收口，避免各页面各写一套
 */

/** 判定结论 → ElTag 类型 */
export type TagType = 'success' | 'warning' | 'danger' | 'primary' | 'info'

/** ΔE 合格线（仪器口径） */
export const DE_PASS_LINE = 1.0

/** 依据 ΔE 给出颜色语义 */
export function deTagType(de: number | null | undefined): TagType {
  if (de === null || de === undefined) return 'info'
  if (de <= 0.5) return 'success'
  if (de <= DE_PASS_LINE) return 'warning'
  return 'danger'
}

/** 依据 ΔE 给出文字 */
export function deText(de: number | null | undefined): string {
  if (de === null || de === undefined) return '—'
  if (de <= DE_PASS_LINE) return '容差内'
  return '超差'
}

/** LAB 格式化为 "64.67 / 0.09 / 1.97" */
export function labText(l?: number | null, a?: number | null, b?: number | null): string {
  if (l === null || l === undefined) return '待补测'
  const f = (n?: number | null) => (n === null || n === undefined ? '—' : n.toFixed(2))
  return `${f(l)} / ${f(a)} / ${f(b)}`
}

/** LAB → 近似 RGB（工业示意色块，非科学换算） */
export function labToHex(L: number, a: number, b: number): string {
  // CIELAB → XYZ(参考白 D65) → sRGB 线性值 → 伽马编码
  const fy = (L + 16) / 116
  const fx = fy + a / 500
  const fz = fy - b / 200
  const inv = (t: number) => (t > 0.206893 ? t ** 3 : (t - 16 / 116) / 7.787)
  const xyz = [0.95047 * inv(fx), 1 * inv(fy), 1.08883 * inv(fz)]
  const r = xyz[0] * 3.2406 + xyz[1] * -1.5372 + xyz[2] * -0.4986
  const g = xyz[0] * -0.9689 + xyz[1] * 1.8758 + xyz[2] * 0.0415
  const bl = xyz[0] * 0.0557 + xyz[1] * -0.204 + xyz[2] * 1.057
  const toHex = (v: number) => {
    // 线性 RGB → sRGB 伽马
    const g = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(0, v), 1 / 2.4) - 0.055
    const s = Math.round(Math.min(1, Math.max(0, g)) * 255)
    return s.toString(16).padStart(2, '0')
  }
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`
}

/** 占位色块底色（与 tokens 的 --color-swatch-empty 一致，供 canvas/内联背景使用） */
export const SWATCH_EMPTY = '#e5e7eb'

/**
 * 图表配色（ΔE 分布等按区间着色）
 * 与 tokens.css 中的 --color-chart-* 一一对应；ECharts 需要真实色值，
 * 这里是唯一允许出现十六进制的地方（其他业务文件禁止写 hex）。
 */
export const CHART_COLORS = {
  good: '#22c55e',
  brand: '#5D87FF',
  warn: '#F9901F',
  bad: '#f56c6c'
} as const

/** 散点图点尺寸（单位：像素，ECharts 参数，非 CSS 值） */
export const CHART_SYMBOL_SIZE = 10

export const DE_COLORS = [CHART_COLORS.good, CHART_COLORS.brand, CHART_COLORS.warn, CHART_COLORS.bad]

/** 供应商列表 */
export const VENDORS = ['金高丽', '氟邦', '氟特', 'PPG', '威士伯', '阿克苏', '深赛尔', '自调漆']

/** 色系 */
export const COLOR_FAMILIES = ['灰色', '白色', '蓝色', '红色', '黑色', '绿色', '黄色', '紫色']

/** 表面效果 */
export const EFFECTS = ['砂纹', '平光', '消光']

/** 色种类型 */
export const PIGMENT_TYPES = ['素色', '珠光', '银粉']

/** 批次列表 */
export const BOAT_BATCHES = ['G0', 'A', 'B0', 'B', 'C', 'D1', 'D2', 'E']
