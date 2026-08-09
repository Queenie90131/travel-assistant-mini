---
name: 旅行助手 C1 新江户手账
description: 把真实旅行行动信息装进一册明亮、克制、可随身翻阅的东京路线手账。
colors:
  route-navy: "#17324d"
  bay-teal: "#087f80"
  pin-coral: "#ed625c"
  sun-yellow: "#f5bd42"
  sea-mint: "#9fd9d4"
  travel-paper: "#eef4ef"
  warm-white: "#fffaf0"
  secondary-ink: "#526b68"
  divider: "#d5e0dc"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, sans-serif"
    fontSize: "58rpx"
    fontWeight: 800
    lineHeight: 1.14
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, sans-serif"
    fontSize: "48rpx"
    fontWeight: 800
    lineHeight: 1.18
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, sans-serif"
    fontSize: "25rpx"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, sans-serif"
    fontSize: "22rpx"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  tag: "8rpx"
  control: "14rpx"
  field: "18rpx"
  card: "28rpx"
  glass: "32rpx"
  pill: "999rpx"
spacing:
  xs: "8rpx"
  sm: "14rpx"
  md: "24rpx"
  lg: "34rpx"
  xl: "48rpx"
components:
  button-primary:
    backgroundColor: "{colors.route-navy}"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.pill}"
    height: "94rpx"
    padding: "0 28rpx"
    typography: "{typography.label}"
  card-editorial:
    backgroundColor: "{colors.warm-white}"
    textColor: "{colors.route-navy}"
    rounded: "{rounded.card}"
    padding: "30rpx"
  input-primary:
    backgroundColor: "#ffffff"
    textColor: "{colors.route-navy}"
    rounded: "{rounded.field}"
    height: "94rpx"
    padding: "0 28rpx"
---

# Design System: 旅行助手 C1 新江户手账

## Overview

**Creative North Star: “朋友递来的新江户路线手账”**

这套界面不是通用旅游平台，也不是炫技地图。它像朋友提前做好的旅行手账：东京湾的清爽蓝绿负责空间感，珊瑚红图钉负责行动锚点，柚子黄只用在阳光、步行和需要快速看见的信息上。页面以“十秒内知道今天怎么走”为首要目标，品牌感藏在路线线条、票券轮廓、照片排版和克制的透明层里。

信息页面采用杂志式标题与分段留白，操作页面保持微信小程序的直接反馈。真实地点永远用真实照片；插画只出现在登录地图与少量非事实装饰。液态玻璃是特定材料，不是全屏滤镜。

**Key Characteristics:**

- 明亮、年轻、像旅行杂志，但现场执行信息优先。
- 地点用珊瑚色圆针，路线用青绿色方向线，长信息离开地图画布。
- 卡片像纸张，透明玻璃只用于入口与顶部工具条。
- 五类行程节点用文字标签、色块和内容结构共同区分。

## Colors

配色来自东京湾、夏日阳光与路线手账，不使用通用 AI 紫色或大面积渐变。

### Primary

- **路线夜蓝** (`#17324d`)：主标题、主按钮、激活状态和深色欢迎页。
- **东京湾青** (`#087f80`)：路线、链接、定位与可操作的次级强调。

### Secondary

- **地点珊瑚** (`#ed625c`)：地图编号针、主备注保存和少量关键反馈。
- **柚子阳光** (`#f5bd42`)：今日步行卡与阳光主题信息，不作为普通按钮色。
- **湘南薄荷海** (`#9fd9d4`)：登录地图海面和大面积低饱和装饰。

### Neutral

- **冷调旅行纸** (`#eef4ef`)：页面底色。
- **暖白相纸** (`#fffaf0`)：照片边框、深色面上的文字和票券。
- **次要墨色** (`#526b68`)：说明文、交通元信息和辅助文案。
- **铅笔分隔线** (`#d5e0dc`)：时间轴和文章分隔。

**地图双语法则。** 珊瑚只回答“地点在哪”，青色只回答“路线往哪走”；任何第三种路线色都不能进入主地图画布。

## Typography

**Display / Body Font:** 微信系统中文字体栈，以 `-apple-system`、`PingFang SC` 和 `Hiragino Sans GB` 为主。

**Character:** 不下载远程字体，优先保证 3G 首屏、中文可读性和系统一致性。杂志感来自尺度、粗细、行距与留白，而不是陌生装饰字体。

### Hierarchy

- **Display**（800，58rpx，1.14）：登录页一句话主张，最多三行。
- **Headline**（800，48rpx，1.18）：每日主题和地点标题。
- **Section Title**（800，30–34rpx）：提醒、营业、地址和路线章节。
- **Body**（400，25rpx，1.55–1.65）：地点简介、提醒和地址。
- **Label**（700–800，19–23rpx）：类别、核验状态、分段号和操作。

**先扫读法则。** 标题说结论，正文补理由；不在标题上方重复放没有行动价值的英文眉题。

## Layout

手机页面使用单列主轴，左右安全留白为 30–42rpx。信息组内部间距 8–18rpx，组与组之间 28–48rpx。每日页先呈现主题、亮点、步行量和提醒，再提供地图/时间轴切换；详情页先头图，再提醒、营业、介绍和行动。

登录页允许插画地图占据上半屏，并让玻璃输入卡悬在下方安全区。地图缩略视图只承载编号针、短分段号与方向线；地点名称、直线距离、交通方式和耗时必须在地图下方清单中完整展示。

所有主要按钮与输入高度 76–94rpx，适合单手触控。长地址和中英文地点名必须自然换行，不能为了卡片齐整而截断行动信息。

## Elevation & Depth

系统以纸张层级为主，阴影只标识真正浮起的入口卡、顶部工具条、活动卡和地图针。普通文章段落用留白和分隔线，不用层层嵌套卡片。

### Shadow Vocabulary

- **轻纸张** (`0 18rpx 44rpx rgba(23,50,77,.08)`)：详情行动卡。
- **浮动工具条** (`0 12rpx 34rpx rgba(23,50,77,.10)`)：定位天气条。
- **入口玻璃** (`0 24rpx 64rpx rgba(23,50,77,.16)`)：登录输入面板。
- **票券深层** (`0 34rpx 90rpx rgba(0,0,0,.28)`)：深色欢迎页上的单张票券。

**玻璃限额法则。** 同一屏最多一个主要玻璃容器；正文、安全提醒和营业信息始终使用高对比实色表面。

## Semantic Theme Boundary

页面和组件只使用 `--color-*` 语义变量，不直接写东京或 C1 的色值。`wireframe` 与 `shin-edo-c1` 提供完全相同的语义角色；更换皮肤不会改变页面顺序、提醒、备注、详情字段、路线数据或失败降级。行程照片属于 Trip Package，登录插画和装饰才属于 Theme Package，两类资产不能互相冒充。

## Shapes

卡片半径以 28–32rpx 为主，输入框 18rpx，普通控制 14rpx，标签 8rpx。胶囊只属于主要按钮、位置工具条和短标签。地图地点针保持圆形，票券可用切口表达旅程感。

形状必须承担语义：圆针是地点，青线是迁移，票券是欢迎过渡，纸张卡是可阅读内容。不要把所有容器都做成同一种圆角胶囊。

## Components

### Buttons

- **Primary:** 路线夜蓝底、暖白字、94rpx 高、全胶囊；只给页面唯一主动作。
- **Secondary:** 浅青纸面或透明底，文字明确写“展开地图”“复制地址”等动作。
- **Active:** `scale(.98)` 的短促触感；减少动画时取消缩放。
- **Loading / Disabled:** 保留原尺寸和标签位置，不能只剩无说明转圈。

### Chips

- 今日亮点使用低饱和绿色纸签；类别标签同时使用文字和类别色。
- 选中方案使用夜蓝实底，未选中使用浅底与边框。

### Cards / Containers

- 正文卡为暖白或白色，28rpx 圆角，30rpx 内边距。
- 提醒使用浅黄，个人备注使用浅青；两者必须保留文字标签。
- 不在卡片里继续套同级卡片；文章可用分隔线和留白分组。

### Inputs / Fields

- 标签在输入框上方，隐私帮助文案在下方。
- 白底、2rpx 青灰边框、18rpx 圆角；聚焦时切到东京湾青并显示可见聚焦环。
- 错误文案说明问题和恢复动作，不只变红。

### Navigation

- 页面层级使用微信原生路由和返回行为。
- 地图/时间轴是同一天的视角切换，使用二段式选择器，切换不能重置日期。
- 首页搜索按钮直接写“搜索”，不使用含义模糊的 Unicode 图形。

### Route Summary

- 珊瑚编号针表示地点；青色线表示方向；`S1/S2` 始终保持正向可读。
- 地图下方逐段显示 `起点 → 终点 / 方式 / 直线距离 / 实用耗时`。
- 地图失败时，编号清单和分段清单仍是完整兜底。

## Do's and Don'ts

### Do:

- **Do** 把当天亮点、步行量和提醒放在地图/时间轴之前。
- **Do** 用真实、无水印、非 AI 地点照片，并写清来源和核验日期。
- **Do** 在弱网下先显示文字、地址、提醒和路线清单。
- **Do** 让地图与时间轴保持同一天和同一手动方案。
- **Do** 对未知营业时间明确写“未知/临行复核”和原因。

### Don't:

- **Don't** 把长地点名、交通说明、距离和耗时叠在地图线上。
- **Don't** 用透明、折叠或浅色把营业、安全和失败信息藏起来。
- **Don't** 在每个卡片上使用玻璃、阴影和无限动画。
- **Don't** 把 Mock 图片、`example.com` 来源或 Mock 天气描述成正式东京事实。
- **Don't** 通过主题包改变页面结构、业务字段或数据状态机。
