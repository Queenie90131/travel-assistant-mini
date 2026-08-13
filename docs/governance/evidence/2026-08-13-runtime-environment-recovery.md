# 2026-08-13 运行环境恢复与开发者工具观察

## 已确认事实

| 项目 | 结果 | 证据边界 |
|---|---|---|
| Node 运行时 | 已安装 Homebrew `node@24`，版本 `v24.19.0`。 | 项目命令以 `PATH=/opt/homebrew/opt/node@24/bin:$PATH` 执行；未修改用户的默认 Node 22 路径。 |
| 静态验证 | `npm run governance:check`、`npm run check` 通过；114 项测试、类型检查和构建通过。 | `Static verified`，不是微信运行时结果。 |
| 微信开发者工具 | 已通过本机 GUI 实际启动：`微信开发者工具 Stable v2.01.2510290`，bundle 为 `com.tencent.webplusdevtools`。 | 工具可启动已观察到；安装路径未被 Spotlight/标准目录自动索引。 |
| 项目导入 | 未完成。 | 首次错误选择 `dist/miniprogram/` 后，在“创建项目”前已取消；正确项目根目录仍待导入。 |

## 治理脚本修复

旧预检仅查询 `com.tencent.wechatdevtools`，无法识别当前运行的 `com.tencent.webplusdevtools`。现在同时查询两个已知 bundle 标识；若 GUI 已观察到运行但系统索引未返回路径，可显式传入：

```bash
PATH="/opt/homebrew/opt/node@24/bin:$PATH" \
npm run governance:preflight -- --stage wechat-runtime \
  --developer-tools-bundle-id com.tencent.webplusdevtools
```

该参数的输出会标注 `observationSource: explicit CLI observation`，不把人工/GU I 观察伪装成文件系统自动发现。

## 当前结论

微信平台预检现在为 `UNKNOWN`，没有环境阻塞，但仍缺少：

1. 从微信开发者工具导入项目根目录 `/Users/queenie/Documents/旅行助手`（不能选 `dist/miniprogram/`）。
2. 导入后确认 `touristappid` 是否可用于本地模拟；预览/真机仍需有效 AppID 和登录条件。
3. 模拟器首屏、控制台与 P0 流程的真实截图/日志。

因此，P0 纵向切片仍是 `unknown`，不得标为 `Runtime verified`。
