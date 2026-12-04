<!-- 查配方：按色号查 / 按目标 LAB 找最近配方 -->
<template>
  <div class="formula-page">
    <UiCard class="art-table-card">
      <template #header>
        <div class="flex-cb flex-wrap gap-2">
          <ElRadioGroup v-model="tab" size="default">
            <ElRadioButton value="byColor">按色号查</ElRadioButton>
            <ElRadioButton value="byLab">按目标 LAB 找最近配方</ElRadioButton>
          </ElRadioGroup>
          <UiButton @click="handleExport">
            <ArtSvgIcon icon="ri:download-2-line" class="mr-1" />导出查询结果
          </UiButton>
        </div>
      </template>

      <!-- 按色号查 -->
      <template v-if="tab === 'byColor'">
        <div class="toolbar">
          <UiInput v-model="query.keyword" placeholder="供应商色号 / 本厂色号" clearable style="width: var(--size-field-lg)" />
          <UiSelect v-model="query.vendor" placeholder="全部供应商" clearable style="width: var(--size-field-md)">
            <ElOption v-for="v in VENDORS" :key="v" :label="v" :value="v" />
          </UiSelect>
          <UiSelect v-model="query.effect" placeholder="全部表面效果" clearable style="width: var(--size-field-md)">
            <ElOption v-for="e in EFFECTS" :key="e" :label="e" :value="e" />
          </UiSelect>
          <UiButton type="primary" :loading="loading" @click="loadColors">查询</UiButton>
        </div>

        <ArtTable
          :loading="loading"
          :data="colorList"
          :columns="colorColumns"
          :show-pagination="false"
          :show-table-header="false"
        >
          <template #vendorColorNo="{ row }">
            <span class="flex-c gap-1 font-medium">
              {{ row.vendorColorNo }}
              <UiTag v-if="row.isNew" variant="warning" effect="light">新色号</UiTag>
            </span>
          </template>
          <template #deMedian="{ row }">
            <UiTag v-if="row.deMedian !== null" :variant="row.deType" effect="light">{{ row.deMedian }}</UiTag>
            <span v-else class="text-g-400">—</span>
          </template>
          <template #operation="{ row }">
            <UiButton link type="primary" size="sm" @click="useAsTask(row)">用作任务</UiButton>
            <UiButton link type="primary" size="sm" @click="viewHistory(row)">历史</UiButton>
          </template>
        </ArtTable>
        <p class="sci-hint">
          “用作任务”会把确认配方带入调漆工作台，并按本次目标板、原漆素板的实测值自动校正首调克数（校正逻辑见方案 6.2）。
        </p>
      </template>

      <!-- 按 LAB 找最近配方 -->
      <template v-else>
        <div class="toolbar">
          <span class="text-g-600">目标 LAB：</span>
          <UiInput v-model="lab.L" style="width: var(--size-field-xxs)" placeholder="L" />
          <UiInput v-model="lab.a" style="width: var(--size-field-xxs)" placeholder="a" />
          <UiInput v-model="lab.b" style="width: var(--size-field-xxs)" placeholder="b" />
          <UiSelect v-model="lab.effect" style="width: var(--size-field-xs)">
            <ElOption v-for="e in EFFECTS" :key="e" :label="e" :value="e" />
          </UiSelect>
          <UiButton type="primary" :loading="loading" @click="loadNearest">查找最接近的历史配方</UiButton>
          <div class="flex-c gap-2 ml-2">
            <i class="swatch" :style="{ background: labHex }"></i>
            <span class="text-xs text-g-500 mono">{{ labHex }}</span>
          </div>
        </div>

        <ArtTable
          :loading="loading"
          :data="nearestList"
          :columns="nearestColumns"
          :show-pagination="false"
          :show-table-header="false"
        >
          <template #rank="{ row }">
            <b>{{ row.rank }}</b>
          </template>
          <template #historyDE="{ row }">
            <UiTag :variant="row.historyType" effect="light">ΔE 中位 {{ row.historyDE }}</UiTag>
          </template>
          <template #similarity="{ row }">
            <b>ΔE {{ row.similarity }}</b>
          </template>
          <template #note="{ row }">
            <UiTag :variant="row.noteType" effect="light">{{ row.note }}</UiTag>
            <span class="ml-1">{{ row.remark }}</span>
          </template>
          <template #operation="{ row }">
            <UiButton link type="primary" size="sm" @click="useNearest(row)">用作任务</UiButton>
          </template>
        </ArtTable>
        <p class="sci-hint">
          相似度按目标板 LAB 与历史目标板 LAB 的 ΔE 计；选中后同样先喷原漆素板，再由纠偏引擎校正。
        </p>
      </template>
    </UiCard>

    <!-- 历史记录抽屉 -->
    <UiDrawer v-model="historyVisible" :title="`${historyColor} · 历史任务`" size="md">
      <ArtTable
        :loading="historyLoading"
        :data="historyList"
        :columns="historyColumns"
        :show-pagination="false"
        :show-table-header="false"
        density="compact"
      >
        <template #dE="{ row }">
          <UiTag v-if="row.dE !== null" :variant="deTagType(row.dE)" effect="plain">{{ row.dE }}</UiTag>
          <span v-else>—</span>
        </template>
        <template #confirmed="{ row }">{{ row.confirmed ? '已确认' : '未确认' }}</template>
      </ArtTable>
    </UiDrawer>
  </div>
</template>

<script setup lang="ts">
  import { fetchColorList, fetchNearestColors, fetchColorHistory } from '@/api/sci'
  import { VENDORS, EFFECTS, deTagType, labToHex, SWATCH_EMPTY } from '../modules/sci-common'

  defineOptions({ name: 'SciFormula' })

  const router = useRouter()
  const tab = ref<'byColor' | 'byLab'>('byColor')
  const loading = ref(false)

  const query = reactive({ keyword: '', vendor: '', effect: '' })
  const colorList = ref<any[]>([])
  const nearestList = ref<any[]>([])
  const lab = reactive({ L: '64.50', a: '0.10', b: '2.00', effect: '砂纹' })

  const labHex = computed(() => {
    const L = parseFloat(lab.L)
    const a = parseFloat(lab.a)
    const b = parseFloat(lab.b)
    return [L, a, b].some((n) => Number.isNaN(n)) ? SWATCH_EMPTY : labToHex(L, a, b)
  })

  const colorColumns = [
    { prop: 'vendorColorNo', label: '供应商色号', minWidth: 170, useSlot: true },
    { prop: 'factoryColorNo', label: '本厂色号', width: 130 },
    { prop: 'family', label: '色系 / 颜色', width: 140 },
    { prop: 'effect', label: '表面效果', width: 100 },
    { prop: 'formula', label: '确认配方（出现最多）', minWidth: 260 },
    { prop: 'confirmCount', label: '确认次数', width: 88, sortable: true },
    { prop: 'lastConfirm', label: '最近确认', width: 110, sortable: true },
    { prop: 'deMedian', label: '历史 ΔE 中位', width: 118, useSlot: true },
    { prop: 'operation', label: '操作', width: 140, useSlot: true, fixed: 'right' }
  ]

  const nearestColumns = [
    { prop: 'rank', label: '#', width: 60, useSlot: true },
    { prop: 'vendorColorNo', label: '供应商色号', width: 170 },
    { prop: 'formula', label: '配方', minWidth: 300 },
    { prop: 'historyDE', label: '历史结果（型材 − 现场板）', width: 200, useSlot: true },
    { prop: 'similarity', label: '相似度', width: 110, useSlot: true },
    { prop: 'note', label: '说明', minWidth: 260, useSlot: true },
    { prop: 'operation', label: '操作', width: 100, useSlot: true }
  ]

  const loadColors = async () => {
    loading.value = true
    try {
      const res = await fetchColorList(query)
      colorList.value = res.records || []
    } finally {
      loading.value = false
    }
  }

  const loadNearest = async () => {
    loading.value = true
    try {
      nearestList.value = (await fetchNearestColors({ ...lab })) || []
    } finally {
      loading.value = false
    }
  }

  watch(tab, (v) => {
    if (v === 'byColor' && !colorList.value.length) loadColors()
    if (v === 'byLab' && !nearestList.value.length) loadNearest()
  })

  const useAsTask = (row: any) => {
    ElMessage.success(`已带入确认配方：${row.vendorColorNo}（按本次实测值校正克数）`)
    router.push({ name: 'SciWorkbench' })
  }

  const useNearest = (row: any) => useAsTask(row)

  // 历史
  const historyVisible = ref(false)
  const historyLoading = ref(false)
  const historyColor = ref('')
  const historyList = ref<any[]>([])
  const historyColumns = [
    { prop: 'taskNo', label: '任务号', minWidth: 210 },
    { prop: 'time', label: '记录日期', width: 110 },
    { prop: 'type', label: '类型', width: 100 },
    { prop: 'target', label: '目标 L/a/b', width: 160 },
    { prop: 'result', label: '加色后 L/a/b', width: 160 },
    { prop: 'dE', label: 'ΔE', width: 90, useSlot: true },
    { prop: 'judge', label: '仪器判定', width: 100 },
    { prop: 'visual', label: '目视', width: 100 },
    { prop: 'confirmed', label: '确认', width: 90, useSlot: true }
  ]

  const viewHistory = async (row: any) => {
    historyColor.value = row.vendorColorNo
    historyVisible.value = true
    historyLoading.value = true
    try {
      historyList.value = (await fetchColorHistory(row.vendorColorNo)) || []
    } finally {
      historyLoading.value = false
    }
  }

  const handleExport = () => {
    const list = tab.value === 'byColor' ? colorList.value : nearestList.value
    const rows = list.map((r) => Object.values(r).join(','))
    const csv = '\uFEFF' + rows.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `配方查询-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
    ElMessage.success('已导出当前查询结果')
  }

  onMounted(loadColors)
</script>

<style lang="scss" scoped>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
  }

  .swatch {
    display: inline-block;
    width: var(--space-7);
    height: var(--space-5);
    border-radius: var(--radius-sm);
    border: var(--border-width-hairline) solid var(--color-swatch-border);
  }


</style>
