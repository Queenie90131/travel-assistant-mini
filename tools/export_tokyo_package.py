from __future__ import annotations

import json
import math
import re
from pathlib import Path

from build_pdf_v1.content import DAYS, DINNER_OPTIONS


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DESTINATION = PROJECT_ROOT / "content" / "trips" / "tokyo-kamakura-2026"
VERIFIED_AT = "2026-08-06"
TRIP_ID = "tokyo-kamakura-2026"


PLACE_IDS = {
    "东京君悦酒店": "grand-hyatt-tokyo",
    "浅草すし贤": "asakusa-sushi-ken",
    "浅草文化观光中心": "asakusa-culture-center",
    "浅草寺": "sensoji",
    "TOKYO CRUISE 浅草—台场": "tokyo-cruise-asakusa-odaiba",
    "台场海滨公园": "odaiba-seaside-park",
    "BESIDE SEASIDE": "beside-seaside",
    "Terrace Dining TANGO": "terrace-dining-tango",
    "明治神宫": "meiji-jingu",
    "根津神社": "nezu-shrine",
    "HAGI CAFE": "hagi-cafe",
    "夕阳阶梯": "yuyake-dandan",
    "根津釜竹": "kamachiku-nezu",
    "高德院镰仓大佛": "kotokuin-great-buddha",
    "长谷寺": "hasedera-kamakura",
    "镰仓松原庵": "kamakura-matsubaraan",
    "bills 七里ヶ浜": "bills-shichirigahama",
    "稻村崎公园": "inamuragasaki-park",
}

COORDINATES = {
    "grand-hyatt-tokyo": (35.6605, 139.7292),
    "asakusa-sushi-ken": (35.7144, 139.7943),
    "asakusa-culture-center": (35.7107, 139.7966),
    "sensoji": (35.7148, 139.7967),
    "tokyo-cruise-asakusa-odaiba": (35.7118, 139.7980),
    "odaiba-seaside-park": (35.6300, 139.7755),
    "beside-seaside": (35.6530, 139.7570),
    "terrace-dining-tango": (35.6586, 139.7454),
    "meiji-jingu": (35.6764, 139.6993),
    "nezu-shrine": (35.7201, 139.7607),
    "hagi-cafe": (35.7257, 139.7690),
    "yuyake-dandan": (35.7278, 139.7706),
    "kamachiku-nezu": (35.7191, 139.7642),
    "kamakura-station": (35.3192, 139.5504),
    "kotokuin-great-buddha": (35.3167, 139.5357),
    "hasedera-kamakura": (35.3126, 139.5330),
    "kamakura-matsubaraan": (35.3122, 139.5400),
    "bills-shichirigahama": (35.3066, 139.5107),
    "inamuragasaki-park": (35.3050, 139.5230),
    "windera-cafe-shichirigahama": (35.3064, 139.5109),
    "loncafe-enoshima": (35.2990, 139.4797),
    "sangosho-honten": (35.3072, 139.5080),
}

PHOTOGRAPHY = {
    "sensoji": {
        "bestSpots": [{"position": "雷门斜前方", "direction": "用灯笼做前景，向仲见世方向拍"}],
        "bestTime": "16:00 前后，避开正午顶光并赶在商店关门前",
        "phoneTip": "手机 1x 竖构图，稍微压低曝光保住红灯笼纹理",
        "caution": "不要站在正中通道久留，也不要拍清晰游客正脸",
    },
    "yuyake-dandan": {
        "bestSpots": [{"position": "石阶顶端", "direction": "朝谷中银座向下拍，阶梯作引导线"}, {"position": "石阶中段", "direction": "借招牌或猫元素作前景"}],
        "bestTime": "日落前约 1 小时；8 月约 17:30–18:30",
        "phoneTip": "手机 1x 或 2x 竖拍，先点亮部再稍降曝光",
        "caution": "店铺多在 18:00 前后关门；不架三脚架堵路",
    },
    "inamuragasaki-park": {
        "bestSpots": [{"position": "稻村崎公园海侧护栏", "direction": "面向西南，把江之岛放左侧、富士山放右后方"}],
        "bestTime": "日落前 45 分钟到日落后 15 分钟；8/20 日落约 18:25",
        "phoneTip": "先用 1x 横拍环境，再用 2x 压缩富士山与江之岛；对天空测光后下调一点亮度",
        "caution": "富士山取决于能见度；不翻越护栏，强风雷雨直接取消海边守候",
    },
    "odaiba-seaside-park": {
        "bestSpots": [{"position": "自由女神像南侧海滨步道", "direction": "面向彩虹桥与东京塔方向"}],
        "bestTime": "日落后 10–30 分钟的蓝调时段",
        "phoneTip": "1x 横构图，点天空后略降曝光，让桥灯不过曝",
        "caution": "船晚点就先拍天色，不为第二机位横穿商场",
    },
}

BILINGUAL_POINTS = {
    "六本木站": "六本木站 Roppongi Station",
    "浅草站": "浅草站 Asakusa Station",
    "浅草码头": "浅草码头 Asakusa Pier",
    "台场海滨公园": "台场海滨公园 Odaiba Seaside Park",
    "台场海滨公园站": "台场海滨公园站 Odaiba-kaihinkoen Station",
    "竹芝/日之出": "竹芝站 / 日之出站 Takeshiba / Hinode Station",
    "大门站": "大门站 Daimon Station",
    "乃木坂站": "乃木坂站 Nogizaka Station",
    "明治神宫前站": "明治神宫前站 Meiji-jingumae Station",
    "根津站": "根津站 Nezu Station",
    "夕阳阶梯": "夕阳阶梯 Yuyake Dandan",
    "根津釜竹": "根津釜竹 Kamachiku Nezu",
    "品川站": "品川站 Shinagawa Station",
    "镰仓站": "镰仓站 Kamakura Station",
    "长谷站": "长谷站 Hase Station",
    "由比滨站": "由比滨站 Yuigahama Station",
    "七里滨站": "七里滨站 Shichirigahama Station",
    "稻村崎站": "稻村崎站 Inamuragasaki Station",
    "东京": "东京 Tokyo",
}

def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    value = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return round(6371.0088 * 2 * math.asin(math.sqrt(value)), 1)


def location(identifier: str, name: str, address: str, coord: tuple[float, float]) -> dict:
    return {
        "id": f"{identifier}-location",
        "name": name,
        "city": "Tokyo" if coord[0] > 35.5 else "Kamakura",
        "address": address,
        "latitude": coord[0],
        "longitude": coord[1],
        "googleMapsUrl": f"https://www.google.com/maps/search/?api=1&query={name.replace(' ', '+')}",
    }


def media(identifier: str, title: str, source_url: str) -> list[dict]:
    manifest_path = DESTINATION / "media-manifest.json"
    if not manifest_path.exists():
        return []
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assigned = [
        (filename, item)
        for filename, item in manifest.get("items", {}).items()
        if identifier in item.get("nodeIds", [])
    ][:3]
    return [
        {
            "id": f"{identifier}-hero-{index + 1}",
            "type": "photo",
            "role": "hero",
            "localPath": f"/assets/trips/{TRIP_ID}/{filename}",
            "sourceUrl": item["sourceUrl"],
            "aiGenerated": False,
            "hasWatermark": False,
            "width": item["width"],
            "height": item["height"],
            "alt": f"{title}真实地点参考图",
            "checksum": item["sha256"],
        }
        for index, (filename, item) in enumerate(assigned)
    ]


def rich_summary(place: dict) -> list[dict]:
    return [
        {"type": "paragraph", "text": place["highlights"]},
        {"type": "paragraph", "text": place["note"]},
    ]


def schedule(place: dict, source_id: str) -> dict:
    return {
        "status": "unknown",
        "reason": f"已核验摘要：{place['hours']}。营业信息波动高，出发前以官网复核。",
        "checkedAt": VERIFIED_AT,
        "sourceRefId": source_id,
    }


def yen_range(text: str, default: tuple[int, int] = (1500, 5000)) -> dict:
    values = [int(value.replace(",", "")) for value in re.findall(r"¥([0-9,]+)", text)]
    if not values:
        return {"min": default[0], "max": default[1]}
    return {"min": min(values), "max": max(values) if len(values) > 1 else max(values[0], default[1])}


def node_from_place(place: dict) -> tuple[str, dict]:
    identifier = PLACE_IDS[place["name"]]
    coord = COORDINATES[identifier]
    source_id = f"{identifier}-official"
    kind_map = {
        "住宿": "accommodation",
        "餐食": "food",
        "餐食备选": "food",
        "下午茶": "food",
        "景点": "attraction",
        "摄影点": "attraction",
        "活动": "activity",
    }
    kind = kind_map[place["kind"]]
    base = {
        "id": identifier,
        "kind": kind,
        "title": place["name"],
        "location": location(identifier, place["name_en"], place["address_en"], coord),
        "heroMedia": media(identifier, place["name"], place["official"]),
        "notice": {"type": "paragraph", "text": place["note"]},
        "summary": rich_summary(place),
        "sourceRefs": [
            {
                "id": source_id,
                "url": place["official"],
                "publisher": place["name_en"],
                "sourceType": "official",
                "checkedAt": VERIFIED_AT,
            }
        ],
        "verifiedAt": VERIFIED_AT,
    }
    if identifier in PHOTOGRAPHY and base["heroMedia"]:
        base["photography"] = {
            **PHOTOGRAPHY[identifier],
            "referenceMediaId": base["heroMedia"][0]["id"],
        }

    if kind == "accommodation":
        base.update({"checkInAt": "15:00", "checkOutAt": "12:00", "luggageNotes": place["note"]})
    elif kind == "food":
        base.update(
            {
                "operationalSchedule": schedule(place, source_id),
                "reservation": {
                    "required": False,
                    "walkIn": "limited" if "建议" in place["booking"] or "排队" in place["note"] else "unknown",
                    "url": place["official"],
                },
                "signatureItems": [place["highlights"]],
                "budgetYen": yen_range(place["admission"]),
                "visaAccepted": "yes" if "Visa" in place["payment"] or "主流信用卡" in place["payment"] else "unknown",
            }
        )
    elif kind == "attraction":
        price = re.search(r"¥([0-9,]+)", place["admission"])
        admission = {
            "required": "免费" not in place["admission"],
            "advanceBooking": "not-needed" if "无需预约" in place["booking"] else "unknown",
        }
        if price:
            admission["priceYen"] = int(price.group(1).replace(",", ""))
        base.update(
            {
                "operationalSchedule": schedule(place, source_id),
                "admission": admission,
                "suggestedDurationMinutes": 50,
            }
        )
    elif kind == "activity":
        base.update(
            {
                "operationalSchedule": schedule(place, source_id),
                "booking": "recommended" if "建议" in place["booking"] else "unknown",
                "bookingUrl": place["official"],
                "weatherDependency": place["note"],
            }
        )
    return identifier, base


def dinner_node(option: dict, identifier: str, coord: tuple[float, float]) -> dict:
    source_id = f"{identifier}-official"
    source_refs = [{
        "id": source_id,
        "url": option["official"],
        "publisher": option["name"],
        "sourceType": "official",
        "checkedAt": VERIFIED_AT,
    }]
    if option.get("reserve"):
        source_refs.append({
            "id": f"{identifier}-booking",
            "url": option["reserve"],
            "publisher": "Booking page",
            "sourceType": "booking",
            "checkedAt": VERIFIED_AT,
        })
    return {
        "id": identifier,
        "kind": "food",
        "title": option["name"],
        "location": location(identifier, option["name"], option["address_en"], coord),
        "heroMedia": media(identifier, option["name"], option["official"]),
        "notice": {"type": "paragraph", "text": option["tradeoff"]},
        "summary": [
            {"type": "paragraph", "text": option["label"]},
            {"type": "paragraph", "text": option["best"]},
            {"type": "paragraph", "text": option["tradeoff"]},
        ],
        "sourceRefs": source_refs,
        "verifiedAt": VERIFIED_AT,
        "operationalSchedule": {
            "status": "unknown",
            "reason": f"已核验摘要：{option['hours']}。出发前以官网复核。",
            "checkedAt": VERIFIED_AT,
            "sourceRefId": source_id,
        },
        "reservation": {
            "required": False,
            "walkIn": "limited" if "Walk-in" in option["booking"] or "排队" in option["tradeoff"] else "unknown",
            "url": option.get("reserve", option["official"]),
        },
        "signatureItems": [option["best"]],
        "budgetYen": yen_range(option["payment"]),
        "visaAccepted": "yes" if "Visa" in option["payment"] else "unknown",
    }


def transport_node(day_index: int, index: int, title: str, note: str, start: tuple[float, float], end: tuple[float, float]) -> tuple[str, dict]:
    identifier = f"d{day_index}-transport-{index}"
    source_id = f"{identifier}-map"
    route_points = [part.strip() for part in title.split("→")]
    boarding_name = BILINGUAL_POINTS.get(route_points[0], route_points[0])
    alighting_name = BILINGUAL_POINTS.get(route_points[-1], route_points[-1])
    return identifier, {
        "id": identifier,
        "kind": "transport",
        "title": title,
        "location": location(identifier, title, "Tokyo / Kanagawa, Japan", start),
        "heroMedia": [],
        "summary": [{"type": "paragraph", "text": note}],
        "sourceRefs": [{
            "id": source_id,
            "url": "https://www.google.com/maps",
            "publisher": "Google Maps / rail operator",
            "sourceType": "map",
            "checkedAt": VERIFIED_AT,
        }],
        "verifiedAt": VERIFIED_AT,
        "serviceSchedule": {
            "status": "unknown",
            "reason": "具体列车时刻临行用 Google Maps 或换乘案内复核。",
            "checkedAt": VERIFIED_AT,
            "sourceRefId": source_id,
        },
        "boardingPoint": location(f"{identifier}-board", boarding_name, "Tokyo / Kanagawa, Japan", start),
        "alightingPoint": location(f"{identifier}-alight", alighting_name, "Tokyo / Kanagawa, Japan", end),
        "fallbackText": note,
    }


def route_segment(identifier: str, start_id: str, end_id: str, mode: str, minutes: tuple[int, int]) -> dict:
    return {
        "id": identifier,
        "fromNodeId": start_id,
        "toNodeId": end_id,
        "mode": mode,
        "straightLineKm": haversine_km(COORDINATES[start_id], COORDINATES[end_id]),
        "practicalMinutes": {"min": minutes[0], "max": minutes[1]},
        "color": "teal" if mode not in {"walk", "taxi"} else "coral",
    }


def build() -> tuple[dict, list[dict], dict[str, dict]]:
    nodes: dict[str, dict] = {}
    for day in DAYS:
        for place in day["places"]:
            identifier, node = node_from_place(place)
            nodes[identifier] = node

    dinner_ids = ["inamuragasaki-light-meal", "windera-cafe-shichirigahama", "loncafe-enoshima", "sangosho-honten"]
    for option, identifier in zip(DINNER_OPTIONS, dinner_ids):
        nodes[identifier] = dinner_node(option, identifier, COORDINATES.get(identifier, COORDINATES["inamuragasaki-park"]))

    nodes["kamakura-station"] = {
        "id": "kamakura-station",
        "kind": "transport",
        "title": "镰仓站 Kamakura Station",
        "location": location("kamakura-station", "Kamakura Station", "1-1 Komachi, Kamakura, Kanagawa 248-0006, Japan", COORDINATES["kamakura-station"]),
        "heroMedia": [],
        "summary": [{"type": "paragraph", "text": "JR 横须贺线与江之电换乘点，先看双语站名再进站。"}],
        "sourceRefs": [{"id": "kamakura-station-jr", "url": "https://www.jreast.co.jp/estation/station/info.aspx?StationCd=476", "publisher": "JR East", "sourceType": "official", "checkedAt": VERIFIED_AT}],
        "verifiedAt": VERIFIED_AT,
        "boardingPoint": location("kamakura-station-board", "Kamakura Station", "Kamakura, Kanagawa, Japan", COORDINATES["kamakura-station"]),
        "alightingPoint": location("kamakura-station-alight", "Hase Station", "Hase, Kamakura, Kanagawa, Japan", COORDINATES["kotokuin-great-buddha"]),
        "fallbackText": "错过一班江之电不用跑，等下一班。",
    }

    transport_specs = {
        1: [
            ("六本木站 → 浅草站", DAYS[0]["transfer_notes"][0][1], COORDINATES["grand-hyatt-tokyo"], COORDINATES["asakusa-sushi-ken"]),
            ("浅草码头 → 台场海滨公园", DAYS[0]["transfer_notes"][1][1], COORDINATES["tokyo-cruise-asakusa-odaiba"], COORDINATES["odaiba-seaside-park"]),
            ("台场海滨公园站 → 竹芝/日之出", DAYS[0]["transfer_notes"][2][1], COORDINATES["odaiba-seaside-park"], COORDINATES["beside-seaside"]),
            ("大门站 → 六本木站", DAYS[0]["transfer_notes"][3][1], COORDINATES["beside-seaside"], COORDINATES["grand-hyatt-tokyo"]),
        ],
        2: [
            ("乃木坂站 → 明治神宫前站", DAYS[1]["transfer_notes"][0][1], COORDINATES["grand-hyatt-tokyo"], COORDINATES["meiji-jingu"]),
            ("明治神宫前站 → 根津站", DAYS[1]["transfer_notes"][1][1], COORDINATES["meiji-jingu"], COORDINATES["nezu-shrine"]),
            ("夕阳阶梯 → 根津釜竹", DAYS[1]["transfer_notes"][2][1], COORDINATES["yuyake-dandan"], COORDINATES["kamachiku-nezu"]),
            ("根津站 → 乃木坂站", DAYS[1]["transfer_notes"][3][1], COORDINATES["kamachiku-nezu"], COORDINATES["grand-hyatt-tokyo"]),
        ],
        3: [
            ("品川站 → 镰仓站", DAYS[2]["transfer_notes"][0][1], COORDINATES["grand-hyatt-tokyo"], COORDINATES["kamakura-station"]),
            ("镰仓站 → 长谷站", DAYS[2]["transfer_notes"][1][1], COORDINATES["kamakura-station"], COORDINATES["kotokuin-great-buddha"]),
            ("由比滨站 → 七里滨站", DAYS[2]["transfer_notes"][2][1], COORDINATES["kamakura-matsubaraan"], COORDINATES["bills-shichirigahama"]),
            ("稻村崎站 → 镰仓站 → 东京", DAYS[2]["transfer_notes"][3][1], COORDINATES["inamuragasaki-park"], COORDINATES["grand-hyatt-tokyo"]),
        ],
    }
    transport_ids: dict[int, list[str]] = {}
    for day_index, specs in transport_specs.items():
        transport_ids[day_index] = []
        for index, spec in enumerate(specs, 1):
            identifier, node = transport_node(day_index, index, *spec)
            nodes[identifier] = node
            transport_ids[day_index].append(identifier)

    routes = [
        (
            ["grand-hyatt-tokyo", "asakusa-sushi-ken", "asakusa-culture-center", "sensoji", "tokyo-cruise-asakusa-odaiba", "odaiba-seaside-park", "beside-seaside"],
            [
                ("train", (40, 45)), ("walk", (8, 10)), ("walk", (20, 25)),
                ("walk", (15, 20)), ("boat", (50, 55)), ("train", (25, 30)),
            ],
            ("beside-seaside", "grand-hyatt-tokyo", "metro", (20, 25)),
        ),
        (
            ["grand-hyatt-tokyo", "meiji-jingu", "nezu-shrine", "hagi-cafe", "yuyake-dandan", "kamachiku-nezu"],
            [("metro", (25, 30)), ("metro", (25, 30)), ("walk", (15, 20)), ("walk", (15, 20)), ("taxi", (5, 10))],
            ("kamachiku-nezu", "grand-hyatt-tokyo", "metro", (30, 35)),
        ),
        (
            ["grand-hyatt-tokyo", "kamakura-station", "kotokuin-great-buddha", "hasedera-kamakura", "kamakura-matsubaraan", "bills-shichirigahama", "inamuragasaki-park"],
            [("train", (80, 90)), ("train", (15, 20)), ("walk", (7, 10)), ("train", (15, 20)), ("train", (18, 22)), ("train", (10, 15))],
            ("inamuragasaki-park", "grand-hyatt-tokyo", "train", (110, 130)),
        ),
    ]

    timeline_node_ids = [
        ["grand-hyatt-tokyo", transport_ids[1][0], "asakusa-sushi-ken", "asakusa-culture-center", "sensoji", "sensoji", "tokyo-cruise-asakusa-odaiba", "tokyo-cruise-asakusa-odaiba", "odaiba-seaside-park", transport_ids[1][2], "beside-seaside", transport_ids[1][3]],
        ["grand-hyatt-tokyo", transport_ids[2][0], "meiji-jingu", "meiji-jingu", transport_ids[2][1], "nezu-shrine", "hagi-cafe", "hagi-cafe", "yuyake-dandan", transport_ids[2][2], "kamachiku-nezu", transport_ids[2][3]],
        [transport_ids[3][0], transport_ids[3][1], "kotokuin-great-buddha", "hasedera-kamakura", "hasedera-kamakura", "kamakura-matsubaraan", "kamakura-matsubaraan", transport_ids[3][2], "bills-shichirigahama", "inamuragasaki-park", transport_ids[3][3]],
    ]

    walking = [(5.6, 8000, 25), (6.1, 8700, 25), (6.7, 9500, 20)]
    days: list[dict] = []
    for day_index, (source_day, route_spec, timeline_ids) in enumerate(zip(DAYS, routes, timeline_node_ids), 1):
        stops, segment_specs, return_spec = route_spec
        segments = []
        for index, ((start_id, end_id), (mode, minutes)) in enumerate(zip(zip(stops, stops[1:]), segment_specs), 1):
            segments.append(route_segment(f"d{day_index}-s{index}", start_id, end_id, mode, minutes))
        segments.append(route_segment(f"d{day_index}-s{len(segments) + 1}", *return_spec))
        timeline = [
            {
                "id": f"d{day_index}-t{index}",
                "nodeId": node_id,
                "startsAt": entry[0],
                "note": f"{entry[1]}。{entry[2]}",
            }
            for index, (entry, node_id) in enumerate(zip(source_day["timeline"], timeline_ids), 1)
        ]
        main = {"id": "main", "timeline": timeline, "route": {"stops": stops, "segments": segments}}
        days.append(
            {
                "id": f"d{day_index}",
                "date": f"2026-{source_day['date'].replace('.', '-')}",
                "title": source_day["title"],
                "highlights": source_day["highlights"],
                "reminders": [source_day["overview"], source_day["weather"], *source_day["reminders"], source_day["backup"]],
                "walking": {
                    "distanceKm": walking[day_index - 1][0],
                    "estimatedSteps": walking[day_index - 1][1],
                    "longestOutdoorSegmentMinutes": walking[day_index - 1][2],
                },
                "variants": {
                    "main": main,
                    "heat": {"id": "heat", "extends": "main", "timeline": [], "route": {"stops": [], "segments": []}, "replacedEntryIds": []},
                    "rain": {"id": "rain", "extends": "main", "timeline": [], "route": {"stops": [], "segments": []}, "replacedEntryIds": []},
                },
            }
        )

    manifest = {
        "schemaVersion": "1.0.0",
        "tripId": TRIP_ID,
        "revision": 1,
        "title": "东京与镰仓 · 三日松弛旅行手账",
        "timezone": "Asia/Tokyo",
        "startDate": "2026-08-18",
        "endDate": "2026-08-20",
        "defaultCity": location("tokyo", "Tokyo", "Tokyo, Japan", (35.6762, 139.6503)),
        "welcomeCopy": "恭喜，你的神仙级朋友已经把热天少走冤枉路、好吃不踩雷和日落机位一起打包好了。",
        "weatherPolicy": {"heatThresholdC": 33, "rainConditions": ["rain", "heavy-rain", "thunderstorm"]},
        "dayIds": [day["id"] for day in days],
        "nodeIds": list(nodes.keys()),
        "themeId": "shin-edo-c1",
        "contentVerifiedAt": VERIFIED_AT,
    }
    return manifest, days, nodes


def main() -> None:
    manifest, days, nodes = build()
    DESTINATION.mkdir(parents=True, exist_ok=True)
    for name, value in (("manifest.json", manifest), ("days.json", days), ("nodes.json", nodes)):
        (DESTINATION / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
