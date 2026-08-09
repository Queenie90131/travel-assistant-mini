# 旅行助手微信小程序

这是一个**微信原生小程序 V1 原型**。固定产品框架、可替换行程包和可替换主题包彼此分离。仓库同时包含结构验证用的 `mock-trip`，以及可构建的 `tokyo-kamakura-2026` 东京镰仓内容包；默认选择仍保持 mock，避免把样例误当正式内容。

## 当前能做什么

- 假登录与欢迎过渡。
- 每日地图/时间轴双视角、步行量和分段迁移信息。
- 住宿、餐食、交通、景点、活动五类详情。
- 地址复制、微信地图、Google Maps 查询链接。
- 本机备注、提醒、搜索、语音入口、PDF/离线资料入口。
- 定位失败回退东京；天气使用 Mock 数据验证推荐逻辑。
- 构建前校验行程、主题、主包、首屏和图片资源预算。
- 东京包内置经来源与校验值约束的真实地点图片；离线缩略图单张不超过 50KB。

## 明确不在 V1 范围

- 后端、数据库、账号系统和跨设备同步。
- 真实天气接口、在线自动改行程、支付、代订和 CMS。
- 正式 AppID、微信审核、发布和真机通过结论。

## 本地运行

要求 Node.js 24。

```bash
npm install
npm run check
```

构建成功后，用微信开发者工具导入仓库根目录；`project.config.json` 会把小程序目录指向 `dist/miniprogram/`。当前配置使用 `touristappid`，只能做本地预览，上传前必须替换为归属方真实 AppID。

常用命令：

```bash
npm run typecheck   # TypeScript 静态检查
npm test            # 单元、合同、组件和流程测试
npm run generate    # 校验并编译行程包与主题包
npm run build       # 生成 dist/miniprogram 并检查资源预算
npm run check       # 依次执行全部检查
```

选择构建组合：

```bash
# 结构线框样例
TRAVEL_TRIP_ID=mock-trip TRAVEL_THEME_ID=wireframe npm run build

# 东京内容 + 线框主题
TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=wireframe npm run build

# 东京内容 + 新江户 C1 主题
TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=shin-edo-c1 npm run build
```

不要手动修改 `src/miniprogram/generated/` 或 `dist/`，它们由构建命令生成。

## 从哪里开始看

- [产品设计](docs/superpowers/specs/2026-08-06-travel-assistant-product-design.md)
- [技术设计](docs/superpowers/specs/2026-08-04-travel-assistant-technical-design.md)
- [研发实施计划](docs/superpowers/plans/2026-08-04-travel-assistant-core-framework.md)
- [WorkBuddy 交接](docs/WORKBUDDY-HANDOFF.md)
- [行程包编写](docs/CONTENT-GUIDE.md)
- [主题包编写](docs/THEME-GUIDE.md)
- [微信运行核验](docs/WECHAT-RUNTIME-CHECKLIST.md)

## 当前事实边界

仓库内的 mock 图片和 `example.com` 来源只用于结构与交互验证，不能当作东京正式内容或对外发布素材。东京包与 mock 包在构建时隔离复制；营业、班次、支付等高波动事实仍需在出发前按详情页来源复核。自动测试通过不等于微信开发者工具或 iPhone 真机通过。
