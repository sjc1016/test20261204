<!-- 看板：本月 KPI + ΔE 分布 + 需要处理 + 高频色号 -->
<template>
  <div v-loading="loading" class="dashboard-page">
    <div class="page-head">
      <h3 class="m-0 text-base font-semibold">看板（{{ data.month || '—' }} 月 · 截至今日）</h3>
      <UiButton text type="primary" @click="loadData">
        <ArtSvgIcon icon="ri:refresh-line" class="mr-1" />刷新
      </UiButton>
    </div>

    <!-- KPI -->
    <div class="kpi-grid">
      <div v-for="k in data.kpis" :key="k.label" class="kpi-cell">
        <div class="art-card kpi-card">
          <div class="kpi-icon">
            <ArtSvgIcon :icon="k.icon || 'ri:line-chart-line'" />
          </div>
          <p class="kpi-label">{{ k.label }}</p>
          <p class="kpi-value">
            <ArtCountTo :target="Number(k.value)" :decimals="k.decimals || 0" :duration="1400" />
            <small>{{ k.suffix }}</small>
          </p>
          <p class="kpi-desc" :class="k.trend === 'up' ? 'text-success' : ''">
            <ArtSvgIcon v-if="k.trend === 'up'" icon="ri:arrow-up-line" />
            {{ k.desc }}
          </p>
        </div>
      </div>
    </div>

    <UiGrid :gutter="16">
      <UiGridCol :xs="24" :lg="12">
        <UiCard class="mb-4">
          <template #header>
            <div class="flex-cb">
              <span class="section-title">试板 ΔE 分布（本月 68 次测量）</span>
              <UiTag variant="info" effect="plain">仪器口径</UiTag>
            </div>
          </template>
          <ArtBarChart
            height="var(--size-chart-xl)"
            :data="deValues"
            :x-axis-data="deLabels"
            :colors="deColors"
            :bar-width="'38%'"
            :border-radius="[6, 6, 0, 0]"
          />
          <p class="sci-hint m-0">仪器口径 ΔE（型材验收另计，最终以目视为准）。</p>
        </UiCard>
      </UiGridCol>
      <UiGridCol :xs="24" :lg="12">
        <UiCard class="mb-4">
          <template #header>
            <div class="flex-cb">
              <span class="section-title">每任务试喷次数</span>
              <UiTag variant="info" effect="plain">目标：1～2 次为主</UiTag>
            </div>
          </template>
          <ArtBarChart
            height="var(--size-chart-xl)"
            :data="roundValues"
            :x-axis-data="roundLabels"
            :colors="roundColors"
            :bar-width="'38%'"
            :border-radius="[6, 6, 0, 0]"
          />
          <p class="sci-hint m-0">试点基线（纯人工）：1 次 12%、2 次 47%、3 次 31%、＞3 次 10%。</p>
        </UiCard>
      </UiGridCol>
    </UiGrid>

    <UiGrid :gutter="16">
      <UiGridCol :xs="24" :lg="12">
        <UiCard class="mb-4">
          <template #header><span class="section-title">需要处理</span></template>
          <ArtTable
            :data="data.todos"
            :columns="todoColumns"
            :show-pagination="false"
            :show-table-header="false"
            density="compact"
          >
            <template #type="{ row }">
              <UiTag :variant="row.typeColor" effect="light">{{ row.type }}</UiTag>
            </template>
            <template #status="{ row }">
              <UiButton v-if="row.link" link type="primary" @click="goFix(row)">{{ row.status }}</UiButton>
              <span v-else>{{ row.status }}</span>
            </template>
          </ArtTable>
        </UiCard>
      </UiGridCol>
      <UiGridCol :xs="24" :lg="12">
        <UiCard class="mb-4">
          <template #header><span class="section-title">本月高频色号 TOP5</span></template>
          <ArtTable
            :data="data.topColors"
            :columns="topColumns"
            :show-pagination="false"
            :show-table-header="false"
            density="compact"
          >
            <template #passRate="{ row }">
              <UiTag :variant="row.passRate >= 85 ? 'success' : row.passRate >= 70 ? 'warning' : 'danger'" effect="light">
                {{ row.passRate }}%
              </UiTag>
            </template>
            <template #formula="{ row }">
              <UiTag :variant="row.formula === '稳定' ? 'success' : 'warning'" effect="plain">{{ row.formula }}</UiTag>
            </template>
          </ArtTable>
        </UiCard>
      </UiGridCol>
    </UiGrid>
  </div>
</template>

<script setup lang="ts">
  import { fetchDashboard } from '@/api/sci'
  import { DE_COLORS } from '../modules/sci-common'

  defineOptions({ name: 'SciDashboard' })

  const router = useRouter()
  const loading = ref(true)
  const data = reactive<any>({ kpis: [], deDistribution: [], sprayRounds: [], todos: [], topColors: [], month: '' })

  const deLabels = computed(() => data.deDistribution.map((i: any) => i.label))
  const deValues = computed(() => data.deDistribution.map((i: any) => i.value))
  const deColors = computed(() => [...DE_COLORS])

  const roundLabels = computed(() => data.sprayRounds.map((i: any) => i.label))
  const roundValues = computed(() => data.sprayRounds.map((i: any) => i.value))
  const roundColors = computed(() => [...DE_COLORS])

  const todoColumns = [
    { prop: 'type', label: '类型', width: 96, useSlot: true },
    { prop: 'content', label: '内容', minWidth: 300 },
    { prop: 'time', label: '时间', width: 90 },
    { prop: 'status', label: '状态', width: 120, useSlot: true }
  ]

  const topColumns = [
    { prop: 'color', label: '色号', minWidth: 190 },
    { prop: 'tasks', label: '任务数', width: 84, sortable: true },
    { prop: 'deMedian', label: '首试 ΔE 中位', width: 130 },
    { prop: 'passRate', label: '一轮达标', width: 110, useSlot: true },
    { prop: 'formula', label: '确认配方', width: 110, useSlot: true }
  ]

  const goFix = (row: any) => {
    if (row.type === '新色号') router.push({ name: 'SciNewColor' })
    else router.push({ name: 'SciWorkbench' })
  }

  const loadData = async () => {
    loading.value = true
    try {
      Object.assign(data, await fetchDashboard())
    } finally {
      loading.value = false
    }
  }

  onMounted(loadData)
</script>

<style lang="scss" scoped>
  .page-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--space-3);
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--space-4);
    margin-bottom: var(--space-4);
  }

  .kpi-card {
    position: relative;
    padding: var(--space-4) var(--space-4);
    overflow: hidden;
    height: 100%;
  }

  .kpi-icon {
    position: absolute;
    top: var(--space-4);
    right: var(--space-4);
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--size-icon-box);
    height: var(--size-icon-box);
    font-size: var(--font-size-metric-sm);
    color: var(--el-color-primary);
    background: var(--color-primary-soft);
    border-radius: var(--radius-xl);
  }

  .kpi-label {
    margin: 0;
    font-size: var(--font-size-body);
    color: var(--color-text-secondary);
  }

  .kpi-value {
    margin: var(--space-2) 0 var(--space-1);
    font-size: var(--font-size-metric-lg);
    font-weight: 600;
    line-height: 1.2;

    small {
      font-size: var(--font-size-section-title);
      font-weight: 500;
      color: var(--color-text-tertiary);
    }
  }

  .kpi-desc {
    margin: 0;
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
