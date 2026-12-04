/**
 * 色漆配方录入表（color_recipe）—— 唯一字段口径
 *
 * 严格按建表说明逐条落地：序号 1~87、字段名、类型、约束/默认值、说明，
 * 顺序与数据库列顺序完全一致。录入表、字段清单、SQL DDL、CSV 导出全部从这里生成，
 * 保证「不丢字段、不打乱序号」。
 */

export type FieldControl =
  | 'readonly' // 系统生成 / 服务端计算
  | 'text'
  | 'int'
  | 'decimal'
  | 'select'

export interface RecipeField {
  /** 序号 1~87，与建表说明一致 */
  sn: number
  /** 数据库字段名 */
  key: string
  /** 类型 */
  type: string
  /** 约束 / 默认值 */
  constraint: string
  /** 说明 */
  desc: string
  /** 中文短名（表单标签用） */
  label: string
  /** 单位 */
  unit?: string
  /** 控件类型 */
  control: FieldControl
  /** 小数位 */
  decimals?: number
  min?: number
  max?: number
  /** 文本最大长度（VARCHAR(n)） */
  maxlength?: number
  /** 下拉选项 */
  options?: Array<{ label: string; value: any }>
  /** 分组键 */
  group: 'base' | 'addition' | 'pigment' | 'lab' | 'delta' | 'cmyk' | 'trial'
}

/** 46 个色种：[名称, 编码]，顺序即 color_01 ~ color_46 */
export const PIGMENT_RAW: Array<[string, string]> = [
  ['黄珠光色种', 'SKC02-300'],
  ['青黄珠光色种', 'SKC02-6305'],
  ['酒红珠光色种', 'SKC02-4004'],
  ['橙红珠光色种', 'SKC03-4032'],
  ['中白珠光色种', 'SKC02-9103'],
  ['粗白珠光色种', 'SKC03-92151'],
  ['黄色色种', 'SKC01-2482'],
  ['鲜黄色种', 'SKC01-2483'],
  ['柠檬黄色种', 'SKC01-2484'],
  ['铁红色种', 'SKC01-2622'],
  ['鲜红色种', 'SKC01-45284'],
  ['绿色色种', 'SKC01-2305'],
  ['蓝色色种', 'SKC01-2228'],
  ['深蓝色种', 'SKC01-2248'],
  ['细银色种', 'SKC03-7600'],
  ['中银色种', 'SKC03-2150'],
  ['粗银色种', 'SKC03-037S'],
  ['细银色种', 'SKC03-7200'],
  ['中银色种', 'SKC03-1499A'],
  ['粗银色种', 'SKC03-TX556'],
  ['白色色种', 'SKC01-2162'],
  ['黑色色种', 'SKC01-2708'],
  ['黄珠光色种', 'FB-5243D'],
  ['青黄珠光色种', 'FB-8305D'],
  ['酒红珠光色种', 'FB-505D'],
  ['酒红珠光色种', 'FB-527D'],
  ['橙红珠光色种', 'FB-523D'],
  ['中白珠光色种', 'FB-520S'],
  ['粗白珠光色种', 'FB-521S'],
  ['蓝珠光色种', 'FB-0337S'],
  ['绿珠光色种', 'FB-032S'],
  ['黄色色种', 'FB-268Y'],
  ['黄色色种', 'FB-269Y'],
  ['鲜黄色种', 'FB-698Y'],
  ['柠檬黄色种', 'FB-S68Y'],
  ['铁红色种', 'FB-267R'],
  ['鲜红色种', 'FB-DPP'],
  ['绿色色种', 'FB-282G'],
  ['蓝色色种', 'FB-2712L'],
  ['细银色种', 'FB-916S'],
  ['中银色种', 'FB-411S'],
  ['粗银色种', 'FB-948S'],
  ['白色色种', 'FB-2642W'],
  ['黑色色种', 'FB-695B'],
  ['黑色色种', 'FB-265B'],
  ['紫色色种', 'FB-417P']
]

const pad2 = (n: number) => String(n).padStart(2, '0')

/** 序号 1~12：主键 / 编号 / 时间 / 状态 / 色号信息 / 线别 / 面漆 */
const HEAD_FIELDS: RecipeField[] = [
  {
    sn: 1,
    key: 'id',
    type: 'BIGINT UNSIGNED',
    constraint: 'PK，AUTO_INCREMENT',
    desc: '主键',
    label: '主键',
    control: 'readonly',
    group: 'base'
  },
  {
    sn: 2,
    key: 'recipe_no',
    type: 'VARCHAR(16)',
    constraint: 'NOT NULL，UNIQUE',
    desc: '配方编号：PF+yyMMddHHmmss+2 位随机码',
    label: '配方编号',
    control: 'readonly',
    group: 'base'
  },
  {
    sn: 3,
    key: 'entry_time',
    type: 'DATETIME',
    constraint: 'NOT NULL DEFAULT CURRENT_TIMESTAMP',
    desc: '录入时间 / 创建时间',
    label: '录入时间',
    control: 'readonly',
    group: 'base'
  },
  {
    sn: 4,
    key: 'status',
    type: 'TINYINT',
    constraint: 'NOT NULL DEFAULT 1，CHECK IN(1,2,3)',
    desc: '状态：1 草稿 / 2 已提交 / 3 作废',
    label: '状态',
    control: 'select',
    group: 'base',
    options: [
      { label: '1 草稿', value: 1 },
      { label: '2 已提交', value: 2 },
      { label: '3 作废', value: 3 }
    ]
  },
  {
    sn: 5,
    key: 'factory_color_no',
    type: 'VARCHAR(64)',
    constraint: 'NULL',
    desc: '本厂色号，手动填写字符串',
    label: '本厂色号',
    control: 'text',
    maxlength: 64,
    group: 'base'
  },
  {
    sn: 6,
    key: 'supplier_no',
    type: 'VARCHAR(64)',
    constraint: 'NULL',
    desc: '供应商号，手动填写字符串',
    label: '供应商号',
    control: 'text',
    maxlength: 64,
    group: 'base'
  },
  {
    sn: 7,
    key: 'supplier_name',
    type: 'VARCHAR(64)',
    constraint: 'NULL',
    desc: '供应商名称，手动填写文字',
    label: '供应商名称',
    control: 'text',
    maxlength: 64,
    group: 'base'
  },
  {
    sn: 8,
    key: 'color_category',
    type: 'VARCHAR(64)',
    constraint: 'NULL',
    desc: '色类，手动填写文字',
    label: '色类',
    control: 'text',
    maxlength: 64,
    group: 'base'
  },
  {
    sn: 9,
    key: 'color_series',
    type: 'VARCHAR(64)',
    constraint: 'NULL',
    desc: '色系，手动填写文字',
    label: '色系',
    control: 'text',
    maxlength: 64,
    group: 'base'
  },
  {
    sn: 10,
    key: 'color_name',
    type: 'VARCHAR(64)',
    constraint: 'NULL',
    desc: '颜色，手动填写文字',
    label: '颜色',
    control: 'text',
    maxlength: 64,
    group: 'base'
  },
  {
    sn: 11,
    key: 'line_no',
    type: 'TINYINT',
    constraint: 'NULL，CHECK IS NULL OR IN(3,4,5)',
    desc: '线别：3/4/5',
    label: '线别',
    control: 'select',
    group: 'base',
    options: [
      { label: '3 线', value: 3 },
      { label: '4 线', value: 4 },
      { label: '5 线', value: 5 }
    ]
  },
  {
    sn: 12,
    key: 'primer_gallon',
    type: 'DECIMAL(10,2)',
    constraint: 'NOT NULL DEFAULT 5.00',
    desc: '面漆，单位加仑',
    label: '面漆',
    unit: '加仑',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'base'
  }
]

/** 序号 13~58：46 个色种 */
const PIGMENT_FIELDS_ALL: RecipeField[] = PIGMENT_RAW.map(([name, code], i) => ({
  sn: 13 + i,
  key: `color_${pad2(i + 1)}`,
  type: 'DECIMAL(12,2)',
  constraint: 'NOT NULL DEFAULT 0.00',
  desc: `色种 ${pad2(i + 1)}：${name} - ${code}，单位 g`,
  label: `${pad2(i + 1)} ${code}`,
  unit: 'g',
  control: 'decimal' as FieldControl,
  decimals: 2,
  min: 0,
  group: 'pigment' as const
}))

/** 序号 59~87 */
const TAIL_FIELDS: RecipeField[] = [
  {
    sn: 59,
    key: 'sand_cup',
    type: 'DECIMAL(10,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '砂，单位杯',
    label: '砂',
    unit: '杯',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'addition'
  },
  {
    sn: 60,
    key: 'matting_agent_cup',
    type: 'DECIMAL(10,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '消光剂，单位杯',
    label: '消光剂',
    unit: '杯',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'addition'
  },
  {
    sn: 61,
    key: 'varnish_percent',
    type: 'DECIMAL(5,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '清漆，单位 %',
    label: '清漆',
    unit: '%',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'addition'
  },
  {
    sn: 62,
    key: 'system_panel_l',
    type: 'DECIMAL(5,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK 0~100',
    desc: '系统色板 L 值，必须≥0且≤100',
    label: '系统色板 L',
    control: 'decimal',
    decimals: 2,
    min: 0,
    max: 100,
    group: 'lab'
  },
  {
    sn: 63,
    key: 'system_panel_a',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '系统色板 a 值，可正可负可 0',
    label: '系统色板 a',
    control: 'decimal',
    decimals: 2,
    min: -100,
    max: 100,
    group: 'lab'
  },
  {
    sn: 64,
    key: 'system_panel_b',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '系统色板 b 值，可正可负可 0',
    label: '系统色板 b',
    control: 'decimal',
    decimals: 2,
    min: -100,
    max: 100,
    group: 'lab'
  },
  {
    sn: 65,
    key: 'sampled_panel_l',
    type: 'DECIMAL(5,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK 0~100',
    desc: '现场取色板 L 值，必须≥0且≤100',
    label: '现场取色板 L',
    control: 'decimal',
    decimals: 2,
    min: 0,
    max: 100,
    group: 'lab'
  },
  {
    sn: 66,
    key: 'sampled_panel_a',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '现场取色板 a 值，可正可负可 0',
    label: '现场取色板 a',
    control: 'decimal',
    decimals: 2,
    min: -100,
    max: 100,
    group: 'lab'
  },
  {
    sn: 67,
    key: 'sampled_panel_b',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '现场取色板 b 值，可正可负可 0',
    label: '现场取色板 b',
    control: 'decimal',
    decimals: 2,
    min: -100,
    max: 100,
    group: 'lab'
  },
  {
    sn: 68,
    key: 'profile_panel_l',
    type: 'DECIMAL(5,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK 0~100',
    desc: '型材板 L 值，必须≥0且≤100',
    label: '型材板 L',
    control: 'decimal',
    decimals: 2,
    min: 0,
    max: 100,
    group: 'lab'
  },
  {
    sn: 69,
    key: 'profile_panel_a',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '型材板 a 值，可正可负可 0',
    label: '型材板 a',
    control: 'decimal',
    decimals: 2,
    min: -100,
    max: 100,
    group: 'lab'
  },
  {
    sn: 70,
    key: 'profile_panel_b',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '型材板 b 值，可正可负可 0',
    label: '型材板 b',
    control: 'decimal',
    decimals: 2,
    min: -100,
    max: 100,
    group: 'lab'
  },
  {
    sn: 71,
    key: 'delta_l',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '△L 值，可正可负可 0',
    label: '△L',
    control: 'readonly',
    decimals: 2,
    group: 'delta'
  },
  {
    sn: 72,
    key: 'delta_a',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '△a 值，可正可负可 0',
    label: '△a',
    control: 'readonly',
    decimals: 2,
    group: 'delta'
  },
  {
    sn: 73,
    key: 'delta_b',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '△b 值，可正可负可 0',
    label: '△b',
    control: 'readonly',
    decimals: 2,
    group: 'delta'
  },
  {
    sn: 74,
    key: 'delta_e',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '△E 值',
    label: '△E',
    control: 'readonly',
    decimals: 2,
    group: 'delta'
  },
  {
    sn: 75,
    key: 'sampled_c',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '现场取色板 C 值，必须≥0',
    label: '现场取色板 C',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 76,
    key: 'sampled_m',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '现场取色板 M 值，必须≥0',
    label: '现场取色板 M',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 77,
    key: 'sampled_y',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '现场取色板 Y 值，必须≥0',
    label: '现场取色板 Y',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 78,
    key: 'sampled_k',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '现场取色板 K 值，必须≥0',
    label: '现场取色板 K',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 79,
    key: 'profile_c',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '型材板 C 值，必须≥0',
    label: '型材板 C',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 80,
    key: 'profile_m',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '型材板 M 值，必须≥0',
    label: '型材板 M',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 81,
    key: 'profile_y',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '型材板 Y 值，必须≥0',
    label: '型材板 Y',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 82,
    key: 'profile_k',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00，CHECK >=0',
    desc: '型材板 K 值，必须≥0',
    label: '型材板 K',
    control: 'decimal',
    decimals: 2,
    min: 0,
    group: 'cmyk'
  },
  {
    sn: 83,
    key: 'profile_c_diff',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '型材板 C 差值，可正可负可 0',
    label: '型材板 C 差值',
    control: 'readonly',
    decimals: 2,
    group: 'cmyk'
  },
  {
    sn: 84,
    key: 'profile_m_diff',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '型材板 M 差值，可正可负可 0',
    label: '型材板 M 差值',
    control: 'readonly',
    decimals: 2,
    group: 'cmyk'
  },
  {
    sn: 85,
    key: 'profile_y_diff',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '型材板 Y 差值，可正可负可 0',
    label: '型材板 Y 差值',
    control: 'readonly',
    decimals: 2,
    group: 'cmyk'
  },
  {
    sn: 86,
    key: 'profile_k_diff',
    type: 'DECIMAL(8,2)',
    constraint: 'NOT NULL DEFAULT 0.00',
    desc: '型材板 K 差值，可正可负可 0',
    label: '型材板 K 差值',
    control: 'readonly',
    decimals: 2,
    group: 'cmyk'
  },
  {
    sn: 87,
    key: 'trial_result',
    type: 'TINYINT',
    constraint: 'NULL，CHECK IS NULL OR IN(1,2)',
    desc: '试色结果：1 合格 / 2 不合格',
    label: '试色结果',
    control: 'select',
    group: 'trial',
    options: [
      { label: '1 合格', value: 1 },
      { label: '2 不合格', value: 2 },
      { label: '— 未试色（NULL）', value: null }
    ]
  }
]

/** 全部 87 个字段，严格按序号排列 */
export const RECIPE_FIELDS: RecipeField[] = [...HEAD_FIELDS, ...PIGMENT_FIELDS_ALL, ...TAIL_FIELDS].sort(
  (a, b) => a.sn - b.sn
)

export const FIELD_BY_KEY: Record<string, RecipeField> = Object.fromEntries(
  RECIPE_FIELDS.map((f) => [f.key, f])
)

/**
 * 录入表分区：严格按序号顺序切分，每段连续不跳号
 * 1–12 基础信息 / 13–58 色种 / 59–61 其他加料 / 62–70 色度 / 71–74 △ 值 / 75–86 CMYK / 87 试色
 */
export const FIELD_GROUPS = [
  { key: 'base', title: '一、主键 / 编号 / 状态 / 色号信息 / 线别 / 面漆', fields: RECIPE_FIELDS.filter((f) => f.group === 'base') },
  { key: 'pigment', title: '二、46 个色种用量（单位 g）', fields: PIGMENT_FIELDS_ALL },
  {
    key: 'addition',
    title: '三、其他加料（砂 / 消光剂 / 清漆）',
    fields: RECIPE_FIELDS.filter((f) => f.group === 'addition')
  },
  {
    key: 'lab',
    title: '四、色度测量 L / a / b（系统色板 / 现场取色板 / 型材板）',
    fields: RECIPE_FIELDS.filter((f) => f.group === 'lab')
  },
  { key: 'delta', title: '五、△ 值（服务端计算，只读）', fields: RECIPE_FIELDS.filter((f) => f.group === 'delta') },
  { key: 'cmyk', title: '六、CMYK（现场取色板 / 型材板 / 差值）', fields: RECIPE_FIELDS.filter((f) => f.group === 'cmyk') },
  { key: 'trial', title: '七、试色结果', fields: RECIPE_FIELDS.filter((f) => f.group === 'trial') }
] as const

/** 分区序号区间标签：连续段合并显示，如 59–61、87 */
export function snRange(fields: RecipeField[]) {
  const sns = fields.map((f) => f.sn)
  const min = Math.min(...sns)
  const max = Math.max(...sns)
  return min === max ? `序号 ${min}` : `序号 ${min}–${max}`
}

/** 色度测量三组：每组 L/a/b（序号 62~70） */
export const LAB_GROUPS = [
  { prefix: 'system_panel', label: '系统色板', hint: '仪器实测，L 必须 0~100' },
  { prefix: 'sampled_panel', label: '现场取色板', hint: '现场取回色板复测' },
  { prefix: 'profile_panel', label: '型材板', hint: '喷板后型材上实测' }
] as const

/** 字段总数自检：必须是 87 */
export const FIELD_COUNT = RECIPE_FIELDS.length

/** 建表 SQL（由字段清单生成，保证与前端一致） */
export function buildCreateTableSql(table = 'color_recipe') {
  const lines = RECIPE_FIELDS.map((f) => {
    if (f.key === 'id') return `  \`id\` ${f.type} NOT NULL AUTO_INCREMENT COMMENT '主键'`
    const nullable = /NOT NULL/.test(f.constraint) ? 'NOT NULL' : 'NULL'
    const def = /DEFAULT ([^，,]+)/.exec(f.constraint)?.[1]?.trim()
    const defSql = def ? ` DEFAULT ${def}` : ''
    return `  \`${f.key}\` ${f.type} ${nullable}${defSql} COMMENT '${f.desc.replace(/'/g, "''")}'`
  })
  return [
    `-- 色漆配方录入表 ${table}（共 ${RECIPE_FIELDS.length} 个字段，序号 1~${RECIPE_FIELDS.length}）`,
    `CREATE TABLE IF NOT EXISTS \`${table}\` (`,
    lines.join(',\n'),
    '  PRIMARY KEY (`id`),',
    '  UNIQUE KEY `uk_recipe_no` (`recipe_no`),',
    '  KEY `idx_factory_color_no` (`factory_color_no`),',
    '  KEY `idx_entry_time` (`entry_time`),',
    "  CONSTRAINT `chk_status` CHECK (`status` IN (1,2,3)),",
    "  CONSTRAINT `chk_line_no` CHECK (`line_no` IS NULL OR `line_no` IN (3,4,5)),",
    "  CONSTRAINT `chk_system_l` CHECK (`system_panel_l` BETWEEN 0 AND 100),",
    "  CONSTRAINT `chk_sampled_l` CHECK (`sampled_panel_l` BETWEEN 0 AND 100),",
    "  CONSTRAINT `chk_profile_l` CHECK (`profile_panel_l` BETWEEN 0 AND 100),",
    '  CONSTRAINT `chk_delta_e` CHECK (`delta_e` >= 0),',
    "  CONSTRAINT `chk_trial_result` CHECK (`trial_result` IS NULL OR `trial_result` IN (1,2))",
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT=\'色漆配方录入表\';'
  ].join('\n')
}
