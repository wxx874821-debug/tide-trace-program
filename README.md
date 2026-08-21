# 汐迹

> 生活流过，自有痕迹。

汐迹是一款本地记账微信小程序。除了记录收支，它还会根据一段时间里的生活节奏，慢慢改变首页的小岛。

## 现在可以做什么

- 记录、修改和删除收支
- 按月份、分类、支付方式和关键词查账
- 设置月度预算和分类预算
- 查看消费分类、月度趋势和简单提示
- 回顾一段时间里的账目变化
- 设置本地提醒
- 根据长期记录生成岛屿状态

所有账单都保存在微信本地 Storage。目前没有账号系统、云数据库或第三方统计。

## 本地运行

1. 打开微信开发者工具，选择“导入项目”。
2. 项目目录选择仓库根目录。
3. 点击“编译”即可运行。

仓库使用 `touristappid`，适合预览。真机调试或发布前，请在 `project.config.json` 中换成自己的 AppID，不要提交 `project.private.config.json`。

## 测试

项目没有第三方运行依赖，安装 Node.js 后执行：

```sh
node --test tests/*.test.js
```

## 目录

- `miniprogram/pages`：页面
- `miniprogram/components`：通用组件
- `miniprogram/services`：记账、预算、分析等业务逻辑
- `miniprogram/repositories`：本地数据读写
- `miniprogram/assets`：图标和岛屿图片
- `tests`：自动化测试

图标和图片来源见 `docs/icon-licenses.md` 与 `docs/island-asset-licenses.md`。
