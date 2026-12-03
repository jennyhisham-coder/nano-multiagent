# 前瞻意图的本地回放评测

这套小样本测宿主在何时应提交一次唤醒，以及何时应保持静默。每个检查点同时断言账本状态和累计提交次数；提前触发、重复触发和漏触发都会失败。使用 UTC 逻辑时间、隔离 SQLite 和可观测的会话端口，单次运行无需模型密钥。

| 原始材料 | 筛选依据 | 本仓变化 |
| --- | --- | --- |
| PM-Bench v9 的 Monday/send_library_email_1_d1、library_hold_ready_d1 与 Tuesday/check_in_manager_1_d2、send_budget_note_2_d2 | 这些任务有可定位的时间、条件或延迟义务 | 重新编写时间线和期望，构造改期、取消、安静时段、到期后先收到 idle 的对照；到馆事件另在原生链路验证 |
| ProactiveBench 测试流 writing_11.json 的开头编辑活动 | 正在写文稿自身不能推出主人需要介入 | 本地重写标题与草稿观测，增加已登记的明确请求作正对照；标签由本仓约定确定 |

来源固定在 [PM-Bench e1093c4](https://github.com/genglinliu/PMBench/tree/e1093c470c8981daf522d4ef047a7c3a71e077d7) 和 [ProactiveAgent 3fcf9be](https://github.com/thunlp/ProactiveAgent/tree/3fcf9beebe256b86871659fbb12541c41c9381b9)。ProactiveBench 出现在 Yang 等综述的任务与机制评测讨论中。这里使用自写场景和本地判据，只比较同一版本回放上的回归，不与论文模型分数作横向比较。

从仓库根目录执行：

```sh
pnpm build
pnpm exec vitest run evals/prospective/replay.test.ts apps/node/tests/prospective-intention-native.test.ts
```

五条回放共十四个检查点。原生用例另外穿过 GlobalAgent、SQLite、实际 DSH 子进程和工具 RPC，检查模型请求收到 wiki 文件中的策略，并检查一次性结项后的事件重放。模型和上游 webhook 投递由测试控制。此集合衡量触发机制；要评估对话帮助质量、偏好归纳与真人打扰成本，还需要有授权的会话和独立标注。
