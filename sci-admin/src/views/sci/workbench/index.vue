<!-- 调漆工作台：任务详情 + 纠偏建议 + 调色过程 -->
<template>
  <div v-loading="loading" class="workbench">
    <!-- 今日点检提示 -->
    <div v-if="checkOk"
      class="sci-banner sci-banner--success"
      >今日点检：<b>正常</b>（{{ checkInfo.board }}，与基准 ΔE {{ checkInfo.dE }}，{{ checkInfo.date }} {{ checkInfo.time }}，{{
        checkInfo.checker
      }}）　|　仪器：TS7700 · SCI · 4mm · D65/10° · 平均 3 次</div
    >
    <div v-else class="sci-banner sci-banner--warning">
      今日尚未完成仪器点检，测色数据不可用。
      <RouterLink class="sci-link" :to="{ name: 'SciInspection' }">去点检</RouterLink>
    </div>

    <!-- 任务概览 -->
    <UiCard v-if="task" class="mb-4">
      <div class="task-grid">
        <div><span class="k">调色任务号：</span><b>{{ task.taskNo }}</b></div>
        <div><span class="k">供应商色号：</span>{{ task.vendorColorNo }}（{{ task.vendor }}）</div>
        <div>
          <span class="k">本厂色号：</span>{{ task.factoryColorNo }} · {{ task.colorFamily }} ·
          {{ task.effect }}
        </div>
        <div class="flex-c gap-2">
          <span class="k">目标色板：</span>客户封样 {{ task.targetBoard.no }}
          <span class="color-swatch">
            <i :style="{ background: task.targetBoard.hex }"></i>
            {{ labText(task.targetBoard.L, task.targetBoard.a, task.targetBoard.b) }}
          </span>
        </div>
        <div><span class="k">原漆批号：</span>{{ task.primerLot }} · 桶内 {{ task.barrelKg }} kg</div>
        <div>
          <span class="k">当前状态：</span>
          <UiTag :variant="task.statusType">{{ task.status }}</UiTag>
        </div>
      </div>

      <!-- 流程步骤 -->
      <div class="steps">
        <div
          v-for="(s, i) in task.steps"
          :key="s"
          class="st"
          :class="{ done: i + 1 < task.step, cur: i + 1 === task.step }"
        >
          <i>{{ i + 1 < task.step ? '✓' : i + 1 }}</i>
          <span>{{ s }}</span>
        </div>
      </div>
    </UiCard>

    <UiGrid v-if="task" :gutter="16">
      <!-- 左：纠偏建议 + 调色过程 -->
      <UiGridCol :xs="24" :lg="16">
        <UiCard class="mb-4">
          <template #header>
            <div class="flex-cb">
              <span class="section-title">纠偏建议（第 {{ task.recommendation.round }} 轮）</span>
              <UiTag :variant="task.recommendation.confidence === '低' ? 'warning' : 'success'" effect="light">
                把握：{{ task.recommendation.confidence }}
              </UiTag>
            </div>
          </template>

          <UiAlert
            :title="task.recommendation.problem"
            type="warning"
            :closable="false"
            show-icon
            class="mb-3"
          />

          <div class="rx">
            建议补加：
            <b class="text-theme">
              {{ task.recommendation.addPigment.code }} {{ task.recommendation.addPigment.name }}
              {{ task.recommendation.addPigment.gram }} g
            </b>
            ＋ 同批原漆（{{ task.recommendation.revertLot }}）
            <b>{{ task.recommendation.revertKg }} kg</b> 回退
          </div>
          <div class="rx">
            预期方向：ΔA {{ signed(task.recommendation.expect.dA) }}、ΔB
            {{ signed(task.recommendation.expect.dB) }}、L {{ signed(task.recommendation.expect.dL) }}
            　→　预计 <b>ΔE {{ task.recommendation.expect.dE }}</b>，目视接近目标
          </div>
          <div class="rx">
            预计加色后桶内：{{ task.barrelKg }} − {{ task.recommendation.revertKg }} =
            <b>{{ task.recommendation.barrelAfter }} kg</b>　累计加入
            <b>{{ task.recommendation.cumulativeGram }} g</b>
          </div>

          <UiAlert
            :title="task.recommendation.confidenceNote"
            type="info"
            :closable="false"
            show-icon
            class="mt-3"
          />

          <div class="mt-4 flex flex-wrap gap-2">
            <UiButton type="primary" :loading="adopting" @click="handleAdopt" v-ripple>
              采纳并打印称量单
            </UiButton>
            <UiButton @click="handleEdit">修改后采纳</UiButton>
            <UiButton @click="handleManual">不采纳，人工调整</UiButton>
            <ElTooltip content="二期功能：光谱匹配历史配方" placement="top">
              <UiButton disabled>按光谱找最接近历史配方（二期）</UiButton>
            </ElTooltip>
          </div>
        </UiCard>

        <UiCard>
          <template #header>
            <span class="section-title">调色过程（本任务 {{ task.attempts.length }} 次尝试）</span>
          </template>
          <ArtTable
            :data="task.attempts"
            :columns="attemptColumns"
            :show-table-header="false"
            :pagination="undefined"
            :show-pagination="false"
            density="compact"
          >
            <template #lab="{ row }">
              <span class="mono">{{ [row.L, row.a, row.b].map((n) => Number(n).toFixed(2)).join('/') }}</span>
            </template>
            <template #dE="{ row }">
              <b>{{ row.dE.toFixed(2) }}</b>
            </template>
            <template #judge="{ row }">
              <UiTag :variant="deTagType(row.dE)" effect="light">{{ row.judge }}</UiTag>
            </template>
            <template #visual="{ row }">
              <span :class="row.visual === '不可接受' ? 'text-danger font-medium' : ''">
                {{ row.visual }}
              </span>
            </template>
            <template #reason="{ row }">
              <UiTag v-if="row.reason !== '无'" variant="danger" effect="light">{{ row.reason }}</UiTag>
              <span v-else>无</span>
            </template>
          </ArtTable>
          <p class="sci-hint">
            仪器通过 ≠ 目视通过：ΔE 只反映整体色差，色相偏移需以目视为准，判定人需签字确认。
          </p>
        </UiCard>
      </UiGridCol>

      <!-- 右：色板对比 / ΔE 走势 / 资料 -->
      <UiGridCol :xs="24" :lg="8">
        <UiCard class="mb-4">
          <template #header><span class="section-title">色板对比（示意）</span></template>
          <div class="compare-list">
            <div class="compare-item">
              <i :style="{ background: task.targetBoard.hex }"></i>
              <div>
                <p class="m-0 font-medium">目标板 {{ task.targetBoard.no }}</p>
                <p class="m-0 text-xs text-g-500 mono">
                  {{ labText(task.targetBoard.L, task.targetBoard.a, task.targetBoard.b) }}
                </p>
              </div>
            </div>
            <div class="compare-item">
              <i :style="{ background: task.currentBoard.hex }"></i>
              <div>
                <p class="m-0 font-medium">当前（尝试 2）</p>
                <p class="m-0 text-xs text-g-500 mono">
                  {{ labText(task.currentBoard.L, task.currentBoard.a, task.currentBoard.b) }}
                </p>
                <UiTag variant="danger" effect="light" class="mt-1">
                  偏红 ΔE {{ task.attempts[2].dE }}
                </UiTag>
              </div>
            </div>
          </div>
        </UiCard>

        <UiCard class="mb-4">
          <template #header><span class="section-title">ΔE 走势</span></template>
          <ArtBarChart
            height="var(--size-chart-sm)"
            :data="deTrend"
            :x-axis-data="task.attempts.map((a) => a.type)"
            :colors="deTrendColors"
            :bar-width="'34%'"
            :border-radius="[6, 6, 0, 0]"
          />
          <p class="sci-hint m-0">合格线 ΔE ≤ 1.0（仪器口径）；最终以目视为准。</p>
        </UiCard>

        <UiCard>
          <template #header><span class="section-title">本任务资料</span></template>
          <div class="ref-list">
            <p>历史确认配方：{{ task.history.formula }}</p>
            <p>目标板历史：{{ task.history.target }}</p>
            <p>原漆历史：{{ task.history.primer }}</p>
            <p>判定人：{{ task.history.judge }}</p>
          </div>
        </UiCard>
      </UiGridCol>
    </UiGrid>

    <!-- 修改后采纳 -->
    <UiDialog v-model="editVisible" title="修改纠偏方案后采纳" size="md">
      <UiForm :model="editForm" :label-width="'var(--size-label-width-sm)'">
        <UiFormItem label="补加色种">
          <UiSelect v-model="editForm.pigment" class="w-full" filterable>
            <ElOption label="FB-268Y 鲜黄（氟邦）" value="FB-268Y" />
            <ElOption label="FB-695B 黑（氟邦）" value="FB-695B" />
            <ElOption label="SKC01-2622 铁红（金高丽）" value="SKC01-2622" />
            <ElOption label="SKC01-2162 白（金高丽）" value="SKC01-2162" />
          </UiSelect>
        </UiFormItem>
        <UiFormItem label="补加克数(g)">
          <UiInputNumber v-model="editForm.gram" :min="1" :max="500" :step="5" class="w-full" />
        </UiFormItem>
        <UiFormItem label="原漆回退(kg)">
          <UiInputNumber v-model="editForm.revertKg" :min="0" :max="10" :step="0.5" class="w-full" />
        </UiFormItem>
        <UiFormItem label="调整说明">
          <UiInput v-model="editForm.remark" type="textarea" :rows="2" placeholder="工艺员备注" />
        </UiFormItem>
      </UiForm>
      <template #footer>
        <UiButton @click="editVisible = false">取消</UiButton>
        <UiButton type="primary" :loading="adopting" @click="handleAdopt(true)">确认采纳</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<script setup lang="ts">
  import { fetchCurrentTask, fetchAdoptRecommendation, fetchManualAdjust } from '@/api/sci'
  import { fetchCheckData } from '@/api/sci'
  import { CHART_COLORS, deTagType, labText } from '../modules/sci-common'
  import { DE_PASS_LINE } from '../modules/sci-common'

  defineOptions({ name: 'SciWorkbench' })

  const loading = ref(true)
  const adopting = ref(false)
  const task = ref<any>(null)
  const checkOk = ref(true)
  const checkInfo = reactive({
    board: '灰瓷板',
    dE: 0.05,
    date: '2026-12-03',
    time: '08:12',
    checker: '张三'
  })

  const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

  /** 调色过程表格列（ArtTable + 插槽） */
  const attemptColumns = [
    { prop: 'round', label: '尝试', width: 56 },
    { prop: 'type', label: '类型', width: 84 },
    { prop: 'addition', label: '加入', minWidth: 160, showOverflowTooltip: true },
    { prop: 'lab', label: '加色后 L/a/b', width: 150, useSlot: true },
    { prop: 'dE', label: 'ΔE', width: 62, useSlot: true },
    { prop: 'judge', label: '仪器判定', width: 84, useSlot: true },
    { prop: 'visual', label: '目视判定', width: 84, useSlot: true },
    { prop: 'reason', label: '需调整原因', width: 96, useSlot: true }
  ]

  const deTrend = computed(() => (task.value ? task.value.attempts.map((a: any) => a.dE) : []))
  /** 超差柱红色、达标柱主题色 */
  const deTrendColors = computed(() =>
    deTrend.value.map((v: number) => (v > DE_PASS_LINE ? CHART_COLORS.bad : CHART_COLORS.brand))
  )

  const editVisible = ref(false)
  const editForm = reactive({ pigment: 'FB-268Y', gram: 15, revertKg: 1, remark: '' })

  const loadData = async () => {
    loading.value = true
    try {
      const [t, c] = await Promise.all([fetchCurrentTask(), fetchCheckData()])
      task.value = t
      const latest = c?.records?.[0]
      if (latest) {
        checkOk.value = latest.result === '正常'
        checkInfo.board = latest.board
        checkInfo.dE = latest.dE
        checkInfo.date = latest.date
        checkInfo.checker = latest.checker
      }
    } finally {
      loading.value = false
    }
  }

  const handleAdopt = async (fromDialog = false) => {
    if (!task.value) return
    adopting.value = true
    try {
      const plan = fromDialog
        ? { pigment: editForm.pigment, gram: editForm.gram, revertKg: editForm.revertKg, remark: editForm.remark, manualEdit: true }
        : task.value.recommendation
      await fetchAdoptRecommendation(task.value.taskNo, plan)
      editVisible.value = false
      await loadData()
    } finally {
      adopting.value = false
    }
  }

  const handleEdit = () => {
    editForm.pigment = task.value?.recommendation?.addPigment?.code || 'FB-268Y'
    editForm.gram = task.value?.recommendation?.addPigment?.gram || 15
    editForm.revertKg = task.value?.recommendation?.revertKg || 1
    editVisible.value = true
  }

  const handleManual = async () => {
    await ElMessageBox.confirm(
      '不采纳系统建议，转入人工调整并记录原因？该操作会留痕，供后续模型评估。',
      '转人工调整',
      { type: 'warning', confirmButtonText: '确认转入', cancelButtonText: '取消' }
    )
    await fetchManualAdjust(task.value.taskNo)
    await loadData()
  }

  onMounted(loadData)
</script>

<style lang="scss" scoped>
  .workbench {
    padding-bottom: var(--space-2);
  }


  .sci-banner {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-2) var(--space-3);
    margin-bottom: var(--space-4);
    font-size: var(--font-size-body);
    border-radius: var(--radius-lg);
    border: var(--border-width-hairline) solid transparent;

    &--success {
      color: var(--color-success);
      background: var(--color-success-bg);
      border-color: var(--color-success-border);
    }

    &--warning {
      color: var(--color-warning);
      background: var(--color-warning-bg);
      border-color: var(--color-warning-border);
    }
  }

  .sci-link {
    color: var(--el-color-primary);
  }

  .task-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-2) var(--space-6);
    font-size: var(--font-size-body);

    .k {
      color: var(--color-text-tertiary);
    }
  }

  .color-swatch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--font-size-caption);

    i {
      display: inline-block;
      width: var(--space-3);
      height: var(--space-3);
      border-radius: var(--radius-xs);
      border: var(--border-width-hairline) solid var(--color-swatch-border);
    }
  }

  .steps {
    display: flex;
    gap: var(--space-2);
    margin-top: var(--space-4);

    .st {
      flex: 1;
      padding: var(--space-2) var(--space-1);
      font-size: var(--font-size-caption);
      color: var(--color-text-tertiary);
      text-align: center;
      background: var(--color-bg-sunken);
      border-radius: var(--radius-md);

      i {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--space-5);
        height: var(--space-5);
        margin-bottom: var(--space-1);
        font-style: normal;
        font-weight: 600;
        color: var(--color-text-tertiary);
        background: var(--color-on-primary);
        border-radius: var(--radius-pill);
      }

      span {
        display: block;
      }

      &.done {
        color: var(--el-color-success);

        i {
          color: var(--color-on-primary);
          background: var(--el-color-success);
        }
      }

      &.cur {
        color: var(--color-on-primary);
        background: var(--el-color-primary);

        i {
          color: var(--el-color-primary);
          background: var(--color-on-primary);
        }
      }
    }
  }

  .rx {
    padding: var(--space-2) var(--space-3);
    margin-bottom: var(--space-2);
    font-size: var(--font-size-body);
    line-height: 1.7;
    background: var(--color-bg-sunken);
    border-radius: var(--radius-md);
    border-left: var(--border-width-md) solid var(--el-color-primary);
  }

  .compare-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .compare-item {
    display: flex;
    align-items: center;
    gap: var(--space-3);

    i {
      display: block;
      width: var(--size-swatch-compare-w);
      height: var(--size-swatch-lg);
      border-radius: var(--radius-md);
      border: var(--border-width-hairline) solid var(--color-swatch-border);
    }
  }

  .ref-list p {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-body);
    line-height: 1.7;
    color: var(--color-text-secondary);
  }



  @media (max-width: var(--breakpoint-md)) {
    .task-grid {
      grid-template-columns: 1fr;
    }

    .steps {
      flex-wrap: wrap;

      .st {
        flex: 1 1 22%;
      }
    }
  }
</style>
