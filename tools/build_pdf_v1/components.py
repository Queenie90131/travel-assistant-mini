from __future__ import annotations

from pathlib import Path

from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.pdfmetrics import registerFont, registerFontFamily
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Flowable, Image, KeepTogether, Paragraph, Spacer, Table, TableStyle

from .geo import haversine_km, maps_dir, maps_search


NAVY = HexColor("#17324D")
TEAL = HexColor("#008F8C")
MINT = HexColor("#DDF3ED")
CORAL = HexColor("#F26B5B")
PEACH = HexColor("#FFF0E7")
SUN = HexColor("#F5B841")
CREAM = HexColor("#FFF9EF")
INK = HexColor("#243442")
MUTED = HexColor("#64727D")
LINE = HexColor("#D9E2E7")
PALE = HexColor("#F5F8F9")
WHITE = colors.white

FONT = "ArialUnicode"
registerFont(TTFont(FONT, "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"))
registerFontFamily(FONT, normal=FONT, bold=FONT, italic=FONT, boldItalic=FONT)

styles = getSampleStyleSheet()
BASE = ParagraphStyle("BaseCN", parent=styles["BodyText"], fontName=FONT, fontSize=8.2, leading=12.2, textColor=INK, wordWrap="CJK", spaceAfter=2 * mm)
SMALL = ParagraphStyle("SmallCN", parent=BASE, fontSize=7.1, leading=10.2, textColor=MUTED, spaceAfter=1.4 * mm)
TINY = ParagraphStyle("TinyCN", parent=BASE, fontSize=6.2, leading=8.2, textColor=MUTED, spaceAfter=0)
H1 = ParagraphStyle("H1CN", parent=BASE, fontSize=19, leading=23, textColor=NAVY, spaceAfter=3 * mm)
H2 = ParagraphStyle("H2CN", parent=BASE, fontSize=12.2, leading=16, textColor=NAVY, spaceBefore=2 * mm, spaceAfter=2 * mm)
H3 = ParagraphStyle("H3CN", parent=BASE, fontSize=9.5, leading=13, textColor=TEAL, spaceBefore=1 * mm, spaceAfter=1 * mm)
KICKER = ParagraphStyle("Kicker", parent=SMALL, fontSize=7, leading=9, textColor=CORAL, spaceAfter=1.5 * mm)
LINK = ParagraphStyle("LinkCN", parent=SMALL, textColor=TEAL)
CENTER = ParagraphStyle("CenterCN", parent=BASE, alignment=TA_CENTER)

CONTENT_W = A5[0] - 30 * mm


def P(text: str, style: ParagraphStyle = BASE) -> Paragraph:
    return Paragraph(text, style)


def link(text: str, url: str) -> str:
    return f'<a href="{url}" color="#008F8C"><u>{text}</u></a>'


def heading(kicker: str, title: str, subtitle: str = "") -> list[Flowable]:
    result: list[Flowable] = [P(kicker.upper(), KICKER), P(title, H1)]
    if subtitle:
        result.append(P(subtitle, SMALL))
    return result


def ribbon(title: str, label: str = "") -> Table:
    cols = [CONTENT_W]
    row = [P(f"<b>{title}</b>", ParagraphStyle("RB", parent=BASE, fontSize=10, textColor=WHITE, spaceAfter=0))]
    if label:
        cols = [CONTENT_W - 36 * mm, 36 * mm]
        row.append(P(label, ParagraphStyle("RBL", parent=SMALL, alignment=TA_CENTER, textColor=WHITE, spaceAfter=0)))
    table = Table([row], colWidths=cols)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    return table


def callout(text: str, bg=CREAM, accent=SUN) -> Table:
    table = Table([[P(text, ParagraphStyle("CO", parent=BASE, spaceAfter=0))]], colWidths=[CONTENT_W])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("LINEBEFORE", (0, 0), (0, -1), 3, accent),
        ("BOX", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return table


def chip_row(items: list[str]) -> Table:
    cells = [P(x, ParagraphStyle(f"chip-{i}", parent=TINY, textColor=NAVY, alignment=TA_CENTER)) for i, x in enumerate(items)]
    widths = [CONTENT_W / len(cells)] * len(cells)
    table = Table([cells], colWidths=widths)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), MINT),
        ("BOX", (0, 0), (-1, -1), 0.4, TEAL),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, WHITE),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 2),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2),
    ]))
    return table


def timeline(rows: list[tuple[str, str, str]]) -> Table:
    data = [[P("时间", TINY), P("安排", TINY), P("怎么走 / 怎么做", TINY)]]
    for time, title, note in rows:
        data.append([P(f"<b>{time}</b>", SMALL), P(title, SMALL), P(note, TINY)])
    table = Table(data, colWidths=[18 * mm, 42 * mm, CONTENT_W - 60 * mm], repeatRows=1)
    rules = [
        ("BACKGROUND", (0, 0), (-1, 0), MINT),
        ("TEXTCOLOR", (0, 0), (-1, 0), NAVY),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    for i in range(2, len(data), 2):
        rules.append(("BACKGROUND", (0, i), (-1, i), PALE))
    table.setStyle(TableStyle(rules))
    return table


def reminder_panel(items: list[str]) -> Table:
    body = "<br/>".join(f"<b>{i + 1}.</b> {item}" for i, item in enumerate(items))
    return callout(f"<b>注意提醒｜今天只记这几件事</b><br/>{body}", PEACH, CORAL)


def place_card(item: dict) -> KeepTogether:
    address = item["address_en"]
    maps = maps_search(f'{item["name_en"]}, {address}')
    rows = [
        [P(f'<font color="#F26B5B"><b>{item["kind"]}</b></font>', TINY), P(f'<b>{item["name"]}</b><br/><font color="#64727D">{item["name_en"]}</font>', H3)],
        [P("English address", TINY), P(f'{address}<br/><font color="#64727D">可选中文字复制；不同 PDF 阅读器操作略有差异</font>', SMALL)],
        [P("营业时间", TINY), P(item["hours"], SMALL)],
        [P("门票/预算", TINY), P(item["admission"], SMALL)],
        [P("预约", TINY), P(item["booking"], SMALL)],
        [P("Visa/支付", TINY), P(item["payment"], SMALL)],
        [P("到这里做什么", TINY), P(item["highlights"], SMALL)],
        [P("注意", TINY), P(item["note"], SMALL)],
        [P("快捷入口", TINY), P(f'{link("Google Maps 路线", maps)}　{link("官方信息/预约", item["official"])}', LINK)],
    ]
    table = Table(rows, colWidths=[25 * mm, CONTENT_W - 25 * mm])
    table.setStyle(TableStyle([
        ("SPAN", (0, 0), (0, 0)),
        ("BACKGROUND", (0, 0), (-1, 0), CREAM),
        ("BACKGROUND", (0, 1), (0, -1), PALE),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("LINEBEFORE", (0, 0), (0, -1), 3, CORAL),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return KeepTogether([table, Spacer(1, 4 * mm)])


def transport_table(day: dict) -> Table:
    stops = {stop["n"]: stop for stop in day["map_stops"]}
    rows = [[P("区间", TINY), P("交通与换乘", TINY), P("直线距离", TINY), P("实用耗时", TINY), P("导航", TINY)]]
    for seg in day["segments"]:
        a, b = stops[seg["a"]], stops[seg["b"]]
        distance = haversine_km(a["coord"], b["coord"])
        origin = a["name"]
        dest = b["name"]
        rows.append([
            P(f'{seg["a"]}→{seg["b"]}<br/>{origin}→{dest}', TINY),
            P(seg["mode"], TINY),
            P(f"{distance:.1f} km", TINY),
            P(seg["practical"], TINY),
            P(link("Google Maps", maps_dir(origin, dest)), TINY),
        ])
    table = Table(rows, colWidths=[34 * mm, 29 * mm, 18 * mm, 22 * mm, CONTENT_W - 103 * mm], repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 3),
        ("RIGHTPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return table


def station_transfer_panel(items: list[tuple[str, str]]) -> Table:
    rows = []
    for station, instruction in items:
        rows.append([
            P(f"<b>{station}</b>", SMALL),
            P(f'{instruction}<br/>{link("打开车站 Google Maps", maps_search(station))}', TINY),
        ])
    table = Table(rows, colWidths=[42 * mm, CONTENT_W - 42 * mm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), MINT),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return table


def cropped_image(path: Path, width: float, height: float) -> Image:
    with PILImage.open(path) as image:
        iw, ih = image.size
    scale = max(width / iw, height / ih)
    rendered = Image(str(path), width=iw * scale, height=ih * scale)
    rendered._restrictSize(width, height)
    return rendered


def photo_card(path: Path, title: str, time: str, tips: str, xhs: str, source: str) -> list[Flowable]:
    image = cropped_image(path, CONTENT_W, 78 * mm)
    caption = callout(
        f"<b>{title}</b><br/><b>最佳时间：</b>{time}<br/><b>手机拍法：</b>{tips}<br/>"
        f'{link("小红书同机位参考", xhs)}　{link("真实图片来源", source)}',
        PALE,
        TEAL,
    )
    return [image, Spacer(1, 2 * mm), caption, Spacer(1, 4 * mm)]


def build_route_map_annotations(day: dict) -> dict[str, list[dict]]:
    """Return only short, collision-resistant annotations for the map canvas."""
    return {
        "pins": [
            {"number": stop["n"], "xy": stop["xy"]}
            for stop in day["map_stops"]
        ],
        "segments": [
            {"code": f"S{index}", "a": segment["a"], "b": segment["b"]}
            for index, segment in enumerate(day["segments"], 1)
        ],
    }


class RouteMap(Flowable):
    """Simple route diagram on a real Google Maps screenshot.

    Places are solid numbered coral pins. Movement is a dashed teal arrow line.
    This deliberately separates the two visual languages.
    """

    def __init__(self, day: dict, image_path: Path, height: float = 60 * mm):
        super().__init__()
        self.day = day
        self.image_path = image_path
        self.width = CONTENT_W
        self.height = height

    def draw(self) -> None:
        c = self.canv
        c.saveState()
        c.setFillColor(PALE)
        c.roundRect(0, 0, self.width, self.height, 7, fill=1, stroke=0)
        c.saveState()
        p = c.beginPath()
        p.roundRect(0, 0, self.width, self.height, 7)
        c.clipPath(p, stroke=0, fill=0)
        c.drawImage(str(self.image_path), 0, 0, width=self.width, height=self.height, preserveAspectRatio=False, mask="auto")
        c.restoreState()

        stops = {s["n"]: s for s in self.day["map_stops"]}
        c.setStrokeColor(TEAL)
        c.setLineWidth(2.1)
        c.setDash(6, 3)
        annotations = build_route_map_annotations(self.day)
        badge_offsets = [(0, 9), (0, -10), (8, 7), (-8, -8), (7, 9), (-7, -9)]
        for idx, seg in enumerate(self.day["segments"]):
            a, b = stops[seg["a"]], stops[seg["b"]]
            x1, y1 = a["xy"][0] * self.width, (1 - a["xy"][1]) * self.height
            x2, y2 = b["xy"][0] * self.width, (1 - b["xy"][1]) * self.height
            c.line(x1, y1, x2, y2)
            # directional arrow head
            dx, dy = x2 - x1, y2 - y1
            length = max((dx * dx + dy * dy) ** 0.5, 1)
            ux, uy = dx / length, dy / length
            mx, my = x1 + dx * 0.60, y1 + dy * 0.60
            px, py = -uy, ux
            c.setFillColor(TEAL)
            arrow = c.beginPath()
            arrow.moveTo(mx + ux * 6, my + uy * 6)
            arrow.lineTo(mx - ux * 4 + px * 4, my - uy * 4 + py * 4)
            arrow.lineTo(mx - ux * 4 - px * 4, my - uy * 4 - py * 4)
            arrow.close()
            c.drawPath(arrow, fill=1, stroke=0)
            ox, oy = badge_offsets[idx % len(badge_offsets)]
            tx, ty = (x1 + x2) / 2 + ox, (y1 + y2) / 2 + oy
            code = annotations["segments"][idx]["code"]
            c.setFillColor(WHITE)
            c.circle(tx, ty, 7, fill=1, stroke=0)
            c.setFillColor(TEAL)
            c.circle(tx, ty, 5.5, fill=1, stroke=0)
            c.setFillColor(WHITE)
            c.setFont(FONT, 5.4)
            c.drawCentredString(tx, ty - 1.8, code)

        c.setDash()
        seen = set()
        for pin in annotations["pins"]:
            x, y = pin["xy"][0] * self.width, (1 - pin["xy"][1]) * self.height
            key = (round(x), round(y))
            if key in seen:
                x += 10
                y += 8
            seen.add(key)
            c.setFillColor(WHITE)
            c.circle(x, y, 9, fill=1, stroke=0)
            c.setFillColor(CORAL)
            c.circle(x, y, 7, fill=1, stroke=0)
            c.setFillColor(WHITE)
            c.setFont(FONT, 7)
            c.drawCentredString(x, y - 2.4, str(pin["number"]))
        c.restoreState()


def map_legend() -> Table:
    data = [[
        P('<font color="#F26B5B">● 1</font> <b>地点</b>：珊瑚色编号针', SMALL),
        P('<font color="#008F8C">- - - ▶ S1</font> <b>路线</b>：方向线 + 分段号；距离与耗时见下表', SMALL),
    ]]
    table = Table(data, colWidths=[CONTENT_W / 2, CONTENT_W / 2])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CREAM),
        ("BOX", (0, 0), (-1, -1), 0.4, LINE),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return table


def map_index_table(day: dict) -> Table:
    stops = {stop["n"]: stop for stop in day["map_stops"]}
    count = max(len(day["map_stops"]), len(day["segments"]))
    rows = [[P("地图地点", TINY), P("路线分段｜直线距离只用于判断迁移量", TINY)]]
    first_name = day["map_stops"][0]["name"]
    for index in range(count):
        if index < len(day["map_stops"]):
            stop = day["map_stops"][index]
            suffix = "（返回）" if index > 0 and stop["name"] == first_name else ""
            place_text = f'<font color="#F26B5B"><b>● {stop["n"]}</b></font> {stop["name"]}{suffix}'
        else:
            place_text = ""
        if index < len(day["segments"]):
            segment = day["segments"][index]
            a, b = stops[segment["a"]], stops[segment["b"]]
            distance = haversine_km(a["coord"], b["coord"])
            route_text = (
                f'<font color="#008F8C"><b>S{index + 1}</b></font> '
                f'{segment["a"]}→{segment["b"]}　{segment["mode"]}　'
                f'<b>直线 {distance:.1f} km</b>　{segment["practical"]}'
            )
        else:
            route_text = ""
        rows.append([P(place_text, TINY), P(route_text, TINY)])
    table = Table(rows, colWidths=[38 * mm, CONTENT_W - 38 * mm], repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("BACKGROUND", (0, 1), (0, -1), PEACH),
        ("GRID", (0, 0), (-1, -1), 0.3, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
    ]))
    return table
