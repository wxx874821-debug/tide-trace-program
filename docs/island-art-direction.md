# Island Art Direction

## Direction

正式视觉采用 2D hand-drawn storybook illustration：温暖、安静、柔软、低饱和，带轻微纸张质感和不完美手绘线条。主色为奶油色、海绿色、柔和黄色和少量暖橙。它应像有人生活过的地方，而不是被经营的游戏地图。

明确排除高饱和农场游戏、低多边形、体素、AI 3D 卡通、游戏素材拼贴、金币宝箱、任务红点和等级反馈。

Visual DNA 锁定为 Warm Watercolor Storybook：传统水彩绘本质感、纸张颗粒、轻微不规则线条、奶油色、雾蓝绿、鼠尾草绿、沙土米黄与少量暖黄，并保留自然留白。不复制具体艺术家、角色或受版权保护构图。

V2 资产分类采用 World（sky/water/terrain/shore）、Nature（grass/shrubs/trees/flowers/rocks）、Life（house/path/bench/table/fence/dock/props）、Ambience（light/clouds/birds/tide/effects）与 Seasons。ART PACK 001 只覆盖 World、早期 Nature、Early Path 和 Ambience，不制作房屋。

## Scene Architecture

`IslandVisualDescriptor → IslandSceneResolver → IslandSceneDefinition → island-scene component`。Scene Definition 只描述画什么，不包含金融字段。Renderer 只接收 Definition，不访问 Service、Repository 或 Storage。

Layer 顺序：background、water、terrain、vegetation、structures、paths、props、characters、effects、foreground。第一版使用 View + Image，不建设 Canvas、Sprite、Physics 或 Camera 系统。

PHASE 4C 当前产品路径为 Full Scene V1：每个主要状态使用一张完整 4:3 水彩插画，以保持纸张质感和构图完整。未来 Hybrid Scene V2 可复用背景与海水并叠加生活细节，但本阶段不实现。Stage N+1 必须继承 Stage N 的地形轮廓、岩石、岸线、镜头与尺度；Stage 3/4 Trait 分支也共享同一基础岛，只在植被、路径、物件、开放程度和生活细节上变化。

## Layout and Safe Area

全场景是页面主体，不放进 Card。母版接近 1:1，在 320–430px 宽度使用容器裁切而不拉伸；核心岛体位于中央视觉安全区，避开顶部导航、底部叙事覆盖和 Tab Bar。

## Motion

动画能力通过 `motionEnabled` 控制，只允许 10 秒以上的轻微环境位移。Renderer 支持 reduced-motion 媒体查询；关闭动画不影响内容。天气、完整昼夜系统与惩罚式环境不在本阶段。

## Missing Assets

Manifest 中未交付资源标记 `available: false`。Resolver 将其放入 `missingAssets` 并跳过渲染：开发环境输出 warning 和中性布局占位，生产环境静默保留场景 Surface 与叙事，不显示 broken image。

## Performance

Island 页按进入页面加载，App 启动不预加载。首页只解析最多一个 Preview 资源；完整场景第一包上限约 8 个同时可见图层。优先 WebP，并在交付前压缩与真机检查纹理内存。
