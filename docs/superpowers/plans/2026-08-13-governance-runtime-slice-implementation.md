# 治理命令与真实运行时 P0 切片实施计划

> **执行方式：** 已获得用户对设计规格的确认。本计划在当前 `codex/miniapp-prototype` 分支内顺序执行；不新增小程序功能，直至目标运行时的 P0 纵向切片建立。

**目标：** 将项目治理从“只在 Git 提交时检查”补足为三个可显式执行的阶段命令，并用它们建立微信小程序运行环境的真实证据链。

**架构：** 保留现有 `pre-commit` 的最小职责。新增三个 Node ESM CLI：任务开场只读汇总、阶段预检只读判定、阶段记录追加 JSONL。它们不是 Codex 原生 Hook；`AGENTS.md` 规定 Codex 在相应时点显式调用。所有运行时状态只来自目标容器的记录和证据文件。

---

## 阶段 1：治理命令与可验证记录

**文件：**
- 新建：`tools/governance/workflow.mjs`
- 新建：`tools/governance/start.mjs`
- 新建：`tools/governance/preflight.mjs`
- 新建：`tools/governance/record.mjs`
- 新建：`tests/unit/governance-workflow.test.ts`
- 修改：`package.json`
- 修改：`AGENTS.md`
- 修改：`MEMORY.md`
- 修改：`docs/GOVERNANCE.md`
- 新建：`docs/governance/evidence/2026-08-13-governance-workflow-verification.md`
- 新建：`records/development-evidence.jsonl`

1. 先写 Vitest：在临时 Git 仓库中调用各 CLI，断言 `start` 输出分支/未知项，`preflight` 对缺少微信开发者工具给出 `BLOCKED`，`record` 只能追加合法 JSONL；再断言运行时与用户验收状态分别强制其额外字段。
2. 在 `workflow.mjs` 集中定义五种证据状态、CLI 参数解析、治理文件验证、Git 状态读取、证据路径边界检查和 JSONL 的逐行/唯一 ID 校验，避免三个 CLI 的规则漂移。
3. `start.mjs` 必须先验证治理文件，再输出当前阶段、主交付、总体状态、未知项、停止条件和 Git 工作树状态；支持 `--json`。
4. `preflight.mjs` 只接受 `governance`、`wechat-runtime`、`vertical-slice` 三个阶段。它检查治理文件、Hook、Node/依赖、构建产物入口、`project.config.json`、小程序页面清单、已知微信开发者工具路径与上游记录，并输出 `READY`、`BLOCKED` 或 `UNKNOWN` 与明确原因；支持 `--json`。
5. `record.mjs` 仅追加 `records/development-evidence.jsonl`，记录阶段、五种状态之一、摘要、仓库内证据路径、下一步和时间戳。`Runtime verified` 必须有目标容器与操作路径；`User accepted` 必须有验收人、设备和结论。记录后由 Codex 显式同步 `MEMORY.md`，不隐式写入长期规则。
6. 在 `package.json` 添加 `governance:start`、`governance:preflight`、`governance:record`。在 `AGENTS.md` 和治理文档写明它们是显式命令，不是原生生命周期 Hook。
7. 运行新增测试、现有治理检查、类型检查和全量测试；写出验证报告，使用 `governance:record` 记录本阶段的 `Static verified` 证据，并同步项目记忆。提交为独立 Git 回滚点。

## 阶段 2：微信小程序平台预检

**文件：**
- 新建：`docs/governance/evidence/2026-08-13-wechat-platform-preflight.md`
- 修改：`MEMORY.md`
- 修改：`records/development-evidence.jsonl`

1. 执行 `npm run governance:start` 和 `npm run governance:preflight -- --stage wechat-runtime`，不把构建产物或模拟库当作真实运行时。
2. 记录微信开发者工具是否安装、是否可启动、CLI/版本（若可取）、登录/AppID/预览条件、`miniprogramRoot`、页面入口和首屏条件。
3. 若缺少开发者工具、有效 AppID 或运行日志/截图，结论写为预检 `BLOCKED`，证据状态为 `unknown`，并列出最小解除动作；绝不写成运行通过。
4. 用 `governance:record` 追加阶段记录，更新 `MEMORY.md` 的账本、未知项和日期化决策历史，完成后单独提交。

## 阶段 3：真实 P0 纵向切片

**前置：** 阶段 2 只有在微信开发者工具可启动、目标项目可导入、开发者身份/AppID 条件明确后才继续。否则停止在此处，请用户提供或安装所需运行环境。

**固定验收路径：**
`Onboarding 输入姓名 → Welcome 跳过或自动进入 → D1 Home → 切换时间轴 → 打开一个 Detail → 返回 Home → D1 与时间轴状态保留`

1. 在微信开发者工具运行构建产物，记录实际项目导入方式、容器、模拟器尺寸、控制台结果和任何原生平台错误。
2. 对 320、375、430 宽度完成上述路径，保存入口、时间轴、详情和返回后的截图；同时检查正常、空和失败状态。
3. 若发现页面打不开、安全区/胶囊冲突、一级导航缺失、结构偏离线框或 P0 无证据，冻结功能新增，只修复该纵向切片问题并重新验证。
4. 创建 P0 验收包：操作步骤、期望/实际、截图/日志位置、失败项、未验证项和下一步；仅在真实目标容器成功时用 `Runtime verified` 记录。用户亲自验收后才追加 `User accepted`。

## 每阶段验证与提交

每个阶段结束必须依次执行：相关单元测试 → `npm run governance:check` → `npm run typecheck` → `npm test`（及与阶段相关的构建/运行验证）→ `governance:record` → 更新 `MEMORY.md`。Git `pre-commit` 仍是最后的自动拦截，不能替代这些显式阶段动作。
