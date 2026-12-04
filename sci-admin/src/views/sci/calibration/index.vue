<!-- 标定试验管理（二期）：批次进度 + 判据看板 + 板件清单 -->
<template>
  <div v-loading="loading" class="calibration-page">
    <UiAlert type="warning" :closable="false" show-icon class="mb-4">
      <template #title>
        实验全程固定 <b>SCI · 4mm</b>，当天先做「仪器点检」；做“3 点极差”判据时把仪器的平均测量<b>临时设为 1 次</b>，做完改回 3。反射率不手抄：SQCX 导出后从这里导入。
      </template>
    </UiAlert>

    <!-- 进度 KPI -->
    <div class="kpi-grid">
      <div v-for="k in summary.kpis" :key="k.label" class="kpi-cell">
        <div class="art-card kpi-card">
          <p class="kpi-label">{{ k.label }}</p>
          <p class="kpi-value">
            <span>{{ k.value }}</span>
            <small v-if="k.suffix">{{ k.suffix }}</small>
          </p>
          <ElProgress
            v-if="k.suffix"
            :percentage="progressOf(k)"
            :show-text="false"
            :stroke-width="4"
            class="mt-1"
          />
          <p class="kpi-desc" :class="k.trend === 'up' ? 'text-success' : ''">{{ k.desc }}</p>
        </div>
      </div>
    </div>

    <!-- 判据看板 -->
    <UiCard class="mb-4">
      <template #header>
        <div class="flex-cb">
          <span class="section-title">批次判据看板</span>
          <UiTag variant="info" effect="plain">通过线为硬门槛，不达标不进入下一批</UiTag>
        </div>
      </template>
      <ArtTable
        :data="summary.criteria"
        :columns="criteriaColumns"
        :show-pagination="false"
        :show-table-header="false"
        density="compact"
      >
        <template #result="{ row }">
          <UiTag :variant="row.resultType" effect="light">{{ row.result }}</UiTag>
        </template>
        <template #actual="{ row }">
          <b :class="row.result === '通过' ? 'text-success' : ''">{{ row.actual }}</b>
        </template>
      </ArtTable>
    </UiCard>

    <!-- 板件清单 -->
    <UiCard class="art-table-card">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <UiButton type="primary" @click="importFile('SQCX 反射率')" v-ripple>
              <ArtSvgIcon icon="ri:upload-2-line" class="mr-1" />导入 SQCX 反射率
            </UiButton>
            <UiButton @click="importFile('板件记录表')">
              <ArtSvgIcon icon="ri:file-excel-2-line" class="mr-1" />导入板件记录表
            </UiButton>
            <UiButton @click="addBoards">＋ 增补混合验证批（16～24 块）</UiButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <template #r2="{ row }">
          <span :class="r2Class(row.r2)">{{ row.r2 }}</span>
        </template>
        <template #status="{ row }">
          <UiTag :variant="row.statusType" effect="light">{{ row.status }}</UiTag>
        </template>
        <template #remark="{ row }">
          <span :class="row.remark?.includes('超差') || row.remark?.includes('压线') ? 'text-warning' : ''">
            {{ row.remark || '—' }}
          </span>
        </template>
      </ArtTable>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
  import { fetchCalibrationSummary, fetchBoardList } from '@/api/sci'
  import { useTable } from '@/hooks/core/useTable'

  defineOptions({ name: 'SciCalibration' })

  const loading = ref(true)
  const summary = reactive<any>({ kpis: [], criteria: [] })

  const progressOf = (k: any) => {
    const m = String(k.suffix).match(/\/\s*(\d+)/)
    return m ? Math.round((Number(k.value) / Number(m[1])) * 100) : 0
  }

  const r2Class = (v: string) => {
    const n = parseFloat(v)
    if (Number.isNaN(n)) return ''
    return n >= 0.99 ? 'text-success' : n >= 0.98 ? 'text-warning' : 'text-danger'
  }

  const criteriaColumns = [
    { prop: 'batch', label: '批次', width: 120 },
    { prop: 'rule', label: '判据', minWidth: 220 },
    { prop: 'passLine', label: '通过线', width: 130 },
    { prop: 'actual', label: '实测', minWidth: 200, useSlot: true },
    { prop: 'result', label: '结论', width: 100, useSlot: true },
    { prop: 'meaning', label: '含义 / 下一步', minWidth: 280 }
  ]

  const {
    columns,
    columnChecks,
    data,
    loading: tableLoading,
    pagination,
    getData,
    replaceSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchBoardList,
      apiParams: { current: 1, size: 20 },
      columnsFactory: () => [
        { prop: 'boardNo', label: '板号', width: 130, fixed: 'left' },
        { prop: 'batch', label: '批次', width: 80 },
        { prop: 'vendor', label: '供应商体系', width: 120 },
        { prop: 'pigment', label: '色种', width: 90 },
        { prop: 'hue', label: '色相', width: 110 },
        { prop: 'step', label: '档序', width: 76, sortable: true },
        { prop: 'gram', label: '加入量(g)', width: 106, sortable: true },
        { prop: 'film', label: '膜厚(μm)', width: 110 },
        { prop: 'status', label: '状态', width: 100, useSlot: true },
        { prop: 'r2', label: 'K/S R²', width: 100, useSlot: true },
        { prop: 'remark', label: '备注', minWidth: 220, useSlot: true }
      ]
    }
  })

  watch(tableLoading, (v) => {
    if (!v) loading.value = false
  })

  const importFile = (name: string) => {
    ElMessageBox.confirm(`选择 ${name} 文件导入，导入后按板号自动匹配并更新 K/S 计算。`, `导入 ${name}`, {
      confirmButtonText: '选择文件'
    }).then(() => ElMessage.info('演示环境：已接收 0 行'))
  }

  const addBoards = () => {
    ElMessageBox.confirm('增补混合验证批 16～24 块，用于验证多色种组合下的线性叠加假设。', '增补混合验证批', {
      confirmButtonText: '生成板件任务'
    }).then(() => ElMessage.success('已生成 20 块混合验证板任务（演示）'))
  }

  onMounted(async () => {
    const res = await fetchCalibrationSummary()
    Object.assign(summary, res)
    loading.value = tableLoading.value
    getData()
  })
</script>

<style lang="scss" scoped>
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--space-4);
    margin-bottom: var(--space-4);
  }

  .kpi-card {
    padding: var(--space-3) var(--space-4);
    height: 100%;
  }

  .kpi-label {
    margin: 0;
    font-size: var(--font-size-body);
    color: var(--color-text-secondary);
  }

  .kpi-value {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-metric-md);
    font-weight: 600;

    small {
      font-size: var(--font-size-body);
      font-weight: 500;
      color: var(--color-text-tertiary);
    }
  }

  .kpi-desc {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-caption);
    color: var(--color-text-tertiary);
  }


  @media (max-width: var(--breakpoint-lg)) {
    .kpi-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: var(--breakpoint-sm)) {
    .kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
