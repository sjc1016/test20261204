<!-- 通用卡片：标题层级统一走 --font-size-section-title；header / extra 插槽 -->
<template>
  <ElCard v-bind="$attrs" :shadow="shadow" class="ui-card">
    <template v-if="$slots.header || title || $slots.extra" #header>
      <div class="ui-card__header">
        <span v-if="title || $slots.header" class="ui-card__title">
          <slot name="header">{{ title }}</slot>
        </span>
        <span v-if="$slots.extra" class="ui-card__extra"><slot name="extra" /></span>
      </div>
    </template>
    <slot />
  </ElCard>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiCard', inheritAttrs: false })

  withDefaults(
    defineProps<{ title?: string; shadow?: 'always' | 'hover' | 'never' }>(),
    { title: '', shadow: 'never' }
  )
</script>

<style lang="scss" scoped>
  .ui-card {
    border-radius: var(--radius-sm);
  }

  .ui-card__header {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
  }

  .ui-card__title {
    font-size: var(--font-size-section-title);
    font-weight: var(--font-weight-strong);
    color: var(--color-text-primary);
  }
</style>
