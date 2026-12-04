<!-- 模型版本（二期）：当前版本 + 覆盖度矩阵 + 精度趋势 + 版本历史 -->
<template>
  <div v-loading="loading" class="model-page">
    <UiGrid :gutter="16">
      <UiGridCol :xs="24" :lg="16">
        <UiCard class="mb-4">
          <template #header>
            <div class="flex-cb flex-wrap gap-2">
              <span class="section-title">
                当前版本：<b class="text-theme">{{ model.version }}</b>（{{ model.releaseTime }} 重估，人工审核通过）
              </span>
              <UiTag v-if="model.version" variant="success" effect="light">在用</UiTag>
            </div>
          </template>

          <UiGrid :gutter="12" class="mb-3">
            <UiGridCol :xs="24" :sm="12" :md="8">
              <div class="stat-box">
                <span>纠偏预测偏差</span>
                <b>MAE {{ model.mae }}</b>
                <small>留出验证</small>
              </div>
            </UiGridCol>
            <UiGridCol :xs="12" :sm="12" :md="8">
              <div class="stat-box">
                <span>新色号盲测</span>
                <b>{{ model.blindDe }}</b>
                <small>ΔE 中位</small>
              </div>
            </UiGridCol>
            <UiGridCol :xs="12" :sm="12" :md="8">
              <div class="stat-box">
                <span>盲测 P90</span>
                <b>{{ model.blindP90 }}</b>
                <small>≤ 1.00 为达标</small>
              </div>
            </UiGridCol>
          </UiGrid>

          <p class="section-label">训练数据范围</p>
          <p class="section-value">{{ model.dataRange }}</p>

          <p class="section-label mt-3">响应系数来源分布</p>
          <div class="coef-row">
            <div class="coef-item"><span class="dot self"></span>本次自校准 <b>{{ model.coefSources?.self }}</b></div>
            <div class="coef-item"><span class="dot calibrated"></span>同体系标定 <b>{{ model.coefSources?.calibrated }}</b></div>
            <div class="coef-item"><span class="dot regression"></span>历史回归 <b>{{ model.coefSources?.regression }}</b></div>
            <div class="coef-item"><span class="dot cross"></span>跨体系借用 <b>{{ model.coefSources?.cross }}</b></div>
          </div>

          <p class="section-label mt-4">覆盖度（供应商体系 × 色相）</p>
          <UiTable density="compact" :data="model.coverage || []" size="sm" border class="coverage-table">
            <ElTableColumn prop="vendor" label="体系" width="110" fixed="left" />
            <ElTableColumn v-for="h in HUES" :key="h" :label="h" align="center">
              <template #default="{ row }">
                <UiTag :variant="coverageMeta(row.cells[HUES.indexOf(h)]).type" effect="light">
                  {{ coverageMeta(row.cells[HUES.indexOf(h)]).text }}
                </UiTag>
              </template>
            </ElTableColumn>
          </UiTable>
          <p class="sci-hint">
            绿 = 同体系标定；蓝 = B 批筛选通过，借用主体系系数；黄 = C 批补档进行中；灰 = 该体系未用过此色相（首调走最近邻历史配方 + 纠偏）。
          </p>

          <div class="mt-3 flex-wrap gap-2 flex-c">
            <UiButton type="primary" :loading="rebuilding" @click="rebuild('release')" v-ripple>触发月度重估</UiButton>
            <UiButton :loading="rebuilding" @click="rebuild('dry-run')">重估预演（不出版本）</UiButton>
            <UiButton @click="exportReport">导出精度报告</UiButton>
          </div>

          <UiAlert
            v-for="note in model.notes"
            :key="note"
            type="warning"
            :closable="false"
            show-icon
            class="mt-3"
            :title="note"
          />
        </UiCard>
      </UiGridCol>

      <UiGridCol :xs="24" :lg="8">
        <UiCard class="mb-4">
          <template #header><span class="section-title">精度趋势（近 6 个月）</span></template>
          <ArtLineChart
            height="var(--size-chart-lg)"
            :data="trendValues"
            :x-axis-data="trendLabels"
            :show-area-color="true"
            :smooth="true"
            :symbol="'circle'"
            :colors="[CHART_COLORS.brand]"
          />
          <p class="sci-hint m-0">首试 ΔE 中位（试板）。＊12 月截至 03 日。</p>
        </UiCard>

        <UiCard class="mb-4">
          <template #header><span class="section-title">版本历史</span></template>
          <ArtTable
            :data="model.history || []"
            :columns="historyColumns"
            :show-pagination="false"
            :show-table-header="false"
            density="compact"
          >
            <template #version="{ row }">
              <b>{{ row.version }}</b>
              <UiTag v-if="row.current" variant="success" effect="light" class="ml-1">当前</UiTag>
            </template>
            <template #operation="{ row }">
              <template v-if="!row.current">
                <UiButton link type="primary" size="sm" @click="rollback(row)">回退</UiButton>
                <UiButton link type="primary" size="sm" @click="compare(row)">对比</UiButton>
              </template>
              <span v-else class="text-g-400">—</span>
            </template>
          </ArtTable>
          <p class="sci-hint">验证指标不达标的版本不启用；回退需工艺员确认，操作留痕。</p>
        </UiCard>

        <UiCard>
          <template #header><span class="section-title">重估触发条件</span></template>
          <div class="trigger-list">
            <p v-for="t in model.triggers" :key="t">{{ t }}</p>
          </div>
        </UiCard>
      </UiGridCol>
    </UiGrid>
  </div>
</template>

<script setup lang="ts">
  import { fetchModelCurrent, fetchModelRebuild } from '@/api/sci'
  import { CHART_COLORS } from '../modules/sci-common'

  defineOptions({ name: 'SciModel' })

  const HUES = ['黑', '白', '黄', '红', '绿', '蓝', '紫']

  const loading = ref(true)
  const rebuilding = ref(false)
  const model = reactive<any>({ coverage: [], history: [], notes: [], triggers: [], coefSources: {} })

  const trendLabels = computed(() => (model.trend || []).map((t: any) => t.label))
  const trendValues = computed(() => (model.trend || []).map((t: any) => t.value))

  const coverageMeta = (key: string) => {
    const map: Record<string, { type: any; text: string }> = {
      calibrated: { type: 'success', text: '标定' },
      borrow: { type: 'primary', text: '借用' },
      pending: { type: 'warning', text: '补档中' },
      none: { type: 'info', text: '无' }
    }
    return map[key] || map.none
  }

  const historyColumns = [
    { prop: 'version', label: '版本', width: 100, useSlot: true },
    { prop: 'time', label: '时间', width: 80 },
    { prop: 'range', label: '数据范围', width: 110 },
    { prop: 'blindDe', label: '盲测 ΔE 中位', width: 120 },
    { prop: 'operation', label: '操作', width: 110, useSlot: true }
  ]

  const rebuild = async (mode: 'dry-run' | 'release') => {
    if (mode === 'release') {
      await ElMessageBox.confirm(
        '重估会基于最近 6 个月确认数据重建响应系数，产出新版本需人工审核通过后才启用。',
        '触发月度重估',
        { type: 'warning', confirmButtonText: '确认重估' }
      )
    }
    rebuilding.value = true
    try {
      await fetchModelRebuild(mode)
    } finally {
      rebuilding.value = false
    }
  }

  const exportReport = () => {
    const lines = [
      `版本,${model.version}`,
      `发布时间,${model.releaseTime}`,
      `MAE,${model.mae}`,
      `盲测ΔE中位,${model.blindDe}`,
      `盲测P90,${model.blindP90}`,
      '',
      '体系,' + HUES.join(','),
      ...(model.coverage || []).map((r: any) => r.vendor + ',' + r.cells.join(','))
    ]
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `精度报告-${model.version}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
    ElMessage.success('精度报告已导出')
  }

  const rollback = (row: any) => {
    ElMessageBox.confirm(`回退到 ${row.version} 需工艺员确认，回退后立即生效并留痕。`, '回退版本', {
      type: 'warning',
      confirmButtonText: '确认回退'
    }).then(() => ElMessage.success(`已回退到 ${row.version}（演示）`))
  }

  const compare = (row: any) => {
    ElMessage.info(`版本对比：${row.version} vs ${model.version}（演示，展示各色相 MAE 差异）`)
  }

  onMounted(async () => {
    loading.value = true
    try {
      Object.assign(model, await fetchModelCurrent())
    } finally {
      loading.value = false
    }
  })
</script>

<style lang="scss" scoped>

  .stat-box {
    padding: var(--space-3) var(--space-3);
    background: var(--color-bg-sunken);
    border-radius: var(--radius-lg);

    span {
      display: block;
      font-size: var(--font-size-caption);
      color: var(--color-text-tertiary);
    }

    b {
      display: block;
      margin: var(--space-1) 0;
      font-size: var(--font-size-metric-sm);
      font-weight: 600;
    }

    small {
      font-size: var(--font-size-micro);
      color: var(--color-text-tertiary);
    }
  }

  .section-label {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-body);
    color: var(--color-text-tertiary);
  }

  .section-value {
    margin: 0;
    font-size: var(--font-size-body);
    font-weight: 500;
  }

  .coef-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-5);
    font-size: var(--font-size-body);

    b {
      margin-left: var(--space-1);
      font-size: var(--font-size-page-title);
    }
  }

  .dot {
    display: inline-block;
    width: var(--space-2);
    height: var(--space-2);
    margin-right: var(--space-2);
    border-radius: var(--radius-pill);

    &.self {
      background: var(--color-chart-good);
    }

    &.calibrated {
      background: var(--el-color-primary);
    }

    &.regression {
      background: var(--color-chart-warn);
    }

    &.cross {
      background: var(--color-dot-cross);
    }
  }

  .coverage-table {
    :deep(.el-table__cell) {
      padding: var(--space-2) 0;
    }
  }

  .trigger-list p {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-body);
    line-height: 1.7;
    color: var(--color-text-secondary);
  }

</style>
