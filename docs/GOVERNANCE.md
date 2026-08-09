# 项目治理与回滚说明

## 文件职责

- `AGENTS.md`：Codex 在本项目中的研发执行合同；任务开始时必须读取。
- `MEMORY.md`：本项目独立长期记忆，记录阶段、决策、证据、未知项和可复用经验。
- `tools/governance/check-governance.mjs`：验证两份治理文件的结构和证据状态。
- `.githooks/pre-commit`：提交前调用治理检查。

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
