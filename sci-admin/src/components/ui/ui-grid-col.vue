<!-- 通用栅格列：断点透传 ElCol -->
<template>
  <ElCol v-bind="$attrs" class="ui-grid-col">
    <slot />
  </ElCol>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiGridCol', inheritAttrs: false })
</script>
