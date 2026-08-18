# 汐迹 Island System V2

## Product Philosophy

用户不建设岛屿，生活建设岛屿。岛是长期生活数据形成的视觉生活档案，不是奖励、养成、城市经营或财务评分系统。一笔账不会产生建筑，财富不等于岛屿之美，也不存在坏岛。

## Three Independent Dimensions

- Formation：时间决定岛形成到什么程度，来源于历史跨度、有效记录日、周、月和滚动连续性。
- Life Traits：长期生活结构决定岛长成什么样，由 Life Signals 混合得到。
- Atmosphere：本地日期和时间决定今天的季节与时段；它不改变核心岛，也不读取财务状态。

正式链路为 `Transaction Data → Life Signals → Formation + Life Traits → IslandProfile V2 → IslandVisualDescriptor V2 → SceneDefinition → Renderer`。Atmosphere 独立从 Local Date/Time 进入 Renderer。

## Life Signals and Traits

Life Signals 包括分类频率结构、多样性、记录节奏、工作日/周末分布、月度相对波动、预算使用结构、收入/支出笔数结构、历史一致性和近期变化。六维 Trait 为 `quietness / exploration / warmth / growth / mobility / home`，均为连续 0–1 值并混合参与视觉，不做六选一。

## Formation

内部 Stage 沿用稳定 key，并锁定中文语义：`trace=潮 / shore=迹 / islet=岸 / settled=居 / lived_in=汐迹`。生产界面不展示 Stage 编号、等级或进度。Formation 重视时间而不是 transactionCount；一天补记 100 笔不能替代 30 个有效记录日。Applied Formation 单调不剧烈倒退。

## Financial Fairness

金额统一缩放、收入升降和预算是否超出均不得直接改变岛屿面积、美感、成熟度或复杂度。预算只提供轻微 composition order 信号，不能控制天气、植物健康或岛的好坏。

## Candidate and Applied State

Profile 永远是实时派生 Candidate。当天新增、编辑、删除交易可以立刻改变 Candidate，但正式 Scene 继续使用当天持久化的 Applied Descriptor；到下一个 Island Day 才经过 Change Detector 应用符合阈值的变化。Home 与 Island 永远消费同一 Applied State。

## Thresholds and Hysteresis

Trait Bands 使用宽阈值和上下行不同边界，避免 0.59/0.61 往返导致元素出现消失。Change Level 为 NONE、SUBTLE 或 STRUCTURAL。新的一天不强制变化；Formation Stage 应用时不因少量历史删除而剧烈退化。

## Atmosphere and Future Weather

第一版按北半球月份解析 spring/summer/autumn/winter，并预留南半球策略。Day Period 为 morning/day/evening/night，00:00 正确保持 night。Weather 字段固定为 null，不请求 API、不定位、不申请权限。

## Renderer Contract

Renderer 只能读取 SceneDefinition 和 Atmosphere，不得访问 Transaction、Budget、Repository 或 Storage。未来 Scene Transition 只允许 Cross Fade、Watercolor Dissolve 或 Soft Morning Reveal，不允许奖励 Pop。

## Branching Artwork

Full Scene V1 由 Formation Stage 与 Applied Life Trait 共同选择完整 4:3 水彩场景。Stage 0–2 只使用 Formation default；Stage 3–4 从六维连续值解析 dominantTrait、secondaryTrait 和 balanced。第一、第二 Trait 差值小于 0.12，最高值不足 0.5，或全部处于中段时使用 balanced。分类永远不能直接选择 Artwork。

Resolver 回退严格为 exact stage+trait → stage+balanced → stage default → neutral。不得随机借用另一 Trait。ArtworkSelection 在 Daily Boundary 写入 Applied State，确保同日稳定和 Home/Island 一致。
