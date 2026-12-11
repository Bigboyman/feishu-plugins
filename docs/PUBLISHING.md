# 发布日期时间时钟

GitHub 仓库：[Bigboyman/feishu-plugins](https://github.com/Bigboyman/feishu-plugins)（私有，主分支 `main`）。飞书尚未上传，具体开发者中心入口待用户提供。

## 1. 生成构建交付物

在仓库根目录执行：

```sh
npm ci
npm test
npm run check
npm run pack:clock
```

根目录 `dist/` 为部署快照。`releases/dashboard-clock-v0.1.0.zip` 是静态文件包，旁边提供 SHA-256 校验文件。脚本会解压自校验所有文件，保证 `index.html` 位于包根目录。

## 2. 上传 GitHub

统一仓库为 `Bigboyman/feishu-plugins`，按产品与插件点位分类维护。首个插件目录为 `plugins/bitable/dashboard/clock`。

本机使用经官方 SHA-256 校验的 GitHub CLI，通过用户本人完成设备授权后上传。后续可使用 `gh auth status` 检查登录，然后正常提交和推送。当前仓库使用私有可见性；若飞书发布入口需要公开拉取源码，再核对调整。

提交根项目、插件源码、锁文件、说明和两份 dist 快照；不提交 node_modules、本机配置、密钥或登录凭据。发布版本可附 ZIP 和校验文件。

## 3. 核对飞书入口并联调

- 指南：[仪表盘插件开发指南](https://bytedance.larkoffice.com/docx/X0DRdskrpoxf8kxfFj1csLtNnmc)。
- 本地调试：启动 `npm run dev`，按当前飞书仪表盘“添加组件 → 更多 → 添加自定义插件”入口填入可访问的运行地址。此时不要加 `preview=1`，否则会进入独立浏览器演示模式。
- GitHub 仓库地址是源码地址；GitHub Pages 或其他 HTTPS 托管生成的网址才是运行地址，仓库建好不会自动开启 Pages。
- 官方示例声明 `output: "dist"`，本项目根目录同样声明该字段。如当前发布入口拉取 GitHub，需确认它支持本项目所用构建目录；当前根目录默认输出首个时钟插件，后续多插件发布需要逐个选择目标工程。
- **只有当前上传页面明确接受静态 ZIP 时，才选 `releases/dashboard-clock-v0.1.0.zip`。** 不将普通 ZIP 宣称为适用于所有飞书开发者中心的官方代码包。

真实环境验收：首次添加可保存、重新打开恢复配置、修改设置实时预览、协作修改同步、保存失败有提示、展示隐藏表单、全屏深色、最小容器可读、固定北京时间与秒数正常更新。

## 4. 准备插件中心资料

- 插件名：日期时间时钟
- 简短描述：在仪表盘显示每秒更新的北京时间，支持中文完整日期、全角冒号和自适应字号。
- 建议类别：效率；最终以当前页面分类列表为准。
- 图标：`plugins/bitable/dashboard/clock/public/clock.svg`。
- 项目代码地址：`https://github.com/Bigboyman/feishu-plugins`。若入口要求插件工程子目录，使用 `plugins/bitable/dashboard/clock`；需以当前表单支持情况为准。
- 使用录屏：需在真实飞书验收后录制，不超过 20 秒；当前只有独立预览截图。
- 当前日期格式固定为中文，界面文案提供中/英/日；市场是否接受这种固定格式需以实际审核意见为准。

发布到市场或企业应用的实际权限、必填项和审核要求，以该入口当时的页面为准。
