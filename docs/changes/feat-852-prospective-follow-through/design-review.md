# 前瞻跟进设计审查

## Round 1

- **reviewer** `design_review`（独立 Gate 2 审查）
- **target** `codex-dev`，基线 `99266df4c`，本单元 `spec.md` 与初版 `design.md`
- **review_mode** `full`
- **mode_reason** 首轮核对前瞻意图、唤醒证据、权限边界与 M1 验证范围。
- **started_at** `2026-12-02T23:10:00Z`
- **completed_at** `2026-12-02T23:12:30Z`
- **duration** 约 3 分钟

### Verdict

**Issues Found**（0 CRITICAL，2 WARNING）

### Coverage 与证据

- `apps/node/src/main.ts` 将生产观察同步接入 `ProactiveCoordinator` 与 `GlobalAgent`。`packages/dsh-integration/src/index.ts` 从原生计划输入进入对应活跃回合，适合在现有 RPC 上返回观察状态。
- `nano-proactive-care` 已为 PA 与全局员工在主会话复用持久 notes 和任务计划。以最小引用保存约定，分别判断当前介入、核查、等待和关闭，可承载需求中的两类场景。权限依然由现有审批和发送路径执行。
- M1 覆盖两种 Global 身份、定时观察三种输入及重复发送风险。五端矩阵的行名与仓库约定一致，拟议改动落在共享 Node 链路。

### 历史问题闭环

首轮无历史问题。

### Issues

- `R1-W1`（WARNING）初稿将 RPC 成功称为新鲜观察。现有 `proactive-coordinator.ts` 对无效绑定返回空列表，`global-agent.ts` 在中继离线时可返回缓存，并捕获部分观察恢复错误。模型可能把空结果当成当前状态，也可能把历史或同回合计划标记误用于即时请求。应定义快照实际含义和本轮作用域。
- `R1-W2`（WARNING）初稿未明确普通消息如何核验未知投递。现有 `global-agent.ts` 会尝试内部对账，普通消息也可能以错误结束。`receipt_of` 的 Global 查询面向本地附件操作。若沿用该参数或通过再发送来验证，可能重复投递。

### Recommendations

无。

## Round 2

- **reviewer** `design_review`（独立 Gate 2 复审）
- **target** `codex-dev`，基线 `99266df4c`，本单元修订后 `design.md`
- **review_mode** `closure`
- **mode_reason** 修订收窄快照含义与回合作用域，明确已有通信链路中的未知投递核验。
- **started_at** `2026-12-02T23:12:30Z`
- **completed_at** `2026-12-02T23:13:17Z`
- **duration** 约 1 分钟

### Verdict

**Approved**（0 CRITICAL，0 WARNING）

### Coverage 与证据

复核修订稿中的快照定义与读回条件。现有组装、主会话 notes、权限及平台边界沿用 Round 1 证据。五端脚本启动时缺少 Python 依赖 `markdown_it`，本轮手工核对设计矩阵。

### 历史问题闭环

| 原问题 | 修订稿处理 | 本轮证据 | 状态 |
| --- | --- | --- | --- |
| `R1-W1` | 区分本地 Inbox 快照与无快照，显式承认缓存及部分恢复。标记限本轮原生计划输入。真人即时请求独立处理。 | `proactive-coordinator.ts` 的绑定检查可提供明确无快照结果，`global-agent.ts` 的后台恢复可延续现有语义。`dsh-integration/src/index.ts` 已按回合和原生 schedule 来源隔离同步。 | closed |
| `R1-W2` | 以源会话实际送达记录核验。无法核实时保留未知状态，避免重发。 | 与 `global-agent.ts` 的普通消息投递、内部对账以及本地附件回执处理相容。 | closed |

### Issues

无。

### Recommendations

无。
