<!-- 通用弹窗：宽度只允许 sm/md/lg/xl 四档 -->
<template>
  <ElDialog
    v-bind="$attrs"
    :model-value="modelValue"
    :width="widthToken"
    :data-size="size"
    class="ui-dialog"
    @update:model-value="(v: boolean) => emit('update:modelValue', v)"
  >
    <template v-if="$slots.header" #header="scope"><slot name="header" v-bind="scope || {}" /></template>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    <slot />
  </ElDialog>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiDialog', inheritAttrs: false })

  const props = withDefaults(
    defineProps<{ modelValue: boolean; size?: 'sm' | 'md' | 'lg' | 'xl' }>(),
    { size: 'md' }
  )

  const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()

  const widthToken = computed(() => `var(--overlay-width-dialog-${props.size})`)
</script>

<style lang="scss" scoped>
  .ui-dialog {
    :deep(.el-dialog__title) {
      font-size: var(--font-size-section-title);
    }

    :deep(.el-dialog__body) {
      font-size: var(--font-size-body);
    }
  }
</style>
