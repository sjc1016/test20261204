<!-- 通用按钮：统一 size(sm/md/lg) 与 variant，业务代码不写高度/字号 -->
<template>
  <ElButton
    v-bind="{ ...$attrs, ...epProps }"
    :data-size="normalizedSize"
    :data-variant="variant"
    :size="epSize"
    :type="epType"
    :text="isText"
    :link="isLink"
    :loading="loading"
    :disabled="disabled"
    class="ui-button"
  >
    <slot />
  </ElButton>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiButton', inheritAttrs: false })

  type Size = 'sm' | 'md' | 'lg'
  type Variant =
    | 'default'
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'text'
    | 'link'

  const props = withDefaults(
    defineProps<{
      size?: Size | 'small' | 'default' | 'large'
      variant?: Variant
      /** 兼容旧写法：Element Plus 的 type */
      type?: Variant
      loading?: boolean
      disabled?: boolean
    }>(),
    { size: 'md', variant: 'default', type: undefined, loading: false, disabled: false }
  )

  /** small/default/large 为历史写法，统一归一到 sm/md/lg */
  const normalizedSize = computed<Size>(() => {
    const map: Record<string, Size> = { small: 'sm', default: 'md', large: 'lg' }
    return (map[props.size] || props.size) as Size
  })

  const epSize = computed(() => ({ sm: 'small', md: 'default', lg: 'large' })[normalizedSize.value] as 'small' | 'default' | 'large')

  const variant = computed<Variant>(() => props.variant || props.type || 'default')
  const isText = computed(() => variant.value === 'text')
  const isLink = computed(() => variant.value === 'link')
  const epType = computed(() =>
    ['primary', 'success', 'warning', 'danger', 'info'].includes(variant.value) ? variant.value : ''
  )

  const epProps = computed(() => ({}))
</script>

<style lang="scss" scoped>
  /* 高度只经 size → token：sm=28 / md=32 / lg=40，页面里不写 height */
  .ui-button {
    --el-button-size: var(--control-height-md);

    font-size: var(--font-size-body);

    &[data-size='sm'] {
      --el-button-size: var(--control-height-sm);

      font-size: var(--font-size-caption);
    }

    &[data-size='md'] {
      --el-button-size: var(--control-height-md);

      font-size: var(--font-size-body);
    }

    &[data-size='lg'] {
      --el-button-size: var(--control-height-lg);

      font-size: var(--font-size-section-title);
    }

    /* ---------- 状态覆盖：默认 / 悬停 / 聚焦 / 禁用 / 加载 ---------- */
    &:not(.is-disabled, .is-loading):hover {
      transition: color var(--motion-fast) var(--motion-ease),
        background-color var(--motion-fast) var(--motion-ease),
        border-color var(--motion-fast) var(--motion-ease);
    }

    &:focus-visible {
      outline: var(--border-width-sm) solid var(--el-color-primary);
      outline-offset: var(--space-px);
    }

    &.is-disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }

    &.is-loading {
      cursor: progress;
    }
  }
</style>
