# 行程包编写指南

## 1. 一句话理解

行程包只负责“这次去哪、什么时候去、怎么走、现场要知道什么”；页面和视觉不写在行程包里。换目的地时修改 `content/trips/<trip-id>/`，不要改页面。

默认构建读取 `content/trips/mock-trip/`；它是夹具数据。正式内容包为 `content/trips/tokyo-kamakura-2026/`，通过环境变量选择，不需要修改页面代码。

## 2. 文件组成

```text
content/trips/<trip-id>/
├── manifest.json   # 行程身份、日期、时区、默认城市、节点清单
├── days.json       # 每日亮点、提醒、步行量、方案、时间轴和路线
├── nodes.json      # 住宿、餐食、交通、景点、活动的详细资料
├── media-sources.json   # 原始图片来源与节点归属
├── media-manifest.json  # 构建图片的尺寸、字节数和 SHA-256
└── assets/              # 只属于该行程包的本地图片
```

构建时，`tools/generate-content.mjs` 合并并验证这三个文件，再生成只读 TypeScript 数据。不要手改生成文件。

## 3. manifest 必填信息

- `schemaVersion`：当前必须为 `1.0.0`。
- `tripId`、`revision`、`title`。
- `timezone`：例如 `Asia/Tokyo`，用于判断旅行前/中/后。
- `startDate`、`endDate`：`YYYY-MM-DD`。
- `defaultCity`：名称、英文地址、经纬度；定位失败时使用。
- `weatherPolicy`：高温阈值和雨天条件；V1 仅由 Mock 天气触发。
- `dayIds`、`nodeIds`：必须和实际文件一致。
- `themeId`：行程默认主题。
- `contentVerifiedAt`：本次内容总核验日期。

## 4. 每日结构

每一天必须包含：

- `title`、`highlights`：先告诉用户今天为什么值得去。
- `reminders`：放在当天头部提醒区，不要藏在文章末尾。
- `walking`：总步行公里数、估算步数、最长户外连续步行分钟数。
- `variants.main`：主方案。
- `variants.heat`、`variants.rain`：可选差异包，只表达相对主方案的变化。

户外连续步行必须不超过 30 分钟；超过就拆段，并提供咖啡馆、室内点或公共交通休息。

路线段字段：

```json
{
  "id": "s1",
  "fromNodeId": "hotel",
  "toNodeId": "garden",
  "mode": "metro",
  "straightLineKm": 5.2,
  "practicalMinutes": { "min": 25, "max": 30 },
  "color": "teal"
}
```

`straightLineKm` 用来快速判断迁移量；真正执行看 `practicalMinutes` 和交通详情。地图画布只显示编号、方向线和 `S1/S2`，长文字放在地图下方。

## 5. 五类节点

所有节点共用：

- `id`、`kind`、`title`、`location`。
- `heroMedia`：1–3 张真实、非 AI、无水印照片。
- `summary`：大白话、短段落，先说为什么去和打卡什么。
- `sourceRefs`、`verifiedAt`：可追溯来源和核验日期。
- 可选 `notice`、`audio`、`photography`、`souvenirIds`。

类别特有字段：

| 类别 | 必须说明 |
|---|---|
| `accommodation` | 入住/退房、行李、前台状态 |
| `food` | 营业状态、预约/Walk-in、招牌、预算、Visa |
| `transport` | 上下车点、班次或兜底说明 |
| `attraction` | 营业状态、门票、预约、建议停留 |
| `activity` | 营业状态、预约、天气依赖/取消规则 |

餐厅、景点、活动的营业信息不能留空。不确定时要写成结构化 `unknown`，例如：

```json
{
  "status": "unknown",
  "reason": "临时班次需当周复核",
  "checkedAt": "2026-08-06",
  "sourceRefId": "boat-source"
}
```

## 6. 图片和摄影卡

头图规则：

- 必须真实、客观、清楚地展示地点精髓。
- 禁止 AI 生成/合成、禁止水印。
- 必须记录 `sourceUrl`、尺寸、替代文本和校验值。
- 全局缩略图上限 100KB；东京离线内容包进一步限制为单张不超过 50KB。

摄影卡保持轻量：最佳机位、最佳时间、一条手机技巧、一条注意事项和一张热门参考图即可。社交媒体链接只是参考来源，不能假装已经获得发布授权。

## 7. 地址和地图

`location` 至少包括英文地点名、英文地址、纬度和经度。页面会基于它提供：

- 一键复制英文地址。
- 复制英文地点名 + 地址。
- 微信地图位置。
- Google Maps 标准搜索链接。

不要把 Google Maps 截图写进内容包充当实时地图；截图容易过期，也可能出现文字重叠。路线方向由坐标和路线段生成，详细导航交给地图应用。

## 8. 错误码与修复方向

| 错误码 | 含义 |
|---|---|
| `SCHEMA_VERSION_REQUIRED` | 行程 schema 不是 1.0.0 |
| `NODE_REFERENCE_INVALID` | 日期或清单引用了不存在的节点 |
| `NODE_HOURS_REQUIRED` | 餐食/景点/活动缺少营业状态 |
| `NODE_SOURCE_REQUIRED` | 缺少来源或核验日期 |
| `NODE_LOCATION_INVALID` | 经纬度非法 |
| `MEDIA_HERO_COUNT_INVALID` | 头图不是 1–3 张 |
| `MEDIA_AI_FORBIDDEN` | 图片被标记为 AI |
| `MEDIA_WATERMARK_FORBIDDEN` | 图片被标记为有水印 |
| `MEDIA_SOURCE_REQUIRED` | 图片缺来源或替代文本 |
| `DAY_WALKING_INVALID` | 步行值非法或户外单段超过 30 分钟 |
| `WEATHER_VARIANT_REFERENCE_INVALID` | 天气方案继承了不存在的方案 |
| `ROUTE_POINT_INVALID` | 路线引用无效节点或距离非法 |

## 9. 修改后的验证

```bash
TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=wireframe npm run generate
npm test -- tests/contract/tokyo-package.test.ts tests/contract/content-media.test.ts
TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=wireframe npm run build
```

只有命令通过，才能说明“结构与静态合同通过”。营业事实是否仍准确、图片是否确切匹配地点，需要内容负责人另行复核。
