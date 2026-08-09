# 可换行程包与主题包的旅行助手技术框架设计

**状态：** WorkBuddy 研发交付版；三项技术决定及 V1.0 无后端边界于 2026-08-04 确认，地图简化规则于 2026-08-06 更新  
**日期：** 2026-08-04  
**目标载体：** 微信原生小程序，可交给 WorkBuddy 继续加工  
**首个实例：** 2026-08-18 至 2026-08-20 东京与镰仓三日行程

**配套产品设计：** `2026-08-06-travel-assistant-product-design.md`  
**配套实施计划：** `../plans/2026-08-04-travel-assistant-core-framework.md`  
**交接入口：** `../../WORKBUDDY-HANDOFF.md`

文档分工：产品设计定义用户、流程、页面和体验验收；本文件定义依赖方向、数据协议、状态机、接口、安全边界和测试架构；实施计划把本文件拆成可以逐项执行和验证的开发任务。

## 1. 目标

搭建一个长期稳定的旅行助手框架，使三类内容彼此解耦：

1. **框架层（确定性）**：登录欢迎、旅行状态、地图与时间轴、定位与天气、节点详情、搜索、提醒备注、语音、离线与 PDF。
2. **行程包（变量）**：目的地、日期、路线、住宿、交通、餐食、活动、营业时间、天气预案、图片、音频、摄影卡与来源。
3. **主题包（变量）**：颜色、字体、插画、登录地图、卡片样式、液态玻璃强度与动画。

框架升级不能破坏既有行程包；替换行程或主题时，页面路由、交互语义和数据安全边界保持不变。

东京首个行程包的实例约束：东京三日统一住宿为**东京君悦酒店（Grand Hyatt Tokyo）**；每日总览必须展示预计步行距离与步数，时间轴中住宿节点不得被普通景点卡代替。

## 2. 非目标

首版不做：

- 云服务器、自建服务端、云数据库或本机之外的用户数据库；这些统一进入 V2。
- 真正账号系统、手机号校验或服务端用户体系。
- AI 实时问答、在线自动改行程或多人协作编辑。
- 支付、代订、抢票或自动操作第三方账号。
- 后台 CMS；行程包先由结构化文件生成并经过人工验收。
- 在小程序中直接调用带密钥的天气或内容供应商接口。
- 复制第三方旅行产品的页面或受保护内容。

## 3. 核心架构决定

| 决定 | 结论 | 原因 |
|---|---|---|
| 客户端 | 微信原生小程序 + TypeScript | 地图、定位、音频、文件等原生能力更直接；避免跨端运行时增加体积与兼容层 |
| UI | WXML + WXSS + 自有轻量组件 | 首屏和 3G 性能优先，不引入大型 UI 框架 |
| 数据 | 版本化 JSON 行程包 | 便于 WorkBuddy、Skill 或人工替换行程，不把东京内容写死在页面里 |
| 主题 | 设计令牌 + 主题资源清单 | 主题只改变呈现，不改变业务结构 |
| 状态 | 小型显式状态机 + 页面局部状态 | 定位、天气、推荐方案和用户手动选择需要可预测的优先级 |
| 用户数据 | 本机存储 | 姓名和备注无需云端；降低隐私与账号复杂度 |
| 天气 | V1 仅 MockWeatherProvider；V2 再接 WeatherService + 安全后端 | V1 不使用云服务器、数据库或服务端；供应商密钥永不进入小程序包 |
| 地图 | 独立全屏原生地图页 | 避免原生地图与复杂浮层的层级冲突；首页只保留折叠式路线摘要 |
| 图片 | 真实照片资源清单，禁止 AI 图 | 符合用户对真实、客观、无水印头图的要求 |
| 音频 | 按需播放、按日预取 | 60–90 秒音频不随首屏一次性下载 |
| 搜索 | 本地索引 | 旅行现场即开即用，无需后端与 AI |

## 4. 总体依赖方向

```mermaid
flowchart TD
    UI[页面与组件] --> APP[应用用例层]
    APP --> DOMAIN[领域模型与状态机]
    APP --> PORTS[能力接口 Ports]
    ADAPTERS[微信与网络适配器] --> PORTS
    TRIP[行程包 JSON] --> DOMAIN
    THEME[主题包 Tokens 与 Assets] --> UI
    NOTES[本机姓名与备注] --> APP

    subgraph 固定框架
      UI
      APP
      DOMAIN
      PORTS
      ADAPTERS
    end

    subgraph 可替换变量
      TRIP
      THEME
    end
```

依赖规则：

- 页面只能通过应用用例读取行程与状态，不能直接解析原始 JSON。
- 行程包不得导入页面代码。
- 主题包不得改变字段、路由、按钮语义或状态机。
- 微信 API 只允许出现在 `adapters/wechat/`，便于测试和替换。
- V1 不连接真实天气供应商，只使用 Mock 状态验证推荐交互。
- V2 如接入真实天气，供应商只允许出现在安全后端，客户端只认识统一天气模型。

## 5. 运行时状态

### 5.1 旅行阶段

以行程时区而不是手机系统时区判断：

```text
PRE_TRIP  出发前：默认三日合并地图
IN_TRIP   旅行中：默认当日地图；收起后显示下一步和时间轴
POST_TRIP 旅行后：默认三日回顾；保留备注和 PDF
```

判断输入：`trip.timezone`、`trip.startDate`、`trip.endDate`、当前时间。

### 5.2 定位与天气状态机

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> LOCATING: 出发当日进入首页
    LOCATING --> WEATHER_LOADING: 获得定位或选择地点
    LOCATING --> FALLBACK_TOKYO: 拒绝/超时/失败
    WEATHER_LOADING --> READY: 天气成功
    WEATHER_LOADING --> FALLBACK_TOKYO: 天气失败
    READY --> WEATHER_LOADING: 手动切换地点
    FALLBACK_TOKYO --> LOCATING: 点击重新请求
    FALLBACK_TOKYO --> WEATHER_LOADING: 手动选择地点
```

状态规则：

- 首次只在旅行当天自动请求；出发前不打扰用户授权。
- 天气只需要城市级位置，默认申请模糊定位；只有用户主动查看“我的位置”时才考虑精确定位。
- 任一请求失败：当前位置回退东京；隐藏天气模块；显示“重新请求”。
- 手动地点优先于自动定位，直到用户再次选择“自动定位”。
- 不保存定位历史，不把经纬度写入备注或分析日志。

### 5.3 天气推荐方案

推荐不是强制切换：

```text
天气分类器 -> 推荐 variantId -> UI 打“推荐”标签
用户点击其他方案 -> manualOverride = true
同一天同一地点内不再自动覆盖用户选择
地点或日期改变 -> 重新计算推荐
```

首版规则：

- 强降雨或持续降雨：推荐 `rain`。
- 高温达到行程包设定阈值：推荐 `heat`。
- 其他情况：推荐 `main`。
- 若天气未知：不显示推荐标签，继续主行程。

天气阈值属于行程包，因为东京八月与北海道冬季的判断不同。

## 6. 页面与路由

| 路由 | 职责 | 是否固定 |
|---|---|---|
| `pages/onboarding/index` | 姓名输入、假登录、主题地图欢迎页 | 固定结构，背景来自主题/行程包 |
| `pages/welcome/index` | 900–1500ms 欢迎过渡；不承担真实加载 | 固定结构，话术来自行程包 |
| `pages/home/index` | 位置天气、方案推荐、地图/时间轴双视角、提醒 | 固定 |
| `pages/trip/index` | D1/D2/D3 总览、每天步行距离与强度 | 固定 |
| `pages/map/index` | 原生全屏地图、单日/三日路线、POI 筛选 | 固定 |
| `pages/detail/index` | 分类节点详情、头图、营业时间、音频、备注 | 固定模板 + 分类差异 |
| `pages/search/index` | 本地全文搜索 | 固定 |
| `pages/library/index` | PDF、离线资料、个人备注与设置 | 固定 |

### 6.1 首页

首页固定顺序：

1. Titlebar：行程标题、当前位置、天气摘要。
2. 定位或天气失败条（仅失败时）。
3. 主/炎热/雨天方案与推荐标签。
4. 地图/时间轴切换。
5. 地图摘要或“下一步”。
6. 提醒与用户备注。
7. 分类时间轴。

### 6.2 详情模板

所有节点都有一致骨架，但字段随类型变化：

```text
头部注意事项
真实头图 1–3 张
类别专属关键事实
语音讲解
为什么值得去/吃/住/乘坐
怎么去、怎么执行
营业/班次/入住/预约与支付
最佳摄影点（适用时）
餐食或伴手礼（适用时）
地图、外链与个人备注
```

分类差异：

| 类型 | 关键时间字段 | 关键行动字段 |
|---|---|---|
| `accommodation` | 入住/退房 | 地址、前台、行李、返程锚点 |
| `food` | 营业时间/定休日 | 预约、Walk-in、预算、招牌、支付 |
| `transport` | 出发/班次/末班 | 上车点、换乘、票务、迟到风险 |
| `attraction` | 开放/最后入场 | 门票、预约、游览方向、禁忌 |
| `activity` | 开始/结束/签到 | 集合点、装备、取消政策、天气条件 |

## 7. 行程包协议

### 7.1 Manifest

```ts
interface TripPackageManifest {
  schemaVersion: '1.0.0';
  tripId: string;
  revision: number;
  title: string;
  timezone: string;
  startDate: string;
  endDate: string;
  defaultCity: LocationRef;
  welcomeCopy: string;
  weatherPolicy: WeatherPolicy;
  dayIds: string[];
  nodeIds: string[];
  themeId: string;
  contentVerifiedAt: string;
}
```

### 7.2 Day 与方案

```ts
interface TripDay {
  id: string;
  date: string;
  title: string;
  walking: {
    distanceKm: number;
    estimatedSteps: number;
    longestOutdoorSegmentMinutes: number;
  };
  variants: {
    main: DayVariant;
    heat?: DayVariant;
    rain?: DayVariant;
  };
}

interface DayVariant {
  id: string;
  timeline: TimelineEntry[];
  route: RoutePlan;
  replacedEntryIds?: string[];
}
```

天气方案存“差异”而不是复制整天：构建时合并到主行程，避免三套内容漂移。

### 7.3 节点联合类型

```ts
type TripNode =
  | AccommodationNode
  | FoodNode
  | TransportNode
  | AttractionNode
  | ActivityNode;

interface NodeBase {
  id: string;
  kind: 'accommodation' | 'food' | 'transport' | 'attraction' | 'activity';
  title: string;
  location: LocationRef;
  heroMedia: MediaAsset[];
  notice?: RichBlock;
  summary: RichBlock[];
  sourceRefs: SourceRef[];
  verifiedAt: string;
  audio?: AudioGuide;
  photography?: PhotographyCard;
  souvenirIds?: string[];
}
```

关键共享类型：

```ts
interface LocationRef {
  id: string;
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  googleMapsUrl?: string;
}

type OperationalSchedule =
  | {
      status: 'known';
      timezone: string;
      weekly: Array<{
        weekdays: number[];
        opensAt: string;
        closesAt: string;
        lastEntryAt?: string;
      }>;
      exceptions?: Array<{ date: string; note: string }>;
      verifiedAt: string;
      sourceRefId: string;
    }
  | {
      status: 'unknown';
      reason: string;
      checkedAt: string;
      sourceRefId?: string;
    };

interface SourceRef {
  id: string;
  url: string;
  publisher: string;
  sourceType: 'official' | 'booking' | 'map' | 'social' | 'editorial';
  checkedAt: string;
}

interface AudioGuide {
  id: string;
  remoteUrl: string;
  transcript: RichBlock[];
  durationSeconds: number;
  voiceStyle: 'young-female-travel-buddy';
}

type RichBlock =
  | { type: 'paragraph'; text: string; boldRanges?: Array<[number, number]> }
  | { type: 'bullets'; items: string[] }
  | { type: 'link'; label: string; url: string };
```

五类节点协议：

```ts
interface AccommodationNode extends NodeBase {
  kind: 'accommodation';
  checkInAt: string;
  checkOutAt: string;
  frontDeskHours?: OperationalSchedule;
  reservationRef?: string;
  luggageNotes?: string;
}

interface FoodNode extends NodeBase {
  kind: 'food';
  operationalSchedule: OperationalSchedule;
  reservation: {
    required: boolean;
    walkIn: 'yes' | 'limited' | 'no' | 'unknown';
    url?: string;
  };
  signatureItems: string[];
  budgetYen: { min: number; max: number };
  visaAccepted: 'yes' | 'no' | 'unknown';
}

interface TransportNode extends NodeBase {
  kind: 'transport';
  departureAt?: string;
  arrivalAt?: string;
  serviceSchedule?: OperationalSchedule;
  boardingPoint: LocationRef;
  alightingPoint: LocationRef;
  bookingUrl?: string;
  fallbackText: string;
}

interface AttractionNode extends NodeBase {
  kind: 'attraction';
  operationalSchedule: OperationalSchedule;
  admission: {
    required: boolean;
    priceYen?: number;
    advanceBooking: 'required' | 'recommended' | 'not-needed' | 'unknown';
    bookingUrl?: string;
  };
  suggestedDurationMinutes: number;
}

interface ActivityNode extends NodeBase {
  kind: 'activity';
  operationalSchedule: OperationalSchedule;
  startsAt?: string;
  checkInMinutesBefore?: number;
  booking: 'required' | 'recommended' | 'not-needed' | 'unknown';
  bookingUrl?: string;
  weatherDependency?: string;
  cancellationPolicy?: string;
}
```

约束：

- `attraction`、`activity`、`food` 必须有营业/活动时间结构；未知时明确写 `unknown`，不能留空或猜测。
- 运营性字段必须包含 `verifiedAt` 与来源。
- 详情正文只允许短段落、项目符号、加粗和链接，不允许任意 HTML。
- 标题、提醒和关键行动使用大白话，不使用营销套话。

### 7.4 真实媒体资源

```ts
interface MediaAsset {
  id: string;
  type: 'photo';
  role: 'hero' | 'reference' | 'souvenir';
  localPath?: string;
  remoteUrl?: string;
  sourceUrl: string;
  photographerOrOwner?: string;
  capturedAt?: string;
  aiGenerated: false;
  hasWatermark: false;
  width: number;
  height: number;
  focalPoint?: { x: number; y: number };
  alt: string;
  checksum: string;
}
```

构建校验：

- 头图 1–3 张。
- `aiGenerated` 必须为 `false`。
- `hasWatermark` 必须为 `false`。
- 必须有可追溯来源和替代文本。
- 图片失效时显示中性占位，不用 AI 图自动补位。

### 7.5 轻量摄影卡

```ts
interface PhotographyCard {
  bestSpots: Array<{ position: string; direction: string }>;
  bestTime: string;
  phoneTip: string;
  caution: string;
  referenceMediaId: string;
  redNoteSourceUrl?: string;
}
```

每处最多两个机位和一张参考图；不暴露专业相机参数体系。

## 8. 主题包协议

```ts
interface ThemePack {
  id: string;
  schemaVersion: '1.0.0';
  tokens: {
    color: Record<string, string>;
    typography: Record<string, string | number>;
    spacing: Record<string, number>;
    radius: Record<string, number>;
    elevation: Record<string, string>;
    motion: Record<string, number | string>;
  };
  assets: {
    onboardingMap?: string;
    illustrations?: Record<string, string>;
    icons?: Record<string, string>;
  };
  componentVariants: Record<string, string>;
}
```

主题安全边界：

- 不得隐藏注意事项、营业时间、失败态、门票或预约信息。
- 不得改变地图/时间轴的按钮语义。
- 动画关闭后功能仍完整；遵循系统减少动态效果偏好。
- 液态玻璃只影响允许的表面，不影响文字对比度和触控面积。
- 新主题通过截图对比、对比度和交互回归后才可发布。

## 9. 核心能力接口

```ts
interface TripRepository {
  loadManifest(tripId: string): Promise<TripPackageManifest>;
  loadDay(dayId: string): Promise<TripDay>;
  loadNode(nodeId: string): Promise<TripNode>;
  validatePackage(tripId: string): Promise<ValidationResult>;
}

interface LocationService {
  requestApproximate(): Promise<LocationResult>;
  selectManual(location: LocationRef): Promise<LocationResult>;
  clearManualOverride(): void;
}

interface WeatherService {
  getCurrent(location: LocationRef): Promise<WeatherSnapshot>;
}

interface MapService {
  buildRoute(dayIds: string[]): RouteViewModel;
  openDestination(location: LocationRef): Promise<void>;
  copyEnglishAddress(location: LocationRef): Promise<void>;
  copyNameAndAddress(location: LocationRef): Promise<void>;
  copyGoogleMapsLink(location: LocationRef): Promise<void>;
}

interface AudioGuideService {
  play(guide: AudioGuide): Promise<void>;
  pause(): void;
  stop(): void;
  getState(): AudioState;
}

interface NoteRepository {
  list(tripId: string, dayId?: string): UserNote[];
  create(input: NewUserNote): UserNote;
  update(id: string, content: string): UserNote;
  remove(id: string): void;
}
```

天气统一模型：

```ts
interface WeatherSnapshot {
  locationId: string;
  condition: 'clear' | 'cloudy' | 'rain' | 'heavy-rain' | 'storm' | 'unknown';
  temperatureC?: number;
  feelsLikeC?: number;
  precipitationProbability?: number;
  observedAt: string;
  expiresAt: string;
  source: string;
}

interface WeatherPolicy {
  heatThresholdC: number;
  heavyRainProbability: number;
  unknownFallbackVariant: 'main';
}
```

## 10. V1 无后端边界与 V2 天气接口预留

### 10.1 V1.0 已确认边界

V1.0 不部署云服务器、数据库或自建服务端：

- 定位可调用微信端能力，但定位结果不上传、不保存历史。
- 天气只使用 `MockWeatherProvider` 演示晴热、降雨、失败和重试状态。
- 姓名、备注、离线包和已下载 PDF 只保存在当前设备。
- 搜索只查询本地索引；埋点只写开发日志。
- `HttpWeatherProvider` 只保留接口设计，不进入 V1 构建、配置或发布清单。

### 10.2 V2 天气后端接口预留

客户端请求：

```text
GET /v1/weather/current?lat={rounded}&lng={rounded}&lang=zh-CN
```

后端职责：

- 保存供应商密钥。
- 将供应商字段转换为统一 `WeatherSnapshot`。
- 设置短时缓存，避免每次切页请求。
- 返回 `observedAt`、`expiresAt` 和 `source`。
- 记录技术错误，不记录用户姓名或精确定位历史。

版本安排：

1. V1：`MockWeatherProvider`，无需 AppID 或后端即可预览全部状态。
2. V2：实现 `HttpWeatherProvider` 和上述安全后端；缺少环境配置时拒绝启动真实天气构建。

## 11. 本机数据与假登录

假登录只保存：

```ts
interface LocalProfile {
  displayName: string;
  onboardingCompletedAt: string;
}
```

规则：

- 不生成 token，不向服务端发送姓名。
- 姓名可在“我的”中修改或清除。
- 欢迎 Loading 只是过渡动画，不能阻塞真实资源请求。
- 备注使用 `tripId + revision + dayId + nodeId` 关联；行程包升级时进行兼容迁移。

## 12. 备注与提醒

提醒来源分两类：

- `systemReminder`：行程包内的时间、预约、营业或天气提醒，不可删除，可标记已读。
- `userNote`：用户创建，可修改、删除，展示在同一提醒区域但带“我的备注”标签。

避免误操作：

- 删除备注后提供短暂撤销入口。
- 编辑中离开页面时先保存草稿到本机。
- 备注不会修改公共行程包，也不会同步给其他用户。

## 13. 搜索

构建阶段生成倒排索引，字段权重：

```text
标题 > 别名/区域 > 标签 > 正文 > 伴手礼/摄影提示
```

索引包含：节点、提醒、营业时间、预约、支付、交通、PDF 章节。用户备注单独追加到本机索引。无网络时仍可查询。

## 14. 语音讲解

- 每个节点最多一条 60–90 秒音频。
- 同一时间只能播放一条；切换节点自动停止上一条。
- 按钮状态：播放、暂停、继续、关闭、加载失败重试。
- 音频按需加载；进入当天行程后只预取下一处的音频元数据。
- 文稿同时保存在行程包，便于无声阅读和无障碍使用。

## 15. 地图与导航

地图只承担空间判断和导航入口：

- D1/D2/D3/全部四种图层。
- `markers` 对应行程节点；地图画布只显示珊瑚色编号针，不显示长地点名。
- `polyline` 对应预先生成的路线几何；使用青绿色方向线和 `S1/S2` 短分段号。
- 地点名称、交通方式、直线距离和实用耗时放在地图下方的对应清单，禁止覆盖在路线密集区。
- 全部模式颜色固定并配文字图例；地点编号和路线分段号使用不同颜色和形状。
- 首页地图可收起；全屏地图为独立页面。
- 点击节点进入详情，不在地图上承载长表单。
- 腾讯原生位置用于现场；Google Maps 提供带英文地点名和英文地址的标准搜索链接，复制后由用户选择打开。

路线几何与交通耗时来自行程包，不在客户端临时猜测。最终发布前，用真实地图与换乘工具复核。

### 15.1 地址与地图动作

每个有坐标的节点统一生成三种动作：

```ts
interface LocationActions {
  copyEnglishAddress(): Promise<ActionResult>;
  copyNameAndAddress(): Promise<ActionResult>;
  openWechatLocation(): Promise<ActionResult>;
  copyGoogleMapsUrl(): Promise<ActionResult>;
}

interface ActionResult {
  ok: boolean;
  code: 'success' | 'clipboard-failed' | 'location-unsupported' | 'invalid-location';
}
```

Google Maps URL 必须由纯函数生成：

```ts
function buildGoogleMapsSearchUrl(location: LocationRef): string {
  const query = encodeURIComponent(`${location.name}, ${location.address}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
```

要求：

- `wx.setClipboardData` 只复制预期字符串，不附加推广文案。
- `wx.openLocation` 使用行程包内已核验的经纬度和地点名。
- 地址为空或坐标非法时返回明确错误，不把空参数交给微信 API。
- 外部链接无法直接打开时，复制链接并提示用户到浏览器粘贴。

## 16. 离线与 3G 性能策略

项目内部预算，不等同于微信平台上限：

- 主包目标小于 1.5 MB。
- 首屏关键数据小于 350 KB，不含按需图片和音频。
- 列表缩略图单张目标小于 100 KB。
- 首屏不加载三日完整大图和全部音频。
- 当前日文本、路线摘要、地址和提醒随包可离线使用。
- 详情图片分级：低清占位 -> 可见区主图 -> 用户滑动后的第 2/3 张。
- 音频与完整 PDF 按需下载；已下载状态明确显示。
- 所有远程资源有超时、重试和占位状态。

## 17. 目录结构

```text
travel-assistant-mini/                         ← 整个旅行助手项目的总文件夹
├── miniprogram/                              ← 微信小程序固定框架；更换目的地时通常不动这里
│   ├── app.ts                                ← 总启动逻辑：加载姓名、行程包、主题和运行状态
│   ├── app.json                              ← 页面清单、底部导航和微信级配置
│   ├── app.wxss                              ← 全局基础样式与无障碍规则
│   ├── pages/                                ← 用户可以进入的完整页面
│   │   ├── onboarding/                       ← 假登录页：输入姓名、开启旅程
│   │   ├── welcome/                          ← 恶搞欢迎语和Loading过渡页
│   │   ├── home/                             ← 首页：定位天气、方案、地图/时间轴、下一步和提醒
│   │   ├── trip/                             ← 三日总览：比较每天路线、步行距离和强度
│   │   ├── map/                              ← 独立全屏地图：查看单日或三日合并路线
│   │   ├── detail/                           ← 景点、餐厅、住宿、交通和活动的详情页
│   │   ├── search/                           ← 本地搜索：景点、营业时间、预约、伴手礼和备注
│   │   └── library/                          ← 离线资料、PDF、姓名设置和全部备注
│   ├── components/                           ← 多个页面反复使用的小组件
│   │   ├── location-weather-bar/             ← 定位、手动切换位置、天气、失败和重新请求
│   │   ├── plan-switcher/                    ← 主行程、炎热、下雨方案及“推荐”标签
│   │   ├── route-summary/                    ← 可收起路线地图和迁移量摘要
│   │   ├── timeline/                         ← 管理一整天的时间轴
│   │   ├── timeline-entry/                   ← 时间轴中的一条住宿/餐食/交通/景区/活动记录
│   │   ├── reminder-panel/                   ← 合并展示系统提醒和用户备注
│   │   ├── hero-gallery/                     ← 详情页顶部1–3张真实图片滑动区
│   │   ├── audio-guide/                      ← 语音讲解的播放、暂停、继续、关闭和失败重试
│   │   └── node-facts/                       ← 分类展示营业、班次、入住、门票和预约等事实
│   ├── domain/                               ← 纯业务规则，相当于旅行助手的“大脑”
│   │   ├── trip/                             ← 行程阶段、每日方案、天气替换和五类节点规则
│   │   ├── location-weather/                 ← 定位和天气的成功、失败、回退东京与重试状态机
│   │   ├── notes/                            ← 备注新增、修改、删除、撤销和提醒合并规则
│   │   └── search/                           ← 本地搜索索引和结果排序规则
│   ├── application/                          ← 应用管家：组合行程、天气、备注等数据供页面使用
│   ├── ports/                                ← 能力“插座标准”：规定定位、天气、地图等要提供什么
│   ├── adapters/                             ← 接入插座的具体实现；可替换但不改变页面
│   │   ├── wechat/                           ← 微信定位、地图、音频、PDF等真实能力
│   │   ├── weather/                          ← V1 放 Mock；V2 才连接安全天气后端
│   │   └── storage/                          ← 保存本机姓名、备注和用户选择
│   ├── trip-packages/                        ← 可替换的行程数据，不把东京内容写死在页面中
│   │   └── tokyo-kamakura-2026/              ← 本次东京与镰仓三日行程包
│   ├── themes/                               ← 可替换的视觉皮肤，不改变交互和数据结构
│   │   ├── wireframe/                        ← 无视觉效果的线框测试主题
│   │   └── shin-edo-c1/                      ← 新江户插画＋有限液态玻璃正式主题
│   └── generated/                            ← 机器根据行程和主题自动生成；禁止手动修改
│       └── search-index/                     ← 预先生成的离线搜索索引
├── tools/                                    ← 开发、内容质检和资源处理工具
│   ├── validate-trip-package/                ← 检查营业时间、图片、来源、路线等是否完整
│   ├── build-search-index/                   ← 把行程内容制作成本地搜索索引
│   ├── optimize-media/                       ← 压缩图片和音频，适配3G网络
│   └── build-pdf/                            ← 用相同行程数据生成可下载的完整PDF攻略
├── tests/                                    ← 自动验收，防止修改后把已有功能弄坏
│   ├── unit/                                 ← 单条规则测试，如天气失败是否回退东京
│   ├── contract/                             ← 检查行程包和主题包是否符合数据协议
│   ├── component/                            ← 模拟按钮、播放器、地图/时间轴等组件交互
│   └── e2e/                                  ← 模拟从输入姓名到离线查看的完整用户流程
├── docs/                                     ← 给用户、开发者和WorkBuddy看的说明书
│   ├── CONTENT-GUIDE.md                      ← 如何创建或修改行程包
│   ├── THEME-GUIDE.md                        ← 如何制作新主题且不破坏框架
│   ├── WORKBUDDY-HANDOFF.md                  ← WorkBuddy如何安装、测试、构建和继续加工
│   └── PUBLISHING.md                         ← AppID、隐私声明、微信审核和发布步骤
└── project.config.json                       ← 微信开发者工具打开项目时读取的入口配置
```

目录阅读原则：

- **调整行程**：主要修改 `trip-packages/`。
- **更换视觉**：主要修改 `themes/`。
- **开发功能**：修改 `pages/`、`components/`、`domain/` 等固定框架。
- **不要手改**：`generated/`，因为下一次构建会自动覆盖。

## 18. 错误与降级

| 场景 | 用户看到什么 | 系统行为 |
|---|---|---|
| 定位拒绝/超时 | 东京 + 重新请求 | 不展示天气；允许手动选城市 |
| 天气失败 | 东京 + 重新请求 | 主行程保持可用；无推荐标签 |
| 行程包校验失败 | “攻略数据暂时不可用” | 阻止进入错误行程，保留离线 PDF 入口 |
| 图片失败 | 中性占位 + 重试 | 不自动使用 AI 替代图 |
| 音频失败 | 文字稿 + 重试 | 不影响详情阅读 |
| 地图失败 | 地址、路线文字、导航入口 | 时间轴与详情继续可用 |
| PDF 下载失败 | 在线详情仍可读 | 显示网络原因与重试 |
| 营业时间过期 | “需再次确认” | 不显示为已确认事实 |
| 备注写入失败 | 保留编辑内容 | 不关闭编辑器，提供再次保存 |

## 19. 隐私与安全

- 首次调用定位前展示用途说明；拒绝后产品仍可用。
- 只获取满足天气推荐所需的最低精度位置。
- 姓名、备注、最近选择均默认保存在设备本地。
- 不在日志中记录姓名、备注正文、精确经纬度或外部预订凭证。
- 所有外部 URL 使用白名单和 HTTPS。
- API 密钥、AppSecret、天气供应商密钥不得写入客户端、行程包或 Git。
- 第三方链接清楚标识，离开小程序前提示用户。

## 20. 内容可信度

每个动态事实标记：

```text
verified  已由官方来源核验
inferred  根据来源推断，页面明确提示
unknown   无法确认，不猜测
```

营业时间、价格、预约、交通班次、门票和支付方式属于高波动字段；在构建最终东京行程包时必须逐项核验，并记录核验日期和官方链接。

## 21. 测试策略

### 21.1 合同测试

- 行程包 schema 版本兼容。
- 所有景区/活动/餐厅包含营业时间状态与来源。
- 头图 1–3 张、真实图标记、无水印标记和来源完整。
- 三个天气方案引用的节点存在，差异合并不丢预约节点。
- 主题包只使用允许的 token 和资源槽。

### 21.2 单元测试

- 旅行阶段判定覆盖东京时区边界。
- 定位/天气失败回退东京。
- 晴热、降雨、未知天气的推荐规则。
- 用户手动方案不被同地点自动天气覆盖。
- 备注创建、修改、删除、撤销和行程版本迁移。
- 分类节点字段映射。
- 本地搜索排序与无结果状态。

### 21.3 组件测试

- 地图/时间轴保持日期和选中节点。
- 头图滑动到第 3 张后循环或停止符合定义。
- 音频播放、暂停、关闭和节点切换。
- 提醒与备注混排但标签清楚。
- 图片、音频和 PDF 失败态。

### 21.4 端到端与人工验收

- 姓名欢迎 -> 定位 -> 天气推荐 -> 地图 -> 时间轴 -> 详情 -> 备注 -> 返回首页。
- 用户拒绝定位后仍能完成全流程。
- 弱网、断网、低存储空间和远程资源超时。
- 真机 iPhone 微信验证触控、地图层级、音频中断和 PDF 打开。
- 320px 宽度、动态字体和系统减少动画设置。

## 22. 可观测性

首版只记录匿名技术事件：

- `trip_package_load_success/failure`
- `location_request_result`
- `weather_request_result`
- `variant_recommended/selected`
- `map_opened`
- `audio_play_result`
- `pdf_open_result`
- `resource_load_failure`

不记录姓名、备注内容、具体定位或搜索原文。没有分析后端时，这些事件只写开发日志，不伪装为已上线埋点。

## 23. WorkBuddy 交付边界

交付包包括：

- 可直接打开的微信原生小程序工程。
- Mock 天气与 V2 真实天气的接口定义；V1 不包含真实天气服务实现。
- 东京行程包与 C1 主题包。
- `WORKBUDDY-HANDOFF.md`：如何让 WorkBuddy 修改行程、生成新主题、运行校验和打开微信开发者工具。
- `PUBLISHING.md`：测试号、正式 AppID、合法域名、隐私声明、审核与发布清单。
- 机器可读验收命令与人工真机检查表。

WorkBuddy 是继续加工本地工程的执行入口，不等同于小程序发布平台。正式分享仍需要微信小程序账号、AppID、开发者工具、域名/后端配置和平台审核。没有 AppID 时先使用测试号验证非云开发流程。

## 24. 实施阶段

### Phase 1：框架骨架

- 原生小程序、路由、线框主题、Mock 行程包。
- 假登录、首页双视角、分类时间轴、详情模板、搜索与备注。
- Mock 定位/天气全状态。

### Phase 2：微信能力接入

- 真机定位权限与手动切换。
- 原生地图、导航、音频、下载和 PDF。
- 在微信开发者工具中核验当前基础库 API 与隐私要求。

### Phase 3：东京内容包

- 逐项核验营业时间、预订、交通、门票、支付和路线。
- 准备真实无水印头图、摄影参考图、语音和 PDF。
- 生成本地索引并执行内容合同测试。

### Phase 4：C1 主题包

- 安装并使用 Product Design 能力完成正式皮肤。
- 新江户插画、有限液态玻璃和动画。
- 弱网、可读性和减少动画测试。

### Phase 5：V1 发布准备

- AppID、隐私声明与审核材料；不配置天气后端、云数据库或自建服务端。
- 真机回归、内容复核、资源体积与离线验收。
- WorkBuddy 交接与旅行规划 Skill 抽象。

### V2：在线能力

- 安全天气后端与合法域名。
- 需要跨设备同步时再设计账号、数据库、迁移、隐私和删除机制。
- V2 不得反向破坏 V1 的离线行程包、主题包与本机数据能力。

## 25. 技术验收标准

框架技术设计完成后的实现必须满足：

1. 同一套页面可加载至少两个不同的测试行程包，无页面代码修改。
2. 同一行程可切换线框主题和 C1 主题，无业务状态丢失。
3. 定位或天气任一失败都回退东京、隐藏天气并可重新请求。
4. 成功天气只推荐方案，不覆盖用户手选方案。
5. 五类节点在时间轴和详情页有可识别的不同表达。
6. 景区、活动和餐食详情必须显示营业时间或明确未知状态。
7. 头图为 1–3 张真实、无水印、非 AI 图片，并有来源清单。
8. 备注可新增、修改、删除并与系统提醒同区展示。
9. 无网络时仍能查看当前日文本、地址、提醒和已下载内容。
10. 微信开发者工具构建、自动测试和 iPhone 真机主流程均通过。

## 26. 已确认的三个技术决定

1. **天气后端**：V1 只使用 Mock，不配置云服务器、数据库或真实天气后端；V2 再实现。
2. **本机数据**：姓名与备注首版只存在当前设备，不做跨手机同步。
3. **技术栈**：使用微信原生小程序，不使用 Taro/uni-app。

以上均已确认。后续按独立计划逐步实施；此设计本身不代表代码已经实现。
