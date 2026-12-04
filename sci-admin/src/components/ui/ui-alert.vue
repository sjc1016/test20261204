<!-- 通用提示条：标题/描述字号统一走 token -->
<template>
  <ElAlert
    v-bind="$attrs"
    :type="type"
    :closable="closable"
    :show-icon="showIcon"
    class="ui-alert"
  >
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <slot />
  </ElAlert>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiAlert', inheritAttrs: false })

  withDefaults(
    defineProps<{
      type?: 'success' | 'warning' | 'info' | 'error'
      closable?: boolean
      showIcon?: boolean
    }>(),
    { type: 'info', closable: false, showIcon: true }
  )
</script>

<style lang="scss" scoped>
  .ui-alert {
    :deep(.el-alert__title) {
      font-size: var(--font-size-caption);
      line-height: var(--line-height-base);
    }

    :deep(.el-alert__description) {
      font-size: var(--font-size-caption);
    }
  }
</style>
