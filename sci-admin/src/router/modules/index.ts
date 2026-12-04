import { AppRouteRecord } from '@/types/router'
import { sciRoutes } from './sci'

/**
 * 导出所有模块化路由
 *
 * 说明：本工程是「调漆辅助系统」的落地实现，只保留 sci 模块的菜单。
 * art-design-pro 自带的演示模块（仪表盘 / 模板中心 / 组件中心 / 功能示例 / 系统管理 等）
 * 已注释掉，需要参考组件用法时按需打开即可。
 */
export const routeModules: AppRouteRecord[] = [sciRoutes]

// 以下为 art-design-pro 原始演示模块，按需启用
// import { dashboardRoutes } from './dashboard'
// import { templateRoutes } from './template'
// import { widgetsRoutes } from './widgets'
// import { examplesRoutes } from './examples'
// import { systemRoutes } from './system'
// import { articleRoutes } from './article'
// import { resultRoutes } from './result'
// import { exceptionRoutes } from './exception'
// import { safeguardRoutes } from './safeguard'
// import { helpRoutes } from './help'
//
// export const routeModules: AppRouteRecord[] = [
//   sciRoutes,
//   dashboardRoutes,
//   templateRoutes,
//   widgetsRoutes,
//   examplesRoutes,
//   systemRoutes,
//   articleRoutes,
//   resultRoutes,
//   exceptionRoutes,
//   safeguardRoutes,
//   ...helpRoutes
// ]
