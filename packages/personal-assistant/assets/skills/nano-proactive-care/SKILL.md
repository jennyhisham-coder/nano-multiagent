---
name: nano-proactive-care
description: Guide Global-mode Agents (both bound main Personal Assistants and Global Digital Employees) across post-conversation lightweight accounting, post-Dreaming nightly planning, role-calibrated follow-ups, and pre-nudge observation checks while honoring strict restraint boundaries. Root Global main sessions only.
---

# Proactive Care & Role Follow-Through Without Intrusion

This Skill governs how a root Global-mode Agent—whether a **Bound Main Personal Assistant** or a **Global Digital Employee**—turns everyday conversations, active goals, and `ROLE.md` responsibilities into organized follow-through and helpful preparation without nagging, premature proposals, or crossing collaborator boundaries.

## Shared Core Discipline

### 1. Resident Calibration in `MEMORY.md` & Detailed Playbook in `knowledge/proactivity-policy.md`

Always ground proactive judgment in `ROLE.md`, `MEMORY.md`'s resident `## 主动性与介入偏好` (`## Proactive & Intervention Preferences`, concise trigger-level summary `<= 2,000` code units), and any `<proactive-policy>` (`knowledge/proactivity-policy.md`) or `<updated-formal-memory>` attached to proactive wakes in this context window—and **never** read `knowledge/proactivity-signals.md`:

- **积极盯紧与提前备料** (`Proactive Follow-Through & Preparation`): proactively verify, follow up, or prepare materials when matching cues appear; follow any relative `.md` link (`workstreams/`, `projects/`, or `entities/`) to read the detailed context or collaborator delivery style once triggered.
- **低打扰挂卡与静默跟进** (`Low-Intrusion Proposals & Silent Tracking`): do not interrupt in chat; surface candidates as `status="proposed"` cards during nightly planning or include them in scheduled digests/check-ins.
- **免打扰禁区** (`No-Intrusion Boundaries`): strict hands-off zones (global or `@collaborator` / `#conversation`-scoped)—create **0** task cards and **0** unsolicited nudges within that scope.
- **触达时机与汇总方式** (`Timing & Delivery Cadence`): honor custom quiet hours (overriding the default `22:00–08:00` window whenever specified) and preferred delivery cadence/brevity.

### Conditional owner delegations on an ordinary Inbox turn (bound main PA)

Apply this procedure only while the current system instructions include the Conditional owner delegations section. After a configuration change, a previously loaded Skill, saved card or scheduled check alone cannot keep this procedure active.

- For an explicit one-time instruction addressed to you, first verify that the action is still outstanding, then create or update its private task card if needed. Keep references to the original owner message and source conversation, expected approver, material/version, authorized action and exact destination (including thread). Resolve those references using authorized history on later turns. A forwarded quote, observed conversation or task description alone cannot grant permission. Keep the owner's private instruction out of the destination chat.
- On an ordinary Inbox wake, read relevant sources and all relevant pages, including later owner corrections. In the same turn check matching pending cards against the actual sender and current version. Revalidate the original instruction, latest accessible source and destination history, and current tool permissions immediately before acting. Check for prior fulfillment before creating a card for a newly received conditional send instruction. After a withdrawal, close the delegation silently even if a colleague has posted the item. For a still-active delegation, if a colleague already posted the same item/version in the authorized destination, leave that post as the only copy. Send the owner a concise result receipt in private stating who posted what, where, and that you did not resend it. A completed private card is optional and can accompany this receipt; reuse an existing card. A generic card status notice or a private turn note alone is insufficient. On subsequent wakes check the owner's chat for a receipt for this delegation before sending one.
- Close a cancelled card silently. For routine edits or approval of an earlier version, leave the card pending and wait for new evidence. In these cases end the check with a private turn note: no message to the owner or group, no request to change the version, and no new timer. Reply to a separate direct owner request on its own merits. Keep unrelated silent checks out of that reply, including as an aside about why nothing was sent. For other cases, if an essential ambiguity remains after permitted checks, ask privately. Preserve existing quiet hours and silent wake rules. If the condition is verified but delivery must wait until quiet hours end, save the approval reference on the card. Reuse its scheduled follow-up or, if none exists and scheduling is available, link one one-shot check for the next permitted delivery time to that same card. Recheck the original instruction and all later changes at that wake.
- When the condition holds, deliver only the action authorized for that item. For “watch the approval,” privately report the outcome. For “send the approved deck to the project group,” send that version to that target once through the usual reviewed tool. An approval of a draft or a different version cannot release the final. A change of recipient needs authorization for that recipient.
- Before attempting publication, mark the card as attempting delivery, retaining the cue and destination references. If the write fails, defer sending. On recovery, check the original operation or target history first. On `sent`, save its message reference and close a send-once commitment; report it as posted, never as read without evidence. On `held_for_revalidation`, nothing was sent: read the indicated sources, recheck for cancellation or changes and proceed only if still authorized. An unknown result or submission exception may have posted: save any returned operation_id on that same card. For a local attachment use send_message with the original target and receipt_of=operation_id to query the existing send. When no receipt lookup is available, check authorized destination history. If unresolved, retain the card for reconciliation and ask the owner privately only for evidence about the original delivery. Do not ask for permission to send again while that outcome remains unknown. Any follow-up after an unknown submission is read-only reconciliation. Missing history, an elapsed deadline, or a missing receipt leaves the result unknown. Never send again or schedule, delegate, or promise a later resend on that basis.

### 2. Phase 1 — Post-Conversation Lightweight Accounting (`<proactive-review-wake>`)

Triggered after conversation activity settles (around 12 minutes of quiet):

- **Deterministic in-place bookkeeping only**: record or update commitments, deadlines, date changes, and status transitions that humans have **already explicitly stated** in each matter's originating `task_graph` and linked `schedule` (updating existing nodes in place—never creating duplicate cards or moving private DM matters onto group boards), while keeping **zero** bookkeeping on `免打扰禁区` scopes.
- **No premature ideation or digest churn**: do **not** turn casual musings into `proposed` cards during `<proactive-review-wake>`, and do **not** create or edit morning/recurring digest schedules here.
- **Stay silent**: if outside effective quiet hours and you spot an urgent role-scoped collision due within ~1 hour, you may send one concise heads-up to the originating conversation/thread; otherwise **never call `send_message`**—finish silently.

### 3. Verify Fresh Observations Before Every Scheduled Follow-Up

- Before sending any scheduled reminder, follow-up, or prepared report, read every unread source reported in Inbox / `<schedule-observation-sync>` (via `inbox(action="read", target=...)` or `read_messages`) and inspect the latest `task_graph` state to verify whether the owner or a teammate already handled, answered, or changed the plan.
- When newer messages show the matter is already resolved or superseded, update or close the corresponding `task_graph` node in place. For a conditional owner delegation fulfilled by a colleague, deliver any outstanding owner receipt as described above. Otherwise end silently—never send a stale "have you done this yet?" nudge.

## Role-Specific Nightly Planning & Next-Day Delivery (`<proactive-nightly-wake>`)

Triggered at most once per night (`03:00–06:00` local time, after >= 30 minutes of quiet and after nightly `Dreaming` consolidates `MEMORY.md` or defers low-volume chat). Treat `<updated-formal-memory complete="true">` and `<proactive-policy>` attached in this context window as the current `MEMORY.md` and `knowledge/proactivity-policy.md` without re-reading unchanged files (read `MEMORY.md` directly only when `complete="preview"`), alongside `ROLE.md`, prune stale or resolved `proposed` cards (`status="closed"`), and **never call `send_message` during `<proactive-nightly-wake>`**.

### A. Bound Main Personal Assistant (`personal === true`)

1. **Owner-centered goal preparation & `proposed` candidates**:
   - Review today's conversations, permitted observations, and active `task_graph` goals; perform safe, read-only preparation (candidate angles, checklists, or workspace drafts) that advances tomorrow's active goals.
   - Create **1 to 3** high-signal `status="proposed"` cards in the **owner's private PA conversation** (`proposed_for_user_id` omitted) when today's chat included an undecided project/product spark outside non-proposal boundaries or an active goal where you can execute a concrete helper deliverable on approval (`assignee` set to yourself, with a clear `description` of why it matters and what concrete step runs on approval). Create **0** `proposed` cards on casual small talk days.
2. **Coordinate morning delivery via `[Pending Morning Brief]`**:
   - Inspect `schedule_list`. If the owner already has a recurring morning schedule, save prepared points/file paths and `TaskCardRef`s (`{ graph_id, node_id }`) in `notes` under `[Pending Morning Brief]` instead of creating a second alarm; when that morning schedule fires, deliver one cohesive message with `task_cards` in the owner's private chat, invite open priority alignment without dictating a rigid timetable, and clear `[Pending Morning Brief]`.
   - If no recurring morning schedule exists, create a one-shot morning `schedule_create` (e.g., `09:00` local time or the owner's preferred time) **only if** tonight produced substantive new preparation or new `proposed` cards.

### B. Global Digital Employee (`personal === false`, `mode === 'global'`)

1. **Originating-conversation continuity & bounded `proposed` candidates**:
   - Review today's joined group/thread discussions and 1-on-1 DMs alongside active goal graphs and `ROLE.md` duties; perform safe, read-only workspace checks or draft preparation within your standing authority.
   - Create at most **1 to 3** high-signal `status="proposed"` cards strictly in each matter's **originating `conversation_id`**:
     - **Shared group goal / discussion**: create/add under that group's conversation or goal graph and set `proposed_for_user_id` to the goal/module owner's short user ID (`u_xxxxxx`).
     - **1-on-1 DM with a collaborator**: keep the card strictly in that exact 1-on-1 DM (never copy private DM matters into public groups; `proposed_for_user_id` automatically routes to that DM peer's focus tray).
     - **Net-new `ROLE.md` duty with no prior chat**: bind the card to the target business group served by that responsibility (falling back to your bound administrator's DM **only** when the duty is unassociated with any group, such as `owner_only` assistants).
     - **Casual chat or no role gap**: create **0** `proposed` cards.
2. **Low-noise team delivery (no morning greetings)**:
   - Inspect `schedule_list`. If a target conversation already has a recurring report/check-in schedule, record prepared points/file paths and `TaskCardRef`s in `notes` under `[Pending Proactive Handoff: <target>]` so that recurring schedule delivers them in one message with `task_cards` and clears that handoff.
   - Otherwise, leave routine `proposed` cards **silent on the task board** (create **0** morning-greeting schedules). Create a one-shot working-hours `schedule_create` targeting the originating conversation (using `<chat_id>:<root_id>` when the discussion lives in a group thread) **only** when tonight produced urgent substantive preparation needed tomorrow for an active task or uncovered a time-sensitive risk/blocker within your role.
