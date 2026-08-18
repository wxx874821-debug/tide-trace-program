# Daily Island Evolution

## Island Day and Timezone

Island Day 使用用户本地 `YYYY-MM-DD`，通过本地 Calendar 字段生成，禁止 `toISOString().slice(0,10)`。00:00 同时进入新的 Island Day 和 night 时段。

## Lifecycle Strategy

App Launch 与 App Show 都调用 `handleAppShow()`：比较 persisted `lastIslandDay` 与当前本地日，不同则刷新，然后计算到下一个本地午夜的毫秒数并安排一次 timeout。前台跨午夜后再次读取本地日期，避免 Timer Drift；App Hide 取消 timer。后台不假设 JavaScript 能准时运行。

## Refresh Pipeline

一次 Refresh 只获取一次 Transaction/Category 快照和 Budget 集合，然后计算 Signals → Profile → Candidate Descriptor → Hysteresis → Change Detection → Scene Identity。不会为每个 Trait 重扫 Storage。

## Daily State

持久化字段为 date、formationStage、traitBands、visualDescriptorVersion、appliedDescriptor、artworkSelection、sceneSeed、sceneDefinitionHash、generatedAt 和 changeLevel。Scene Seed 基于稳定岛屿身份、Island Day 与 Descriptor Version 哈希生成，不使用 Math.random。

## Candidate vs Applied

同一天交易变化只影响 Candidate，不立即改变正式 Scene。次日边界应用稳定后的 Descriptor。Change Level 为 NONE 时允许 Scene 完全不变；系统不会为了日活强制变化、弹 Toast、显示红点或发通知。

## Development Clock Verification

Daily Service 接受 `clock / setTimeout / clearTimeout` 依赖注入。测试或开发 harness 可先返回 `2026-08-13 23:59`，再改为 `2026-08-14 00:00` 并触发捕获的 timer callback；生产页面不存在时间旅行按钮。
