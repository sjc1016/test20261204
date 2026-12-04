<!--
  色漆配方录入表（color_recipe）· 布局与交互参考原型《新增配方0.0.html》
  ─ 7 个分区：基本信息 / 色种用量（模糊搜索逐条添加）/ 辅料 / 色板测量值 / 差值 / CMYK / 试色结果
  ─ 字段口径仍来自 modules/recipe-schema.ts（87 字段一一对应，color_01~color_46 不丢）
-->
<template>
  <div class="recipe-form">
    <UiAlert type="warning" :closable="false" show-icon class="mb-3 banner">
      <template #title>
        配方编号、录入时间由系统自动生成；带 <em class="req">*</em> 的为录入时必填项。
        <span v-if="isEdit" class="ml-2">
          当前编辑 <b>{{ form.recipe_no }}</b>（{{ STATUS_MAP[form.status].label }}）
        </span>
      </template>
    </UiAlert>

    <UiForm ref="formRef" :model="form" :rules="rules" label-position="top">
      <!-- 一、基本信息 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header><span class="sec-title">一、基本信息</span></template>
        <UiGrid :gutter="20">
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="配方编号">
              <UiInput :model-value="form.recipe_no || '保存时生成'" readonly class="mono-input" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="录入时间">
              <UiInput :model-value="form.entry_time || '保存时写入'" readonly class="mono-input" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="状态">
              <UiSelect v-model="form.status" disabled class="w-full">
                <ElOption label="1 草稿" :value="1" />
                <ElOption label="2 已提交" :value="2" />
                <ElOption label="3 作废" :value="3" />
              </UiSelect>
              <div class="hint">保存草稿 / 提交后由系统更新</div>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="本厂色号" prop="factory_color_no">
              <UiInput v-model="form.factory_color_no" placeholder="如 AAL(2)002" maxlength="64" clearable />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="供应商号" prop="supplier_no">
              <UiInput v-model="form.supplier_no" placeholder="如 SKC01-136741" maxlength="64" clearable />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="供应商名称" prop="supplier_name">
              <UiInput v-model="form.supplier_name" placeholder="如 金高丽" maxlength="64" clearable />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="色类">
              <UiInput v-model="form.color_category" placeholder="如 素色 / 砂纹" maxlength="64" clearable />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="色系">
              <UiInput v-model="form.color_series" placeholder="如 灰色" maxlength="64" clearable />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="颜色">
              <UiInput v-model="form.color_name" placeholder="如 浅灰" maxlength="64" clearable />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="线别" prop="line_no">
              <UiSelect v-model="form.line_no" placeholder="请选择" clearable class="w-full">
                <ElOption label="3" :value="3" />
                <ElOption label="4" :value="4" />
                <ElOption label="5" :value="5" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="面漆（加仑）">
              <UiInputNumber v-model="form.primer_gallon" :min="0" :step="0.01" :precision="2" controls-position="right" class="w-full" />
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
      </UiCard>

      <!-- 二、色种用量：模糊搜索添加 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header>
          <div class="flex-cb">
            <span class="sec-title">二、色种用量（46 种，单位 g，支持模糊搜索）</span>
            <span class="text-xs text-g-500">已添加 {{ pigmentRows.length }} 项 · 合计 {{ totalGrams }} g</span>
          </div>
        </template>

        <div class="picker-bar">
          <UiSelect
            v-model="pickKey"
            filterable
            clearable
            class="picker-select"
            placeholder="输入名称或编码模糊搜索，如：黑 / 695 / 珠光 / FB"
            :filter-method="onFilter"
          >
            <ElOption
              v-for="f in filteredPigments"
              :key="f.key"
              :label="`${pigmentName(f)} - ${pigmentCode(f)}（${f.key}）`"
              :value="f.key"
            />
          </UiSelect>
          <UiInputNumber
            v-model="pickAmount"
            :min="0"
            :step="0.01"
            :precision="2"
            placeholder="用量(g)"
            controls-position="right"
            class="picker-amount"
          />
          <UiButton type="primary" @click="addPigment">＋ 添加</UiButton>
          <span class="hint">
            <template v-if="pickKey">已选：字段 <b class="mono">{{ pickKey }}</b> · 序号 {{ FIELD_BY_KEY[pickKey]?.sn }}</template>
            <template v-else>选择色种并填写用量后添加；未添加的色种按 0.00 g 计</template>
          </span>
        </div>

        <UiTable density="compact" :data="pigmentRows" size="sm" border class="pigment-table" empty-text="尚未添加色种（全部按 0.00 g 计）">
          <ElTableColumn label="#" width="56" align="center">
            <template #default="{ row }">{{ row.sn }}</template>
          </ElTableColumn>
          <ElTableColumn label="字段" width="104" align="center">
            <template #default="{ row }"><span class="mono">{{ row.key }}</span></template>
          </ElTableColumn>
          <ElTableColumn label="色种名称 - 编码" min-width="220">
            <template #default="{ row }">{{ row.name }} - {{ row.code }}</template>
          </ElTableColumn>
          <ElTableColumn label="用量 (g)" width="150" align="center">
            <template #default="{ row }">
              <UiInputNumber
                :model-value="form[row.key]"
                :min="0"
                :step="0.01"
                :precision="2" size="sm"
                controls-position="right"
                class="w-full"
                @update:model-value="(v: number | undefined) => (form[row.key] = v ?? 0)"
              />
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" width="80" align="center">
            <template #default="{ row }">
              <UiButton link type="danger" size="sm" @click="removePigment(row.key)">删除</UiButton>
            </template>
          </ElTableColumn>
        </UiTable>
      </UiCard>

      <!-- 三、辅料 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header><span class="sec-title">三、辅料</span></template>
        <UiGrid :gutter="20">
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="8">
            <UiFormItem label="砂（杯）">
              <UiInputNumber v-model="form.sand_cup" :min="0" :step="0.01" :precision="2" controls-position="right" class="w-full" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="8">
            <UiFormItem label="消光剂（杯）">
              <UiInputNumber v-model="form.matting_agent_cup" :min="0" :step="0.01" :precision="2" controls-position="right" class="w-full" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="8">
            <UiFormItem label="清漆（%）">
              <UiInputNumber v-model="form.varnish_percent" :min="0" :step="0.01" :precision="2" controls-position="right" class="w-full" />
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
      </UiCard>

      <!-- 四、色板测量值 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header>
          <div class="flex-cb">
            <span class="sec-title">四、色板测量值（L：0～100；a/b 可正可负；保留两位小数）</span>
            <span class="text-xs text-g-500">每块板右侧显示近似色</span>
          </div>
        </template>
        <div v-for="g in LAB_GROUPS" :key="g.prefix" class="lab-row">
          <div class="lab-name">
            <span>{{ g.label }}</span>
            <i class="lab-swatch" :style="{ background: hexOf(g.prefix) }"></i>
          </div>
          <UiGrid :gutter="16" class="lab-inputs">
            <UiGridCol v-for="axis in ['l', 'a', 'b']" :key="axis" :span="8">
              <UiFormItem :label="`${g.label} ${axis.toUpperCase()} 值`">
                <UiInputNumber
                  v-model="form[`${g.prefix}_${axis}`]"
                  :step="0.01"
                  :precision="2"
                  :min="axis === 'l' ? 0 : -100"
                  :max="axis === 'l' ? 100 : 100"
                  controls-position="right"
                  class="w-full"
                />
              </UiFormItem>
            </UiGridCol>
          </UiGrid>
        </div>
      </UiCard>

      <!-- 五、差值 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header>
          <div class="flex-cb">
            <span class="sec-title">五、差值（△L / △a / △b / △E，可正可负，保留两位小数）</span>
            <span class="text-xs text-g-500">按「型材板 − 系统色板」自动计算</span>
          </div>
        </template>
        <UiGrid :gutter="20">
          <UiGridCol v-for="k in ['l', 'a', 'b']" :key="k" :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem :label="`△${k.toUpperCase()} 值`">
              <UiInput :model-value="signed((delta as any)[`delta_${k}`])" readonly class="mono-input" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="△E 值（≥0）">
              <UiInput :model-value="delta.delta_e.toFixed(2)" readonly class="mono-input">
                <template #append>
                  <UiTag :variant="deTagType(delta.delta_e)" effect="plain">{{ deLabel(delta.delta_e) }}</UiTag>
                </template>
              </UiInput>
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
      </UiCard>

      <!-- 六、CMYK：8 列表格用 CSS Grid 自适应，输入框铺满单元格且绝不超过单元格宽度 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header>
          <div class="sec-head">
            <span class="sec-title">六、CMYK（C/M/Y/K 必须 ≥ 0；差值可正可负，保留两位小数）</span>
            <span class="sec-tip">差值 = 型材板 − 现场取色板</span>
          </div>
        </template>

        <div class="cmyk-scroll">
          <div class="cmyk-grid">
            <div class="cmyk-label is-head">项目</div>
            <div v-for="ch in CMYK_CH" :key="`h-${ch}`" class="cmyk-head">{{ ch.toUpperCase() }}</div>
            <div v-for="ch in CMYK_CH" :key="`hd-${ch}`" class="cmyk-head is-diff">{{ ch.toUpperCase() }}差值</div>

            <template v-for="row in cmykRows" :key="row.prefix">
              <div class="cmyk-label">{{ row.label }}</div>
              <div v-for="ch in CMYK_CH" :key="`${row.prefix}-${ch}`" class="cmyk-cell">
                <UiInputNumber
                  :model-value="(form as any)[`${row.prefix}_${ch}`]"
                  :min="0"
                  :step="0.01"
                  :precision="2" size="sm"
                  controls-position="right"
                  class="cmyk-num"
                  @update:model-value="(v: number | undefined) => onCmyk(row.prefix, ch, v)"
                />
              </div>
              <div v-for="ch in CMYK_CH" :key="`${row.prefix}-d-${ch}`" class="cmyk-cell is-diff">
                <span v-if="row.prefix === 'sampled'" class="none">—</span>
                <span v-else class="mono">{{ signed((delta as any)[`profile_${ch}_diff`]) }}</span>
              </div>
            </template>
          </div>
        </div>
      </UiCard>

      <!-- 七、试色结果 -->
      <UiCard class="mb-3 sec-card" shadow="never">
        <template #header><span class="sec-title">七、试色结果</span></template>
        <UiGrid :gutter="20">
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="试色结果">
              <UiSelect v-model="form.trial_result" placeholder="请选择" clearable class="w-full">
                <ElOption label="1 合格" :value="1" />
                <ElOption label="2 不合格" :value="2" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
      </UiCard>
    </UiForm>

    <!-- 操作栏（与原型一致：保存草稿 / 提交 / 重置） -->
    <div class="action-bar">
      <UiButton type="primary" :loading="saving" @click="save(2)" v-ripple>提交</UiButton>
      <UiButton :disabled="saving" @click="save(1)">保存草稿</UiButton>
      <UiButton :disabled="saving" @click="resetForm">重置</UiButton>
      <UiButton text @click="schemaDrawer = true">字段清单（87）</UiButton>
      <span v-if="msg" class="err-msg">{{ msg }}</span>
    </div>

    <!-- 字段清单：87 行照抄建表说明 -->
    <UiDrawer v-model="schemaDrawer" title="色漆配方录入表 · 字段清单（87 个字段）" size="lg">
      <div class="flex-cb mb-3">
        <span class="text-xs text-g-500">序号、字段名、类型、约束/默认值、说明与建表说明一字不差；已录入字段高亮。</span>
        <ElSpace>
          <UiButton size="sm" @click="copyDdl">复制建表 SQL</UiButton>
          <UiButton size="sm" type="primary" @click="downloadDdl">下载 .sql</UiButton>
        </ElSpace>
      </div>
      <UiTable density="compact" :data="RECIPE_FIELDS" size="sm" border height="var(--size-view-calc)" :row-class-name="schemaRowClass">
        <ElTableColumn prop="sn" label="序号" width="62" align="center" fixed />
        <ElTableColumn prop="key" label="字段名" width="160" fixed>
          <template #default="{ row }"><span class="mono">{{ row.key }}</span></template>
        </ElTableColumn>
        <ElTableColumn prop="type" label="类型" width="132">
          <template #default="{ row }"><span class="mono">{{ row.type }}</span></template>
        </ElTableColumn>
        <ElTableColumn prop="constraint" label="约束 / 默认值" width="290" />
        <ElTableColumn prop="desc" label="说明" min-width="230" />
      </UiTable>
    </UiDrawer>
  </div>
</template>

<script setup lang="ts">
  import { fetchRecipeDetail, fetchCreateRecipe, fetchUpdateRecipe } from '@/api/sci'
  import { deTagType, labToHex, SWATCH_EMPTY } from '../../modules/sci-common'
  import {
    RECIPE_FIELDS,
    FIELD_BY_KEY,
    LAB_GROUPS,
    buildCreateTableSql,
    type RecipeField
  } from '../../modules/recipe-schema'

  defineOptions({ name: 'RecipeForm' })

  const props = withDefaults(defineProps<{ recipeId?: number | string | null }>(), { recipeId: null })
  const emit = defineEmits<{ saved: [row: any] }>()

  const formRef = ref()
  const saving = ref(false)
  const schemaDrawer = ref(false)
  const msg = ref('')

  const isEdit = computed(() => props.recipeId !== null && props.recipeId !== undefined && props.recipeId !== '')

  const STATUS_MAP = {
    1: { label: '草稿', type: 'info' as const },
    2: { label: '已提交', type: 'success' as const },
    3: { label: '作废', type: 'danger' as const }
  }

  /** 46 个色种字段（建立索引供模糊搜索 / 表格展示） */
  const PIGMENT_FIELDS = RECIPE_FIELDS.filter((f) => f.group === 'pigment')
  const pigmentName = (f: RecipeField) => f.desc.replace(/^色种 \d+：/, '').split(' - ')[0]
  const pigmentCode = (f: RecipeField) => f.desc.split(' - ')[1]?.split('，')[0] || ''

  /** 表单模型：默认值与建表 SQL 一致 */
  function buildEmpty() {
    const row: Record<string, any> = {}
    for (const f of RECIPE_FIELDS) {
      if (f.key === 'id') row[f.key] = null
      else if (f.key === 'recipe_no' || f.key === 'entry_time') row[f.key] = ''
      else if (f.key === 'status') row[f.key] = 1
      else if (f.key === 'primer_gallon') row[f.key] = 5
      else if (f.key === 'line_no' || f.key === 'trial_result') row[f.key] = null
      else if (f.control === 'decimal') row[f.key] = 0
      else row[f.key] = ''
    }
    return row
  }

  const form = reactive<Record<string, any>>(buildEmpty())

  /** 必填项：与原型一致的 4 个（本厂色号 / 供应商号 / 供应商名称 / 线别） */
  const rules = {
    factory_color_no: [{ required: true, message: '本厂色号不能为空', trigger: 'blur' }],
    supplier_no: [{ required: true, message: '供应商号不能为空', trigger: 'blur' }],
    supplier_name: [{ required: true, message: '供应商名称不能为空', trigger: 'blur' }],
    line_no: [{ required: true, message: '线别必须为 3/4/5', trigger: 'change' }]
  }

  /* ---------------- 色种：模糊搜索逐条添加 ---------------- */
  const pickKey = ref<string>('')
  const pickAmount = ref<number>(0)
  const filterKw = ref('')

  const filteredPigments = computed(() => {
    const kw = filterKw.value.trim().toLowerCase()
    if (!kw) return PIGMENT_FIELDS
    return PIGMENT_FIELDS.filter(
      (f) =>
        f.desc.toLowerCase().includes(kw) ||
        f.key.includes(kw) ||
        String(f.sn).includes(kw)
    )
  })

  const onFilter = (kw: string) => (filterKw.value = kw)

  /** 已添加的色种（用量 > 0），编辑时自动带出 */
  const pigmentRows = computed(() =>
    PIGMENT_FIELDS.filter((f) => Number(form[f.key]) > 0).map((f) => ({
      sn: f.sn,
      key: f.key,
      name: pigmentName(f),
      code: pigmentCode(f)
    }))
  )

  const totalGrams = computed(() =>
    PIGMENT_FIELDS.reduce((s, f) => s + Number(form[f.key] || 0), 0).toFixed(2)
  )

  const addPigment = () => {
    if (!pickKey.value) {
      msg.value = '请先从搜索列表中选中一个色种'
      return
    }
    const amt = Number(pickAmount.value)
    if (Number.isNaN(amt) || amt <= 0) {
      msg.value = '请填写有效用量（>0，两位小数）'
      return
    }
    form[pickKey.value] = +amt.toFixed(2)
    pickKey.value = ''
    pickAmount.value = 0
    filterKw.value = ''
    msg.value = ''
  }

  const removePigment = (key: string) => {
    form[key] = 0
  }

  /* ---------------- 差值（自动计算） ---------------- */
  const fixed = (n: any) => Number(n ?? 0)
  const signed = (n: number) => `${n > 0 ? '+' : ''}${Number(n).toFixed(2)}`

  const delta = computed(() => {
    const dl = fixed(form.profile_panel_l) - fixed(form.system_panel_l)
    const da = fixed(form.profile_panel_a) - fixed(form.system_panel_a)
    const db = fixed(form.profile_panel_b) - fixed(form.system_panel_b)
    return {
      delta_l: +dl.toFixed(2),
      delta_a: +da.toFixed(2),
      delta_b: +db.toFixed(2),
      delta_e: +Math.sqrt(dl ** 2 + da ** 2 + db ** 2).toFixed(2),
      profile_c_diff: +(fixed(form.profile_c) - fixed(form.sampled_c)).toFixed(2),
      profile_m_diff: +(fixed(form.profile_m) - fixed(form.sampled_m)).toFixed(2),
      profile_y_diff: +(fixed(form.profile_y) - fixed(form.sampled_y)).toFixed(2),
      profile_k_diff: +(fixed(form.profile_k) - fixed(form.sampled_k)).toFixed(2)
    }
  })

  const deLabel = (de: number) => (de <= 0.3 ? '很小' : de <= 1 ? '可接受' : de <= 2 ? '偏大' : '需返工')

  const hexOf = (p: string) => {
    const L = Number(form[`${p}_l`])
    const a = Number(form[`${p}_a`])
    const b = Number(form[`${p}_b`])
    if ([L, a, b].some((n) => Number.isNaN(n)) || (L === 0 && a === 0 && b === 0)) return SWATCH_EMPTY
    return labToHex(L, a, b)
  }

  /** CMYK 表格：现场取色板（差值显示 —）+ 型材板 */
  const cmykRows = [{ prefix: 'sampled', label: '现场取色板' }, { prefix: 'profile', label: '型材板' }]
  const CMYK_CH = ['c', 'm', 'y', 'k']

  /** C/M/Y/K 必须 ≥ 0，空值按 0.00 处理 */
  const onCmyk = (prefix: string, ch: string, v: number | undefined) => {
    const n = Number(v ?? 0)
    ;(form as any)[`${prefix}_${ch}`] = Number.isFinite(n) && n > 0 ? n : 0
  }

  /* ---------------- 提交 ---------------- */
  const schemaRowClass = ({ row }: { row: RecipeField }) => {
    if (row.control === 'text' || row.control === 'select')
      return form[row.key] !== '' && form[row.key] !== null ? 'is-filled' : ''
    return Number(form[row.key]) > 0 ? 'is-filled' : ''
  }

  const load = async () => {
    if (!isEdit.value) {
      Object.assign(form, buildEmpty())
      return
    }
    const row = await fetchRecipeDetail(props.recipeId as string)
    Object.assign(form, buildEmpty(), row)
  }

  const resetForm = () => {
    Object.assign(form, buildEmpty())
    pickKey.value = ''
    pickAmount.value = 0
    msg.value = ''
    formRef.value?.clearValidate?.()
  }

  const save = async (status: 1 | 2) => {
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) {
      msg.value = '还有未填对的必填项，请看红色提示'
      ElMessage.warning('请先补全必填项')
      return
    }
    saving.value = true
    msg.value = ''
    try {
      const payload: Record<string, any> = { ...form, ...delta.value, status }
      const saved = isEdit.value
        ? await fetchUpdateRecipe(props.recipeId as string, payload)
        : await fetchCreateRecipe(payload)
      ElMessage.success(status === 2 ? `已提交，配方编号 ${saved.recipe_no}` : '已保存为草稿')
      emit('saved', saved)
      if (!isEdit.value) resetForm()
    } finally {
      saving.value = false
    }
  }

  const copyDdl = async () => {
    await navigator.clipboard.writeText(buildCreateTableSql())
    ElMessage.success('建表 SQL 已复制')
  }

  const downloadDdl = () => {
    const blob = new Blob([buildCreateTableSql()], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'color_recipe.sql'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  watch(() => props.recipeId, load)
  onMounted(load)

  defineExpose({ resetForm, save, isEdit })
</script>

<style lang="scss" scoped>
  .sec-card {
    border-radius: var(--radius-sm);
  }

  /* 分区标题：左侧蓝色竖条，与原型一致 */
  .sec-title {
    position: relative;
    padding-left: var(--space-2);
    font-size: var(--font-size-section-title);
    font-weight: 600;

    &::before {
      position: absolute;
      top: 50%;
      left: 0;
      width: var(--border-width-md);
      height: var(--space-3);
      content: '';
      background: var(--el-color-primary);
      border-radius: var(--radius-xs);
      transform: translateY(-50%);
    }
  }

  .banner :deep(.el-alert__title) {
    font-size: var(--font-size-body);
  }

  .req {
    color: var(--el-color-danger);
    font-style: normal;
  }

  .hint {
    margin-top: var(--space-1);
    font-size: var(--font-size-caption);
    color: var(--color-text-tertiary);
  }

  .mono,
  .mono-input :deep(.el-input__inner) {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--font-size-caption);
  }

  /* 色种搜索条 */
  .picker-bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    margin-bottom: var(--space-3);
  }

  .picker-select {
    width: var(--size-picker-select);
    max-width: 100%;
  }

  .picker-amount {
    width: var(--size-picker-amount);
  }

  .pigment-table {
    :deep(.el-table__cell) {
      padding: var(--space-1) 0;
    }
  }

  /* 色板测量值：左侧板名 + 右侧三列输入 */
  .lab-row {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    padding: var(--space-2) 0;
    border-top: var(--border-width-hairline) dashed var(--color-border);

    &:first-of-type {
      border-top: none;
    }
  }

  .lab-name {
    display: flex;
    flex: 0 0 var(--size-lab-label);
    gap: var(--space-2);
    align-items: center;
    padding-top: var(--space-7);
    font-size: var(--font-size-body);
    color: var(--art-gray-700);
  }

  .lab-swatch {
    display: inline-block;
    width: var(--space-6);
    height: var(--space-4);
    border: var(--border-width-hairline) solid var(--color-swatch-border-strong);
    border-radius: var(--radius-xs);
  }

  .lab-inputs {
    flex: 1;
  }

  /* ---------- 六、CMYK：Grid 自适应表格 ---------- */
  .sec-head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-3);
    align-items: center;
    justify-content: space-between;
  }

  .sec-tip {
    font-size: var(--font-size-caption);
    color: var(--color-text-tertiary);
  }

  .cmyk-scroll {
    width: 100%;
    overflow-x: auto;
  }

  /* 9 列：项目 + C/M/Y/K + 4 个差值；等分行内自适应，永远不会溢出卡片 */
  .cmyk-grid {
    display: grid;
    grid-template-columns: minmax(var(--size-cmyk-label-min), var(--size-cmyk-label-max)) repeat(8, minmax(0, 1fr));
    gap: var(--space-2);
    align-items: center;
    min-width: var(--size-cmyk-min);
  }

  .cmyk-label {
    display: flex;
    align-items: center;
    height: var(--space-6);
    padding: 0 var(--space-2);
    overflow: hidden;
    font-size: var(--font-size-caption);
    color: var(--art-gray-700);
    white-space: nowrap;
    text-overflow: ellipsis;

    &.is-head {
      font-weight: 600;
      color: var(--art-gray-900);
    }
  }

  .cmyk-head {
    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--space-6);
    font-size: var(--font-size-caption);
    font-weight: 600;
    color: var(--art-gray-900);
    background: var(--el-fill-color-light);
    border-radius: var(--radius-xs);

    &.is-diff {
      font-weight: 500;
      color: var(--color-text-secondary);
    }
  }

  .cmyk-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;

    &.is-diff {
      font-size: var(--font-size-caption);
    }
  }

  /* 关键：输入框宽度跟随单元格，最小宽度归零，不会被表格/卡片挡住 */
  .cmyk-num {
    width: 100%;
    max-width: var(--size-lab-label);
    min-width: 0;

    /* 步进按钮是绝对定位，wrapper 只需让出右侧 var(--space-3)，输入框才能吃满剩余宽度 */
    :deep(.el-input__wrapper) {
      padding: var(--space-px) var(--space-3) var(--space-px) var(--space-1);
    }

    :deep(.el-input__inner) {
      padding: 0;
      font-size: var(--font-size-caption);
      text-align: center;
    }

    :deep(.el-input-number__increase),
    :deep(.el-input-number__decrease) {
      width: var(--space-3);
      font-size: var(--font-size-micro);
    }

    :deep(.el-input-number__decrease) {
      height: var(--space-3);
    }
  }

  .none {
    color: var(--color-text-tertiary);
  }

  /* 窄屏（含侧栏展开的笔记本）：收起步进器，把整格宽度让给数字，避免被裁切 */
  @media (max-width: var(--breakpoint-xl)) {
    .cmyk-num {
      :deep(.el-input-number__increase),
      :deep(.el-input-number__decrease) {
        display: none;
      }

      :deep(.el-input__wrapper) {
        padding: var(--space-px) var(--space-1);
      }
    }
  }

  /* 底部操作栏 */
  .action-bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    padding: var(--space-1) 0 var(--space-3);
  }

  .err-msg {
    font-size: var(--font-size-caption);
    color: var(--el-color-danger);
  }

  :deep(.is-filled) {
    background: var(--el-color-primary-light-9);
  }

  :deep(.el-form-item) {
    margin-bottom: var(--space-3);
  }
</style>
