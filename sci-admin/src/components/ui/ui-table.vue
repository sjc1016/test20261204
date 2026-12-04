<!--
  通用表格：行高只通过 density API 控制（compact / default / loose），
  业务侧禁止用 CSS 改 el-table 行高。
  列仍使用 ElTableColumn（由本组件的 density 上下文统一行高）。
-->
<template>
  <ElTable
    v-bind="$attrs"
    :data="data"
    :size="epSize"
    :data-density="density"
    class="ui-table"
    :row-class-name="rowClassName"
  >
    <slot />
  </ElTable>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiTable', inheritAttrs: false })

  type Density = 'compact' | 'default' | 'loose'

  const props = withDefaults(
    defineProps<{
      data?: any[]
      /** 表格密度：只改密度，不改行高 */
      density?: Density
      rowClassName?: string | ((ctx: any) => string)
    }>(),
    { data: () => [], density: 'compact', rowClassName: undefined }
  )

  /** EP 的 size 只用来控制内边距，行高由 density token 决定 */
  const epSize = computed(() => (props.density === 'loose' ? 'large' : 'small'))

  const rowClassName = computed(() => props.rowClassName)
</script>

<style lang="scss" scoped>
  .ui-table {
    --ui-row-height: var(--table-row-height-compact);

    &[data-density='compact'] {
      --ui-row-height: var(--table-row-height-compact);
    }

    &[data-density='default'] {
      --ui-row-height: var(--table-row-height-default);
    }

    &[data-density='loose'] {
      --ui-row-height: var(--table-row-height-loose);
    }

    :deep(.el-table__row),
    :deep(.el-table__header tr) {
      height: var(--ui-row-height);
    }

    :deep(.el-table__cell) {
      padding: var(--table-cell-padding-compact);
      font-size: var(--font-size-body);
    }
  }
</style>
