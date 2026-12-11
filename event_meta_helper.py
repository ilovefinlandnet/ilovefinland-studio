"""Automatic Event Metadata Extractor for ILoveFinland Studio -> WordPress Live Events Engine."""

from __future__ import annotations

import datetime
import re
from typing import Dict

CITY_MAP = {
    "Helsinki": ("helsinki", "katajanokka", "kansalaistori", "senate square", "esplanadi", "töölö", "kallio"),
    "Turku": ("turku", "aura river", "tuomiokirkko", "archipelago"),
    "Tampere": ("tampere", "sorsapuisto", "finlayson", "keskustori"),
    "Lapland": ("rovaniemi", "lapland", "kemi", "saariselkä", "saariselka", "ylläs", "yllas", "inari", "levi", "arctic circle"),
    "Porvoo": ("porvoo",),
    "Oulu": ("oulu",),
    "Espoo": ("espoo",),
    "Lahti": ("lahti",),
}

MONTHS = {
    "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
    "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6, "jul": 7, "july": 7,
    "aug": 8, "august": 8, "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10, "nov": 11, "november": 11, "dec": 12, "december": 12,
}


def _parse_date_token(token: str, default_year: int) -> str:
    m = re.search(r"\b([A-Za-z]{3,9})\s+(\d{1,2})(?:,?\s*(20\d{2}))?\b", token)
    if not m:
        return ""
    mon = MONTHS.get(m.group(1).lower())
    if not mon:
        return ""
    day = int(m.group(2))
    yr = int(m.group(3)) if m.group(3) else default_year
    try:
        return datetime.date(yr, mon, day).isoformat()
    except ValueError:
        return ""


def extract_wp_event_meta(title: str, content_html: str, section: str) -> Dict[str, str]:
    """Return WordPress REST meta dict for Events posts (empty dict for non-event sections)."""
    if "event" not in (section or "").lower():
        return {}

    plain = re.sub(r"<[^>]+>", " ", content_html or "")
    hay = f"{title or ''} {plain[:900]}".lower()

    city = "Finland"
    for cname, keywords in CITY_MAP.items():
        if any(k in hay for k in keywords):
            city = cname
            break

    start_iso = ""
    end_iso = ""
    now_yr = datetime.date.today().year

    # Look for "Dates: Dec 04 - 24, 2026" or "Dec 15, 2026 - Apr 10, 2027"
    m_range = re.search(
        r"\b([A-Za-z]{3,9}\s+\d{1,2}(?:,?\s*20\d{2})?)\s*[–—\-]\s*([A-Za-z]{3,9}\s+\d{1,2},?\s*20\d{2}|\d{1,2},?\s*20\d{2})\b",
        f"{title} {plain[:1200]}",
    )
    if m_range:
        part1, part2 = m_range.group(1), m_range.group(2)
        yr_m = re.search(r"\b(20\d{2})\b", part2)
        yr = int(yr_m.group(1)) if yr_m else now_yr
        start_iso = _parse_date_token(part1, yr)
        if re.match(r"^\d{1,2}\b", part2.strip()):
            mon_m = re.match(r"^([A-Za-z]{3,9})", part1.strip())
            if mon_m:
                end_iso = _parse_date_token(f"{mon_m.group(1)} {part2}", yr)
        else:
            end_iso = _parse_date_token(part2, yr)
    else:
        m_single = re.search(r"\b([A-Za-z]{3,9}\s+\d{1,2},?\s*20\d{2})\b", f"{title} {plain[:1200]}")
        if m_single:
            start_iso = _parse_date_token(m_single.group(1), now_yr)
            end_iso = start_iso

    price = ""
    if re.search(r"\bfree\s*(entry|admission|concerts?|event|to\s+attend)\b", hay):
        price = "Free Entry"
    else:
        pm = re.search(r"(€\s*\d+|\d+\s*€)", plain[:1200])
        if pm:
            price = f"From {pm.group(1).replace(' ', '')}"

    meta: Dict[str, str] = {"_ilf_event_city": city}
    if start_iso:
        meta["_ilf_event_start"] = start_iso
    if end_iso:
        meta["_ilf_event_end"] = end_iso
    if price:
        meta["_ilf_event_price"] = price
    return meta


# Verified Real Finland Media Library Vault (WordPress Media IDs already verified on ilovefinland.net)
VERIFIED_FINLAND_MEDIA_VAULT = {
    "Helsinki": 29524,      # helsinki-neighborhood-street.jpg
    "Turku": 29491,         # travel-turku-archipelago-2026.jpg
    "Archipelago": 29491,   # travel-turku-archipelago-2026.jpg
    "Sauna": 29526,         # finnish-sauna-helsinki.jpg
    "Food": 29497,          # food-lohikeitto-helsinki-2026.jpg
    "Transit": 29503,       # guide-helsinki-transit-2026.jpg
    "Finland": 29524,       # safe verified Finland default
}


def get_verified_vault_media_id(title: str, section: str = "") -> int:
    """Return a pre-verified WordPress Media ID of real Finland photography if all else fails."""
    low = f"{title or ''} {section or ''}".lower()
    if any(k in low for k in ("turku", "archipelago", "seili", "aura river")):
        return VERIFIED_FINLAND_MEDIA_VAULT["Turku"]
    if any(k in low for k in ("sauna", "spa", "wellness")):
        return VERIFIED_FINLAND_MEDIA_VAULT["Sauna"]
    if any(k in low for k in ("food", "soup", "restaurant", "cafe", "bakery", "lohikeitto")):
        return VERIFIED_FINLAND_MEDIA_VAULT["Food"]
    if any(k in low for k in ("bus", "train", "tram", "metro", "transit", "hsl", "vr ")):
        return VERIFIED_FINLAND_MEDIA_VAULT["Transit"]
    return VERIFIED_FINLAND_MEDIA_VAULT["Helsinki"]
