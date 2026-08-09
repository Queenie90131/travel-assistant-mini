from __future__ import annotations

from math import asin, cos, radians, sin, sqrt
from urllib.parse import quote_plus


def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    """Return straight-line distance in kilometres between two lat/lon pairs."""
    lat1, lon1 = map(radians, a)
    lat2, lon2 = map(radians, b)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    h = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return 6371.0088 * 2 * asin(sqrt(h))


def maps_search(query: str) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={quote_plus(query)}"


def maps_dir(origin: str, destination: str, mode: str = "transit") -> str:
    return (
        "https://www.google.com/maps/dir/?api=1"
        f"&origin={quote_plus(origin)}&destination={quote_plus(destination)}"
        f"&travelmode={mode}"
    )

