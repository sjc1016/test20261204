<!-- 通用输入框：size 归一 + 只读态统一样式 -->
<template>
  <ElInput
    ref="elInputRef"
    v-bind="$attrs"
    :size="epSize"
    :data-size="normalizedSize"
    :readonly="readonly"
    :disabled="disabled"
    :clearable="clearable"
    class="ui-input"
  >
    <template v-for="(_, name) in $slots" #[name]="scope">
      <slot :name="name" v-bind="scope || {}" />
    </template>
  </ElInput>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiInput', inheritAttrs: false })

  const props = withDefaults(
    defineProps<{
      size?: 'sm' | 'md' | 'lg' | 'small' | 'default' | 'large'
      readonly?: boolean
      disabled?: boolean
      clearable?: boolean
    }>(),
    { size: 'md', readonly: false, disabled: false, clearable: false }
  )

  const normalizedSize = computed(() => {
    const map: Record<string, string> = { small: 'sm', default: 'md', large: 'lg' }
    return map[props.size] || props.size
  })

  const epSize = computed(
    () => ({ sm: 'small', md: 'default', lg: 'large' })[normalizedSize.value] as 'small' | 'default' | 'large'
  )

  /** 把 ElInput 的 focus / blur / select 等方法透给业务 */
  const elInputRef = ref<any>(null)
  defineExpose({
    focus: () => elInputRef.value?.focus?.(),
    blur: () => elInputRef.value?.blur?.(),
    select: () => elInputRef.value?.select?.(),
    clear: () => elInputRef.value?.clear?.(),
    get input() {
      return elInputRef.value?.input
    },
    get elInput() {
      return elInputRef.value
    }
  })
</script>

<style lang="scss" scoped>
  /* 高度只经 size → token：sm=28 / md=32 / lg=40 */
  .ui-input {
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

    /* 错误 / 只读 / 禁用 状态统一在这里，业务不再各写一套 */
    &:deep(.is-disabled) {
      cursor: not-allowed;
    }

    &.is-error :deep(.el-input__wrapper),
    :deep(.el-form-item.is-error) & {
      box-shadow: 0 0 0 var(--border-width-hairline) var(--el-color-danger) inset;
    }
  }
</style>
