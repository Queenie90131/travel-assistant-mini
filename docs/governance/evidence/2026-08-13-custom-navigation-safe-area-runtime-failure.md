# 自定义导航安全区运行时复测失败（2026-08-13）

## 用户提供的复测证据

- iPhone 灵动岛模拟器首页：`/var/folders/hm/zjbwc3yx0vl07qqxffxvpw140000gn/T/codex-clipboard-9ce83a83-b995-4cd9-8786-453fefce27ad.png`
- iPhone 灵动岛模拟器下方内容：`/var/folders/hm/zjbwc3yx0vl07qqxffxvpw140000gn/T/codex-clipboard-b8f60d9d-feed-4950-83ea-f16d75852276.png`
- iPhone 5（320px）模拟器：首页：`/var/folders/hm/zjbwc3yx0vl07qqxffxvpw140000gn/T/codex-clipboard-9f83eab7-6eae-4998-b2b9-a5f51290faad.png`

## 实际结果

1. 灵动岛机型：首页“搜索”仍与灵动岛发生纵向重叠；位置/天气栏也没有形成稳定的安全顶部区域。
2. 320px 宽度：位置/天气栏被网格列压缩为过窄的竖排/截断形态，首页顶部不满足可读性与对齐要求。
3. 下方截图未见 Home 指示条遮挡路线卡片，底部安全区暂未发现失败证据。

因此，自定义导航安全区整体不能标为 `Runtime verified`。

## 根因

当前实现只根据胶囊 `left` 计算右侧预留，未使用胶囊 `bottom` 计算顶部起点；`env(safe-area-inset-top)` 在当前自定义导航模拟器中不足以提供可靠的灵动岛纵向避让。

同时，顶部栏始终使用“位置/天气 + 搜索”的双列网格。当 320px 设备又预留胶囊右侧空间时，左列被压缩到不可用宽度。

## 待确认的最小修复方案

- 将导航计算升级为 `{ topInsetPx, rightInsetPx }`：顶部使用“胶囊底边 + 间隙”，右侧继续使用“窗口右边界到胶囊左边界 + 间隙”。
- 首页直接采用 `topInsetPx` 作为顶部起点，不再依赖 `env(safe-area-inset-top)` 推断灵动岛高度。
- 当窗口宽度不大于 360px 时，将顶部栏改为单列纵向布局，防止位置/天气与搜索互相挤压；仍保留两个入口和现有交互。
- 保留已经通过静态验证的底部安全区处理。

该方案不触碰 tabBar、页面模块顺序、旅行内容或视觉主题。需要用户确认后再改代码并重新进行两种尺寸复测。
