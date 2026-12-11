# 飞书仪表盘插件调研

核对日期：2026-12-11。通过用户指定的 Lightpanda 浏览官方指南和官方示例，并对照已安装 SDK 的 TypeScript 声明。

## 已确认

1. [仪表盘插件开发指南](https://bytedance.larkoffice.com/docx/X0DRdskrpoxf8kxfFj1csLtNnmc)提供仪表盘专用 SDK、官方模板和发布说明。插件有创建、配置、展示、全屏四种状态。
2. 创建状态的数据尚未落库，不能调用 `getConfig()` 和 `getData()`；设置通过 `saveConfig()` 保存。本插件没有数据绑定，使用 `dataConditions: []`。
3. 配置状态采用左侧预览、右侧表单，表单宽 340px，底部预留约 70px；修改配置应实时刷新预览。小容器需自适应，全屏需切换深色模式。
4. 官方指南允许托管运行地址用于“添加自定义插件”。GitHub 仓库地址用于源码管理，不等同于网页运行地址。
5. [官方倒计时示例](https://github.com/Lark-Base-Team/Count-Down)的 README 说明：通过 `package.json` 的 `output` 指定部署目录，提交前须构建更新产物。其 package.json 使用 `output: "dist"`。本项目参考该约定提交编译快照，没有复制示例业务源码。
6. 官方指南的插件中心发布清单包含名称、项目代码地址、简述、类别、使用录屏；图标推荐 SVG，录屏不超过 20 秒。指南另要求市场插件支持中、日、英三种界面语言。
7. 本次已安装并核对 `@lark-base-open/js-sdk@1.0.2`，包含 `dashboard`、`DashboardState`、`getConfig`、`saveConfig`、`getTheme`、`onThemeChange`、`onConfigChange`、`setRendered`。状态由 URL 的 `isCreate=1`、`isConfig=1`、`isFullScreen=1` 识别。

## 不混用的流程

[开放平台插件概述](https://open.feishu.cn/document/base-extensions/base-extension-introduction)当前页面列出的记录视图、数据表视图、自动化插件，与仪表盘点位不同。其 `opdev upload` 工作流不能直接视为仪表盘插件的上传流程；字段捷径的 `pack:field` 也不能用于本插件。

## 待核对

- 用户所说的开发者中心具体网址和当前上传表单。
- 该入口使用 GitHub 源码、已托管的运行网址还是上传静态 ZIP；如有代码包要求，需继续核对清单、大小和目录结构。
- GitHub 已确认目标账号为 `Bigboyman`，仓库为 `feishu-plugins`，使用私有可见性。若飞书需要公开拉取代码，再核对其访问要求。
- 真实飞书创建/保存/重开、主题切换、全屏、窄容器和移动端表现。

目前不把本地构建或模拟宿主验证描述为飞书官方审核通过。
