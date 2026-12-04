/**
 * 通用组件出口（src/components/ui）
 * 业务代码统一从这里引入：import { UiButton, UiCard } from '@/components/ui'
 * 禁止在业务页面直接使用第三方组件库原始组件，也禁止另写一套高度/字号。
 */
import type { App } from 'vue'

import UiButton from './ui-button.vue'
import UiInput from './ui-input.vue'
import UiInputNumber from './ui-input-number.vue'
import UiSelect from './ui-select.vue'
import UiTag from './ui-tag.vue'
import UiCard from './ui-card.vue'
import UiTable from './ui-table.vue'
import UiForm from './ui-form.vue'
import UiFormItem from './ui-form-item.vue'
import UiGrid from './ui-grid.vue'
import UiGridCol from './ui-grid-col.vue'
import UiAlert from './ui-alert.vue'
import UiDrawer from './ui-drawer.vue'
import UiDialog from './ui-dialog.vue'

export {
  UiButton,
  UiInput,
  UiInputNumber,
  UiSelect,
  UiTag,
  UiCard,
  UiTable,
  UiForm,
  UiFormItem,
  UiGrid,
  UiGridCol,
  UiAlert,
  UiDrawer,
  UiDialog
}

const components = [
  UiButton,
  UiInput,
  UiInputNumber,
  UiSelect,
  UiTag,
  UiCard,
  UiTable,
  UiForm,
  UiFormItem,
  UiGrid,
  UiGridCol,
  UiAlert,
  UiDrawer,
  UiDialog
]

/** 可选：main.ts 里 app.use(UiComponents) 全局注册，模板中可直接写 <UiButton> */
export default {
  install(app: App) {
    components.forEach((c: any) => app.component(c.name, c))
  }
}
