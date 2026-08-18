# 汐迹 — Product & Technical Architecture

> 生活流过，自有痕迹。

## Product Philosophy

汐迹记录每一笔收支，让生活慢慢长成一座属于用户的岛。单笔账目只是数据点；许多记录形成趋势，趋势经过时间沉淀后改变岛屿。岛屿不是附着在记账工具上的小游戏，而是消费结构、储蓄习惯、预算执行、目标、长期坚持共同留下的生活档案。

产品优先级始终是：记账效率、稳定与数据可靠，其次才是财务理解和岛屿表达。首页首先回答财务状态并提供 2–3 秒快速记账，岛屿只作为重要但克制的预览。

## Core Product Rules

1. **一笔账不会产生一个建筑。** 单笔 Transaction 只记录生活数据；岛屿变化来自 7 天、30 天、90 天、半年、一年等时间尺度上的趋势。
2. **花钱不能让岛变强。** 消费类别影响岛屿性格，财务习惯影响岛屿状态，时间影响岛屿规模；消费金额更高不意味着奖励更多或岛屿更繁荣。
3. **用户不能自由建造岛屿。** 用户不能购买、拖动、升级建筑或规划道路。用户负责生活，系统负责理解，岛屿依据长期数据自动生长。

因此必须长期遵守：`一笔账 ≠ 一个建筑`、`消费越多 ≠ 岛越繁荣`。

## Island Evolution Concept

未来的 `IslandEvolutionEngine` 使用与 Analytics 相同的统计基础，并在足够长的观察期后生成可解释的变化：

- `Lifestyle`：长期消费结构影响文化、环境特征和视觉性格，而非按金额直接升级。
- `FinancialHealth`：储蓄率、预算执行、收支比例和固定支出影响植被、天气与生态；表达必须温和，不惩罚或羞辱用户。
- `Time`：使用时长影响面积、自然成长、季节记忆和历史痕迹。
- `Goals`：重要目标完成后可留下永久纪念地标。
- `Habits`：持续记录、预算改善、储蓄习惯和结构变化共同影响成长。

岛屿元素是生活档案，至少包含 `createdAt`、`reason`、`sourcePeriod`、`story`。点击地标应解释它在何时、因哪段生活趋势形成，而不是展示游戏等级。本阶段只保留这一领域边界，不实现引擎或 UI。

## Financial Behavior Principles

- 任何反馈都不得鼓励增加消费。
- 财务状态不使用惩罚、衰败或羞辱性表达制造焦虑。
- 生活偏好与财务健康是不同维度：类别描述生活方式，储蓄和预算描述状态。
- 单笔交易保存是核心路径；统计、洞察和未来岛屿演化不能阻塞记账。
- Analytics 回答“钱去了哪里、与以前相比发生什么、生活方式如何变化、什么值得注意”，不堆叠无结论图表。

## Visual Direction

整体采用温馨、治愈、克制、有生活感的 **2D 手绘生活绘本风**，像一本会慢慢长大的生活绘本。颜色以奶油白、低饱和绿色、浅湖蓝、暖黄和木色为主，保留自然光、纸张感与轻微手绘质感。避免模拟城市、手游地图、塑料感 3D、高饱和卡通、复杂等距建筑网格、玻璃拟态、强渐变和常见 AI 梦幻光效。

未来岛屿使用 2D 分层场景与透明 PNG/WebP 模块组合，通过轻微视差、简单帧动画、CSS 动画和局部循环动画获得生命感，不优先采用真正 3D。小居民只提供安静陪伴，不承担金融专家、任务 NPC 或宠物养成职责。

汐迹不是 Financial Dashboard，也不是 Gamified Accounting App。视觉目标是：**一本会慢慢长出风景的生活账本。** 记账界面克制，数据界面清晰，岛屿界面有生命，三者共享同一套色彩、文字、留白和动效节奏。

Island Scene 使用可为空的分层渲染契约：`background → water → terrain → buildings → vegetation → props → character → foreground → weather → light`。页面提供 full-width scene、overlay info 和 bottom narrative 三个区域；本阶段不实现演化引擎或真实场景。

基础 Surface 模式限定为 Primary Card、Secondary Surface、List Row 和 Plain Section。只有重点状态、独立信息容器或可点击区域使用 Card；普通叙事内容不套悬浮白卡。动效使用 `fast / normal / slow` 和统一按压缩放，保持轻、慢、不打扰。

## Product Architecture

1. **记账核心**：2–3 秒完成新增；账单可查、改、删，金额可靠。
2. **财务管理**：预算、储蓄目标、固定支出。
3. **数据理解**：统计、趋势、本月汐迹与规则型洞察。
4. **生活档案**：长期数据驱动的岛屿变化和生活里程碑。

数据流固定为 `Page → Service → Repository → Storage Adapter`。页面不直接操作 Storage；Service 承载用例和业务验证；Repository 负责实体持久化；Storage Adapter 隔离微信 API、版本封装和迁移。

## Page Map

一级 Tab：Home、Bills、Island、Analytics、Profile，分别位于 `/pages/home/index`、`/pages/bills/index`、`/pages/island/index`、`/pages/analytics/index`、`/pages/profile/index`。

后续按阶段注册 AddTransaction、TransactionDetail、Budget、SavingGoals、LifeMilestones、RecurringPayments、MonthlyReport、CategoryManager、Settings。未实现页面不提前注册。

## Data Model

所有金额统一使用整数分；时间保存为 ISO 8601 字符串；实体使用稳定字符串 ID。

- `Transaction`: id, type, amount, categoryId, note, paymentMethod, accountId, tags, date, createdAt, updatedAt
- `Category`: id, name, icon, type, isDefault, isArchived, archivedAt, sortOrder, createdAt, updatedAt
- `Budget`: id, month, type, categoryId, amount, createdAt, updatedAt
- `Island`: id, state, generatedAt, sourcePeriod, updatedAt
- `IslandElement`: id, elementType, createdAt, reason, sourcePeriod, story, placement
- `LifeMilestone`: id, type, occurredAt, evidence, islandElementId
- 后续实体：User、Budget、SavingGoal、RecurringPayment、UserSettings、MonthlyReport

`amount` 字段语义始终是整数分，不允许 JavaScript 浮点数参与核心财务计算。

## Component Architecture

按实际复用建设：核心输入 `amount-keyboard`、`category-picker`；交易展示 `transaction-item`；数据展示 `stat-card`、`budget-progress`；岛屿预览 `island-preview`；目标和空态 `goal-card`、`empty-state`。组件通过 properties/events 通信，不读取仓储。

## Storage Architecture

统一存储键由 `STORAGE_KEYS` 管理。当前根文档：

```js
{ schemaVersion: 6, data: { transactions: [], categories: [], budgets: [], reviews: [], monthlyIslandSnapshots: [], islandDailyState: null, reminderPreference: null, metadata: { defaultCategoriesInitialized: false, islandIdentitySeed: null } } }
```

`storage/adapter` 封装微信同步 Storage API；`storage/migrations` 按版本逐级迁移；初始化服务依次执行 Storage 初始化、Schema 检查、Migration、默认数据初始化、Ready。迁移不得清空用户数据。损坏数据抛出统一错误，不静默覆盖。

Schema v2 为 Category 增加软归档字段。归档分类不参与新交易选择，但仍保留并用于历史 Transaction 展示；不存在的分类只使用“未知分类”展示回退，不自动改写交易。

Schema v3 增加 `budgets` 集合。Budget 只保存用户计划；已支出、剩余、进度、消费节奏和日均可安排金额始终由 Transaction 动态计算，不持久化派生结果。

Schema v4 增加轻量 `islandDailyState` 与稳定岛屿身份 seed。它只保存当天已应用的视觉 Descriptor 身份、Formation Stage、Trait Bands、Scene Seed/Hash 和生成时间，不复制 Analytics 或完整 Profile。

Schema v5 增加 Category Icon、Review 与月度岛屿快照。Schema v6 增加纯本地 `reminderPreference`；当前版本不使用云数据库、云函数或远程通知。

## Service / Repository Architecture

- `TransactionRepository`、`CategoryRepository`：CRUD 与实体查询，不含页面逻辑。
- `TransactionService`、`CategoryService`：业务验证与用例编排，是未来页面的唯一入口。
- `TransactionQuery`：统一处理日期、类型、分类、支付方式、关键词、排序、分组和汇总，页面不重复扫描交易。
- `BudgetRepository`：按月份持久化总预算和分类预算；`BudgetService` 与 TransactionService 协作生成实时摘要；`budget-calculator` 保持纯函数。
- `AnalyticsService`：一次取得 Transaction 与 Category 领域快照，再合并只读 Budget 计划；`analytics-calculator` 负责月度事实、分类结构、六个月趋势、环比/同期、每日和星期聚合，`insight-engine` 只基于上述可验证指标生成规则型洞察。分析结果均为派生数据，不进入 Storage。
- `IslandProfileService`：读取一次 Transaction/Category 快照与 Budget 历史，生成确定性的 `IslandProfile`，再由独立 Resolver 转为 `IslandVisualDescriptor`。页面不计算指标，Profile 与 Descriptor 均不持久化。完整规则见 `docs/island-system.md`。
- `IslandSceneResolver`：只把 VisualDescriptor 映射为确定性的分层 SceneDefinition；`island-scene` 组件只渲染可用 Image Layer，不理解交易、预算或分类。首页使用同一 Descriptor 的单资源 Preview 模式。
- `IslandArtworkResolver`：PHASE 4C 的 Full Scene V1 入口，以当天 Applied Descriptor 解析 Formation Stage、dominant/secondary trait 与 balanced archetype，按 exact → balanced → default → neutral 回退。ArtworkSelection 与 Daily State 一起应用，Home 和 Island 共用；原分层 SceneDefinition 保留为未来 Hybrid Scene V2 基础。
- `LifeSignalCalculator`：一次扫描业务快照，形成与金额尺度无关的长期生活信号。`IslandDailyEvolutionService` 管理 Candidate/Applied 边界、本地午夜调度、App 恢复检查和订阅通知。
- `AppInitializationService`：启动初始化；`app.js` 只调用它。
- 未来 `IslandEvolutionEngine` 可复用 Analytics 的领域指标，但不直接修改交易，也不在 PHASE 3 建立岛屿映射。

## Directory Structure

```text
miniprogram/
  pages/          页面
  components/     可复用 UI（按需创建）
  services/       用例与初始化
  repositories/   实体持久化
  storage/        适配器、Schema、迁移
  models/         实体创建与验证
  constants/      键、枚举、错误码
  utils/          金额、日期、ID、错误
  styles/         设计令牌与共享样式
docs/             产品与技术决策
tests/            Node 内置测试运行器测试
```

## MVP Scope

纳入 Home、Add Transaction、Bills、Transaction Detail、基础分类、本地持久化、基础统计、5 Tab 和设计系统。验收包括真实 CRUD、重启持久化、页面实时刷新、整数金额准确、重复保存保护、删除二次确认和异常反馈。

当前不纳入岛屿演化引擎、Saving Goal、AI、OCR、Cloud、登录、共享、里程碑 UI、复杂动画和正式美术。

## Development Roadmap

1. PHASE 1A：项目骨架（完成）。
2. PHASE 1B：核心数据基础设施（完成）。
3. PHASE 1C：真实记账 CRUD、Add Transaction、Bills、Transaction Detail 与首页聚合（完成）。
4. PHASE 1D：月份浏览、组合查询、分类管理/归档、最近分类和支付方式（完成）。
5. PHASE 2：月总预算、分类预算、消费节奏与首页剩余预算（完成）。
6. PHASE 2.5：视觉基础（完成）。
7. PHASE 3：Analytics 基础与规则型生活洞察（完成）。
8. PHASE 4A：Date System 与 Island Foundation（完成）。
9. PHASE 4B：Island Art Direction 与 Renderer Foundation（完成）。
10. PHASE 4B.2：Island System V2 与 Daily Evolution Architecture（完成）。
11. PHASE 4C：Branching Full Scene Artwork Integration System（完成）。
12. 后续依次：ART PACK Production → First Real Island Integration → Saving Goals/Life Milestones → 本月汐迹 → Recurring Payments → Cloud Sync → AI。

## Analytics Evidence Rules

- 少于 5 笔：仅展示金额事实、分类排行和日分布，不生成强趋势结论。
- 至少 5 笔：允许生成主要支出分类洞察。
- 至少 10 笔：允许生成环比/同期和星期分布洞察；若上月比较区间支出为零，则只返回“暂无记录”的事实，不计算无限比例。
- 洞察结构固定为 `{ id, type, priority, title, body, evidence }`，按优先级最多展示 3 条。措辞保持中性，不做性格推断、评分或消费价值判断。
- 当月与上月比较截至同一自然日；历史月份与完整上月比较。六个月趋势始终补齐零值月份并支持跨年。

## Technical Risks

- 金额精度：输入层严格解析为整数分，展示层才格式化。
- 数据迁移：每个版本逐级迁移并测试，永不以升级为由清空数据。
- 数据损坏：校验根文档并以 `DATA_CORRUPTED` 明确上报。
- 重复提交：PHASE 1C 使用页面提交锁；未来异步或云端写入还需增加服务幂等键。
- 日期边界：所有日期运算集中并测试本地月/日边界。
- 页面缓存：Tab 页面未来在 `onShow` 经 Service 重新查询。
- 本地容量：保持 Repository 边界，为 Cloud Adapter 留替换能力。
- 演化误导：未来每次岛屿变化必须保留原因和观察周期，可解释且不奖励高消费。
# PHASE 5A additions

- Storage schema version 5 adds category `iconKey`, persisted reviews, monthly island snapshots and review catch-up metadata.
- Category visuals resolve through `CategoryIconRegistry`; runtime assets are local PNG files derived from Lucide.
- Life Review follows `Page -> ReviewService -> ReviewRepository -> RootStore` and uses separate period, metrics, narrative and catch-up services.
- Daily island evolution now updates Candidate state; major Applied artwork/descriptor changes are evaluated at completed three-day boundaries.
- See `docs/review-system.md` and `docs/icon-licenses.md`.
