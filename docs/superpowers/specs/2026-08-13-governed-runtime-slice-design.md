# 旅行助手：治理驱动的真实运行时纵向切片设计

**日期：** 2026-08-13  
**状态：** 待用户审阅  
**目标平台：** 微信原生小程序  
**目标运行容器：** 微信开发者工具模拟器，随后是 iPhone 微信真机

## 1. 结论

下一阶段只推进三件事，并严格串行：

1. 把任务开始、阶段开始和阶段结束的治理规则实现为项目脚本；
2. 用脚本和人工检查完成微信平台预检；
3. 运行并验收一条最小 P0 纵向切片。

真实运行容器没有建立之前，不扩展主题、内容治理、多包、音频、PDF 或发布功能。静态测试继续保留，但不再称为运行时 E2E。

## 2. 当前证据

### 已确认

- 项目存在 `AGENTS.md` 和项目级 `MEMORY.md`。
- Git `pre-commit` 已通过 `.githooks/pre-commit` 调用治理检查。
- `project.config.json` 的 `miniprogramRoot` 是 `dist/miniprogram/`。
- `project.config.json` 当前使用 `touristappid`，不能据此证明正式 AppID 可用。
- 源码已经存在 onboarding、welcome、home、detail 等页面及静态测试。

### 当前未知或阻塞

- 2026-08-13 在 `/Applications` 标准位置和 Spotlight 中均未找到微信开发者工具。
- 开发者工具 CLI、登录状态、模拟器启动、AppID、真机预览均为 `unknown`。
- 当前所谓 `tests/e2e` 使用 Fixture 和源码检查，不是微信目标运行时 E2E。

## 3. 方案比较

### 方案 A：项目治理脚本 + Git Hook + 真实运行时证据（采用）

- `AGENTS.md` 约束 Codex 任务行为；
- `governance:start`、`governance:preflight`、`governance:record` 提供可重复的项目命令；
- `pre-commit` 做提交前最终检查；
- 微信开发者工具和真机提供运行时证据。

优点：边界清楚、可测试、只影响当前项目、可以逐步强化。缺点：前三个脚本需要 Codex按规则调用，不是 Codex 原生生命周期 Hook。

### 方案 B：只依赖 `AGENTS.md` 和人工提醒（不采用）

优点：实现成本最低。缺点：不能生成结构化证据，也不能可靠发现遗漏，已经不足以满足本次事故后的治理目标。

### 方案 C：创建全局或伪造的 Codex 生命周期 Hook（不采用）

优点：如果平台原生支持并正确配置，可提高自动化程度。缺点：当前没有确认可用的项目级 Codex `SessionStart/PreToolUse/SessionEnd` 接口；全局 Hook 还会影响其他项目。未验证前不得声称它已经生效。

## 4. 总体架构

```text
任务开始
  → governance:start（只读任务简报）
  → governance:preflight --stage <阶段>（阶段闸门）
  → 最小范围实现与验证
  → governance:record（追加阶段证据）
  → 更新 MEMORY.md 当前状态
  → git commit
  → pre-commit（最终结构与证据检查）
```

治理脚本不自动修改产品代码，也不把静态检查升级为运行时证据。

## 5. 阶段一：项目治理脚本

### 5.1 `governance:start`

命令：

```bash
npm run governance:start
```

行为：

- 读取 `AGENTS.md`、`MEMORY.md`、Git 分支和工作树状态；
- 输出当前阶段、主交付、总体状态、未知项和停止条件；
- 如果治理文件缺失或结构非法，返回非零退出码；
- 不写文件。

### 5.2 `governance:preflight`

命令示例：

```bash
npm run governance:preflight -- --stage wechat-runtime
npm run governance:preflight -- --stage vertical-slice
```

支持的阶段固定为：

- `governance`
- `wechat-runtime`
- `vertical-slice`

检查项：

- 治理文件与 Git Hook；
- Node 版本、依赖、构建入口；
- 微信开发者工具应用和 CLI；
- `project.config.json`、`miniprogramRoot`、AppID 类型；
- 目标阶段所需的上游证据是否存在。

返回结果：

- `READY`：允许进入该阶段；
- `BLOCKED`：必须先解决阻塞，不允许扩展产品范围；
- `UNKNOWN`：缺少人工或真实客户端证据。

脚本输出人类可读摘要，并支持 `--json` 输出，便于测试和记录。

### 5.3 `governance:record`

命令示例：

```bash
npm run governance:record -- \
  --stage wechat-runtime \
  --status unknown \
  --summary "未找到微信开发者工具" \
  --evidence docs/governance/evidence/2026-08-13-wechat-platform-preflight.md \
  --next "安装并启动官方微信开发者工具"
```

行为：

- 只接受五种状态：`Implemented`、`Static verified`、`Runtime verified`、`User accepted`、`unknown`；
- 要求证据路径真实存在；
- 向 `records/development-evidence.jsonl` 追加一条可解析记录，不覆盖历史；
- `Runtime verified` 必须包含目标容器和操作路径；
- `User accepted` 必须包含验收人、设备和结论；
- 记录完成后由 Codex同步更新 `MEMORY.md` 的当前状态和证据账本；稳定规则仍需用户批准。

## 6. 阶段二：微信平台预检

平台预检不修改产品代码，输出：

```text
docs/governance/evidence/YYYY-MM-DD-wechat-platform-preflight.md
```

报告必须包含：

- 微信开发者工具是否安装及实际路径；
- CLI 是否可调用、版本和登录/授权边界；
- Node、构建、`dist/miniprogram` 和页面清单；
- AppID 是正式、测试还是游客；
- 模拟器是否成功打开工程；
- 首个页面是否渲染；
- 当前阻塞、人工操作和下一步。

当前预期结果是 `BLOCKED`：本机未发现微信开发者工具，且配置使用 `touristappid`。解决阻塞前，可以完成治理脚本和预检报告，但不能声称小程序已运行。

## 7. 阶段三：P0 真实纵向切片

只有 `wechat-runtime` 预检达到 `READY` 后才进入。

唯一目标路径：

```text
Onboarding 输入姓名
→ Welcome 跳过或自动进入
→ D1 Home
→ 切换到时间轴
→ 打开一个地点 Detail
→ 返回 Home
→ D1 和时间轴状态可恢复
```

### 验收包

- 目标容器：微信开发者工具模拟器；
- 构建 Commit；
- 320、375、430 三种宽度截图；
- 每一步操作、预期结果和实际结果；
- 控制台错误和失败记录；
- 返回后的页面、D1、视角状态；
- 证据文件路径；
- `Runtime verified` 或 `unknown/BLOCKED` 结论。

### 允许修改

- 为跑通上述路径必需的应用壳、页面导航、安全区和状态恢复；
- 与该路径直接相关的测试和验收文档。

### 禁止扩展

- D2/D3 完整体验；
- 新主题和动画；
- 音频、PDF、发布、多包和内容治理；
- 与 P0 路径无关的重构。

## 8. 错误处理和停止条件

- 缺少开发者工具：记录 `BLOCKED`，请求安装官方工具，不改产品功能。
- 需要登录、扫码、AppID 或系统权限：在动作发生前交给用户确认或操作。
- 模拟器打不开：首页源码仍只算 `Implemented/Static verified`。
- 页面崩溃、导航失败、安全区冲突或返回状态丢失：停止扩展，先修复该 P0 问题。
- 没有截图和点击证据：不得标记 `Runtime verified`。

## 9. 测试策略

### 治理脚本

- Vitest 先写失败测试，再实现；
- 覆盖缺文件、非法阶段、非法状态、证据文件不存在和证据不足；
- JSONL 必须逐行可解析且记录 ID 唯一。

### 微信小程序

- 现有 Fixture 测试重命名或明确标注为静态/领域测试；
- 真实开发者工具流程才命名 `runtime-e2e`；
- 截图基线来自真实模拟器，不从 WXML 字符串推断视觉结果。

## 10. Git 与回滚

按阶段提交：

1. 设计规格；
2. 三个治理脚本及测试；
3. 平台预检报告；
4. P0 纵向切片修复及运行时证据。

每个提交只包含本阶段相关文件。现有回滚点 `d24f742` 和 `7344a17` 保留不动。

## 11. 完成标准

- 阶段一：三个脚本有 RED→GREEN 证据，全量静态检查通过，提交成功；
- 阶段二：平台预检报告和 JSONL 记录存在，结论不夸大；
- 阶段三：真实微信容器中完成指定操作链并保存截图/日志；
- 最终用户验收仍需用户在指定设备和流程中确认。
