# 汐迹

> 生活流过，自有痕迹。

记录每一笔收支，让生活慢慢长成一座属于你的岛。看见钱去了哪里，也看见日子留下的痕迹。

当前完成：

- PHASE 0：产品与技术架构
- PHASE 1A：微信小程序可运行骨架
- PHASE 1B：核心数据基础设施
- PHASE 1C：真实记账体验
- PHASE 1D：日常记账基础（月份、搜索筛选、分类管理与支付方式）
- PHASE 2：月度与分类预算、消费节奏和剩余预算
- PHASE 2.5：语义化视觉基础、页面层级与正式资产契约
- PHASE 3：月度分析、六个月趋势与规则型生活洞察
- PHASE 4A：统一日期语义与首个 Island 数据原型
- PHASE 4B：岛屿美术方向、分层场景契约与首个 Living Scene Renderer
- PHASE 4B.2：Island System V2、六维生活气质与每日演化边界
- PHASE 4C：Formation × Life Trait 分支完整场景 Artwork 接入系统

## 本地运行

1. 打开微信开发者工具并选择“导入项目”。
2. 项目目录选择本仓库根目录。
3. 公开仓库默认使用微信游客模式 `touristappid`；真机调试或发布前，请在 `project.config.json` 中换成自己的 AppID，且不要提交个人配置。
4. 点击“编译”，应看到首页与 5 个底部 Tab。
5. 从首页点击“＋”，即可新增真实账单；账单会持久化在微信本地 Storage。

## 测试

项目使用 Node.js 内置测试运行器，无第三方依赖：

```sh
node --test tests/*.test.js
```

产品原则、数据模型和阶段边界见 [docs/architecture.md](docs/architecture.md)。

## 公开仓库隐私说明

- `project.private.config.json`、环境文件、密钥和本机配置均不会提交。
- 正式微信 AppID 已替换为 `touristappid`。
- 反馈邮箱为公开占位地址，发布前请替换为专用的项目支持邮箱。
- 大型美术源文件和参考素材保留在本地，不进入仓库；运行时所需图片仍保留。
