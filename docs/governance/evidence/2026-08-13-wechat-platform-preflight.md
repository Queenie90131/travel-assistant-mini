# 2026-08-13 微信小程序平台预检

## 命令与目标

执行命令：

```text
npm run governance:start -- --json
npm run governance:preflight -- --stage wechat-runtime --json
```

目标是确认真实微信运行时的最低前提；不把构建产物、模拟库或静态测试当作微信开发者工具/模拟器/真机证据。

## 已确认的静态事实

| 检查项 | 结果 |
|---|---|
| Git 治理 Hook | `core.hooksPath=.githooks`，且 Hook 文件存在。 |
| 小程序配置 | `project.config.json` 可解析。 |
| 构建根目录 | `miniprogramRoot=dist/miniprogram/`，构建后 `app.json` 存在。 |
| 页面入口 | 发现 onboarding、welcome、home、trip、map、detail、search、library 共 8 个页面。 |
| AppID | `touristappid`；不能证明开发者登录、预览或真机调试权限。 |

## 阻塞与未知

预检决定：`BLOCKED`。

1. 项目声明 Node 为 `>=24 <25`，当前默认 Node 为 `v22.23.0`，不符合声明；已发现的 Homebrew Node 为 `v26.6.0`，也不符合声明。
2. 未发现微信开发者工具：已检查 `/Applications/wechatwebdevtools.app`、`/Applications/微信开发者工具.app` 和 Spotlight bundle 查询，均未找到可用应用。
3. AppID 当前为 `touristappid`，开发者身份、可导入条件、预览和真机条件均为 `unknown`。

随后执行 `npm run governance:preflight -- --stage vertical-slice --json`。该 P0 入口预检同样为 `BLOCKED`，并额外确认：不存在 `wechat-runtime` 的 `Runtime verified` 记录。因此没有开始 Onboarding → Welcome → Home → Detail → Back 的真实纵向切片，也没有生成任何模拟器截图、控制台日志或用户验收结论。

## 运行时状态

| 项目 | 状态 | 说明 |
|---|---|---|
| 微信开发者工具启动 | `unknown` | 工具未发现，未执行启动或项目导入。 |
| 微信模拟器首屏 | `unknown` | 没有目标容器，未生成截图或控制台日志。 |
| P0 纵向切片 | `unknown` | 不允许开始；缺少合规 Node 与微信开发者工具。 |
| 真机预览和用户验收 | `unknown` | 需要可用 AppID、登录身份和用户指定设备。 |

## 最小解除动作

1. 提供或安装 Node 24.x，并用该版本重跑治理预检、类型检查、测试和构建。
2. 安装并启动官方微信开发者工具；导入本项目的构建产物根目录 `dist/miniprogram/`。
3. 确认使用 `touristappid` 的本地模拟能力，或提供具备预览/真机调试权限的 AppID 与账号条件。
4. 完成后重新运行本预检；只有预检没有阻塞，才能进入固定 P0 路径的真实模拟器验证。

## 2026-08-13 后续观察（替代“工具未发现”的当前结论）

用户随后安装了微信开发者工具。已通过本机 GUI 实际启动 `微信开发者工具 Stable v2.01.2510290`，其 bundle 为 `com.tencent.webplusdevtools`。旧版预检仅识别 `com.tencent.wechatdevtools`，因此对当前版本出现“未发现”的假阳性；修复后，在明确传入已观察 bundle 时，预检结果为 `UNKNOWN`，而不是 `BLOCKED`。

Node 24.19.0 也已安装并通过完整静态验证。当前剩余条件是项目根目录导入、模拟器首屏和 P0 路径实测；详细证据见 `2026-08-13-runtime-environment-recovery.md`。历史上的“当时未发现”结论保留为当时检查结果，不改写为运行时通过。
