from __future__ import annotations

import json
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import PageBreak, SimpleDocTemplate, Spacer, Table, TableStyle

from .components import (
    BASE,
    CENTER,
    CONTENT_W,
    CORAL,
    CREAM,
    H2,
    INK,
    KICKER,
    LINK,
    LINE,
    MINT,
    MUTED,
    NAVY,
    P,
    PALE,
    PEACH,
    SMALL,
    SUN,
    TEAL,
    TINY,
    WHITE,
    RouteMap,
    callout,
    chip_row,
    heading,
    link,
    map_index_table,
    map_legend,
    photo_card,
    place_card,
    reminder_panel,
    ribbon,
    station_transfer_panel,
    timeline,
    transport_table,
)
from .content import DAYS, DINNER_OPTIONS, HOTEL, SOURCES
from .geo import maps_search


ROOT = Path(__file__).resolve().parents[2]
ASSETS = Path(__file__).resolve().parent / "assets"
PHOTOS = ASSETS / "photos"
MAPS = ASSETS / "maps"
OUT = ROOT / "output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf"


def page_decor(canvas, doc) -> None:
    canvas.saveState()
    w, h = A5
    if doc.page == 1:
        canvas.setFillColor(NAVY)
        canvas.rect(0, 0, w, h, fill=1, stroke=0)
        canvas.setFillColor(TEAL)
        canvas.circle(w * 0.86, h * 0.80, 43 * mm, fill=1, stroke=0)
        canvas.setFillColor(CORAL)
        canvas.circle(w * 0.08, h * 0.14, 29 * mm, fill=1, stroke=0)
        canvas.setFillColor(SUN)
        canvas.circle(w * 0.88, h * 0.18, 9 * mm, fill=1, stroke=0)
    else:
        canvas.setFillColor(NAVY)
        canvas.rect(0, h - 9 * mm, w, 9 * mm, fill=1, stroke=0)
        canvas.setFont("ArialUnicode", 6.5)
        canvas.setFillColor(WHITE)
        canvas.drawString(15 * mm, h - 6 * mm, "TOKYO + KAMAKURA 2026  |  行程审核版 v1.0")
        canvas.setStrokeColor(LINE)
        canvas.line(15 * mm, 10 * mm, w - 15 * mm, 10 * mm)
        canvas.setFillColor(MUTED)
        canvas.drawRightString(w - 15 * mm, 6.5 * mm, str(doc.page))
    canvas.restoreState()


def overview_table() -> Table:
    rows = [[P("日期", TINY), P("主题", TINY), P("步行", TINY), P("核心体验", TINY)]]
    for day in DAYS:
        rows.append([
            P(day["date"], SMALL),
            P(day["title"], SMALL),
            P(day["walk"], SMALL),
            P(" / ".join(day["highlights"][:4]), TINY),
        ])
    table = Table(rows, colWidths=[17 * mm, 42 * mm, 28 * mm, CONTENT_W - 87 * mm], repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BACKGROUND", (0, 2), (-1, 2), PALE),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return table


def dinner_card(item: dict) -> Table:
    maps = maps_search(f'{item["name"]}, {item["address_en"]}')
    action_links = f'{link("Google Maps 路线", maps)}　{link("官方信息", item["official"])}'
    if item.get("reserve"):
        action_links += f'　{link("网络预约", item["reserve"])}'
    rows = [
        [P(f'<font color="#F26B5B"><b>{item["label"]}</b></font><br/><b>{item["name"]}</b>', H2)],
        [P(f'<b>营业/执行：</b>{item["hours"]}<br/><b>English address：</b>{item["address_en"]}<br/><font color="#64727D">可选中文字复制；PDF 阅读器操作可能不同</font>', SMALL)],
        [P(f'<b>预约：</b>{item["booking"]}<br/><b>Visa/预算：</b>{item["payment"]}', SMALL)],
        [P(f'<b>为什么选：</b>{item["best"]}<br/><b>代价：</b>{item["tradeoff"]}', SMALL)],
        [P(action_links, LINK)],
    ]
    table = Table(rows, colWidths=[CONTENT_W])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), CREAM),
        ("BOX", (0, 0), (-1, -1), 0.45, LINE),
        ("LINEBEFORE", (0, 0), (0, -1), 3, CORAL),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    return table


def booking_matrix() -> Table:
    rows = [[P("地点", TINY), P("是否需票", TINY), P("预约/Walk-in", TINY), P("Visa/支付", TINY)]]
    chosen = [
        ("浅草寺", "免费", "无需预约", "—"),
        ("浅草すし贤", "餐费", "建议预约", "支持 Visa"),
        ("TOKYO CRUISE", "约 ¥2,000", "建议网订", "网付信用卡"),
        ("BESIDE SEASIDE", "餐费", "建议订；可 Walk-in", "主流卡，临行复核"),
        ("TANGO 备选", "餐费 + 10% 服务费", "景观位建议订", "订位页复核"),
        ("明治神宫", "境内免费", "无需预约", "—"),
        ("根津神社", "免费", "无需预约", "—"),
        ("根津釜竹", "餐费", "晚餐可订", "待复核，备现金"),
        ("高德院", "¥300 + 胎内 ¥50", "现场购票", "备现金"),
        ("长谷寺", "¥400", "现场购票", "现场为准"),
        ("松原庵", "餐费", "建议预约", "待复核"),
        ("bills 七里ヶ浜", "餐费", "可订 + Walk-in", "主流卡，临行复核"),
        ("Windera", "餐费", "建议订 17:30", "支持 Visa"),
        ("LONCAFE", "餐费 + 登岛成本", "不接受预约", "临行复核"),
        ("珊瑚礁本店", "餐费", "不预约，到店排队", "临行复核"),
    ]
    for row in chosen:
        rows.append([P(x, TINY) for x in row])
    table = Table(rows, colWidths=[29 * mm, 27 * mm, 37 * mm, CONTENT_W - 93 * mm], repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return table


def story() -> list:
    manifest = {item["file"]: item for item in json.loads((PHOTOS / "manifest.json").read_text())}
    s: list = []
    # Cover
    cover_title = ParagraphStyle("CoverTitle", parent=BASE, fontSize=27, leading=33, textColor=WHITE, spaceAfter=4 * mm)
    cover_sub = ParagraphStyle("CoverSub", parent=BASE, fontSize=10, leading=15, textColor=WHITE)
    s += [
        Spacer(1, 32 * mm),
        P("东京，不赶路", cover_title),
        P("AI 峰会后的两个下午<br/>+ 一整天镰仓海岸", cover_sub),
        Spacer(1, 10 * mm),
        P("2026.08.18 — 08.20", ParagraphStyle("CoverDate", parent=cover_sub, fontSize=18, leading=22)),
        Spacer(1, 8 * mm),
        P("住宿　东京君悦酒店 Grand Hyatt Tokyo", cover_sub),
        P("节奏　适中、怕热友好、外部步行单段不超过 30 分钟", cover_sub),
        P("偏好　自然、摄影、日落、本地美食、少商场", cover_sub),
        Spacer(1, 17 * mm),
        P("行程审核版 v1.0｜真实图片 + 路线示意 + 可点击导航", ParagraphStyle("CoverNote", parent=cover_sub, fontSize=8, textColor=SUN)),
        PageBreak(),
    ]

    s += heading("TRIP AT A GLANCE", "三天总览", "地图看迁移，时间轴看执行；正文再解决每个地点到底去做什么。")
    s.append(overview_table())
    s.append(Spacer(1, 4 * mm))
    s.append(callout(
        f'<b>住宿锚点：</b>{HOTEL["name"]} / {HOTEL["name_en"]}<br/>'
        f'<b>English address：</b>{HOTEL["address_en"]}<br/>'
        f'{link("Google Maps 路线", maps_search(HOTEL["map_query"]))}',
        MINT,
        TEAL,
    ))
    s.append(Spacer(1, 4 * mm))
    s.append(P("<b>预约优先级</b>", H2))
    s.append(callout(
        "<b>P0：</b>浅草寿司 13:30、根津釜竹 19:00、松原庵 13:10、bills 15:00。<br/>"
        "<b>P0 条件预约：</b>8/20 若选舒适日落，订 Windera 17:30；8/18 若东京塔景观优先，订 TANGO。<br/>"
        "<b>临行：</b>水上巴士临时班约提前一周开放，8/18 当日 15:30 再确认运行。",
        PEACH,
        CORAL,
    ))
    s.append(PageBreak())

    for day_index, day in enumerate(DAYS, 1):
        s += heading(f'DAY {day_index}  |  {day["date"]} {day["weekday"]}', day["title"], day["overview"])
        s.append(chip_row(day["highlights"]))
        s.append(Spacer(1, 3 * mm))
        s.append(ribbon("当日地图路线", day["walk"]))
        s.append(Spacer(1, 3 * mm))
        s.append(P("<b>地图怎么读</b>：地图只放地点编号、方向线和分段号，避免文字覆盖。地点名称、直线距离和实用耗时紧贴地图列在下表。", SMALL))
        s.append(map_legend())
        s.append(Spacer(1, 2 * mm))
        s.append(RouteMap(day, MAPS / day["map_image"]))
        s.append(Spacer(1, 2 * mm))
        s.append(map_index_table(day))
        s.append(PageBreak())

        s += heading(f'DAY {day_index}  |  SCHEDULE', "时间轴与交通", "先看几点做什么，再用下表确认从哪一站上车、换什么线。")
        s.append(timeline(day["timeline"]))
        s.append(PageBreak())
        s += heading(f'DAY {day_index}  |  TRANSFER', "交通与换乘", "车站保留中英双语；Google Maps 按钮会带入车站名称。直线距离只用于判断折腾程度。")
        s.append(P("<b>上车站与换乘大白话</b>", H2))
        s.append(station_transfer_panel(day["transfer_notes"]))
        s.append(Spacer(1, 4 * mm))
        s.append(ribbon("交通与换乘"))
        s.append(transport_table(day))
        s.append(Spacer(1, 3 * mm))
        s.append(callout(f'<b>天气提示：</b>{day["weather"]}', CREAM, SUN))
        s.append(PageBreak())
        s += heading(f'DAY {day_index}  |  NOTE', "注意提醒", "这页放在当天路线与交通之后；现场只需要快速扫一遍，不用翻到整日内容末尾。")
        s.append(reminder_panel(day["reminders"]))
        s.append(Spacer(1, 4 * mm))
        s.append(callout(f'<b>天气 / 交通备份：</b>{day["backup"]}', CREAM, SUN))
        s.append(Spacer(1, 3 * mm))
        if day.get("decision"):
            s.append(callout(f'<b>今天的现场决策：</b>{day["decision"]}', MINT, TEAL))
        s.append(PageBreak())

        for photo in day["photos"]:
            s += heading(f'DAY {day_index}  |  PHOTO SPOT', photo["title"], "真实图片只作为现场识别和构图参考，不使用 AI 生成或合成图。")
            meta = manifest[photo["file"]]
            s += photo_card(PHOTOS / photo["file"], photo["title"], photo["time"], photo["tips"], photo["xhs"], meta["source_url"])
            s.append(P(f'<b>图片说明：</b>{meta["caption"]}<br/><b>来源署名：</b>{meta["credit"]}<br/><font color="#64727D">小红书收藏数无法从公开网页稳定核验，因此不虚构“高收藏”数字；保留同机位搜索入口供临行挑图。</font>', SMALL))
            s.append(PageBreak())

        places = day["places"]
        for start in range(0, len(places), 2):
            s += heading(f'DAY {day_index}  |  PLACE CARDS', "地点详情", "营业、门票、预约、Visa、英文地址与导航都集中在卡片里。")
            for item in places[start : start + 2]:
                s.append(place_card(item))
            s.append(PageBreak())

    s += heading("DAY 3  |  SUNSET DINNER", "最后一晚：四个方案放在一起比", "只执行一个。A 为摄影主推荐，B 为舒适主推荐；C/D 保留，但明确它们的额外迁移或排队代价。")
    for idx, option in enumerate(DINNER_OPTIONS):
        s.append(dinner_card(option))
        s.append(Spacer(1, 4 * mm))
        if idx == 1:
            s.append(PageBreak())
            s += heading("DAY 3  |  SUNSET DINNER", "最后一晚备选（续）", "这两项不是默认方案，只有偏好改变时才启用。")
    s.append(PageBreak())

    s += heading("BOOKING + PAYMENT", "门票、预约与 Visa 总表", "“待复核”表示官网当前没有给出足够清晰的卡种证据；不是默认认定不能刷卡。")
    s.append(booking_matrix())
    s.append(Spacer(1, 4 * mm))
    s.append(callout(
        "<b>预算控制：</b>D1 约 ¥9,000–13,500；D2 约 ¥7,000–10,500；D3 约 ¥11,500–17,500/人，均不含酒店。"
        "若 D1 选 TANGO 或 D3 点酒水，接近区间上沿；其余按适中预算可控。",
        MINT,
        TEAL,
    ))
    s.append(Spacer(1, 3 * mm))
    s.append(callout("<b>付款底线：</b>带实体 Visa + 约 ¥10,000 现金。寺院、小店和临时交通不要只依赖手机支付。", PEACH, CORAL))
    s.append(PageBreak())

    s += heading("SOURCES + LAST CHECK", "关键来源与临行复核", "核验日期：2026-08-06。营业、临休、船班和天气仍应在出发前一周及当日复查。")
    rows = []
    for i, (name, url) in enumerate(SOURCES, 1):
        rows.append([P(str(i), TINY), P(link(name, url), SMALL)])
    table = Table(rows, colWidths=[8 * mm, CONTENT_W - 8 * mm])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    s.append(table)
    s.append(Spacer(1, 4 * mm))
    s.append(callout(
        "<b>临行三次检查：</b><br/>"
        "① 8/11：预约水上巴士、确认餐厅临休；② 8/17：看逐小时降雨、雷暴和能见度；"
        "③ 每日出发前：Google Maps 实时交通、江之电/JR 状态、餐厅订位。",
        CREAM,
        SUN,
    ))
    return s


def build() -> Path:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A5,
        rightMargin=15 * mm,
        leftMargin=15 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title="Tokyo + Kamakura 2026 Itinerary Review v1.0",
        author="Travel Assistant",
        subject="Personalized Tokyo and Kamakura itinerary",
    )
    doc.build(story(), onFirstPage=page_decor, onLaterPages=page_decor)
    return OUT


if __name__ == "__main__":
    print(build())
