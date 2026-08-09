from __future__ import annotations

import unittest
from pathlib import Path

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf"


class ItineraryPdfV1Tests(unittest.TestCase):
    def test_haversine_and_google_links(self) -> None:
        from tools.build_pdf_v1.geo import haversine_km, maps_dir, maps_search

        self.assertTrue(0.4 < haversine_km((35.7148, 139.7967), (35.7114, 139.7982)) < 0.6)
        self.assertIn("api=1", maps_search("Sensō-ji, Tokyo"))
        self.assertIn("destination=", maps_dir("Grand Hyatt Tokyo", "BESIDE SEASIDE"))

    def test_content_contract(self) -> None:
        from tools.build_pdf_v1.content import DAYS, DINNER_OPTIONS

        self.assertEqual(len(DAYS), 3)
        self.assertEqual([day["date"] for day in DAYS], ["08.18", "08.19", "08.20"])
        self.assertTrue(all(day["overview"] and day["reminders"] for day in DAYS))
        self.assertTrue(all(len(day["map_stops"]) >= 5 for day in DAYS))
        self.assertTrue(all(stop.get("address_en") for day in DAYS for stop in day["places"]))
        self.assertNotIn("decision", DAYS[2])
        self.assertEqual(
            {item["name"] for item in DINNER_OPTIONS},
            {
                "稻村崎日落 + 回程轻食",
                "Windera Cafe 七里ヶ浜店",
                "LONCAFE 湘南江之岛本店",
                "珊瑚礁 本店",
            },
        )

    def test_route_map_annotations_are_codes_only(self) -> None:
        from tools.build_pdf_v1.components import build_route_map_annotations
        from tools.build_pdf_v1.content import DAYS

        annotations = build_route_map_annotations(DAYS[1])
        self.assertTrue(all(set(pin) == {"number", "xy"} for pin in annotations["pins"]))
        self.assertTrue(all(set(segment) == {"code", "a", "b"} for segment in annotations["segments"]))
        self.assertNotIn("distance", str(annotations))
        self.assertNotIn("practical", str(annotations))

    def test_generated_pdf_contract(self) -> None:
        self.assertTrue(PDF.exists(), "run: python -m tools.build_pdf_v1.build")
        self.assertLess(PDF.stat().st_size, 15 * 1024 * 1024)
        reader = PdfReader(str(PDF))
        self.assertTrue(18 <= len(reader.pages) <= 40)
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
        for required in (
            "东京，不赶路",
            "地图怎么读",
            "直线距离",
            "Grand Hyatt Tokyo",
            "BESIDE SEASIDE",
            "Terrace Dining TANGO",
            "English address",
            "Google Maps",
            "Windera Cafe 七里ヶ浜店",
            "LONCAFE 湘南江之岛本店",
            "珊瑚礁 本店",
            "交通与换乘",
            "注意提醒",
        ):
            self.assertIn(required, text)
        for forbidden in ("执行阈值", "逐日替换", "新桥晚餐"):
            self.assertNotIn(forbidden, text)
        self.assertNotIn("15:00 看西侧能见度，17:10 看体力", text)
        links = []
        for page in reader.pages:
            for annot_ref in page.get("/Annots", []):
                annot = annot_ref.get_object()
                action = annot.get("/A")
                if action and action.get("/URI"):
                    links.append(str(action.get("/URI")))
        self.assertGreaterEqual(len(links), 45)
        self.assertGreaterEqual(sum("google.com/maps" in url for url in links), 20)


if __name__ == "__main__":
    unittest.main()
