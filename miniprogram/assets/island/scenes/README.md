# Full Scene Artwork

岛屿场景使用 4:3 水彩插画，原图建议为 1536 × 1152，发布时压缩为 WebP。不同状态的岛屿应保持相近的海平线、视角和地形轮廓。

目录：`stage-0` 至 `stage-4`。Stage 0–2 只使用 default；Stage 3–4 使用 quietness、exploration、warmth、growth、mobility、home、balanced，并预留 default fallback。

新增图片只需放入 Manifest 指定路径并将 `available` 改为 `true`。不得直接修改 Page 或 Resolver。
