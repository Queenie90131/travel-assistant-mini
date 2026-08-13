# 项目治理与回滚说明

## 文件职责

- `AGENTS.md`：Codex 在本项目中的研发执行合同；任务开始时必须读取。
- `MEMORY.md`：本项目独立长期记忆，记录阶段、决策、证据、未知项和可复用经验。
- `tools/governance/check-governance.mjs`：验证两份治理文件的结构和证据状态。
- `tools/governance/start.mjs`：任务开场汇总当前阶段、未知项、停止条件和 Git 状态。
- `tools/governance/preflight.mjs`：对治理、微信运行环境或真实纵向切片做只读预检。
- `tools/governance/record.mjs`：向 `records/development-evidence.jsonl` 追加一条可追踪证据记录。
- `.githooks/pre-commit`：提交前调用治理检查。

## 研发阶段命令

每次研发任务开场和每个阶段切换时，由 Codex 显式执行以下命令：

```bash
npm run governance:start
npm run governance:preflight -- --stage governance
npm run governance:preflight -- --stage wechat-runtime
npm run governance:preflight -- --stage vertical-slice
```

预检会输出 `READY`、`BLOCKED` 或 `UNKNOWN`。这是“能否进入下一阶段”的判断；它不是 `Implemented`、`Static verified`、`Runtime verified`、`User accepted` 这五种交付证据状态。

阶段完成后，先把截图、日志或验证报告放入仓库，再记录事实。例如：

```bash
npm run governance:record -- \
  --stage governance \
  --status "Static verified" \
  --summary "治理脚本测试通过" \
  --evidence docs/governance/evidence/2026-08-13-governance-workflow-verification.md \
  --next "执行微信运行环境预检"
```

`Runtime verified` 额外强制填写 `--container` 和 `--operation-path`；`User accepted` 额外强制填写 `--accepted-by`、`--device` 和 `--conclusion`。记录命令只追加 JSONL，不会自动改写项目长期记忆；记录后必须由 Codex 同步更新 `MEMORY.md` 的证据账本。

这些是项目治理脚本，**不是** Codex 的原生 Hook。自动发生的只有 Git 提交时的 `pre-commit`；其余节点由 `AGENTS.md` 约束 Codex 显式执行并在对话中报告结果。

## 安装和运行 Hook

在项目根目录执行：

```bash
npm run governance:install-hooks
npm run governance:check
```

安装命令只设置当前仓库的 `core.hooksPath=.githooks`，不修改全局 Git 配置。提交时 Hook 会自动执行：

```bash
node tools/governance/check-governance.mjs --root . --staged
```

如果新增 `Runtime verified` 或 `User accepted` 声明，必须同时更新 `MEMORY.md` 的证据账本，否则提交会被阻止。

## Git 回滚点

本次治理改造前的基线提交：

```text
d24f742 chore: snapshot project before memory governance
```

回看基线：

```bash
git show --stat d24f742
```

回滚前先确认工作树，再由用户明确选择回滚方式。不要使用不可恢复的强制覆盖命令。

## 证据边界

治理检查只证明治理文件存在、结构正确、证据状态格式受约束；它不证明微信开发者工具、模拟器、真机或用户验收已经通过。真实客户端结果仍必须依照 `AGENTS.md` 的状态分级和验收包记录。
