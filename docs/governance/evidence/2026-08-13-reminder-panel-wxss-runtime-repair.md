# 提醒卡片组件 WXSS 兼容性修复证据（2026-08-13）

## 缺陷与根因

微信开发者工具 Console 在首页运行时提示：

```text
Some selectors are not allowed in component wxss ...
./components/reminder-panel/index.wxss:8:15
```

根因是 `reminder-panel` 组件使用了 `.note-actions button`。微信小程序组件 WXSS 不允许标签选择器；这是平台样式约束，不可按普通 HTML/CSS 经验处理。

## 修复

- 为两个备注操作按钮增加 `note-action` 类。
- 将组件样式从 `.note-actions button` 改为 `.note-action`。
- 新增静态回归断言：操作按钮必须有该类，WXSS 不得再含禁止的标签组合选择器。

该改动不改变按钮的文字、交互事件或视觉样式。

## 验证

- `npm run check`：类型检查、34 个测试文件/116 项测试、构建与包体检查全部通过。
- 目标容器：微信开发者工具 Stable v2.01.2510290；iPhone 15 Pro Max 模拟器（iOS 16）。
- 操作路径：在模拟器显示 D1 时间轴后，点击开发者工具“编译”，重新加载当前构建产物。
- 重新编译后的 Console 为 `Errors: 0`，并且清空后的本次输出没有再次出现 `reminder-panel/index.wxss:8:15` 选择器警告。

因此，该 WXSS 兼容性修复为 `Runtime verified`。

## 边界与下一步

- `WAWorker.js` 的 `reportRealtimeAction:fail not support` 是开发者工具侧警告，尚未找到项目源码调用点，不能归因于本修复。
- P0 仍为 `unknown`：自动化桌面窗口在点击“示例酒店”时两次中断，尚未取得详情打开和返回恢复的运行时证据。
