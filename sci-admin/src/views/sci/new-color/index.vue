<!-- 新颜色数据录入：色号档案 + 目标色板 + 涂层体系 + 确认配方 -->
<template>
  <div class="new-color-page">
    <UiAlert type="warning" :closable="false" show-icon class="mb-4">
      <template #title>
        新色号 <b>{{ form.vendorColorNo || '（未填写）' }}</b>
        不在色号档案，请先补全下面信息。<b>金高丽体系已做过标定，建档后可用“新色号首调推荐”（二期）</b>；当前按“最近邻历史配方 + 首喷后纠偏”执行。
      </template>
    </UiAlert>

    <UiForm ref="formRef" :model="form" :rules="rules" label-position="top">
      <UiCard class="mb-4">
        <template #header>
          <div class="flex-cb">
            <span class="section-title">一、色号档案</span>
            <UiTag variant="info" effect="plain">必填项带 *</UiTag>
          </div>
        </template>
        <UiGrid :gutter="16">
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="供应商名称" prop="vendor">
              <UiSelect v-model="form.vendor" class="w-full">
                <ElOption v-for="v in VENDORS" :key="v" :label="v" :value="v" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="供应商色号" prop="vendorColorNo">
              <UiInput v-model="form.vendorColorNo" placeholder="如 SKC01-999999" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="本厂色号">
              <UiInput v-model="form.factoryColorNo" placeholder="有就填" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="色系" prop="family">
              <UiSelect v-model="form.family" class="w-full" placeholder="请选择">
                <ElOption v-for="f in COLOR_FAMILIES" :key="f" :label="f" :value="f" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="色类" prop="colorType">
              <UiSelect v-model="form.colorType" class="w-full">
                <ElOption label="素色" value="素色" />
                <ElOption label="砂纹" value="砂纹" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="颜色名" prop="colorName">
              <UiInput v-model="form.colorName" placeholder="如 浅灰" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="表面效果" prop="effect">
              <UiSelect v-model="form.effect" class="w-full">
                <ElOption v-for="e in EFFECTS" :key="e" :label="e" :value="e" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="光泽要求">
              <UiInput v-model="form.gloss" placeholder="如 60° 光泽 30±5" />
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
      </UiCard>

      <UiCard class="mb-4">
        <template #header>
          <span class="section-title">二、目标色板（首次实测，测 3 次取平均）</span>
        </template>
        <UiGrid :gutter="16">
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="目标色板来源" prop="boardSource">
              <UiSelect v-model="form.boardSource" class="w-full">
                <ElOption label="客户样板" value="客户样板" />
                <ElOption label="客户封样" value="客户封样" />
                <ElOption label="标准板" value="标准板" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="色板编号">
              <UiInput v-model="form.boardNo" placeholder="如 BP-1024" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="L" prop="L">
              <UiInput v-model="form.L" placeholder="64.67" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="a" prop="a">
              <UiInput v-model="form.a" placeholder="0.09" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="b" prop="b">
              <UiInput v-model="form.b" placeholder="1.97" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="测色日期">
              <UiInput v-model="form.measureDate" placeholder="2026-12-03" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="8" :lg="6">
            <UiFormItem label="测量人">
              <UiInput v-model="form.measurer" placeholder="张三" />
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="24" :md="24" :lg="6">
            <UiFormItem label="色板预览">
              <div class="flex-c gap-2 h-8">
                <i class="preview-swatch" :style="{ background: previewHex }"></i>
                <span class="text-xs text-g-500">{{ previewHex }}</span>
              </div>
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
        <p class="sci-hint">
          仪器：TS7700 · SCI · 4mm（点检正常）；以后每个任务重测这块板，与首次值差 ΔE&gt;0.5 时提示色板老化 / 更换。
        </p>
      </UiCard>

      <UiCard class="mb-4">
        <template #header><span class="section-title">三、涂层体系与首调方式</span></template>
        <UiGrid :gutter="16">
          <UiGridCol :xs="24" :sm="12" :md="6">
            <UiFormItem label="底漆" prop="primer">
              <UiSelect v-model="form.primer" class="w-full">
                <ElOption label="H001" value="H001" />
                <ElOption label="纯白底" value="纯白底" />
                <ElOption label="无底漆" value="无底漆" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="6">
            <UiFormItem label="面漆类型" prop="topcoat">
              <UiSelect v-model="form.topcoat" class="w-full">
                <ElOption label="纯面" value="纯面" />
                <ElOption label="清漆" value="清漆" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="6">
            <UiFormItem label="是否罩光" prop="clearCoat">
              <UiSelect v-model="form.clearCoat" class="w-full">
                <ElOption label="否" value="否" />
                <ElOption label="是" value="是" />
              </UiSelect>
            </UiFormItem>
          </UiGridCol>
          <UiGridCol :xs="24" :sm="12" :md="6">
            <UiFormItem label="回收漆配比">
              <UiInput v-model="form.recycleRatio" placeholder="如 3:1" />
            </UiFormItem>
          </UiGridCol>
        </UiGrid>
        <p class="sci-hint">
          首调方式：
          <UiTag variant="primary" effect="light">已标定体系 → 可用首调推荐（二期）</UiTag>
          　未标定体系 → 系统给“最接近的历史配方”，标注低把握，以首喷后纠偏为准。
        </p>
      </UiCard>

      <UiCard class="mb-4">
        <template #header>
          <div class="flex-cb">
            <span class="section-title">四、确认配方（调好后再回填）</span>
            <UiButton text type="primary" @click="addFormulaRow">＋ 增加一行</UiButton>
          </div>
        </template>
        <ArtTable
          :data="form.formula"
          :columns="formulaColumns"
          :show-table-header="false"
          :show-pagination="false"
          density="compact"
          size="lg" class="max-w-full"
        >
          <template #pigmentCode="{ row }">
            <UiSelect v-model="row.code" filterable allow-create placeholder="选择色种" size="sm" class="w-full">
              <ElOption v-for="p in pigmentOptions" :key="p.code" :label="`${p.code} ${p.name}`" :value="p.code" />
            </UiSelect>
          </template>
          <template #amount="{ row }">
            <UiInputNumber v-model="row.amount" :min="0" :step="10" size="sm" controls-position="right" class="w-full" />
          </template>
          <template #unit="{ row }">
            <UiSelect v-model="row.unit" size="sm">
              <ElOption label="克" value="克" />
              <ElOption label="公斤" value="公斤" />
            </UiSelect>
          </template>
          <template #grams="{ row }">
            <span class="mono">{{ row.unit === '公斤' ? (row.amount * 1000).toFixed(0) : row.amount }} g</span>
          </template>
          <template #op="{ $index }">
            <UiButton link type="danger" size="sm" @click="form.formula.splice($index, 1)">删除</UiButton>
          </template>
        </ArtTable>
      </UiCard>
    </UiForm>

    <div class="footer-actions">
      <UiButton type="primary" :loading="saving" @click="handleSave(false)" v-ripple>保存档案</UiButton>
      <UiButton :loading="saving" @click="handleSave(true)">保存并建调漆任务</UiButton>
      <UiButton @click="handleCancel">取消</UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { fetchSaveColor, fetchPigmentList, fetchNearestColors } from '@/api/sci'
  import { COLOR_FAMILIES, EFFECTS, VENDORS, labToHex, labText, SWATCH_EMPTY } from '../modules/sci-common'

  defineOptions({ name: 'SciNewColor' })

  const router = useRouter()
  const formRef = ref()
  const saving = ref(false)

  const form = reactive({
    vendor: '金高丽',
    vendorColorNo: 'SKC01-999999',
    factoryColorNo: '',
    family: '',
    colorType: '砂纹',
    colorName: '',
    effect: '砂纹',
    gloss: '',
    boardSource: '客户样板',
    boardNo: '',
    L: '',
    a: '',
    b: '',
    measureDate: '2026-12-03',
    measurer: '张三',
    primer: 'H001',
    topcoat: '纯面',
    clearCoat: '否',
    recycleRatio: '',
    formula: [
      { code: '', amount: 200, unit: '克' },
      { code: '', amount: 100, unit: '克' }
    ]
  })

  const rules = {
    vendor: [{ required: true, message: '请选择供应商', trigger: 'change' }],
    vendorColorNo: [{ required: true, message: '请填写供应商色号', trigger: 'blur' }],
    family: [{ required: true, message: '请选择色系', trigger: 'change' }],
    colorType: [{ required: true, message: '请选择色类', trigger: 'change' }],
    colorName: [{ required: true, message: '请填写颜色名', trigger: 'blur' }],
    effect: [{ required: true, message: '请选择表面效果', trigger: 'change' }],
    boardSource: [{ required: true, message: '请选择色板来源', trigger: 'change' }],
    L: [{ required: true, message: '请填写 L 值', trigger: 'blur' }],
    a: [{ required: true, message: '请填写 a 值', trigger: 'blur' }],
    b: [{ required: true, message: '请填写 b 值', trigger: 'blur' }],
    primer: [{ required: true, message: '请选择底漆', trigger: 'change' }],
    topcoat: [{ required: true, message: '请选择面漆类型', trigger: 'change' }],
    clearCoat: [{ required: true, message: '请选择是否罩光', trigger: 'change' }]
  }

  /** 实时色板预览（LAB → 近似 RGB） */
  const previewHex = computed(() => {
    const L = parseFloat(form.L)
    const a = parseFloat(form.a)
    const b = parseFloat(form.b)
    if ([L, a, b].some((n) => Number.isNaN(n))) return SWATCH_EMPTY
    return labToHex(L, a, b)
  })

  const pigmentOptions = ref<any[]>([])
  const formulaColumns = [
    { prop: 'code', label: '类别 / 编码', width: 260, useSlot: true },
    { prop: 'amount', label: '数量', width: 150, useSlot: true },
    { prop: 'unit', label: '单位', width: 110, useSlot: true },
    { prop: 'grams', label: '折算克数', width: 120, useSlot: true },
    { prop: 'op', label: '操作', width: 80, useSlot: true }
  ]

  const addFormulaRow = () => form.formula.push({ code: '', amount: 0, unit: '克' })

  onMounted(async () => {
    const res = await fetchPigmentList({})
    pigmentOptions.value = res.records || []
  })

  const handleSave = async (createTask: boolean) => {
    await formRef.value.validate()
    saving.value = true
    try {
      const nearest = !form.family ? [] : await fetchNearestColors({ L: form.L, a: form.a, b: form.b })
      await fetchSaveColor({
        ...form,
        formula: form.formula
          .filter((r) => r.code)
          .map((r) => `${r.code} ${r.amount}${r.unit}`)
          .join(' ＋ ')
      })
      if (nearest?.length) {
        ElNotification({
          title: '已按最近邻配方给出参考（低把握）',
          message: `首选参考：${nearest[0].vendorColorNo}　${nearest[0].formula}（相似 ΔE ${nearest[0].similarity}）`,
          type: 'info',
          duration: 6000
        })
      }
      if (createTask) router.push({ name: 'SciRecords' })
    } finally {
      saving.value = false
    }
  }

  const handleCancel = () => {
    ElMessageBox.confirm('取消后本次录入内容不保存，确认离开？', '取消录入', {
      type: 'warning'
    }).then(() => router.push({ name: 'SciWorkbench' }))
  }

  // 便于在模板里用
  const labPreview = computed(() => labText(parseFloat(form.L), parseFloat(form.a), parseFloat(form.b)))
  defineExpose({ labPreview })
</script>

<style lang="scss" scoped>
  .new-color-page {
    padding-bottom: var(--space-2);
  }


  .preview-swatch {
    display: inline-block;
    width: var(--size-swatch-lg);
    height: var(--space-7);
    border-radius: var(--radius-md);
    border: var(--border-width-hairline) solid var(--color-swatch-border);
  }

  .footer-actions {
    display: flex;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    background: var(--default-box-color);
    border-top: var(--border-width-hairline) solid var(--color-border);
  }


</style>
