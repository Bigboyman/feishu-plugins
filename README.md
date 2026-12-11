# 飞书插件

集中维护飞书插件的项目，按产品、插件点位、具体功能三级分类。后续飞书插件统一收录到这里。

GitHub 仓库：[Bigboyman/feishu-plugins](https://github.com/Bigboyman/feishu-plugins)（公开，无需登录即可查看源码和下载版本附件）。

## 插件目录

| 产品 | 点位 | 插件 | 路径 | 状态 |
| --- | --- | --- | --- | --- |
| 多维表格 | 仪表盘 | [日期时间时钟](plugins/bitable/dashboard/clock/README.md) | `plugins/bitable/dashboard/clock/` | 本地构建和浏览器验证通过；待真实飞书联调 |

后续分类按实际需求增加：多维表格侧边栏、字段捷径、自动化，以及其他飞书产品。不同插件独立说明、构建和版本管理，不混用上传协议。

## 日期时间时钟

```text
2026年10月11日 12：12：00
```

- 显示当前日期时间，固定北京时间 `Asia/Shanghai`，24 小时制。
- 每秒读取设备当前时间，月份、日期、时、分、秒均补零，使用全角冒号 `：`。
- 切回后台页面时立即更新，避免逐秒累加造成计时漂移。
- 可设置标题、标题显隐、外观和字号，配置变化实时预览。
- 适配飞书仪表盘创建、配置、展示和全屏状态；全屏使用深色主题。
- 飞书内通过 Dashboard SDK 保存配置，独立预览使用浏览器本地存储。
- 设置界面提供中、英、日三种语言；日期时间始终保留用户要求的中文格式。
- 不读取或写入多维表格记录，不需要后端或应用密钥。

![桌面预览](docs/screenshots/desktop-settings.png)

## 本地运行

Node.js 22.18 或更高版本。

```sh
npm ci
npm run dev
```

独立预览可使用 `?preview=1`；只看展示区用 `?preview=1&mode=view`，全屏预览用 `?preview=1&mode=fullscreen`。独立预览不等于飞书宿主验收。

```sh
npm test
npm run check
npm run pack:clock
npm run preview
```

## 构建与交付

- `plugins/bitable/dashboard/clock/dist/`：插件自己的编译产物。
- `dist/`：当前时钟插件的部署快照。根目录 `package.json` 声明 `output: "dist"`，参考官方仪表盘示例。
- `releases/dashboard-clock-v0.1.0.zip`：打包后的静态文件及相邻 SHA-256 校验文件，运行 `npm run pack:clock` 生成。
- ZIP 根目录直接包含 `index.html`、图标和 `assets/`；不包含源码、依赖或登录信息。

新版开发者中心支持仪表盘插件通过公开 GitHub 仓库部署。本仓库已设为公开，根目录 `output: "dist"` 指向当前时钟的编译快照；发布入口为[多维表格开发者中心](https://feishu.feishu.cn/base/developer/)。ZIP 保留作为静态交付物，不将其当作已验证的开发者中心专用上传包。详见 [发布说明](docs/PUBLISHING.md)、[官方文档核对](docs/DEVELOPER_CENTER_REVIEW.md) 和 [验证记录](docs/VALIDATION.md)。

## 当前发布状态

- 本地项目已建立并初始化 Git。
- GitHub 仓库：`Bigboyman/feishu-plugins`，主分支 `main`。时钟文件包在[版本发布页](https://github.com/Bigboyman/feishu-plugins/releases/tag/dashboard-clock-v0.1.0)提供。
- 飞书发布入口已按用户提供的官方指南确认；尚未在开发者中心创建商品、发布插件或完成真实宿主联调。

## 来源与许可

[开发调研](docs/RESEARCH.md)记录官方指南、SDK 和模板出处。按钮样式改编自 AhSiber 的 Uiverse/Galaxy MIT 素材，署名见源码及 [第三方说明](THIRD_PARTY_NOTICES.md)。项目代码采用 [MIT](LICENSE)。
