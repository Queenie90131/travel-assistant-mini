# 2026-08-13 治理工作流静态验证

## 本阶段范围

- 新增显式命令：`governance:start`、`governance:preflight`、`governance:record`。
- 新增命令级测试，覆盖任务开场摘要、微信工具缺失阻塞、证据路径边界、运行时字段和用户验收字段。
- 未修改任何小程序页面、交互或内容。

## 已执行的证据命令

```text
npm test -- --run tests/unit/governance-workflow.test.ts tests/unit/governance-check.test.ts
npm run governance:check
npm run typecheck
npm test
npm run build
```

结果：命令级测试 10 项通过；全量测试 33 个文件、113 项通过；类型检查通过；构建通过。构建产物包含 124 个文件，总大小 323170 bytes，首屏资源 17367 bytes。

## 治理预检结论

`npm run governance:preflight -- --stage governance --json` 的结论为 `BLOCKED`，原因如下：

```text
项目声明 Node: >=24 <25
当前默认 Node: v22.23.0 (/Users/queenie/.local/bin/node)
已发现 Homebrew Node: v26.6.0 (/opt/homebrew/bin/node)
常见 Node 24 路径：未发现
```

因此，本文件只证明治理命令的源码、测试和构建在当前 Node 22 环境中完成了静态验证；不证明开发环境符合项目的 Node 声明，更不证明微信小程序在目标运行时可用。

## 状态与下一步

| 项目 | 状态 | 结论 |
|---|---|---|
| 三个治理命令 | `Implemented` | 已加入项目命令与研发合同。 |
| 治理命令测试与构建 | `Static verified` | 已在当前 Node 22.23.0 下通过；该版本不符合项目声明。 |
| 开发环境合规 | `unknown` | 需要提供或安装 Node 24.x，并以该版本重跑检查。 |
| 微信真实运行时 | `unknown` | 尚未进入本阶段。 |

最小解除动作：提供一个可执行的 Node 24.x 运行时，随后用该运行时重跑 `npm run governance:preflight -- --stage governance`、类型检查、测试和构建。只有预检变为 `READY`，才进入微信平台预检。
