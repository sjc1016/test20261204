<!--
  配方导入界面：只分两个板块
  ① 新增配方（87 字段录入，提交后自动刷新下方列表）
  ② 显示配方（查看 / 编辑 / 搜索 / 分页）
-->
<template>
  <div class="recipe-page">
    <!-- 板块一：新增配方 -->
    <UiCard class="mb-4 block-card" shadow="never">
      <template #header>
        <div class="flex-cb">
          <div class="flex-c gap-2">
            <span class="block-index">①</span>
            <span class="section-title">新增配方</span>
            <span class="block-desc">色漆配方录入表 color_recipe · 7 个分区（色种支持模糊搜索添加）</span>
          </div>
          <span class="block-tip">提交后自动刷新下方「显示配方」</span>
        </div>
      </template>
      <RecipeForm ref="createRef" @saved="handleCreated" />
    </UiCard>

    <!-- 板块二：显示配方 -->
    <UiCard class="block-card" shadow="never">
      <template #header>
        <div class="flex-cb flex-wrap gap-2">
          <div class="flex-c gap-2">
            <span class="block-index">②</span>
            <span class="section-title">显示配方</span>
            <span class="block-desc">共 {{ pagination.total }} 条 · 支持查看 / 编辑 / 搜索 / 分页</span>
          </div>
          <ElSpace wrap>
            <UiButton size="sm" @click="handleExport">
              <ArtSvgIcon icon="ri:download-2-line" class="mr-1" />导出（87 列）
            </UiButton>
            <UiButton size="sm" @click="refreshData">
              <ArtSvgIcon icon="ri:refresh-line" class="mr-1" />刷新
            </UiButton>
          </ElSpace>
        </div>
      </template>

      <!-- 搜索 -->
      <div class="filter-bar">
        <UiInput
          v-model="searchForm.keyword"
          placeholder="配方编号 / 本厂色号 / 供应商号 / 颜色"
          clearable size="sm"
          class="filter-keyword"
          @keyup="onKeywordKeyup"
          @clear="handleSearch"
        >
          <template #prefix><ArtSvgIcon icon="ri:search-line" /></template>
        </UiInput>
        <UiSelect v-model="searchForm.status" placeholder="全部状态" clearable size="sm" class="filter-select" @change="handleSearch">
          <ElOption v-for="(o, v) in RECIPE_STATUS" :key="v" :label="o.label" :value="v" />
        </UiSelect>
        <UiSelect v-model="searchForm.lineNo" placeholder="全部线别" clearable size="sm" class="filter-select" @change="handleSearch">
          <ElOption v-for="l in LINE_OPTIONS" :key="l" :label="`${l} 线`" :value="l" />
        </UiSelect>
        <UiButton size="sm" type="primary" @click="handleSearch">查询</UiButton>
        <UiButton size="sm" @click="resetSearch">重置</UiButton>
      </div>

      <ArtTable
        density="default"
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <template #entry_time="{ row }">
          <div class="mono nowrap">{{ String(row.entry_time || '').slice(5, 10) }}</div>
          <div class="mono cell-sub nowrap">{{ String(row.entry_time || '').slice(11, 16) }}</div>
        </template>
        <template #factory_color_no="{ row }">
          <span class="mono">{{ row.factory_color_no || '—' }}</span>
        </template>
        <template #recipe_no="{ row }">
          <span class="mono-strong nowrap">{{ row.recipe_no }}</span>
        </template>
        <template #color="{ row }">
          <div class="cell-main">{{ row.color_name || '—' }}</div>
          <div class="cell-sub">
            {{ row.line_no ? `${row.line_no} 线 · ` : '' }}{{ row.color_series || '—' }} / {{ row.color_category || '—' }}
          </div>
        </template>
        <template #supplier="{ row }">
          <div class="cell-main">{{ row.supplier_name || '—' }}</div>
          <div class="cell-sub mono">{{ row.supplier_no || '—' }}</div>
        </template>
        <template #lab="{ row }">
          <span class="mono">{{ lab(row.system_panel_l) }} / {{ lab(row.system_panel_a) }} / {{ lab(row.system_panel_b) }}</span>
        </template>
        <template #delta="{ row }">
          <div class="mono">{{ signed(row.delta_l) }} / {{ signed(row.delta_a) }} / {{ signed(row.delta_b) }}</div>
          <div class="mt-1">
            <UiTag :variant="deTagType(row.delta_e)" effect="plain" round>ΔE {{ fixed(row.delta_e) }}</UiTag>
          </div>
        </template>
        <template #pigmentSum="{ row }">
          <div class="mono">{{ pigmentCount(row) }} 项<br />{{ pigmentSum(row) }} g</div>
        </template>
        <template #status="{ row }">
          <UiTag :variant="RECIPE_STATUS[row.status].type" effect="light" class="nowrap">{{ RECIPE_STATUS[row.status].label }}</UiTag>
          <div class="mt-1">
            <UiTag v-if="row.trial_result" :variant="TRIAL_RESULT[row.trial_result].type" effect="plain">
              试色{{ TRIAL_RESULT[row.trial_result].label }}
            </UiTag>
            <span v-else class="cell-sub">未试色</span>
          </div>
        </template>
        <template #operation="{ row }">
          <UiButton link type="primary" size="sm" @click="openDrawer(row, 'view')">查看</UiButton>
          <UiButton link type="primary" size="sm" :disabled="row.status === 3" @click="openDrawer(row, 'edit')">编辑</UiButton>
          <UiButton link type="danger" size="sm" :disabled="row.status === 3" @click="handleVoid(row)">作废</UiButton>
        </template>
      </ArtTable>
    </UiCard>

    <!-- 查看 / 编辑抽屉 -->
    <UiDrawer v-model="drawerVisible" :title="drawerMode === 'view' ? '查看配方（只读）' : '编辑配方'" size="lg">
      <template #header>
        <div class="flex-c gap-2">
          <span class="drawer-title">{{ drawerMode === 'view' ? '查看配方' : '编辑配方' }}</span>
          <span class="mono text-g-500">{{ currentRow?.recipe_no }}</span>
          <UiTag v-if="currentRow" :variant="RECIPE_STATUS[currentRow.status].type" effect="light">
            {{ RECIPE_STATUS[currentRow.status].label }}
          </UiTag>
          <UiTag v-if="drawerMode === 'view'" variant="info" effect="plain">只读</UiTag>
        </div>
      </template>

      <!-- 查看：87 字段只读表格 -->
      <template v-if="drawerMode === 'view'">
        <div class="view-actions">
          <UiButton size="sm" type="primary" :disabled="currentRow?.status === 3" @click="switchToEdit">
            <ArtSvgIcon icon="ri:edit-2-line" class="mr-1" />改为编辑
          </UiButton>
        </div>
        <UiTable density="compact" :data="viewRows" size="sm" border max-height="var(--size-view-calc)">
          <ElTableColumn prop="sn" label="序号" width="64" align="center" />
          <ElTableColumn prop="key" label="字段名" width="170">
            <template #default="{ row }"><span class="mono">{{ row.key }}</span></template>
          </ElTableColumn>
          <ElTableColumn prop="desc" label="说明" min-width="230" />
          <ElTableColumn prop="value" label="值" min-width="180">
            <template #default="{ row }"><span class="mono">{{ row.value }}</span></template>
          </ElTableColumn>
        </UiTable>
      </template>

      <!-- 编辑：复用 87 字段表单 -->
      <RecipeForm v-else :recipe-id="currentRow?.id" @saved="handleUpdated" />
    </UiDrawer>

    <!-- 字段清单抽屉（独立于新增板块头部按钮） -->
    <UiDrawer v-model="showSchema" title="色漆配方录入表 · 字段清单（87 个字段）" size="lg">
      <UiTable density="compact" :data="RECIPE_FIELDS" size="sm" border height="var(--size-view-calc)">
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
  import { useTable } from '@/hooks/core/useTable'
  import { fetchRecipeList, fetchVoidRecipe } from '@/api/sci'
  import { RECIPE_FIELDS, buildCreateTableSql, type RecipeField } from '../modules/recipe-schema'
  import { deTagType } from '../modules/sci-common'
  import RecipeForm from './modules/RecipeForm.vue'

  defineOptions({ name: 'SciRecipe' })

  const RECIPE_STATUS: Record<number, { label: string; type: 'info' | 'success' | 'danger' }> = {
    1: { label: '草稿', type: 'info' },
    2: { label: '已提交', type: 'success' },
    3: { label: '作废', type: 'danger' }
  }
  const TRIAL_RESULT: Record<number, { label: string; type: 'success' | 'danger' }> = {
    1: { label: '合格', type: 'success' },
    2: { label: '不合格', type: 'danger' }
  }
  const LINE_OPTIONS = [3, 4, 5]
  const PIGMENT_FIELDS = RECIPE_FIELDS.filter((f) => f.group === 'pigment')

  const createRef = ref()
  const showSchema = ref(false)

  const searchForm = ref({ keyword: '', status: '', lineNo: '' })

  const {
    columns,
    data,
    loading,
    pagination,
    resetSearchParams,
    handleSearch,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchRecipeList,
      apiParams: { current: 1, size: 10, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', label: '序号', width: 48, fixed: 'left' },
        { prop: 'recipe_no', label: '配方编号', width: 160, useSlot: true },
        { prop: 'entry_time', label: '录入时间', width: 88, useSlot: true },
        { prop: 'factory_color_no', label: '本厂色号', width: 98, useSlot: true },
        { prop: 'supplier', label: '供应商', width: 112, useSlot: true },
        { prop: 'color', label: '颜色 / 色系 / 色类', width: 124, useSlot: true },
        { prop: 'lab', label: '系统 L/a/b', width: 112, useSlot: true },
        { prop: 'delta', label: '△L/△a/△b', width: 132, useSlot: true },
        { prop: 'pigmentSum', label: '色种用量', width: 106, useSlot: true },
        { prop: 'status', label: '状态', width: 104, useSlot: true },
        { prop: 'operation', label: '操作', width: 172, fixed: 'right', useSlot: true }
      ]
    }
  })

  /** 回车即查询（不用 @keyup.enter 修饰符，避免 withKeys 未自动导入） */
  const onKeywordKeyup = (e: KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  const resetSearch = () => {
    searchForm.value = { keyword: '', status: '', lineNo: '' }
    resetSearchParams()
  }

  /** 新增成功：清空表单 + 刷新列表 */
  const handleCreated = (row: any) => {
    ElMessage.success(`配方 ${row.recipe_no} 已保存，列表已刷新`)
    refreshData()
  }

  // ------- 查看 / 编辑 -------
  const drawerVisible = ref(false)
  const drawerMode = ref<'view' | 'edit'>('view')
  const currentRow = ref<any>(null)

  const openDrawer = (row: any, mode: 'view' | 'edit') => {
    currentRow.value = row
    drawerMode.value = mode
    drawerVisible.value = true
  }

  const switchToEdit = () => (drawerMode.value = 'edit')

  const handleUpdated = (row: any) => {
    ElMessage.success(`配方 ${row.recipe_no} 已更新`)
    drawerVisible.value = false
    refreshData()
  }

  /** 查看态：87 个字段逐个列出（含序号/字段名/说明/值） */
  const viewRows = computed(() => {
    const r = currentRow.value || {}
    return RECIPE_FIELDS.map((f: RecipeField) => {
      let v = r[f.key]
      if (f.key === 'status') v = RECIPE_STATUS[v as number]?.label ?? v
      else if (f.key === 'trial_result') v = TRIAL_RESULT[v as number]?.label ?? '未试色（NULL）'
      else if (v === null || v === undefined || v === '') v = '（空）'
      // id / recipe_no / entry_time 保持原样；DECIMAL 与 △ 值统一两位小数
      else if (f.control === 'decimal' || f.group === 'delta' || f.group === 'cmyk') v = Number(v).toFixed(2)
      return { ...f, value: v }
    })
  })

  const fixed = (n: any) => Number(n ?? 0).toFixed(2)
  const signed = (n: any) => {
    const v = Number(n ?? 0)
    return `${v > 0 ? '+' : ''}${v.toFixed(2)}`
  }
  const lab = (n: any) => Number(n ?? 0).toFixed(2)
  const pigmentCount = (row: any) => PIGMENT_FIELDS.filter((f) => Number(row[f.key]) > 0).length
  const pigmentSum = (row: any) => PIGMENT_FIELDS.reduce((s, f) => s + Number(row[f.key] || 0), 0).toFixed(2)

  const handleVoid = async (row: any) => {
    await ElMessageBox.confirm(
      `作废后配方 ${row.recipe_no} 状态置为「作废」，不再参与匹配，且不可再修改。确认作废？`,
      '作废配方',
      { type: 'warning' }
    )
    await fetchVoidRecipe(row.id)
    ElMessage.success('配方已作废')
    refreshData()
  }

  /** 导出：按建表顺序 87 列 */
  const handleExport = () => {
    const rows = (data.value || []) as any[]
    const head = RECIPE_FIELDS.map((f) => `${f.sn}.${f.key}（${f.desc}）`)
    const body = rows.map((r) =>
      RECIPE_FIELDS.map((f) => {
        const v = r[f.key]
        if (v === null || v === undefined || v === '') return ''
        if (f.key === 'status') return RECIPE_STATUS[v]?.label ?? v
        if (f.key === 'trial_result') return TRIAL_RESULT[v]?.label ?? v
        if (f.control === 'decimal' || f.control === 'readonly') return Number(v).toFixed(2)
        return v
      })
    )
    const csv = [head, ...body].map((line) => line.map((c) => `"${c ?? ''}"`).join(',')).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `色漆配方录入表_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  // 建表 SQL 供页面外部使用（保留能力）
  const ddl = buildCreateTableSql()
  defineExpose({ ddl })
</script>

<style lang="scss" scoped>
  /* 页面含两块长内容：整体纵向滚动，避免被 .art-full-height 锁成视口高 */
  .recipe-page {
    padding-bottom: var(--space-3);
  }

  :deep(.art-table-card) {
    overflow: visible;
  }

  .block-card {
    border-radius: var(--radius-xl);
  }

  .block-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--space-5);
    height: var(--space-5);
    font-size: var(--font-size-body);
    font-weight: 700;
    color: var(--color-on-primary);
    background: var(--el-color-primary);
    border-radius: var(--radius-pill);
  }

  .block-title {
    font-size: var(--font-size-page-title);
    font-weight: 600;
  }

  .block-tip {
    font-size: var(--font-size-caption);
    color: var(--color-text-tertiary);
  }

  .block-desc {
    font-size: var(--font-size-caption);
    color: var(--color-text-tertiary);
  }

  .drawer-title {
    font-size: var(--font-size-page-title);
    font-weight: 600;
  }

  .view-actions {
    margin-bottom: var(--space-2);
  }

  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    margin-bottom: var(--space-3);
  }

  .filter-keyword {
    width: var(--size-field-xl);
  }

  .filter-select {
    width: var(--size-field-2xs);
  }



  .nowrap {
    white-space: nowrap;
  }

  .cell-main {
    line-height: 1.4;
  }

  .cell-sub {
    font-size: var(--font-size-caption);
    color: var(--color-text-tertiary);
  }
</style>
