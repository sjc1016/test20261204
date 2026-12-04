# 调漆辅助系统（Vue 3 + art-design-pro）

按 html 原型《调漆辅助系统》重写的车间调漆辅助前端，基于 [art-design-pro](https://github.com/Daymychen/art-design-pro) 的组件体系：

- **一期 6 页**：调漆工作台 / 调色记录录入 / 新颜色数据录入 / 查配方 / 仪器点检 / 看板
- **二期 3 页**：标定试验管理 / 色种与批次 / 模型版本
- **配方导入**：`color_recipe` 全表 **87 个字段（序号 1~87）** 逐条落地，单页两个板块 —— ① 新增配方（7 分区、色种模糊搜索添加）② 显示配方（查看 / 编辑 / 搜索 / 分页）
- 技术栈：Vue 3 · Vite 7 · TypeScript · Element Plus · Pinia · Vue Router · ECharts
- 完整复用了模板的布局外壳：多页签、面包屑、亮暗主题、菜单折叠、全局搜索、异常页

## 快速开始

```bash
npm install          # 依赖（本工作区已安装）
npm run dev:mock     # 终端 A：mock 接口服务  http://localhost:8899
npm run dev          # 终端 B：前端          http://localhost:3006
```

登录页直接点「登录」（账号 调漆工 / zhangsan，密码已预填；先拖一下滑块验证）。

> 环境变量：`VITE_API_PROXY_URL`（`.env.development`）指向后端；对接真实 Python 服务时把 `http://127.0.0.1:8899` 换掉即可。

## 目录速览

```
src/
├─ api/sci.ts                  # 调漆辅助全部业务接口 + 类型
├─ router/modules/sci.ts       # 9 个业务路由（一期 6 + 二期 3）
├─ views/sci/
│  ├─ workbench/               # 调漆工作台：步骤条 / 纠偏建议 / 调色过程 / ΔE 走势
│  ├─ recipe/                  # 配方导入：① 新增配方 ② 显示配方（87 字段、46 色种）
│  │  └─ modules/RecipeForm.vue # 87 字段表单（新增/编辑共用）
│  ├─ records/                 # 调色记录：ArtSearchBar + useTable + ArtTable
│  ├─ new-color/               # 新颜色录入：分段表单 + 可编辑配方行 + 实时色板
│  ├─ formula/                 # 查配方：按色号 / 按 LAB 最近邻 + 历史抽屉
│  ├─ inspection/              # 仪器点检：实时 ΔE 判定 + 点检记录 + 波动曲线
│  ├─ dashboard/               # 看板：KPI + ΔE 分布 + 试喷次数 + 待办 + TOP5
│  ├─ calibration/             # 标定试验：批次进度 + 判据看板 + 板件清单
│  ├─ pigments/                # 色种与批次：色种字典 + 响应曲线 + 批号台账
│  ├─ model/                   # 模型版本：覆盖率矩阵 + 精度趋势 + 版本历史
│  └─ modules/
│     ├─ sci-common.ts         # ΔE 口径 / LAB 工具 / 枚举
│     └─ recipe-schema.ts      # 87 个字段的序号/字段名/类型/约束/说明（唯一口径）
server/
├─ mock-server.mjs             # 零依赖 mock 服务（模拟 Python 单服务）
└─ mock-data.json              # 演示数据（与原型示例一致）
docs/
├─ 改造说明.md                  # 页面-组件对照、接口清单、业务口径
└─ screenshots/                # 9 张实机截图
```

详细说明见 [`docs/改造说明.md`](./docs/改造说明.md)。

## 精简说明

模板只保留了布局外壳与项目实际用到的组件，演示页（仪表盘/模板中心/组件中心/功能示例/系统管理/文章…）及其 mock 数据、演示组件、5 个无用依赖已删除：

- `src` 文件数 384 → **253**，体积 4.6 MB → **2.4 MB**
- 核心组件 55 → **27**，运行依赖 27 → **22**
- 每次清理都跑了 10 页全量回归，控制台 0 报错

被删内容可用 `/home/user/backup/before-cleanup-*.tar.gz` 恢复。

## 说明

- 系统名称、菜单、登录页文案已改为调漆业务；模板自带的演示模块在 `src/router/modules/index.ts` 中整段注释保留，需要参考组件用法时一行恢复。
- 图标使用 `@iconify-json/ri` 本地打包，车间内网（无外网）也能正常显示。
- 数据全部走 `/api/sci/*` 接口，页面无写死业务数据。
- 「配方录入」按你给的建表说明逐条落地：**87 个字段、序号 1~87 一个不少**，录入页每个字段都带序号，右上角「字段清单」抽屉可对照，`docs/color_recipe.sql` 是同一份定义生成的建表 SQL。△ 值与 CMYK 差值由服务端重算，配方编号唯一冲突自动重生成。

### 前端规范（token + ui 层）

- 数值唯一来源：`src/assets/styles/tokens.scss`（间距 `--space-1..7`、字号 `--font-size-*`、圆角、控件高度 28/32/40、表格密度 34/40/48、浮层宽度档位、断点）。
- 通用组件：`src/components/ui/`（`UiButton / UiInput / UiInputNumber / UiSelect / UiTag / UiCard / UiTable / UiForm / UiFormItem / UiGrid / UiGridCol / UiAlert / UiDrawer / UiDialog`），业务页面统一用 `Ui*`，不直接写高度/字号/颜色。
- 尺寸走 API：`size="sm|md|lg"`（28/32/40），表格紧凑走 `density="compact"`，抽屉 `sm|md|lg`、弹窗 `sm|md|lg|xl`。
- 体检结果：裸 px 0、手写字号 0、内联色值 0、`size="small"` 0、`!important` 0（详见 `docs/改造说明.md` 第十节）。
