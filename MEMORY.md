# 项目长期记忆

适用范围：本项目的微信小程序、真实客户端研发、内容包和交付流程。

这是一份项目级长期记忆，不替代 `AGENTS.md`。`AGENTS.md` 是 Codex 在本项目中的执行合同；本文件记录阶段状态、事实、决策、未知项和可复用经验。

## 当前阶段

- 阶段结果：P0 真实纵向切片已在微信开发者工具模拟器完成；进入安全区/胶囊多尺寸最小实验。
- 当前主交付：iPhone 灵动岛机型与 320px 宽度下的自定义导航、安全区和关键首屏布局。
- 当前总体状态：P0 为 `Runtime verified`；项目整体、真机和用户验收仍为 `unknown`。
- 当前运行时：Node 24.19.0 已可用且符合 `>=24 <25`；P0 已实际完成入口 → D1 首页 → 时间轴 → 一个详情 → 返回/恢复。真机和正式 AppID 条件仍需确认。
- 当前范围纪律：在安全区最小实验完成前，冻结 tabBar、主题、内容治理、多包和发布重构。

## 长期研发规则

1. 平台预检先于实现；未确认真实运行容器时，只能称为“源码候选”。
2. 先完成真实纵向切片，再扩展应用壳、内容、离线能力、主题和发布。
3. `Implemented`、`Static verified`、`Runtime verified`、`User accepted` 分开记录。
4. 构建、Fixture、字符串存在检查和静态扫描不能替代目标运行时或真机证据。
5. 涉及安全区、胶囊、原生控件、导航、滚动、页面栈、地图、剪贴板、音频或权限时，先做最小运行实验。
6. 需求必须形成“需求 → 页面/组件 → 数据 → 交互 → 测试 → 截图/日志 → 验收”的证据链。
7. 出现 P0 运行时问题时，停止新增功能并回到应用壳和纵向切片。

## 证据账本

| 事项 | 状态 | 证据或说明 |
|---|---|---|
| 项目级 `AGENTS.md` | `Implemented` | 当前仓库文件 |
| 项目级 `MEMORY.md` | `Implemented` | 当前仓库文件 |
| 显式治理命令 | `Implemented` | `governance:start`、`governance:preflight`、`governance:record` 已加入 `package.json` 和研发合同 |
| 治理命令静态验证 | `Static verified` | `docs/governance/evidence/2026-08-13-governance-workflow-verification.md`；证据记录 `27077b8e-c564-4be0-bb3a-a4c8e3cbd93f`；当前 Node 22.23.0 不符合项目声明 |
| Node 24.x 开发环境 | `Static verified` | Homebrew `node@24` 24.19.0 已安装；以该版本运行治理检查、114 项测试、类型检查和构建通过 |
| 微信开发者工具可启动 | `Runtime verified` | Stable v2.01.2510290、bundle `com.tencent.webplusdevtools`；项目根目录已导入并启动 iPhone 15 Pro Max（iOS 16）模拟器 |
| 微信平台预检 | `Runtime verified` | `docs/governance/evidence/2026-08-13-wechat-runtime-home-observation.md`；开发者工具已加载项目，调试 AppID 为本机调试分配值，真机/预览资格仍未知 |
| 微信真实运行时 | `Runtime verified` | 引导页、D1 地图默认视图及地图→时间轴切换已经在模拟器渲染；Console 未见 JavaScript Error；已修复的组件 WXSS 警告见下一行，`WAWorker.js` 工具侧警告仍未归因 |
| 提醒卡片 WXSS 兼容性 | `Runtime verified` | `docs/governance/evidence/2026-08-13-reminder-panel-wxss-runtime-repair.md`；禁止的组件标签选择器已改为类选择器，重新编译后未再出现该项目警告 |
| 连字符自定义事件监听 | `Runtime verified` | `docs/governance/evidence/2026-08-13-hyphenated-event-binding-repair.md`、`docs/governance/evidence/2026-08-13-p0-vertical-slice-runtime.md`；详情链路已在模拟器复测，其他同类入口仍需分别验证 |
| P0 纵向切片 | `Runtime verified` | `docs/governance/evidence/2026-08-13-p0-vertical-slice-runtime.md`；用户在模拟器完成入口→时间轴→详情→原生返回，时间轴状态保留 |
| 自定义导航安全区 | `unknown` | 静态证据见 `docs/governance/evidence/2026-08-13-custom-navigation-safe-area-static.md`；灵动岛与 320px 复测失败见 `docs/governance/evidence/2026-08-13-custom-navigation-safe-area-runtime-failure.md`，待顶部边界与窄屏布局修复 |
| 用户验收 | `unknown` | 尚未由用户在指定设备和流程中确认 |

## 未知与阻塞

- 是否具备真机预览、发布所需的正式 AppID、账号和权限条件：`unknown`。
- 安全区、胶囊、原生控件、地图、音频、剪贴板和离线行为：必须通过最小实验确认。
- 任何时间敏感的旅行内容、交通、天气、营业时间和预约信息：发布或预订前必须重新核验。

## 决策历史

### 2026-08-09：建立项目级治理和回滚机制

- 在新增治理文件前建立 Git 基线提交：`d24f742`。
- 项目级长期记忆独立保存在本仓库 `MEMORY.md`，不依赖全局记忆文件。
- Git `pre-commit` Hook 只负责验证治理文件和证据状态；它不冒充 Codex 每一轮的内部 Hook。
- Codex 的任务级约束通过 `AGENTS.md` 要求任务开始时读取本文件。

### 2026-08-13：把阶段治理从提交时检查补足为显式命令

- 新增 `governance:start`（任务开场）、`governance:preflight`（阶段预检）和 `governance:record`（追加 JSONL 证据）。它们是项目脚本，不冒充 Codex 原生 Hook。
- `Runtime verified` 必须附目标容器和操作路径；`User accepted` 必须附验收人、设备和结论。记录脚本只追加证据，长期记忆由 Codex 显式同步。
- 静态验证在 Node 22.23.0 下通过，但预检发现它不符合项目声明 `>=24 <25`；未解决前不得进入微信运行时或 P0 纵向切片。
- 微信平台预检已确认构建入口和 8 个页面清单存在，但未发现微信开发者工具，且 `touristappid` 不足以证明开发者登录、预览或真机调试条件；P0 真实纵向切片保持 `unknown`。

### 2026-08-13：恢复合规 Node 环境并观察到新版开发者工具

- 经用户授权安装 Homebrew `node@24` 24.19.0；以该版本运行治理检查、114 项测试、类型检查和构建均通过。
- 微信开发者工具 Stable v2.01.2510290 已通过 GUI 实际启动，bundle 为 `com.tencent.webplusdevtools`。原预检遗漏该新版 bundle，已修复为同时识别新旧标识；系统索引没有返回安装路径时，显式 bundle 观察会被标为人工/GU I 观察，不能冒充自动发现。
- 首次错误选择 `dist/miniprogram/` 后在创建项目前已取消；真实导入必须选择包含 `project.config.json` 的项目根目录 `/Users/queenie/Documents/旅行助手`。项目未导入前不产生 `Runtime verified` 结论。

### 2026-08-13：真实模拟器完成引导页与 D1 首页渲染

- 项目根目录已导入微信开发者工具 Stable v2.01.2510290，并在 iPhone 15 Pro Max（iOS 16）模拟器实际渲染 `pages/onboarding/index` 与 `pages/home/index` 的 D1 地图默认视图；调试器显示 `Errors: 0`。
- 本机调试使用开发者工具分配的 `wx1cc707441038963a`；这不等于真机预览、发布或正式 AppID 资格已通过。
- 运行时发现 `src/miniprogram/components/reminder-panel/index.wxss:8` 的标签选择器警告；在得到评审结论前不得把修复混入新增功能。`WAWorker.js` 的 `reportRealtimeAction` 警告尚未定位到项目源码，暂不归因。
- 自动化控制无法稳定命中前景模拟器，时间轴→详情→返回恢复仍是 `unknown`；不得把首页渲染升级成完整 P0 通过。

### 2026-08-13：修复并验证地图到时间轴切换

- 用户报告“时间轴”点击无响应；临时诊断确认子组件收到点击并发出 `select-view`，但首页没有收到事件。
- 根因是带连字符自定义事件使用 `bindselect-view` 监听。改为显式 `bind:select-view` 后，真实模拟器显示时间轴激活、“今天怎么走”及 5 条行程条目，地图→时间轴切换为 `Runtime verified`。
- 修复增加静态回归测试，且临时诊断日志已删除。完整 P0 仍需详情打开与返回恢复的真实运行时证据。

### 2026-08-13：修复提醒卡片组件 WXSS 选择器警告

- 根因是组件样式使用 `.note-actions button` 标签组合选择器；微信组件 WXSS 不允许标签选择器。
- 改为显式 `.note-action` 类，并增加静态回归断言。类型检查、116 项测试、构建均通过；在 iPhone 15 Pro Max 模拟器重新编译后，Console 为 `Errors: 0` 且未复现该项目选择器警告。
- 自动化控制在点击时间轴首项时失去窗口，详情与返回恢复仍是 `unknown`，不得据此将 P0 升级为通过。

### 2026-08-13：修复连字符自定义事件监听并审计历史验收档案

- 用户复测确认时间轴条目有点击响应但不跳转。根因是 `open-node` 及同类自定义事件仍使用 `bind事件名`，而不是微信要求的 `bind:事件名`。
- 详情、地图、定位/天气、备注共 7 处监听已统一修复；新增全项目 WXML 禁止旧写法的静态合同。构建快照、WXML 静态合同和内存夹具流程也已从 `tests/e2e/` 重分类，避免静态或夹具证据被描述成真实 e2e。
- 已审计用户保存的 2026-08-06 验收档案。它的灵动岛/胶囊、一级导航、提醒结构、PDF 对齐和三日页问题不与本轮冲突，但属于单独的产品/视觉重构；且档案目标是东京镰仓三日 C1，当前模拟器仍为 mock 两日 wireframe。事件修复目前仅为 `Static verified`，P0 仍须真实详情与返回复测。

### 2026-08-13：P0 真实纵向切片通过模拟器复测

- 用户提供 14:11 的“地点详情”截图和 14:12 的返回首页截图。详情页显示原生返回入口及详情内容；返回后首页仍显示时间轴激活和 5 条条目。
- 入口 → D1 首页 → 时间轴 → 详情 → 原生返回/状态恢复为 `Runtime verified`。这不代表真机、正式 AppID、全量内容包或用户最终验收通过。
- 下一阶段是灵动岛/胶囊和 320px 的最小运行实验；未经用户确认，不把 tabBar、线框/PDF 内容或视觉体系重构混入该阶段。

### 2026-08-13：实施自定义导航安全区最小方案，等待多尺寸复测

- 首页使用 `wx.getMenuButtonBoundingClientRect()` 计算胶囊左侧可用宽度，并以动态右内边距让顶部内容避开胶囊；首页、引导页和欢迎页补齐顶部/底部安全区。
- 方案保留现有自定义导航和搜索入口，不把 tabBar、线框/PDF 内容或提醒结构重构混入安全区修复。
- 单元测试、首页静态合同、类型检查和构建通过；灵动岛机型与 320px 宽度截图未取得，因此状态保持 `Static verified`。

### 2026-08-13：自定义导航安全区运行时复测失败

- 用户截图确认 iPhone 灵动岛机型的搜索仍与灵动岛纵向重叠；iPhone 5（320px）的位置/天气栏被双列网格压缩为不可读形态。底部未观察到 Home 指示条遮挡。
- 根因是当前计算只预留胶囊右侧，未以胶囊底边作为顶部起点；窄屏仍强制双列顶部布局。
- 安全区状态降为 `unknown`。待用户确认后，实施“顶部/右侧双向胶囊边界 + 320px 单列顶部栏”的最小修复，不能把静态通过包装成运行时通过。

## 记忆更新协议

- 只记录已确认事实、明确决策、证据状态、未知项和可复用失败经验。
- 事实、推断和未知必须分开；缺少记录不能推断为没有行动。
- 不覆盖历史决定；修正通过追加新的带日期条目完成。
- 未经用户批准，不把候选经验写入稳定规则。
- 修改本文件后，必须运行 `npm run governance:check`，并由 Git Hook 在提交前再次验证。
- 本文件只描述项目约束和证据，不把静态检查包装成运行时验收。
