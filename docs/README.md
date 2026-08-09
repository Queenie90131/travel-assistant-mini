# 旅行助手项目文档索引

## 先读哪一份

| 读者 | 第一份文档 | 接着阅读 | 用途 |
|---|---|---|---|
| 产品/作品答辩评委 | `superpowers/specs/2026-08-06-travel-assistant-product-design.md` | `superpowers/specs/2026-08-04-travel-assistant-technical-design.md` | 理解问题、用户、产品结构、关键取舍和验收标准 |
| WorkBuddy/研发 | `WORKBUDDY-HANDOFF.md` | 技术设计 + 实施计划 | 按边界搭建微信原生小程序，不误把设计稿当成已完成代码 |
| 内容编辑/旅行策划 | `CONTENT-GUIDE.md` | 东京镰仓行程包 | 修改行程数据，不改固定页面 |
| 主题设计师 | `THEME-GUIDE.md` | C1 主题包 | 更换皮肤，不改变业务结构 |
| 测试/发布人员 | `WECHAT-RUNTIME-CHECKLIST.md` | WorkBuddy 交付清单 | 真机、隐私、AppID、审核和发布 |

## 当前正式交付物

1. 产品设计：`superpowers/specs/2026-08-06-travel-assistant-product-design.md`
2. 技术设计：`superpowers/specs/2026-08-04-travel-assistant-technical-design.md`
3. 开发实施计划：`superpowers/plans/2026-08-04-travel-assistant-core-framework.md`
4. WorkBuddy 交接：`WORKBUDDY-HANDOFF.md`
5. 行程审核 PDF：`../output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf`

## 当前状态边界

- 已具备：个性化行程审核 PDF、产品与技术文档、微信原生小程序框架源代码、Mock 行程与主题、自动测试和构建流程。
- 当前内容：小程序加载的是 `mock-trip`，不能当作最终东京镰仓成品。
- 尚未完成：东京正式行程包与全部真实媒体、微信开发者工具运行证据、iPhone 真机验证、AppID 配置、平台审核和发布。
- V1 已确认不使用云服务器、数据库、自建服务端或真实天气供应商。
- 后续顺序：导入开发者工具验证框架 → 装载东京行程包 → 完成并复核 C1 正式皮肤 → 真机与发布准备。
