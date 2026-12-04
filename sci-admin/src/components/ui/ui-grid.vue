<!-- 通用栅格行：间距只走 4px 栅格档位（space=1..7），业务不写 gutter 数值 -->
<template>
  <ElRow v-bind="$attrs" :gutter="gutterPx" class="ui-grid">
    <slot />
  </ElRow>
</template>

<script setup lang="ts">
  defineOptions({ name: 'UiGrid', inheritAttrs: false })

  const props = withDefaults(
    defineProps<{ /** 4px 栅格档位：1=4 2=8 3=12 4=16 5=20 6=24 7=32 */ space?: 1 | 2 | 3 | 4 | 5 | 6 | 7 }>(),
    { space: 5 }
  )

  const gutterPx = computed(() => props.space * 4)
</script>
