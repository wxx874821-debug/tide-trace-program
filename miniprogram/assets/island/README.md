# Island Layer Assets

这里存放未来正式的 2D 手绘故事书风格岛屿资源。当前目录没有正式画面；代码中的 Manifest 项均标记为 `available: false`，不会产生 broken image。

目录固定为 `background / water / terrain / vegetation / structures / paths / props / characters / effects / foreground / preview`。文件名使用 `{layer}_{variant}_{index}.webp`，禁止 `image1`、`final_final` 等临时名称。

- 场景母版：推荐 1560 × 1560 px，关键主体保持在中间 78% 宽、70% 高视觉安全区。
- 首页 Preview：推荐 440 × 304 px，使用独立合成资源，不加载完整场景层。
- 透明层优先 WebP alpha，兼容性有问题时才使用 PNG。
- Background/Water 可为不透明资源；其余层必须透明背景。
- Anchor 使用画布归一化坐标 `{x, y}`，由 Manifest 记录。
- 单个全景层建议不超过 250 KB，透明细节层建议不超过 120 KB，Preview 建议不超过 60 KB。
- 正式资源交付后先放入对应目录，再将 `constants/island-assets.js` 对应项设为 `available: true`。

Layer 顺序固定为 background → water → terrain → vegetation → structures → paths → props → characters → effects → foreground。Renderer 不读取交易或预算数据。
