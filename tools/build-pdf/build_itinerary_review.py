#!/usr/bin/env python3
"""Build the Tokyo/Kamakura itinerary content-review PDF."""

from __future__ import annotations

from pathlib import Path
from urllib.parse import quote_plus

from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.pdfmetrics import registerFont, registerFontFamily
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Flowable,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/pdf/tokyo-kamakura-2026-itinerary-content-review-v0.9.pdf"

NAVY = HexColor("#16324F")
TEAL = HexColor("#0F8B8D")
SKY = HexColor("#DDF3F3")
CORAL = HexColor("#F26B5B")
PEACH = HexColor("#FFF0E8")
YELLOW = HexColor("#F7C948")
CREAM = HexColor("#FFF9EE")
INK = HexColor("#203040")
MUTED = HexColor("#62717F")
LINE = HexColor("#D8E0E7")
GREEN = HexColor("#31845A")
RED = HexColor("#B93D3D")
WHITE = colors.white

FONT = "ArialUnicode"
registerFont(TTFont(FONT, "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"))
registerFontFamily(FONT, normal=FONT, bold=FONT, italic=FONT, boldItalic=FONT)


def maps_search(query: str) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={quote_plus(query)}"


def maps_dir(origin: str, destination: str, waypoints: list[str] | None = None) -> str:
    url = (
        "https://www.google.com/maps/dir/?api=1"
        f"&origin={quote_plus(origin)}&destination={quote_plus(destination)}"
        "&travelmode=transit"
    )
    if waypoints:
        url += "&waypoints=" + quote_plus("|".join(waypoints))
    return url


styles = getSampleStyleSheet()
BASE = ParagraphStyle(
    "BaseCN",
    parent=styles["BodyText"],
    fontName=FONT,
    fontSize=8.6,
    leading=13,
    textColor=INK,
    wordWrap="CJK",
    spaceAfter=2.5 * mm,
)
SMALL = ParagraphStyle(
    "SmallCN",
    parent=BASE,
    fontSize=7.4,
    leading=10.6,
    textColor=MUTED,
    spaceAfter=1.5 * mm,
)
TINY = ParagraphStyle(
    "TinyCN",
    parent=BASE,
    fontSize=6.5,
    leading=8.5,
    textColor=MUTED,
    spaceAfter=0,
)
H1 = ParagraphStyle(
    "H1CN",
    parent=BASE,
    fontSize=18,
    leading=23,
    textColor=NAVY,
    spaceBefore=1 * mm,
    spaceAfter=4 * mm,
)
H2 = ParagraphStyle(
    "H2CN",
    parent=BASE,
    fontSize=12.5,
    leading=17,
    textColor=NAVY,
    spaceBefore=2.5 * mm,
    spaceAfter=2.5 * mm,
)
H3 = ParagraphStyle(
    "H3CN",
    parent=BASE,
    fontSize=9.5,
    leading=13,
    textColor=TEAL,
    spaceBefore=1.5 * mm,
    spaceAfter=1.5 * mm,
)
CENTER = ParagraphStyle("CenterCN", parent=BASE, alignment=TA_CENTER)
COVER_TITLE = ParagraphStyle(
    "CoverTitle",
    parent=BASE,
    alignment=TA_LEFT,
    fontSize=25,
    leading=32,
    textColor=WHITE,
    spaceAfter=4 * mm,
)
COVER_SUB = ParagraphStyle(
    "CoverSub",
    parent=BASE,
    fontSize=10,
    leading=15,
    textColor=WHITE,
)
CALLOUT = ParagraphStyle(
    "Callout",
    parent=BASE,
    fontSize=8.2,
    leading=12,
    textColor=NAVY,
    spaceAfter=0,
)
LINK = ParagraphStyle("LinkCN", parent=SMALL, textColor=TEAL)


def P(text: str, style: ParagraphStyle = BASE) -> Paragraph:
    return Paragraph(text, style)


def title_block(kicker: str, title: str, subtitle: str = "") -> list[Flowable]:
    items: list[Flowable] = [
        P(kicker.upper(), ParagraphStyle("K", parent=SMALL, textColor=CORAL, fontSize=7.2)),
        P(title, H1),
    ]
    if subtitle:
        items.append(P(subtitle, SMALL))
    return [KeepTogether(items)]


def callout(text: str, color: colors.Color = SKY, bar: colors.Color = TEAL) -> Table:
    t = Table([[P(text, CALLOUT)]], colWidths=[A5[0] - 32 * mm])
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), color),
                ("BOX", (0, 0), (-1, -1), 0.6, bar),
                ("LINEBEFORE", (0, 0), (0, -1), 3, bar),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    return t


def section_bar(title: str, label: str = "") -> Table:
    row = [P(f"<b>{title}</b>", ParagraphStyle("SB", parent=BASE, textColor=WHITE, fontSize=10, spaceAfter=0))]
    widths = [A5[0] - 32 * mm]
    if label:
        row.append(P(label, ParagraphStyle("SBL", parent=SMALL, textColor=WHITE, alignment=TA_CENTER, spaceAfter=0)))
        widths = [A5[0] - 62 * mm, 30 * mm]
    t = Table([row], colWidths=widths)
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), NAVY),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    return t


def timeline(rows: list[tuple[str, str, str]]) -> Table:
    data = [[P("时间", TINY), P("安排", TINY), P("执行提示", TINY)]]
    for time, item, note in rows:
        data.append([P(f"<b>{time}</b>", SMALL), P(item, SMALL), P(note, TINY)])
    t = Table(data, colWidths=[20 * mm, 49 * mm, A5[0] - 32 * mm - 69 * mm], repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), SKY),
        ("TEXTCOLOR", (0, 0), (-1, 0), NAVY),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    for idx in range(1, len(data)):
        if idx % 2 == 0:
            style.append(("BACKGROUND", (0, idx), (-1, idx), HexColor("#F8FAFB")))
    t.setStyle(TableStyle(style))
    return t


def facts(rows: list[tuple[str, str]], widths: tuple[float, float] | None = None) -> Table:
    if widths is None:
        widths = (28 * mm, A5[0] - 60 * mm)
    data = [[P(f"<b>{k}</b>", SMALL), P(v, SMALL)] for k, v in rows]
    t = Table(data, colWidths=list(widths))
    style = [
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("BACKGROUND", (0, 0), (0, -1), CREAM),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    t.setStyle(TableStyle(style))
    return t


def comparison(headers: list[str], rows: list[list[str]], widths: list[float]) -> Table:
    data = [[P(f"<b>{x}</b>", TINY) for x in headers]]
    data += [[P(cell, TINY) for cell in row] for row in rows]
    t = Table(data, colWidths=widths, repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    for idx in range(1, len(data)):
        if idx % 2 == 0:
            style.append(("BACKGROUND", (0, idx), (-1, idx), HexColor("#F8FAFB")))
    t.setStyle(TableStyle(style))
    return t


class RouteStrip(Flowable):
    def __init__(self, stops: list[str], accent: colors.Color = TEAL, height: float = 34 * mm):
        super().__init__()
        self.stops = stops
        self.accent = accent
        self.height = height
        self.width = A5[0] - 32 * mm

    def draw(self):
        c = self.canv
        n = len(self.stops)
        gap = self.width / n
        y = self.height / 2 + 5
        c.setStrokeColor(self.accent)
        c.setLineWidth(2)
        c.line(gap / 2, y, self.width - gap / 2, y)
        for idx, stop in enumerate(self.stops):
            x = gap * idx + gap / 2
            c.setFillColor(WHITE)
            c.circle(x, y, 5, fill=1, stroke=1)
            c.setFillColor(self.accent)
            c.circle(x, y, 2.2, fill=1, stroke=0)
            c.setFont(FONT, 6.4)
            c.setFillColor(INK)
            lines = [stop[i : i + 6] for i in range(0, len(stop), 6)]
            for line_idx, line in enumerate(lines[:3]):
                c.drawCentredString(x, y - 12 - line_idx * 8, line)


def page_decor(canvas, doc):
    canvas.saveState()
    w, h = A5
    canvas.setFillColor(NAVY)
    canvas.rect(0, h - 9 * mm, w, 9 * mm, stroke=0, fill=1)
    canvas.setFont(FONT, 6.8)
    canvas.setFillColor(WHITE)
    canvas.drawString(16 * mm, h - 6 * mm, "TOKYO + KAMAKURA 2026  |  行程内容验收版 v0.9")
    canvas.setFillColor(MUTED)
    canvas.drawRightString(w - 16 * mm, 7 * mm, f"{doc.page}")
    canvas.setStrokeColor(LINE)
    canvas.line(16 * mm, 10 * mm, w - 16 * mm, 10 * mm)
    canvas.restoreState()


def cover(canvas, doc):
    canvas.saveState()
    w, h = A5
    canvas.setFillColor(NAVY)
    canvas.rect(0, 0, w, h, fill=1, stroke=0)
    canvas.setFillColor(TEAL)
    canvas.circle(w * 0.82, h * 0.78, 47 * mm, fill=1, stroke=0)
    canvas.setFillColor(CORAL)
    canvas.circle(w * 0.12, h * 0.18, 31 * mm, fill=1, stroke=0)
    canvas.setFillColor(YELLOW)
    canvas.circle(w * 0.87, h * 0.18, 10 * mm, fill=1, stroke=0)
    canvas.restoreState()


def link(text: str, url: str) -> str:
    return f'<a href="{url}" color="#0F8B8D"><u>{text}</u></a>'


story: list[Flowable] = []

# Cover
story.extend(
    [
        Spacer(1, 34 * mm),
        P("东京，不赶路", COVER_TITLE),
        P("AI 峰会后的两段东京下午<br/>+ 一整天镰仓海岸", COVER_SUB),
        Spacer(1, 12 * mm),
        P("2026.08.18 - 08.20", ParagraphStyle("Date", parent=COVER_SUB, fontSize=18, leading=22)),
        Spacer(1, 7 * mm),
        P("住宿  东京君悦酒店 Grand Hyatt Tokyo", COVER_SUB),
        P("节奏  适中、怕热友好、户外单段不超过 30 分钟", COVER_SUB),
        P("偏好  自然、摄影、日落、本地美食、少商场", COVER_SUB),
        Spacer(1, 21 * mm),
        P("v0.9 内容验收版", ParagraphStyle("Version", parent=COVER_SUB, fontSize=9, textColor=YELLOW)),
        P("本版先验行程逻辑、交通和餐厅。正式照片、插画与液态玻璃皮肤在内容确认后制作。", ParagraphStyle("Version2", parent=COVER_SUB, fontSize=7.7, textColor=WHITE)),
        PageBreak(),
    ]
)

# Executive summary
story.extend(title_block("READ THIS FIRST", "先看结论", "这三天不是景点堆砌，而是三条有明确主题、可随天气切换的轻量路线。"))
story.append(
    callout(
        "<b>最重要的新调整：</b>8 月 20 日 18:25 日落。<b>摄影优先</b>仍选稻村崎公共海岸；"
        "<b>舒服吃饭优先</b>改选 Windera 17:30 海景晚餐。LONCAFE 会进入江之岛山顶，珊瑚礁本店不是稳定海景位，均不作为默认推荐。",
        PEACH,
        CORAL,
    )
)
story.append(Spacer(1, 3 * mm))
story.append(
    comparison(
        ["日期", "主题", "预计步行", "晚间亮点"],
        [
            ["8/18 周二", "浅草市井 + 水上移动 + 台场", "约 5.8 km / 8,000 步", "船上看城市切换，台场蓝调时刻"],
            ["8/19 周三", "明治神宫森林 + 根津谷中", "约 6.3 km / 8,800 步", "夕阳阶梯与下町生活感"],
            ["8/20 周四", "大佛 + 长谷寺 + 湘南海岸", "约 6.8 km / 9,500 步", "富士山概率机位 + 海边日落"],
        ],
        [18 * mm, 43 * mm, 31 * mm, 24 * mm],
    )
)
story.append(Spacer(1, 4 * mm))
story.append(P("<b>预约顺序</b>", H2))
story.append(
    facts(
        [
            ("P0", f"8/20 Windera 17:30，仅在选择日落晚餐方案时订；备注 terrace/window request。{link('预约', 'https://www.hotpepper.jp/strJ003498537/') }"),
            ("P0", f"8/20 bills 七里ヶ浜，若保留下午茶，建议 15:00。{link('TableCheck', 'https://www.tablecheck.com/en/shops/bills-shichirigahama/reserve')}"),
            ("P0", f"8/19 根津釜竹 19:00，夜间可预约。{link('官网预约说明', 'https://kamachiku.com/2025/06/17/post4/')}"),
            ("P1", f"8/18 浅草すし贤 13:30；17:30 临时船班出发前一周和当日再确认。{link('寿司官网', 'https://www.asakusa-sushiken.com/')} / {link('船班官网', 'https://www.suijobus.co.jp/price/')}"),
        ]
    )
)
story.append(Spacer(1, 3 * mm))
story.append(callout("<b>天气说明：</b>当前仍早于可靠逐小时预报窗口。本版按东京八月高温高湿设计；8 月 11 日看趋势，8 月 17 日根据降雨和能见度做最终切换。"))
story.append(PageBreak())

# D1
story.extend(title_block("DAY 1  |  08.18 TUE", "浅草烟火气，坐船切进东京湾", "峰会 12:30 结束。主线是吃一顿江户前午餐、看浅草屋顶视角、把通勤变成水上体验。"))
story.append(section_bar("当日路线", "约 5.8 km"))
story.append(RouteStrip(["君悦酒店", "浅草寿司", "浅草寺", "浅草码头", "台场海滨", "新桥晚餐"]))
story.append(P(link("打开 Google Maps 当日路线", maps_dir("Grand Hyatt Tokyo", "Shiraharo Shimbashi", ["Asakusa Sushi Ken", "Sensoji", "Asakusa Pier", "Odaiba Seaside Park"])), LINK))
story.append(
    timeline(
        [
            ("12:30", "峰会结束，回房换轻装", "补水、涂防晒；不把午后第一段变成赶路。"),
            ("12:50-13:35", "君悦酒店 -> 浅草", "步行至六本木站；日比谷线至银座，换银座线至田原町/浅草。含步行约 40-45 分。"),
            ("13:35-14:30", "浅草すし贤午餐", "点 13 贯午间握寿司；想猎奇可问当天生白虾、鸟贝、青花鱼。"),
            ("14:35-15:00", "浅草文化观光中心 8F", "免费、有空调和洗手间；先从高处理解仲见世与浅草寺的方向。"),
            ("15:05-15:35", "雷门 - 仲见世 - 浅草寺", "单段户外控制在 20-25 分钟；本堂 17:00 关闭。"),
            ("15:35-16:05", "抹茶/冷饮休息", "不排长队：附近任何有座位冷气店优先，网红店只在队伍短时进入。"),
            ("16:05-16:40", "传法院通 - 隅田川", "分两小段走，拍下町招牌与晴空塔河景。"),
            ("16:40-17:20", "浅草码头报到", "17:30 为临时班，官网标注 8/17-21 计划运行；当天 15:30 前再次查状态。"),
            ("17:30-18:25", "TOKYO CRUISE 至台场", "预计约 55 分、约 ¥2,000；网订优先，可信用卡/WeChat Pay。"),
            ("18:25-19:10", "台场海滨公园蓝调时刻", "到岸即拍，不再横穿大型商场；若下雨直接上百合海鸥线。"),
            ("19:10-19:35", "台场 -> 新桥", "百合海鸥线约 15-20 分，车头/车尾视野最好。"),
            ("19:40-21:00", "しらはら贝刺身晚餐", "生贝、刺身、海味关东煮；先确认当天营业和座位。"),
            ("21:00-21:30", "新桥 -> 君悦酒店", "步行至汐留，乘大江户线直达六本木；含步行约 25-30 分。"),
        ]
    )
)
story.append(section_bar("D1 重点信息"))
story.append(P("<b>浅草すし贤</b>", H2))
story.append(
    facts(
        [
            ("地址", f"东京都台东区浅草 2-11-4。{link('Google Maps', maps_search('浅草すし賢'))}"),
            ("营业", "周一、二、四、五、六 12:00-15:00 / 17:00-22:00；周日及节假日晚间至 21:30；周三休。"),
            ("必点", "午间握寿司 1.5 人前 13 贯；当天若有生白虾、生鸟贝、沙丁鱼可单点尝鲜。"),
            ("预约", f"可预约；8/18 网页显示需电话确认。{link('官网', 'https://www.asakusa-sushiken.com/')}"),
            ("Visa", "支持 Visa、Mastercard、Amex、Diners、JCB。"),
        ]
    )
)
story.append(P("<b>浅草寺 + 文化观光中心</b>", H2))
story.append(
    facts(
        [
            ("营业", "浅草寺境内全天可进入，本堂 6:00-17:00；观光中心 9:00-20:00，8F 露台至 22:00。"),
            ("门票", "均免费，无需预约。"),
            ("伴手礼", "仲见世的人形烧适合当天吃；真正好带的是染绘手拭、雷门图案小物。先拍价签，避免冲动买大盒点心。"),
            ("地图", f"{link('浅草寺', maps_search('Sensoji Temple'))} / {link('观光中心', maps_search('Asakusa Culture Tourist Information Center'))}"),
        ]
    )
)
story.append(P("<b>摄影卡：台场海滨公园</b>", H2))
story.append(
    callout(
        "<b>最佳点：</b>自由女神像南侧海滨步道，向彩虹桥和东京塔方向拍。<br/>"
        "<b>时间：</b>18:20-18:55，先拍暖色天际，再等蓝调城市灯亮。<br/>"
        "<b>手机技巧：</b>用 1x 横构图；点天空后下拉曝光约 -0.3；栏杆可做前景。<br/>"
        "<b>注意：</b>船若晚点，先拍桥和天色，不为了机位绕去对岸。"
    )
)
story.append(P(link("小红书参考入口：台场海滨公园 日落 彩虹桥", "https://www.xiaohongshu.com/search_result?keyword=%E5%8F%B0%E5%9C%BA%E6%B5%B7%E6%BB%A8%E5%85%AC%E5%9B%AD%20%E6%97%A5%E8%90%BD%20%E5%BD%A9%E8%99%B9%E6%A1%A5"), LINK))
story.append(P("<b>晚餐提示：</b>しらはら位于新桥站前 1 号馆 B1。第三方页面常列周一至周五 16:00-23:00，但官网信息不完整；把它标记为<b>出发前 7 天电话复核</b>，Visa 也需现场确认。若无法确认，改订同区有官网和网络预约的鲜鱼居酒屋，不改变路线。", BASE))
# D2
story.extend(title_block("DAY 2  |  08.19 WED", "从百年森林走进谷根千的夕阳", "明治神宫负责降温与自然，根津和谷中负责生活感。没有商场任务，也不安排跨城折返。"))
story.append(section_bar("当日路线", "约 6.3 km"))
story.append(RouteStrip(["君悦酒店", "明治神宫", "森林咖啡", "根津神社", "谷中咖啡", "夕阳阶梯", "根津釜竹"]))
story.append(P(link("打开 Google Maps 当日路线", maps_dir("Grand Hyatt Tokyo", "Kamachiku Nezu", ["Meiji Jingu", "Nezu Shrine", "Kayaba Coffee", "Yuyake Dandan"])), LINK))
story.append(
    timeline(
        [
            ("12:30-13:05", "峰会结束 + 轻午餐", "若峰会含午餐直接出发；不含则酒店附近吃简餐，控制 30 分钟。"),
            ("13:05-13:35", "君悦 -> 明治神宫", "步行至乃木坂站，千代田线直达明治神宫前；含步行约 25-30 分。"),
            ("13:35-14:40", "明治神宫森林慢走", "从原宿口进，表参道 - 本殿原路或小环线；每 20-25 分钟停阴凉处。"),
            ("14:40-15:10", "Forest Terrace 休息", "冷饮、补水、洗手间；八月神宫 18:00 关门，不拖晚。"),
            ("15:15-15:45", "明治神宫前 -> 根津", "千代田线直达，约 20-25 分；无换乘。"),
            ("15:50-16:30", "根津神社", "楼门、社殿、千本鸟居；8 月仍有夏诣风车氛围，以现场为准。"),
            ("16:30-16:50", "根津 -> Kayaba Coffee", "约 15-20 分，尽量走住宅小路；热时改 5-8 分出租车。"),
            ("16:50-17:25", "Kayaba Coffee 休息", "老町屋咖啡氛围比网红队伍更重要；排队超过 15 分钟就换邻近店。"),
            ("17:25-18:30", "谷中银座 + 夕阳阶梯", "先扫街，17:35 后守夕阳阶梯；商店多在 18:00 左右关门。"),
            ("18:30-18:55", "夕阳阶梯 -> 根津釜竹", "建议出租车 5-10 分，避免热天再走回头路。"),
            ("19:00-20:30", "根津釜竹晚餐", "点釜扬乌冬或冷乌冬，再加时令小菜；建筑和庭院本身就是体验。"),
            ("20:30-21:05", "根津 -> 君悦", "千代田线直达乃木坂，再步行回酒店。"),
        ]
    )
)
story.append(section_bar("D2 重点信息"))
story.append(P("<b>明治神宫</b>", H2))
story.append(
    facts(
        [
            ("营业", "8 月 5:00-18:00；全年开放。部分设施约 9:00-16:00。"),
            ("门票", "神宫境内免费，无需预约；御苑另收费，炎热午后不作为必做项。"),
            ("注意", "参道不是短距离公园，来回约 2 km。高温时到本殿即折返，不追加博物馆。"),
            ("地图", f"{link('Google Maps', maps_search('Meiji Jingu'))} / {link('官网', 'https://www.meijijingu.or.jp/en/visit/')}"),
        ]
    )
)
story.append(P("<b>根津神社</b>", H2))
story.append(
    facts(
        [
            ("营业", "境内开放时间以现场门示为准；授与所、唐门会早于境内关闭。"),
            ("门票", "境内免费，无需预约。"),
            ("伴手礼", "优先看根津神社御守、朱印和夏诣限定小物；不是为了集章可只选一件轻便御守。"),
            ("地图", f"{link('Google Maps', maps_search('Nezu Shrine'))} / {link('官网', 'https://nedujinja.or.jp/')}"),
        ]
    )
)
story.append(P("<b>摄影卡：夕阳阶梯 Yuyake Dandan</b>", H2))
story.append(
    callout(
        "<b>机位：</b>①石阶顶端朝下拍商店街全景和夕阳光；②石阶中段借猫雕像、招牌或行人做前景。<br/>"
        "<b>时间：</b>日落前 1 小时，约 17:30-18:30。晴天金光会扫进街道；周三更偏生活感，不会像周末那么拥挤。<br/>"
        "<b>手机技巧：</b>1x 或 2x，竖构图突出阶梯引导线；长按锁定曝光后略微下拉。<br/>"
        "<b>注意：</b>店铺多在 18:00 前后关门，先逛再守光，不站在台阶中央挡路。"
    )
)
story.append(P(link("小红书参考入口：谷中银座 夕阳阶梯", "https://www.xiaohongshu.com/search_result?keyword=%E8%B0%B7%E4%B8%AD%E9%93%B6%E5%BA%A7%20%E5%A4%95%E9%98%B3%E9%98%B6%E6%A2%AF"), LINK))
story.append(P("<b>根津釜竹：</b>东京都文京区根津 2-14-18；周二至周六 11:30-15:00、17:30-21:30，晚餐 LO 20:30；周日、周一休。只接受晚餐预约，2 人可订大厅席。官网未明确 Visa 状态，按<b>支付待复核</b>处理并带现金。", BASE))
story.append(P(f"{link('Google Maps', maps_search('根津 釜竹'))} / {link('TableCheck 入口', 'https://kamachiku.com/2025/06/17/post4/')}", LINK))
# D3
story.extend(title_block("DAY 3  |  08.20 THU", "镰仓经典，不把海岸玩成体力考试", "大佛和长谷寺放在上午，午后一路向海。当天不登江之岛，保留体力给 18:25 的日落。"))
story.append(section_bar("当日路线", "约 6.8 km"))
story.append(RouteStrip(["君悦酒店", "镰仓站", "高德院大佛", "长谷寺", "松原庵", "七里滨", "稻村崎/晚餐"]))
story.append(P(link("打开 Google Maps 当日路线", maps_dir("Grand Hyatt Tokyo", "Grand Hyatt Tokyo", ["Kamakura Station", "Kotoku-in", "Hasedera Kamakura", "Kamakura Matsubara-an", "bills Shichirigahama", "Inamuragasaki Park"])), LINK))
story.append(
    timeline(
        [
            ("08:45-10:10", "君悦 -> 镰仓", "舒适版：出租车至品川 20-30 分，JR 横须贺线直达镰仓约 50-55 分。地铁版多一次换乘。"),
            ("10:15-10:30", "镰仓 -> 长谷", "江之电约 5 分，加候车和步行约 15 分。车厢右侧偶有海景。"),
            ("10:35-11:20", "高德院镰仓大佛", "先看大佛正面和侧后方层次；是否进入胎内看队伍，入口另付 ¥50。"),
            ("11:20-11:35", "步行至长谷寺", "约 7-10 分，途中便利店补水；不连续走超过 15 分钟。"),
            ("11:35-12:45", "长谷寺", "主殿、观景台为主；洞窟和高处散步道只在体力好、无排队时追加。"),
            ("12:50-13:05", "长谷 -> 由比滨", "江之电 1 站或步行约 15 分；高温优先坐车。"),
            ("13:10-14:25", "镰仓松原庵午餐", "老宅荞麦面 + 时令小菜；提前订，避免午后排队消耗体力。"),
            ("14:30-14:50", "由比滨 -> 七里滨", "江之电约 8 分，含候车和步行约 20 分。"),
            ("15:00-16:10", "bills 七里ヶ浜下午茶", "只点咖啡和甜品，给 17:30 Windera 留胃口；若选公共日落方案，可在此吃早晚餐。"),
            ("16:10-17:10", "海边休息 + 轻拍", "每次户外 15-20 分钟，中间回空调；富士山是否出现看当天能见度。"),
            ("17:10-19:00", "二选一：公共日落 / Windera 晚餐", "摄影优先去稻村崎；舒适优先 17:30 Windera。详见下一页。"),
            ("19:00-21:25", "七里滨 -> 君悦", "江之电至镰仓，JR 横须贺线至品川，再出租车。预留江之电拥挤和换乘缓冲。"),
        ]
    )
)
story.append(section_bar("D3 寺院、午餐与下午茶"))
story.append(P("<b>高德院镰仓大佛</b>", H2))
story.append(
    facts(
        [
            ("营业", "4-9 月 8:00-17:30，最晚 17:15 入场；大佛胎内 8:00-16:30。"),
            ("门票", "成人 ¥300；胎内另 ¥50。无需预约，现场购票。"),
            ("拍照", "正面偏低角度带天空；再到右侧用松枝做前景。10:30 前后光线较硬，手机打开 HDR，避免正面人物过曝。"),
            ("伴手礼", "寺内小卖部优先看大佛主题御守、明信片、小尺寸金属摆件；大件不推荐背一整天。"),
            ("地图", f"{link('Google Maps', maps_search('Kotoku-in Kamakura'))} / {link('官网', 'https://www.kotoku-in.jp/en/')}"),
        ]
    )
)
story.append(P("<b>长谷寺</b>", H2))
story.append(
    facts(
        [
            ("营业", "7 月至次年 3 月 8:00-17:00，最晚 16:30 入场。"),
            ("门票", "成人 ¥400；不接受预约，现场购票机支持 Suica/PASMO。"),
            ("重点", "观景台看由比滨海岸、十一面观音、庭园。八月绣球花季已过，不为花径排队。"),
            ("伴手礼", "和み地藏主题小物、御守、长谷寺限定朱印；先买小件，避免玻璃和陶瓷。"),
            ("地图", f"{link('Google Maps', maps_search('Hasedera Kamakura'))} / {link('官网', 'https://www.hasedera.jp/en/guide/')}"),
        ]
    )
)
story.append(P("<b>镰仓松原庵</b>", H2))
story.append(
    facts(
        [
            ("地址", f"神奈川县镰仓市由比滨 4-10-3，江之电由比滨站步行 3 分。{link('地图', maps_search('Kamakura Matsubara-an'))}"),
            ("营业", "11:00-21:30，LO 20:30；无固定休。"),
            ("必点", "冷荞麦面、鸭料理或天妇罗、镰仓蔬菜类小菜；午餐控制七分饱。"),
            ("预约", f"建议预约；官网会跳转店铺信息/电话。{link('官网', 'https://matsubara-an.com/shops/kamakura.php')}"),
            ("Visa", "官网未明确，按<b>待复核</b>标记；准备实体 Visa 和现金。"),
        ]
    )
)
story.append(P("<b>bills 七里ヶ浜</b>", H2))
story.append(
    facts(
        [
            ("营业", "每日 7:00-21:00；工作日全天接受预约，也保留 walk-in 座位。"),
            ("必点", "ricotta hotcakes、flat white；若后续去 Windera，只点一份甜品共享。"),
            ("预约", f"15:00 建议订；露台位少，天气不适时选室内窗边。{link('TableCheck', 'https://www.tablecheck.com/en/shops/bills-shichirigahama/reserve')}"),
            ("Visa", "主流信用卡通常可用；最终卡种出发前复核。"),
            ("地图", link("Google Maps", maps_search("bills Shichirigahama"))),
        ]
    )
)
# Dinner alternatives
story.extend(title_block("SUNSET DECISION", "最后一晚：日落和晚餐怎么选", "这是一个真正需要二选一的地方：公共海岸更适合拍照，餐厅更适合轻松坐着看。"))
story.append(
    callout(
        "<b>我的推荐：</b>如果她最在意拍到富士山和完整地平线，选 A；如果峰会两天后已经累了，选 B。"
        "两者都保留，出发前一天看云量和能见度再决定。",
        PEACH,
        CORAL,
    )
)
story.append(Spacer(1, 3 * mm))
story.append(
    comparison(
        ["方案", "17:10 后安排", "优点", "代价/风险"],
        [
            ["A 摄影优先<br/><font color='#31845A'>主推荐</font>", "17:10 江之电 1 站到稻村崎，步行入公园；17:25-18:40 看日落；之后回镰仓。", "无遮挡、机位可调整，最适合拍江之岛 + 富士山方向。", "没有正式晚餐；需在 bills 吃早晚餐或回程补轻食。户外约 70 分钟，中间可坐。"],
            ["B 舒适优先<br/><font color='#31845A'>新增推荐</font>", "17:20 到 Windera，17:30 开餐，18:25 日落，19:00 离店。", "坐着吃饭看海，不折返；营业到 21:00，时间能覆盖日落。", "窗边/露台不保证，玻璃反光；视线和富士山能见度受天气影响。"],
            ["C LONCAFE<br/><font color='#B93D3D'>不默认</font>", "进入江之岛，步行或乘扶梯上 Samuel Cocking Garden。", "山顶海景 + 法式吐司。", "违背“不登江之岛”；工作日 19:00 关、18:30 LO；增加至少 60-90 分迁移。"],
            ["D 珊瑚礁本店<br/><font color='#B93D3D'>食物备份</font>", "七里滨站上坡步行约 10 分，到店排队吃咖喱。", "经典咖喱，营业至 21:00。", "本店不是可靠海景日落位且不预约。真正海边的 Moana Makai 周四、周五休，8/20 不可用。"],
        ],
        [21 * mm, 35 * mm, 28 * mm, 32 * mm],
    )
)
story.append(Spacer(1, 4 * mm))
story.append(P("<b>Windera Cafe 七里ヶ浜店</b>", H2))
story.append(
    facts(
        [
            ("地址", f"镰仓市七里ヶ浜 1-4-11 Triangle 七里ヶ浜 1F-A，车站旁。{link('Google Maps', maps_search('Windera Cafe Shichirigahama'))}"),
            ("营业", "11:00-21:00；食物 LO 20:00，饮品 LO 20:30；无固定休。"),
            ("必点", "海鲜 carpaccio、青口和蛤蜊白酒蒸、湘南吻仔鱼海苔意面、富士山 Sunset 鸡尾酒。"),
            ("预约", f"可网络预约，walk-in 也可但不适合赌日落位。订 17:30，备注窗边/露台仅为请求。{link('HotPepper', 'https://www.hotpepper.jp/strJ003498537/')}"),
            ("Visa", "支持 Visa、Mastercard、Amex、Diners、JCB、Discover、银联；也支持 Suica/PASMO。"),
            ("预算", "约 ¥2,500-4,500/人，按点菜和酒水浮动；在既定晚餐预算内。"),
        ]
    )
)
story.append(
    KeepTogether(
        [
            section_bar("D3 摄影卡：富士山与湘南日落"),
            P("<b>机位 1：稻村崎公园西侧观景面</b>", H2),
            callout(
        "<b>画面：</b>江之岛在左、富士山在更远的西北方向，海岸线形成斜向引导。<br/>"
        "<b>时间：</b>17:25-18:40；法定日落约 18:25。先拍金色海面，再等 10-15 分钟的粉蓝余晖。<br/>"
        "<b>手机技巧：</b>富士可见时用 2x，避免数码放大；看不见富士就用 1x 拍人物剪影和海岸层次。<br/>"
        "<b>注意：</b>八月湿度高，富士山出现不是承诺。不要跨护栏、站车道或下到湿滑礁石。"
            ),
        ]
    )
)
story.append(P(f"{link('Google Maps 机位', maps_search('Inamuragasaki Park'))} / {link('小红书参考入口', 'https://www.xiaohongshu.com/search_result?keyword=%E7%A8%BB%E6%9D%91%E5%B4%8E%20%E5%AF%8C%E5%A3%AB%E5%B1%B1%20%E6%97%A5%E8%90%BD')}", LINK))
story.append(P("<b>机位 2：七里滨海岸，Windera/bills 对面海边</b>", H2))
story.append(
    callout(
        "<b>画面：</b>低机位拍浪花 + 江之岛方向，人物站在干沙线内侧。<br/>"
        "<b>时间：</b>16:20-17:05，光线开始变软，适合先拍海边生活感。<br/>"
        "<b>手机技巧：</b>连拍抓浪花；人物逆光时点脸测光，再略微压暗天空。<br/>"
        "<b>注意：</b>134 国道和江之电道口车多，不在铁轨、马路中间拍网红照；浪况大时不靠近水线。"
    )
)
story.append(P(f"{link('Google Maps 机位', maps_search('Shichirigahama Beach'))} / {link('小红书参考入口', 'https://www.xiaohongshu.com/search_result?keyword=%E4%B8%83%E9%87%8C%E6%BB%A8%20%E6%97%A5%E8%90%BD%20%E6%B1%9F%E4%B9%8B%E5%B2%9B')}", LINK))
story.append(Spacer(1, 3 * mm))
story.append(callout("<b>看富士山的现实判断：</b>不是“晴天”就一定看得到。当天 15:00 在七里滨先看西侧天空：山体轮廓清楚才守富士机位；若西边灰白一片，直接把目标改成海面余晖和人物剪影。", CREAM, YELLOW))
story.append(PageBreak())

# Reservations matrix
story.extend(title_block("BOOKING + PAYMENT", "预约、门票与 Visa 一张表", "“待复核”不是缺项，而是官网没有给出足够证据；出发前 7 天按链接逐项确认。"))
story.append(
    comparison(
        ["地点", "门票/营业", "预约/Walk-in", "Visa"],
        [
            ["浅草寺", "免费；本堂 6:00-17:00", "无需预约", "不适用"],
            ["浅草文化观光中心", "免费；9:00-20:00，露台至 22:00", "无需预约", "不适用"],
            ["浅草すし贤", "午餐 12:00-15:00", "建议订；8/18 需电话确认", "支持"],
            ["TOKYO CRUISE", "17:30 临时班；约 ¥2,000", "建议网订；当日再查运行", "网付支持信用卡"],
            ["しらはら", "第三方列工作日 16:00-23:00", "建议订；出发前复核", "待复核"],
            ["明治神宫", "免费；8 月至 18:00", "无需预约", "不适用"],
            ["根津神社", "免费；唐门/授与所另有时段", "无需预约", "不适用"],
            ["根津釜竹", "17:30-21:30，LO 20:30", "夜间可订；建议 19:00", "待复核"],
            ["高德院", "¥300；8:00-17:30", "无需预约，现场购票", "票务按现场；备现金"],
            ["长谷寺", "¥400；8:00-17:00", "不可预约，现场购票", "购票机支持 Suica/PASMO"],
            ["松原庵", "11:00-21:30", "建议订；Walk-in 有排队风险", "待复核"],
            ["bills 七里ヶ浜", "7:00-21:00", "工作日全天可订，也收 Walk-in", "主流卡通常支持，待最终复核"],
            ["Windera", "11:00-21:00", "强烈建议订 17:30", "支持 Visa"],
            ["LONCAFE", "工作日 10:00-19:00，18:30 LO；17:00 后公园 ¥500", "不可预约", "支持 Visa"],
            ["珊瑚礁本店", "10:30-21:00，周一休", "不可预约，按到店顺序", "待复核"],
        ],
        [29 * mm, 35 * mm, 35 * mm, 17 * mm],
    )
)
story.append(PageBreak())

# Weather and backup
story.extend(title_block("HEAT + RAIN", "高温与雨天：怎么切换而不推倒重来", "每一天只替换一段，不把三天变成三套完全不同的行程。"))
story.append(P("<b>执行阈值</b>", H2))
story.append(
    facts(
        [
            ("高温", "体感温度达到 35°C 左右，或 10 分钟已明显不适：减少一个户外节点，出租车替代回头路。"),
            ("强降雨", "逐小时降雨持续 2 小时以上或雷暴预警：取消海岸日落、水上巴士和长时间寺院户外。"),
            ("能见度", "七里滨西侧天空灰白、富士轮廓不可见：不等待“也许会出现”，拍海岸余晖。"),
            ("船班", "8/18 15:30 查 TOKYO CRUISE 当日运行。取消时：浅草站银座线 -> 新桥，转百合海鸥线 -> 台场，约 45-55 分。"),
        ]
    )
)
story.append(P("<b>逐日替换</b>", H2))
story.append(
    comparison(
        ["日期", "晴热方案", "雨天方案"],
        [
            ["8/18", "保留 17:30 船班；浅草户外切成 3 段，每段 20-25 分。", "取消船/台场海滨；浅草文化中心 + 小店体验，晚餐提前到新桥。"],
            ["8/19", "明治神宫走最短往返；谷中用出租车减少回头。", "取消夕阳阶梯；改 teamLab Planets 仅在能买到 15:00-16:00 票时启用，否则做根津咖啡 + 釜竹。"],
            ["8/20", "上午寺院，下午海岸；A/B 日落二选一。", "保留大佛和长谷寺的核心部分；海岸改室内 bills + 早返，Windera 仅在交通与风雨安全时保留。"],
        ],
        [22 * mm, 62 * mm, A5[0] - 32 * mm - 84 * mm],
    )
)
story.append(Spacer(1, 4 * mm))
story.append(callout("<b>随身小包：</b>折叠伞、SPF50、防晒帽、手帕/冰感湿巾、500ml 水、少量电解质、充电宝、实体 Visa、¥10,000 左右现金。寺院和小店不要只依赖手机支付。"))
story.append(PageBreak())

# Budget and review decisions
story.extend(title_block("BUDGET + REVIEW", "预算、返程与请你验收的 4 个点", "预算按每人估算，不含酒店和峰会；汇率不固定，因此以日元管理最清楚。"))
story.append(
    comparison(
        ["日期", "餐饮", "交通/门票", "预计合计"],
        [
            ["8/18", "¥6,500-9,000", "¥3,000-4,000", "¥9,500-13,000"],
            ["8/19", "¥5,500-8,000", "¥1,500-2,500", "¥7,000-10,500"],
            ["8/20", "¥7,000-10,500", "¥4,500-7,000（含东京往返）", "¥11,500-17,500"],
        ],
        [22 * mm, 32 * mm, 42 * mm, 20 * mm],
    )
)
story.append(Spacer(1, 4 * mm))
story.append(P("<b>请按下面四点判断行程是否符合你朋友：</b>", H2))
story.append(
    facts(
        [
            ("1 区域", "D1 浅草 -> 台场是唯一大迁移，但用船本身作为体验；D2、D3 都按同一方向推进，不来回折返。"),
            ("2 强度", "D1/D2 峰会后约 8,000-8,800 步；D3 约 9,500 步。所有连续户外步行都设计成 30 分钟内。"),
            ("3 晚餐", "8/20 你更想保留 A“公共海岸完整日落”，还是 B“Windera 坐着吃饭看日落”？两者都能执行，但体验目标不同。"),
            ("4 猎奇度", "目前猎奇集中在生贝、白虾、鸟贝等海鲜。若要再大胆，可替换一顿为河豚/马刺，但会增加预算或迁移，不建议强塞。"),
        ]
    )
)
story.append(Spacer(1, 4 * mm))
story.append(callout("<b>返程底线：</b>8/20 无论 A/B，19:10 前从七里滨/稻村崎离开。正常情况下 21:10-21:30 回到东京君悦；若江之电拥挤或 JR 延误，直接从镰仓站上车，不在小町通追加购物。", PEACH, CORAL))
story.append(PageBreak())

# Sources
story.extend(title_block("SOURCES", "关键事实来源与复核节点", "核验日期：2026-08-04。餐厅临时休业、天气、船班仍需在出发前和当日复查。"))
sources = [
    ("TOKYO CRUISE 8 月时刻表", "https://www.suijobus.co.jp/price/"),
    ("浅草すし贤官网", "https://www.asakusa-sushiken.com/"),
    ("浅草寺开堂时间", "https://www.senso-ji.jp/access/"),
    ("浅草文化观光中心官网", "https://www.city.taito.lg.jp/bunka_kanko/kankoinfo/info/oyakudachi/kankocenter/a-tic-gaiyo.html"),
    ("明治神宫参观时间", "https://www.meijijingu.or.jp/en/visit/"),
    ("根津神社官网", "https://nedujinja.or.jp/"),
    ("根津釜竹营业与预约", "https://kamachiku.com/2025/06/17/sample-post1/"),
    ("高德院大佛官网", "https://www.kotoku-in.jp/en/"),
    ("镰仓长谷寺官网", "https://www.hasedera.jp/en/guide/"),
    ("镰仓松原庵官网", "https://matsubara-an.com/shops/kamakura.php"),
    ("bills 七里ヶ浜官网", "https://www.billsjapan.com/en/locations/shichirigahama"),
    ("Windera 官网", "https://windera.jp/cafe/"),
    ("Windera 预约与 Visa", "https://www.hotpepper.jp/strJ003498537/"),
    ("LONCAFE 官网", "https://loncafe.jp/"),
    ("珊瑚礁本店/海边店官网", "https://sangosho.net/honten/"),
    ("2026-08-20 镰仓日落 18:25", "https://www.hinotabi.com/kanagawa/kamakura-shi/sun_events/8"),
]
source_rows = [[P(str(idx + 1), TINY), P(link(name, url), SMALL)] for idx, (name, url) in enumerate(sources)]
source_table = Table(source_rows, colWidths=[8 * mm, A5[0] - 40 * mm])
source_table.setStyle(
    TableStyle(
        [
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LINEBELOW", (0, 0), (-1, -1), 0.25, LINE),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]
    )
)
story.append(source_table)
story.append(Spacer(1, 5 * mm))
story.append(callout("<b>本版没有做的事：</b>没有把小红书图片直接嵌入 PDF，也没有加入最终 C1 插画皮肤。原因是先让你验证行程是否值得执行。内容确认后，再为每个摄影点补 1 张真实参考图、真实景点头图和最终视觉。"))


def build() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A5,
        rightMargin=16 * mm,
        leftMargin=16 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
        title="东京与镰仓三日行程内容验收版 v0.9",
        author="Travel Assistant",
        subject="2026-08-18 至 2026-08-20 东京与镰仓行程",
    )
    doc.build(story, onFirstPage=cover, onLaterPages=page_decor)
    print(OUT)


if __name__ == "__main__":
    build()
