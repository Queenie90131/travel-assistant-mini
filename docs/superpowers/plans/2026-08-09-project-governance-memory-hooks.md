# Project Governance Memory and Hooks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add project-local `AGENTS.md` and `MEMORY.md` governance, a Git pre-commit validation hook, and before/after Git snapshots so future development follows the platform-first evidence rules and remains reversible.

**Architecture:** `AGENTS.md` remains the Codex-facing project contract and explicitly requires reading `MEMORY.md` at task start. `MEMORY.md` stores project-specific decisions, evidence levels, unknowns, and approved update rules. A small Node governance checker validates both files and the Git pre-commit hook invokes it; the hook does not claim to run inside every Codex turn.

**Tech Stack:** Markdown, Node.js ESM, Vitest, Git hooks via `core.hooksPath`.

## Global Constraints

- Do not alter existing product behavior or mini-program runtime code.
- Keep `Implemented`, `Static verified`, `Runtime verified`, and `User accepted` separate.
- The pre-change project snapshot is commit `d24f742`.
- Do not claim WeChat runtime verification from static checks.
- Do not modify global memory directly; project memory is `MEMORY.md` in this repository.

---

### Task 1: Add failing governance tests

**Files:**
- Create: `tests/unit/governance-check.test.ts`
- Test: `tests/unit/governance-check.test.ts`

**Interfaces:**
- Consumes: repository root, `tools/governance/check-governance.mjs`
- Produces: a failing test that requires the checker to validate governance files and staged evidence claims.

- [ ] **Step 1: Write the failing test**

The test invokes the checker against a temporary invalid governance fixture and asserts a non-zero exit code with a useful error. It also invokes the checker against the current project after the files exist and asserts exit code zero.

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm test -- tests/unit/governance-check.test.ts`

Expected: FAIL because `tools/governance/check-governance.mjs` and the project `MEMORY.md` do not yet exist.

### Task 2: Implement project memory and governance checker

**Files:**
- Create: `MEMORY.md`
- Create: `tools/governance/check-governance.mjs`

**Interfaces:**
- Consumes: `AGENTS.md`, `MEMORY.md`, optional `--staged` flag
- Produces: exit code `0` for valid governance, exit code `1` with actionable diagnostics for invalid governance.

- [ ] **Step 1: Add the project-local long-term memory file**

Include current stage, locked rules, evidence ledger, unknowns, decision history, and an approval-gated update protocol.

- [ ] **Step 2: Implement the minimal checker**

Require both files, required headings, explicit evidence levels, a reference from `AGENTS.md` to `MEMORY.md`, and reject unapproved status inflation such as `User accepted` without an evidence entry.

- [ ] **Step 3: Run the focused test and verify it passes**

Run: `npm test -- tests/unit/governance-check.test.ts`

Expected: PASS.

### Task 3: Add Git hook and Codex-facing invocation rules

**Files:**
- Create: `.githooks/pre-commit`
- Modify: `package.json`
- Modify: `AGENTS.md`
- Create: `docs/GOVERNANCE.md`

**Interfaces:**
- Consumes: `node tools/governance/check-governance.mjs --staged`
- Produces: a local Git pre-commit gate and documented setup command.

- [ ] **Step 1: Add the pre-commit hook**

The hook runs the governance checker and exits non-zero on failure. It does not run the complete mini-program build by default.

- [ ] **Step 2: Add setup and check scripts**

Add `governance:check` and `governance:install-hooks` scripts. The setup command configures `core.hooksPath=.githooks`.

- [ ] **Step 3: Update AGENTS.md**

Require reading `MEMORY.md` before implementation, define the project-memory update boundary, and explain that the Git hook validates commits rather than every Codex turn.

- [ ] **Step 4: Document the operating procedure**

Document baseline commit, post-change commit, rollback commands, hook installation, evidence statuses, and known limitations.

### Task 4: Verify, commit, and audit rollback points

**Files:**
- Modify: generated plan and governance files only.

- [ ] **Step 1: Run governance, typecheck, and focused/full tests**

Run: `npm run governance:check`, `npm run typecheck`, `npm test`.

- [ ] **Step 2: Test the hook failure path**

Temporarily validate an invalid staged governance fixture without changing tracked project content, then restore the valid state and run the hook successfully.

- [ ] **Step 3: Commit the modified state**

Run: `git add AGENTS.md MEMORY.md .githooks tools/governance package.json docs/GOVERNANCE.md docs/superpowers/plans/2026-08-09-project-governance-memory-hooks.md tests/unit/governance-check.test.ts && git commit -m "chore: add project governance memory hooks"`

- [ ] **Step 4: Verify both snapshots**

Run: `git log --oneline -3`, `git diff d24f742..HEAD --stat`, and `git status --short`.

Expected: the baseline commit remains reachable, the new commit contains only governance-related changes, and the working tree is clean except for intentionally ignored files.
