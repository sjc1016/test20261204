<!--
  通用抽屉：宽度只允许 sm/md/lg 三档（走 --overlay-width-drawer-*），
  业务不允许传 56% / 720px 这类自定义宽度。
-->
<template>
  <ElDrawer
    v-bind="$attrs"
    :model-value="modelValue"
    :size="widthToken"
    :data-size="size"
    class="ui-drawer"
    @update:model-value="(v: boolean) => emit('update:modelValue', v)"
  >
    <template v-if="$slots.header" #header="scope"><slot name="header" v-bind="scope || {}" /></template>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    <slot />
  </ElDrawer>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiDrawer', inheritAttrs: false })

  const props = withDefaults(
    defineProps<{ modelValue: boolean; size?: 'sm' | 'md' | 'lg'; title?: string }>(),
    { size: 'md' }
  )

  const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()

  /** 用 var() 让抽屉宽度也吃 token，值不允许在页面里写 */
  const widthToken = computed(() => `var(--overlay-width-drawer-${props.size})`)
</script>

<style lang="scss" scoped>
  .ui-drawer {
    :deep(.el-drawer__header) {
      margin-bottom: var(--space-4);
      font-size: var(--font-size-section-title);
    }

    :deep(.el-drawer__body) {
      font-size: var(--font-size-body);
    }
  }
</style>
