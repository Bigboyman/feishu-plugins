# 验证记录

日期：2026-12-11，环境：Windows、Node.js 22.18.0。

## 自动检查

- `npm test`：5 项通过。覆盖精确格式、全角冒号、北京时间跨年零点、闰日、补零、延迟回调的下一秒对齐和不合法配置回退。
- `npm run check`：TypeScript 类型检查通过，Dashboard 方法按真实 SDK 类型编译。
- `npm run pack:clock`：构建成功，ZIP 根目录入口正确，解压内容逐文件比对通过，生成 SHA-256。
- `npm audit`：本次安装和核对时未报告已知漏洞。锁文件随项目保存。

SDK 的全部能力被打入延迟加载模块，构建器提示单模块超过 500kB；独立预览首屏不加载 SDK。该提醒不影响构建，但真实飞书里的加载性能仍需联调观察。

## 页面验证

先用 Lightpanda 读取并结构化提取本地页面的时间、设置标题、保存按钮。因其不能验证真实渲染，再用 Chromium 检查：

- 当前时间符合 `YYYY年MM月DD日 HH：mm：ss`，自动跨秒更新。
- 独立预览保存标题/主题后，刷新恢复设置。
- 1280×800 桌面显示；375×812 窄屏文档宽度 375px，没有横向溢出。
- 280×180 展示区隐藏配置表单，时间宽度未溢出。
- 全屏预览切换深色并隐藏设置。
- [桌面配置截图](screenshots/desktop-settings.png)、[窄屏配置截图](screenshots/mobile-settings.png)、[全屏截图](screenshots/fullscreen.png)已实际查看。

## 模拟飞书宿主

通过 iframe 加载真实构建页面，并以模拟 Dashboard SDK 检查宿主交互：

- Create 不调用 getConfig，保存 customConfig 和空 dataConditions；保存回显不会误报未保存。
- Config 恢复设置并应用协作者的配置事件。
- View 隐藏表单；FullScreen 强制深色。
- saveConfig 返回 false 时提示保存失败。
- 配置加载失败时禁用保存；点击重试后可恢复。

以上是 SDK 交互契约的模拟验证。尚未在真实飞书仪表盘安装，也尚未完成开发者中心代码上传、运行校验或发布审核。
