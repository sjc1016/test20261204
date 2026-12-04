<!-- 仪器点检：每日首次测色前必须完成，超阈值判「偏差大」 -->
<template>
  <div v-loading="loading" class="inspection-page">
    <UiAlert
      v-if="todayOk"
      type="success"
      :closable="false"
      show-icon
      class="mb-4"
      :title="`今日（${today || '—'}）已点检：正常。${base.board} 与基准 ΔE ${todayDE} ≤ ${threshold}，可以测色。`"
    />
    <UiAlert
      v-else
      type="warning"
      :closable="false"
      show-icon
      class="mb-4"
      title="今日尚未完成仪器点检，测色数据不可用 —— 请在下方录入点检读数。"
    />

    <UiGrid :gutter="16">
      <UiGridCol :xs="24" :lg="14">
        <UiCard class="mb-4">
          <template #header><span class="section-title">今日点检录入（每天第一次测色前）</span></template>

          <div class="inst-line">
            <span><span class="k">仪器：</span>{{ inst.model }}（出厂编号 {{ inst.serial }}）</span>
            <span><span class="k">设置：</span>{{ inst.mode }} · {{ inst.aperture }} · {{ inst.observer }} · 平均 {{ inst.average }} 次</span>
          </div>

          <UiForm ref="formRef" :model="form" :rules="rules" label-position="top">
            <UiGrid :gutter="12">
              <UiGridCol :xs="12" :sm="8" :md="6">
                <UiFormItem label="点检板" prop="board">
                  <UiSelect v-model="form.board" class="w-full">
                    <ElOption label="灰瓷板" value="灰瓷板" />
                    <ElOption label="米色瓷板" value="米色瓷板" />
                  </UiSelect>
                </UiFormItem>
              </UiGridCol>
              <UiGridCol :xs="12" :sm="4" :md="4">
                <UiFormItem label="L" prop="L"><UiInput v-model="form.L" /></UiFormItem>
              </UiGridCol>
              <UiGridCol :xs="12" :sm="4" :md="4">
                <UiFormItem label="a" prop="a"><UiInput v-model="form.a" /></UiFormItem>
              </UiGridCol>
              <UiGridCol :xs="12" :sm="4" :md="4">
                <UiFormItem label="b" prop="b"><UiInput v-model="form.b" /></UiFormItem>
              </UiGridCol>
              <UiGridCol :xs="12" :sm="4" :md="6">
                <UiFormItem label="点检人" prop="checker"><UiInput v-model="form.checker" /></UiFormItem>
              </UiGridCol>
            </UiGrid>
          </UiForm>

          <!-- 实时判定 -->
          <div class="live-judge" :class="liveOk ? 'ok' : 'bad'">
            与基准 ΔE：<b>{{ liveDE }}</b>　判据 ≤ {{ threshold }}　→　
            <b>{{ liveOk ? '正常，可测色' : '偏差大：请重新黑白校正后复测，仍超差就报修' }}</b>
          </div>

          <p class="sci-hint">
            基准：{{ base.board }} {{ base.L }} / {{ base.a }} / {{ base.b }}（首次读数，{{ base.date }}）。测 3 次取平均；阈值
            {{ threshold }}，超过显示“偏差大”，先重新黑白校正再复测，仍超差就报修。
          </p>

          <UiButton type="primary" :loading="submitting" @click="submit" v-ripple>提交点检</UiButton>
        </UiCard>

        <UiCard>
          <template #header><span class="section-title">点检记录</span></template>
          <ArtTable
            :data="records"
            :columns="columns"
            :show-pagination="false"
            :show-table-header="false"
            density="compact"
          >
            <template #dE="{ row }">
              <b :class="row.result === '偏差大' ? 'text-danger' : row.result === '基准' ? 'text-theme' : ''">
                {{ row.result === '基准' ? '基准' : row.dE }}
              </b>
            </template>
            <template #result="{ row }">
              <UiTag :variant="row.result === '正常' ? 'success' : row.result === '基准' ? 'primary' : 'danger'" effect="light">
                {{ row.result }}
              </UiTag>
            </template>
          </ArtTable>
        </UiCard>
      </UiGridCol>

      <UiGridCol :xs="24" :lg="10">
        <UiCard class="mb-4">
          <template #header><span class="section-title">仪器设置（档案）</span></template>
          <ElDescriptions :column="1" border class="ui-descriptions">
            <ElDescriptionsItem label="型号">{{ inst.model }}</ElDescriptionsItem>
            <ElDescriptionsItem label="记录模式">
              <b>{{ inst.mode }}</b>（已确认，不要改）
            </ElDescriptionsItem>
            <ElDescriptionsItem label="测量口径">
              <b>{{ inst.aperture }}</b>（已确认，不要改）
            </ElDescriptionsItem>
            <ElDescriptionsItem label="光源 / 观察者">{{ inst.observer }}（待确认，看主菜单“光源设置”）</ElDescriptionsItem>
            <ElDescriptionsItem label="平均测量">{{ inst.average }} 次（主菜单“平均测量”）</ElDescriptionsItem>
            <ElDescriptionsItem label="生效日期">{{ inst.effectDate }}</ElDescriptionsItem>
            <ElDescriptionsItem label="年度检定">
              <UiTag variant="warning" effect="light">{{ inst.nextVerify }} 前</UiTag>
            </ElDescriptionsItem>
          </ElDescriptions>
        </UiCard>

        <UiCard>
          <template #header><span class="section-title">近 10 次点检 ΔE 波动</span></template>
          <ArtLineChart
            height="var(--size-chart-md)"
            :data="trendData"
            :x-axis-data="trendLabels"
            :show-area-color="true"
            :smooth="true"
            :colors="[CHART_COLORS.brand]"
          />
          <p class="sci-hint m-0">阈值 {{ threshold }}；出现单点跳高通常是板面脏污或未做黑白校正。</p>
        </UiCard>
      </UiGridCol>
    </UiGrid>
  </div>
</template>

<script setup lang="ts">
  import { fetchCheckData, fetchSubmitCheck } from '@/api/sci'
  import { CHART_COLORS } from '../modules/sci-common'

  defineOptions({ name: 'SciInspection' })

  const loading = ref(true)
  const submitting = ref(false)
  const formRef = ref()

  const inst = reactive<any>({ model: '—', serial: '—', mode: 'SCI', aperture: '4mm', observer: 'D65/10°', average: 3, effectDate: '—', nextVerify: '—' })
  const base = reactive<any>({ board: '灰瓷板', L: 0, a: 0, b: 0, date: '—' })
  const threshold = ref(0.2)
  const records = ref<any[]>([])

  const form = reactive({ board: '灰瓷板', L: '62.34', a: '0.53', b: '1.15', checker: '张三' })
  const rules = {
    board: [{ required: true, message: '请选择点检板', trigger: 'change' }],
    L: [{ required: true, message: '请填写 L', trigger: 'blur' }],
    a: [{ required: true, message: '请填写 a', trigger: 'blur' }],
    b: [{ required: true, message: '请填写 b', trigger: 'blur' }],
    checker: [{ required: true, message: '请填写点检人', trigger: 'blur' }]
  }

  const liveDE = computed(() => {
    const L = parseFloat(form.L)
    const a = parseFloat(form.a)
    const b = parseFloat(form.b)
    if ([L, a, b].some((n) => Number.isNaN(n))) return '—'
    const d = Math.sqrt((L - base.L) ** 2 + (a - base.a) ** 2 + (b - base.b) ** 2)
    return d.toFixed(2)
  })
  const liveOk = computed(() => liveDE.value !== '—' && Number(liveDE.value) <= threshold.value)

  const today = computed(() => records.value[0]?.date || '')
  const todayOk = computed(() => records.value[0]?.result === '正常')
  const todayDE = computed(() => records.value[0]?.dE ?? '—')

  const columns = [
    { prop: 'date', label: '点检日期', width: 120 },
    { prop: 'board', label: '点检板', width: 100 },
    { prop: 'L', label: 'L', width: 80 },
    { prop: 'a', label: 'a', width: 80 },
    { prop: 'b', label: 'b', width: 80 },
    { prop: 'dE', label: '与基准 ΔE', width: 100, useSlot: true },
    { prop: 'result', label: '结论', width: 90, useSlot: true },
    { prop: 'checker', label: '点检人', width: 90 },
    { prop: 'action', label: '处理', minWidth: 180 }
  ]

  const trendLabels = computed(() =>
    [...records.value].slice(0, 10).reverse().map((r) => r.date.slice(5))
  )
  const trendData = computed(() => [...records.value].slice(0, 10).reverse().map((r) => r.dE))

  const loadData = async () => {
    loading.value = true
    try {
      const res = await fetchCheckData()
      Object.assign(inst, res.instrument || {})
      Object.assign(base, res.base || {})
      threshold.value = res.instrument?.threshold ?? 0.2
      records.value = res.records || []
      form.board = base.board
      form.L = String((base.L + 0.03).toFixed(2))
      form.a = String((base.a + 0.01).toFixed(2))
      form.b = String((base.b + 0.01).toFixed(2))
    } finally {
      loading.value = false
    }
  }

  const submit = async () => {
    await formRef.value.validate()
    submitting.value = true
    try {
      await fetchSubmitCheck({ ...form, date: '2026-12-03' })
      await loadData()
    } finally {
      submitting.value = false
    }
  }

  onMounted(loadData)
</script>

<style lang="scss" scoped>

  .inst-line {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-7);
    padding: var(--space-2) var(--space-3);
    margin-bottom: var(--space-3);
    font-size: var(--font-size-body);
    background: var(--color-bg-sunken);
    border-radius: var(--radius-md);

    .k {
      color: var(--color-text-tertiary);
    }
  }

  .live-judge {
    padding: var(--space-2) var(--space-3);
    margin-top: var(--space-1);
    margin-bottom: var(--space-3);
    font-size: var(--font-size-body);
    border-radius: var(--radius-md);

    &.ok {
      color: var(--color-success);
      background: var(--color-success-bg);
      border: var(--border-width-hairline) solid var(--color-success-border);
    }

    &.bad {
      color: var(--color-warning);
      background: var(--color-warning-bg);
      border: var(--border-width-hairline) solid var(--color-warning-border);
    }
  }

</style>
