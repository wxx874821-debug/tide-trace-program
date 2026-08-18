# Asset Guidelines

- 优先透明 PNG/WebP；按微信小程序实际兼容性确认格式和压缩参数。
- 同类资源使用统一画布、视觉比例、命名和锚点。
- 文件名采用小写英文与连字符，例如 `category-food.png`。
- 提交资源时记录作者、授权范围、源文件位置和导出尺寸。
- 不将 Emoji、文字占位符或 CSS 几何图作为正式美术资产。
- 页面通过明确 asset slot 承载资源；业务模型不保存文件路径。

Island Scene 的渲染顺序契约：

1. background
2. water
3. terrain
4. buildings
5. vegetation
6. props
7. character
8. foreground
9. weather
10. light

每层应允许为空。布局系统决定层级和裁切，未来演化数据只描述“出现什么”，不直接操纵素材文件。
