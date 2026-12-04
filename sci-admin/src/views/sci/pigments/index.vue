<!-- 色种与批次（二期）：色种字典 + 批号台账 -->
<template>
  <div class="pigments-page">
    <UiAlert type="warning" :closable="false" show-icon class="mb-4">
      <template #title>
        <b>待核实：</b>“紫色色种”原表编码与深蓝 SKC01-2248 重号，核实前请勿用它录入配方。
      </template>
    </UiAlert>

    <UiCard class="art-table-card mb-4">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
      </ArtTableHeader>

      <div class="toolbar">
        <span class="section-title mr-2">色种字典（47 种，示例 8 条）</span>
        <UiButton type="primary" @click="handleAdd" v-ripple>
          <ArtSvgIcon icon="ri:add-line" class="mr-1" />新增色种
        </UiButton>
        <UiInput v-model="query.keyword" placeholder="搜编码 / 名称 / 常见叫法" clearable style="width: var(--size-field-lg)" />
        <UiSelect v-model="query.type" placeholder="全部类型" clearable style="width: var(--size-field-sm)">
          <ElOption v-for="t in PIGMENT_TYPES" :key="t" :label="t" :value="t" />
        </UiSelect>
        <UiSelect v-model="query.vendor" placeholder="全部体系" clearable style="width: var(--size-field-sm)">
          <ElOption v-for="v in PIGMENTS_VENDORS" :key="v" :label="v" :value="v" />
        </UiSelect>
        <UiButton type="primary" :loading="loading" @click="loadPigments">查询</UiButton>
      </div>

      <ArtTable
        :loading="loading"
        :data="pigmentList"
        :columns="columns"
        :show-pagination="false"
        :show-table-header="false"
      >
        <template #code="{ row }">
          <UiButton link type="primary" size="sm" @click="showCurve(row)">{{ row.code }}</UiButton>
        </template>
        <template #lab="{ row }">
          <span class="mono">{{ labText(row.L, row.a, row.b) }}</span>
        </template>
        <template #coefSource="{ row }">
          <UiTag :variant="row.coefType" effect="light">{{ row.coefSource }}</UiTag>
        </template>
        <template #status="{ row }">
          <UiTag :variant="row.statusType" effect="plain">{{ row.status }}</UiTag>
        </template>
      </ArtTable>
      <p class="sci-hint">
        “响应系数来源”对应方案 6.3 的使用顺序：本次自校准 ＞ 同体系标定 ＞ 历史回归 ＞ 跨体系借用；点击编码可看该色种的响应曲线和精度。
      </p>
    </UiCard>

    <UiCard class="art-table-card">
      <template #header>
        <div class="flex-cb flex-wrap gap-2">
          <span class="section-title">色种批号台账（每进一批做 1 块验证板）</span>
          <div class="flex-c gap-2">
            <UiButton type="primary" size="sm" @click="handleAddBatch">＋ 新批次登记</UiButton>
            <UiButton size="sm" @click="genVerifyBoard">生成批次验证板任务</UiButton>
            <UiTag variant="info" effect="plain">
              偏差 ≤5% 直接入库；5～10% 记批次系数；＞10% 重新标定或拒收
            </UiTag>
          </div>
        </div>
      </template>

      <ArtTable
        :loading="batchLoading"
        :data="batchList"
        :columns="batchColumns"
        :show-pagination="false"
        :show-table-header="false"
        density="compact"
      >
        <template #deviationText="{ row }">
          <b :class="row.deviation > 10 ? 'text-danger' : row.deviation > 5 ? 'text-warning' : 'text-success'">
            {{ row.deviationText }}
          </b>
        </template>
        <template #action="{ row }">
          <UiTag :variant="row.actionType" effect="light">{{ row.action }}</UiTag>
        </template>
        <template #coefUpdated="{ row }">
          <UiTag v-if="row.coefUpdated === '是'" variant="success" effect="light">是</UiTag>
          <span v-else>{{ row.coefUpdated }}</span>
        </template>
      </ArtTable>
    </UiCard>

    <!-- 响应曲线抽屉 -->
    <UiDrawer v-model="curveVisible" :title="`${currentPigment?.code} ${currentPigment?.name} · 响应曲线`" size="md">
      <ElDescriptions :column="2" border class="ui-descriptions mb-4">
        <ElDescriptionsItem label="体系">{{ currentPigment?.vendor }}</ElDescriptionsItem>
        <ElDescriptionsItem label="类型">{{ currentPigment?.type }}</ElDescriptionsItem>
        <ElDescriptionsItem label="单体 LAB" :span="2">
          <span class="mono">{{ labText(currentPigment?.L, currentPigment?.a, currentPigment?.b) }}</span>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="响应系数来源">
          <UiTag :variant="currentPigment?.coefType" effect="light">{{ currentPigment?.coefSource }}</UiTag>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="K/S 线性 R²">{{ curveR2 }}</ElDescriptionsItem>
      </ElDescriptions>
      <ArtScatterChart height="var(--size-chart-2xl)" :data="curveData" :symbol-size="CHART_SYMBOL_SIZE" :colors="[CHART_COLORS.brand]" />
      <p class="sci-hint">点为标定板实测，虚线为 K/S~浓度线性拟合；R² ≥ 0.98 才可用于纠偏计算。</p>
    </UiDrawer>
  </div>
</template>

<script setup lang="ts">
  import { fetchPigmentList, fetchBatchList } from '@/api/sci'
  import { labText, PIGMENT_TYPES, CHART_COLORS, CHART_SYMBOL_SIZE } from '../modules/sci-common'

  defineOptions({ name: 'SciPigments' })

  const PIGMENTS_VENDORS = ['金高丽', '氟邦', '氟特', 'PPG', '威士伯']

  const loading = ref(false)
  const batchLoading = ref(false)
  const query = reactive({ keyword: '', type: '', vendor: '' })
  const pigmentList = ref<any[]>([])
  const batchList = ref<any[]>([])

  const columns = [
    { prop: 'code', label: '编码', width: 150, useSlot: true, fixed: 'left' },
    { prop: 'name', label: '名称', width: 110 },
    { prop: 'type', label: '类型', width: 90 },
    { prop: 'vendor', label: '体系', width: 100 },
    { prop: 'lab', label: '单体 L/a/b', width: 180, useSlot: true },
    { prop: 'alias', label: '常见叫法（待核实）', minWidth: 200 },
    { prop: 'coefSource', label: '响应系数来源', width: 150, useSlot: true },
    { prop: 'status', label: '状态', width: 120, useSlot: true }
  ]

  const batchColumns = [
    { prop: 'vendor', label: '供应商体系', width: 120 },
    { prop: 'hue', label: '色相', width: 90 },
    { prop: 'lotNo', label: '批号', width: 130 },
    { prop: 'inDate', label: '进厂日期', width: 130, sortable: true },
    { prop: 'verifyBoard', label: '验证板', width: 130 },
    { prop: 'deviationText', label: 'K/S 偏差', width: 110, useSlot: true },
    { prop: 'action', label: '处理', minWidth: 190, useSlot: true },
    { prop: 'coefUpdated', label: '批次系数已更新', width: 140, useSlot: true }
  ]

  const loadPigments = async () => {
    loading.value = true
    try {
      const res = await fetchPigmentList(query)
      pigmentList.value = res.records || []
    } finally {
      loading.value = false
    }
  }

  const loadBatches = async () => {
    batchLoading.value = true
    try {
      const res = await fetchBatchList({})
      batchList.value = res.records || []
    } finally {
      batchLoading.value = false
    }
  }

  // 响应曲线
  const curveVisible = ref(false)
  const currentPigment = ref<any>(null)
  const curveData = ref<any[]>([])
  const curveR2 = ref('—')

  const showCurve = (row: any) => {
    currentPigment.value = row
    const steps = [1, 2, 3, 4, 5]
    const base = 0.08 + Math.random() * 0.05
    // 散点数据：[浓度档序, K/S]
    curveData.value = steps.map((s) => ({
      value: [s, Number((base + s * 0.22 + (Math.random() - 0.5) * 0.03).toFixed(3))]
    }))
    curveR2.value = row.coefSource === '同体系标定' ? '0.993' : row.coefSource === '历史回归' ? '0.985' : '—'
    curveVisible.value = true
  }

  const handleAdd = () => ElMessage.info('新增色种：编码需与现有色种查重（演示）')
  const handleAddBatch = () => ElMessageBox.prompt('请输入新进批次批号', '新批次登记').then(() => loadBatches())
  const genVerifyBoard = () => ElMessage.success('已生成批次验证板任务（演示）')

  onMounted(() => {
    loadPigments()
    loadBatches()
  })
</script>

<style lang="scss" scoped>

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
  }



  // 表格工具条与上方筛选行贴紧，避免出现两行空白
  :deep(#art-table-header) {
    margin-bottom: var(--space-2);
  }
</style>
