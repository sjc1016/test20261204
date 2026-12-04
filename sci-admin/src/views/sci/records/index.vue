<!-- 调色记录录入：字段与《调漆原始数据采集模板》一致，带完整性检查 -->
<template>
  <div class="records-page art-full-height">
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :show-expand="false"
      @search="handleSearch"
      @reset="resetSearchParams"
    />

    <UiCard class="art-table-card">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <UiButton type="primary" @click="dialogVisible = true" v-ripple>
              <ArtSvgIcon icon="ri:add-line" class="mr-1" />新建调漆任务
            </UiButton>
            <UiButton @click="handleImport('excel')">
              <ArtSvgIcon icon="ri:upload-2-line" class="mr-1" />导入 Excel（采集模板）
            </UiButton>
            <UiButton @click="handleImport('sqcx')">
              <ArtSvgIcon icon="ri:upload-2-line" class="mr-1" />导入 SQCX 导出文件
            </UiButton>
            <UiButton @click="handleExport">
              <ArtSvgIcon icon="ri:download-2-line" class="mr-1" />导出
            </UiButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <p class="sci-hint mb-3">
        字段与《调漆原始数据采集模板》一致；完整性检查规则相同（必填、当天点检、配方明细可换算等）。导入时未通过检查的行标红，<b>不入模型库</b>。
      </p>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <template #vendorColorNo="{ row }">
          <span class="flex-c gap-1">
            {{ row.vendorColorNo }}
            <UiTag v-if="row.tag" variant="warning" effect="light">{{ row.tag }}</UiTag>
          </span>
        </template>
        <template #target="{ row }">
          <span class="mono">{{ row.target }}</span>
        </template>
        <template #result="{ row }">
          <span class="mono">{{ row.result }}</span>
        </template>
        <template #dE="{ row }">
          <UiTag v-if="row.dE !== null" :variant="deTagType(row.dE)" effect="plain" round>
            {{ Number(row.dE).toFixed(2) }}
          </UiTag>
          <span v-else class="text-g-400">—</span>
        </template>
        <template #judge="{ row }">
          <UiTag v-if="row.judge !== '—'" :variant="row.judge === '超差' ? 'danger' : 'success'" effect="light">
            {{ row.judge }}
          </UiTag>
          <span v-else class="text-g-400">—</span>
        </template>
        <template #visual="{ row }">
          <span :class="row.visual === '不可接受' ? 'text-danger font-medium' : ''">{{ row.visual }}</span>
        </template>
        <template #confirmed="{ row }">
          <UiTag :variant="row.confirmed ? 'success' : 'info'" effect="light">
            {{ row.confirmed ? '是' : '否' }}
          </UiTag>
        </template>
        <template #integrity="{ row }">
          <UiTag :variant="row.integrityType" effect="light">{{ row.integrity }}</UiTag>
        </template>
        <template #operation="{ row }">
          <UiButton
            v-if="row.integrityType !== 'success'"
            link
            type="primary"
            @click="jumpForFix(row)"
            >{{ row.action }}</UiButton
          >
          <UiButton v-else link type="primary" @click="jumpForFix(row)">工作台</UiButton>
        </template>
      </ArtTable>
    </UiCard>

    <!-- 新建调漆任务 -->
    <UiDialog v-model="dialogVisible" title="新建调漆任务" size="md">
      <UiForm ref="newFormRef" :model="newTask" :rules="newRules" :label-width="'var(--size-label-width-md)'">
        <UiFormItem label="供应商色号" prop="vendorColorNo">
          <UiSelect v-model="newTask.vendorColorNo" filterable allow-create class="w-full" placeholder="选择历史色号，或直接输入新色号">
            <ElOption v-for="c in colorOptions" :key="c.vendorColorNo" :label="`${c.vendorColorNo}（${c.family}）`" :value="c.vendorColorNo" />
          </UiSelect>
        </UiFormItem>
        <UiFormItem label="原漆批号" prop="primerLot">
          <UiInput v-model="newTask.primerLot" placeholder="如 L2612A01" />
        </UiFormItem>
        <UiFormItem label="目标色板 LAB" prop="target">
          <div class="flex-c gap-2 w-full">
            <UiInput v-model="newTask.L" placeholder="L" />
            <UiInput v-model="newTask.a" placeholder="a" />
            <UiInput v-model="newTask.b" placeholder="b" />
          </div>
        </UiFormItem>
        <UiFormItem label="录入方式">
          <ElRadioGroup v-model="newTask.source">
            <ElRadio value="manual">手工录入</ElRadio>
            <ElRadio value="sqcx">SQCX 导入</ElRadio>
            <ElRadio value="excel">Excel 导入</ElRadio>
          </ElRadioGroup>
        </UiFormItem>
      </UiForm>
      <template #footer>
        <UiButton @click="dialogVisible = false">取消</UiButton>
        <UiButton type="primary" :loading="creating" @click="handleCreate">保存并进入工作台</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<script setup lang="ts">
  import { useTable } from '@/hooks/core/useTable'
  import { fetchRecordList, fetchColorList, fetchCreateRecord } from '@/api/sci'
  import { deTagType } from '../modules/sci-common'

  defineOptions({ name: 'SciRecords' })

  const router = useRouter()

  const searchForm = ref({
    keyword: undefined,
    status: undefined
  })

  const formItems = [
    {
      label: '关键字',
      key: 'keyword',
      type: 'input',
      props: { placeholder: '任务号 / 色号 / 日期', clearable: true }
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '全部状态',
        clearable: true,
        options: [
          { label: '进行中', value: 'ongoing' },
          { label: '已确认', value: 'done' }
        ]
      }
    }
  ]

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    replaceSearchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchRecordList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { prop: 'taskNo', label: '调色任务号', width: 190 },
        { prop: 'round', label: '尝试', width: 56 },
        { prop: 'type', label: '类型', width: 84 },
        { prop: 'time', label: '记录日期', width: 100 },
        { prop: 'vendorColorNo', label: '供应商色号', width: 140, useSlot: true },
        { prop: 'target', label: '目标 L/a/b', width: 132, useSlot: true },
        { prop: 'result', label: '实测 L/a/b', width: 132, useSlot: true },
        { prop: 'dE', label: 'ΔE', width: 74, useSlot: true, sortable: true },
        { prop: 'judge', label: '仪器判定', width: 86, useSlot: true },
        { prop: 'visual', label: '目视', width: 72, useSlot: true },
        { prop: 'confirmed', label: '确认', width: 66, useSlot: true },
        { prop: 'integrity', label: '完整性检查', minWidth: 170, useSlot: true },
        { prop: 'operation', label: '操作', width: 90, fixed: 'right', useSlot: true }
      ]
    },
    // 接口返回当前前端 mock 使用 code=0，统一走响应适配
    transform: {
      dataTransformer: (records) => records
    }
  })

  const handleSearch = (params: any) => {
    replaceSearchParams(params)
    getData()
  }

  const jumpForFix = (row: any) => {
    const map: Record<string, string> = { 去点检: 'SciInspection', 补档案: 'SciNewColor' }
    router.push({ name: map[row.action] || 'SciWorkbench' })
  }

  const handleImport = (type: 'excel' | 'sqcx') => {
    ElMessageBox.confirm(
      type === 'excel'
        ? '请确认文件使用《调漆原始数据采集模板》。导入后未通过完整性检查的行会标红并保留在列表中，修正后才入模型库。'
        : 'SQCX 导出文件仅用于采集反射率 / LAB 读数，导入后与任务自动匹配。',
      type === 'excel' ? '导入 Excel' : '导入 SQCX',
      { confirmButtonText: '选择文件', cancelButtonText: '取消' }
    ).then(() => ElMessage.info('演示环境：文件已接收 0 行（真实环境走后端解析）'))
  }

  const handleExport = () => {
    ElMessage.success(`已导出当前 ${pagination.total} 条记录（演示）`)
  }

  // 新建任务
  const dialogVisible = ref(false)
  const creating = ref(false)
  const newFormRef = ref()
  const colorOptions = ref<any[]>([])
  const newTask = reactive({
    vendorColorNo: '',
    primerLot: '',
    L: '',
    a: '',
    b: '',
    source: 'manual'
  })
  const newRules = {
    vendorColorNo: [{ required: true, message: '请选择或输入供应商色号', trigger: 'change' }]
  }

  watch(dialogVisible, async (v) => {
    if (v && !colorOptions.value.length) {
      const res = await fetchColorList({})
      colorOptions.value = res.records || []
    }
  })

  const handleCreate = async () => {
    await newFormRef.value.validate()
    creating.value = true
    try {
      await fetchCreateRecord({ ...newTask })
      dialogVisible.value = false
      refreshData()
      router.push({ name: 'SciWorkbench' })
    } finally {
      creating.value = false
    }
  }

  defineExpose({ getData })
</script>

<style lang="scss" scoped>

</style>
