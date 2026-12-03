# 条件式委托设计审查

## Round 1

- Reviewer 为独立审查者 `/root/design_review`，target 为 `202c44c33` 的 feat-855 文档和骨架。
- review_mode 为 `full`。首轮覆盖需求、现状、设计决定、契约增量、里程碑和 Agent Context 设计。
- started_at 为 `2026-12-03T03:48:04Z`，completed_at 为 `2026-12-03T03:48:49Z`，duration 为 45 秒。
- Verdict 为 **Issues Found**，0 CRITICAL / 2 WARNING。

### 覆盖和证据

Node 产品入口在 `apps/node/src/main.ts:908` 装配 GlobalAgent，后者在 `packages/personal-assistant/src/global-agent.ts:98` 装配 PersonalAssistant。DSH 在 `packages/dsh-integration/src/agent-config.ts:197` 按根 Global 与内部执行者分流，向 GlobalMode 传入 personal 及已计算的 proactiveCare。现有主提示提供 Inbox 分页、线程引用与授权历史读取入口，`packages/dsh-integration/src/global-mode.ts:145`。让主 PA 判断原话、让宿主继续执行身份和披露审核，能保留这些实际产品边界，一个 M1 可覆盖同一链路。没有新增专属调度、协议、客户端交互或存储迁移的需要。

按设计样例，未读数量触发读取，完整审批消息才提供批准人和版本。获准读取的主人原话决定外发或仅跟踪，撤销、同事已完成与重复投递会改变下一步。普通来信和静默唤醒已有各自行为。实施审查应从首次通知、正文读取后下一请求、授权回查、实际工具响应及目标线程消息核对判断；真实模型观察是 M1 明确安排的后续证据。本轮没有实施验收结论。五端复用既有聊天与任务卡，当前决定无需视觉原型。

### Issues

- **R1-W1**　`design.md:23` 只点名将来要归并的 area，受审树中没有 `specs/gateway/personal-agent.md`。canonical 的“重要观察后的私人准备与提议立卡”与“观察者接入不等于直接请求”均继续适用，但缺少可审查的新适用条件，例如观察到的批准可以满足主人先前委托的条件，而孤立的批准消息本身不能授权外发。请给出能直接归并的增量，写清适用前提和用户可见结果。替代实现即使换掉私卡内部记账方法，只要保持这些结果也应满足契约。
- **R1-W2**　`design.md:9` 将 held 和 unknown 一并留待核对，缺少两种结果各自如何继续的决定。现有原生 IM 发送在待处理新消息出现时返回 `held_for_revalidation`，可在 `personal-assistant.ts:598` 或附件预检后 `:622` 观察；此时尚未提交。实际提交异常则可能已落库，`:686–704`，文本调用也可能抛错。若按同一策略移交给主人，目标群新到一条普通消息便可搁置有效委托；若统一换一次调用，又可能重复提交。请明确前者读取并重新核对后可在授权仍有效时执行，后者只能按已有回执或获准历史核实，证据不足则保留待核，并把这两个结果分别纳入 M1 验收。

### 历史问题闭环与建议

首轮没有历史问题。无额外建议。
Author Resolutions：接受 R1-W1、W2，新增可归并 delta，分别规定明确暂缓与未知提交的恢复及验收。
