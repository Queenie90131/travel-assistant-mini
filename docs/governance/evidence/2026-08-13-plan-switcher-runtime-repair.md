# 时间轴切换运行时修复证据（2026-08-13）

## 缺陷与根因

- 用户在微信开发者工具模拟器点击“时间轴”后，界面停留在地图视图。
- 临时诊断证据显示：`plan-switcher` 已收到触摸和 `tap`，并已触发 `select-view`；首页没有收到该自定义事件。
- 根因：父页面使用 `bindselect-view="selectView"` 监听带连字符的自定义事件，实际运行时没有进入首页处理函数。

## 修复

- 将 `src/miniprogram/pages/home/index.wxml` 的监听改为 `bind:select-view="selectView"`。
- 新增 `tests/component/plan-switcher-static.test.ts`，要求使用显式 `bind:` 语法，并禁止旧写法。
- 临时诊断日志和 `touchstart` 探针已在修复后删除。

## 静态证据

- 修复前，新增测试失败，明确指出页面不含 `bind:select-view="selectView"`。
- 修复后，新增测试通过；全量检查通过：115 项测试、类型检查、构建、治理检查。

## 真实运行时证据

目标容器：微信开发者工具 Stable v2.01.2510290；iPhone 15 Pro Max 模拟器（iOS 16）。

用户在模拟器完成“D1 首页地图视图 → 点击时间轴”。会话截图显示：

- “时间轴”按钮处于激活状态；
- 原“当日路线”替换为“今天怎么走”；
- 12:30 至 16:00 的 5 条时间轴条目实际渲染。

因此，“地图 → 时间轴”切换为 `Runtime verified`。

## 边界与下一步

- P0 纵向切片仍为 `unknown`：尚未验证时间轴条目打开详情、详情返回首页和状态恢复。
- 用户验收仍为 `unknown`。
- 组件 WXSS 标签选择器警告不属于本次修复范围，保留为独立待处理项。
