<!-- 通用表单：label 字号统一 body；校验信息 caption -->
<template>
  <ElForm ref="elFormRef" v-bind="$attrs" :label-position="labelPosition" class="ui-form">
    <slot />
  </ElForm>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiForm', inheritAttrs: false })

  withDefaults(defineProps<{ labelPosition?: 'left' | 'right' | 'top' }>(), {
    labelPosition: 'top'
  })

  /** 把 ElForm 的 validate / resetFields / clearValidate 等实例方法透给业务 */
  const elFormRef = ref<any>(null)
  defineExpose({
    validate: (...args: any[]) => elFormRef.value?.validate?.(...args),
    validateField: (...args: any[]) => elFormRef.value?.validateField?.(...args),
    resetFields: (...args: any[]) => elFormRef.value?.resetFields?.(...args),
    clearValidate: (...args: any[]) => elFormRef.value?.clearValidate?.(...args),
    scrollToField: (...args: any[]) => elFormRef.value?.scrollToField?.(...args),
    get elForm() {
      return elFormRef.value
    }
  })
</script>

<style lang="scss" scoped>
  .ui-form {
    :deep(.el-form-item__label) {
      font-size: var(--font-size-body);
      line-height: var(--line-height-base);
    }

    :deep(.el-form-item) {
      margin-bottom: var(--space-3);
    }

    :deep(.el-form-item__error) {
      font-size: var(--font-size-caption);
    }
  }
</style>
