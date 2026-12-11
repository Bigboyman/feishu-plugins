# 飞书插件项目

- 后续开发的飞书插件统一收录到本项目，按产品和插件点位分类，插件拥有独立目录与说明文档。
- `plugins/bitable/dashboard/`：多维表格仪表盘插件。
- 后续可新增 `plugins/bitable/sidebar/`、`plugins/bitable/field-shortcut/`、`plugins/bitable/automation/`，有实际插件时再创建。
- 仪表盘插件按仪表盘 SDK 开发，不能套用记录视图、工作台小组件或字段捷径的上传命令。
- 上传和发布方式以用户实际的开发者中心入口及官方最新要求为准。
- 不提交访问令牌、飞书登录信息、应用密钥或本机配置。
- 修改源码后运行 `npm test`、`npm run check`、`npm run pack:clock`，提交更新后的 dist。
