<!-- 通用标签：variant 语义色 + size，业务只传 variant 不传 hex -->
<template>
  <ElTag
    v-bind="$attrs"
    :size="epSize"
    :data-size="normalizedSize"
    :data-variant="variant"
    :type="epType"
    :effect="effect"
    :round="round"
    class="ui-tag"
  >
    <slot />
  </ElTag>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiTag', inheritAttrs: false })

  type Variant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

  const props = withDefaults(
    defineProps<{
      size?: 'sm' | 'md' | 'lg' | 'small' | 'default' | 'large'
      variant?: Variant
      type?: Variant
      effect?: 'dark' | 'light' | 'plain'
      round?: boolean
    }>(),
    { size: 'sm', variant: undefined, type: undefined, effect: 'light', round: false }
  )

  const normalizedSize = computed(() => {
    const map: Record<string, string> = { small: 'sm', default: 'md', large: 'lg' }
    return map[props.size] || props.size
  })

  const epSize = computed(
    () => ({ sm: 'small', md: 'default', lg: 'large' })[normalizedSize.value] as 'small' | 'default' | 'large'
  )

  const variant = computed<Variant>(() => props.variant || props.type || 'default')
  const epType = computed(() => (variant.value === 'default' ? 'primary' : variant.value) as any)
</script>

<style lang="scss" scoped>
  .ui-tag {
    font-size: var(--font-size-caption);
    transition: background-color var(--motion-fast) var(--motion-ease);

    &[data-variant='success'] {
      --el-tag-text-color: var(--color-success);
      --el-tag-bg-color: var(--color-success-bg);
      --el-tag-border-color: var(--color-success-border);
    }

    &[data-variant='warning'] {
      --el-tag-text-color: var(--color-warning);
      --el-tag-bg-color: var(--color-warning-bg);
      --el-tag-border-color: var(--color-warning-border);
    }
  }
</style>
