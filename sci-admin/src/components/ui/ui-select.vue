<!-- 通用下拉选择：size 归一；选项仍用 ElOption（由本组件统一尺寸上下文） -->
<template>
  <ElSelect
    v-bind="$attrs"
    :size="epSize"
    :data-size="normalizedSize"
    class="ui-select"
  >
    <slot />
  </ElSelect>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiSelect', inheritAttrs: false })

  const props = withDefaults(
    defineProps<{ size?: 'sm' | 'md' | 'lg' | 'small' | 'default' | 'large' }>(),
    { size: 'md' }
  )

  const normalizedSize = computed(() => {
    const map: Record<string, string> = { small: 'sm', default: 'md', large: 'lg' }
    return map[props.size] || props.size
  })

  const epSize = computed(
    () => ({ sm: 'small', md: 'default', lg: 'large' })[normalizedSize.value] as 'small' | 'default' | 'large'
  )
</script>

<style lang="scss" scoped>
  /* 高度只经 size → token：sm=28 / md=32 / lg=40 */
  .ui-select {
    --el-component-size: var(--control-height-md);

    font-size: var(--font-size-body);

    &[data-size='sm'] {
      --el-component-size: var(--control-height-sm);
    }

    &[data-size='md'] {
      --el-component-size: var(--control-height-md);
    }

    &[data-size='lg'] {
      --el-component-size: var(--control-height-lg);
    }
  }
</style>
