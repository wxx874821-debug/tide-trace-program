# Island Artwork Sourcing Report

日期：2026-08-13  
阶段：PHASE 4C — Island Artwork Sourcing & Integration

## Search Sources

检索了 Wikimedia Commons、Pixabay、Openverse、Pexels 与 Unsplash。正式采用的七张图片均来自 Wikimedia Commons 可回溯文件页；没有从图片搜索结果、Pinterest、社交媒体、作品集网站或未知博客取图。

## Search Queries

覆盖 `watercolor island landscape`、`watercolor seaside storybook`、`watercolor coastal landscape`、`watercolor tidal island`、`watercolor rocky shallows`、`watercolor cottage island`、`watercolor garden island`、`watercolor dock illustration`、`watercolor island asset pack`，以及针对 Commons、Met、Winslow Homer、Bermuda、Nassau 的公版水彩组合查询。

## Candidate Set

采用 Winslow Homer 的 Bermuda / Nassau 海岸水彩作为主系列。作品具有共同作者、相近年代、相同传统水彩媒介及重复出现的海蓝、岩灰、植物绿和奶油纸色。按本轮放宽后的标准，以“满足阶段或 Trait 词条”为硬门槛，不再要求每张必须表现同一岛体。

## License Review

七张入选作品的 Wikimedia 文件页均明确提供 Public Domain Mark 1.0 或 CC0 信息。作者于 1910 年去世；文件页同时说明作品及二维忠实复制品无已知版权限制。商业使用和修改允许，署名不强制。逐图信息见 `docs/island-asset-licenses.md`。

## Selected Assets

| filename | stage | trait | resolution | bytes |
| --- | ---: | --- | ---: | ---: |
| `tide_default.webp` | 0 | default | 1200×900 | 142,738 |
| `trace_default.webp` | 1 | default | 1200×900 | 111,878 |
| `shore_default.webp` | 2 | default | 1200×900 | 74,984 |
| `balanced.webp` | 3 | balanced | 1200×900 | 129,630 |
| `quietness.webp` | 3 | quietness | 1200×900 | 76,210 |
| `warmth.webp` | 3 | warmth | 1200×900 | 124,806 |
| `home.webp` | 3 | home | 1200×900 | 138,028 |

## Visual Processing

所有 Production 文件使用同一确定性流水线：4:3 居中裁切、1200×900 Lanczos 缩放、轻度降低饱和度和对比度、提亮并加入少量奶油纸色，最后以 WebP quality 82 导出。单张均低于 150 KB，没有生成新内容或抹除原作元素。

## Rejected Assets

- AI-generated、3D、矢量扁平、高饱和、摄影及奇幻浮岛。
- 授权无法从原始文件页确认的候选。
- `Flower Garden and Bungalow` 黑白下载版本，与彩色系列冲突。
- 语义不能准确支持 exploration、growth 或 mobility 的画面，没有为凑齐词条强行使用。

## Integration

已开启 Stage 0、Stage 1、Stage 2、Stage 3 Balanced、Quietness、Warmth、Home 共七个 Manifest 项。Exploration、Growth、Mobility 继续 `available: false`，并按 exact → balanced → default → Neutral Surface 回退。Home Preview 与 Island Page 继续共享 Daily Applied ArtworkSelection。

## Missing Assets

Stage 3 Exploration、Growth、Mobility 仍缺专属素材；Stage 4 按阶段边界未制作。当前三项会稳定回退到 Stage 3 Balanced，不会出现空白或随机变化。

## Recommendation

这批素材已达到“可作为汐迹第一版正式岛屿视觉”的 MVP 发布标准：授权清晰、传统水彩风格统一、文件规格合格并已真实接入。它不是最终定制美术包；未来可在不改变 Resolver 与 Daily State 的情况下逐步替换为同岛连续绘制版本。
