<!-- 通用表单项：必填星号、提示文案统一走 token -->
<template>
  <ElFormItem v-bind="$attrs" class="ui-form-item">
    <slot />
    <div v-if="hint" class="ui-form-item__hint">{{ hint }}</div>
  </ElFormItem>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiFormItem', inheritAttrs: false })

  withDefaults(defineProps<{ hint?: string }>(), { hint: '' })
</script>

<style lang="scss" scoped>
  .ui-form-item__hint {
    margin-top: var(--space-1);
    font-size: var(--font-size-caption);
    line-height: var(--line-height-base);
    color: var(--color-text-tertiary);
  }
</style>
