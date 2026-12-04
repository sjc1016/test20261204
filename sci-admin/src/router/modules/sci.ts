import { AppRouteRecord } from '@/types/router'

/**
 * 调漆辅助系统路由
 * 一期 6 个页面 + 二期 3 个页面，与《调漆辅助系统》原型保持一致
 */
export const sciRoutes: AppRouteRecord = {
  path: '/sci',
  name: 'Sci',
  component: '/index/index',
  meta: {
    title: 'menus.sci.title',
    icon: 'ri:palette-line'
  },
  children: [
    {
      path: 'workbench',
      name: 'SciWorkbench',
      component: '/sci/workbench',
      meta: {
        title: 'menus.sci.workbench',
        icon: 'ri:brush-line',
        keepAlive: true
      }
    },
    {
      path: 'recipe',
      name: 'SciRecipe',
      component: '/sci/recipe',
      meta: {
        title: 'menus.sci.recipe',
        icon: 'ri:file-edit-line',
        keepAlive: true
      }
    },
    {
      path: 'records',
      name: 'SciRecords',
      component: '/sci/records',
      meta: {
        title: 'menus.sci.records',
        icon: 'ri:file-list-3-line',
        keepAlive: true
      }
    },
    {
      path: 'new-color',
      name: 'SciNewColor',
      component: '/sci/new-color',
      meta: {
        title: 'menus.sci.newColor',
        icon: 'ri:add-circle-line',
        keepAlive: true
      }
    },
    {
      path: 'formula',
      name: 'SciFormula',
      component: '/sci/formula',
      meta: {
        title: 'menus.sci.formula',
        icon: 'ri:search-eye-line',
        keepAlive: true
      }
    },
    {
      path: 'inspection',
      name: 'SciInspection',
      component: '/sci/inspection',
      meta: {
        title: 'menus.sci.inspection',
        icon: 'ri:thermometer-line',
        keepAlive: true
      }
    },
    {
      path: 'dashboard',
      name: 'SciDashboard',
      component: '/sci/dashboard',
      meta: {
        title: 'menus.sci.dashboard',
        icon: 'ri:bar-chart-box-line',
        keepAlive: true
      }
    },
    {
      path: 'calibration',
      name: 'SciCalibration',
      component: '/sci/calibration',
      meta: {
        title: 'menus.sci.calibration',
        icon: 'ri:flask-line',
        keepAlive: true
      }
    },
    {
      path: 'pigments',
      name: 'SciPigments',
      component: '/sci/pigments',
      meta: {
        title: 'menus.sci.pigments',
        icon: 'ri:drop-line',
        keepAlive: true
      }
    },
    {
      path: 'model',
      name: 'SciModel',
      component: '/sci/model',
      meta: {
        title: 'menus.sci.model',
        icon: 'ri:cpu-line',
        keepAlive: true
      }
    }
  ]
}
