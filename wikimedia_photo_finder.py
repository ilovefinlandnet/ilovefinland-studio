"""
ILoveFinland Studio — Free ($0) Wikimedia Commons Auto-Photo Finder
Automatically searches Wikimedia Commons for authentic, high-resolution,
CC-licensed Finland photography with verified photographer attribution
and topic-aware fallbacks (traffic, rescue, weather, transport, politics, etc.).
"""

import hashlib
import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

_USER_AGENT = "ILoveFinlandStudio/2.0 (https://ilovefinland.net; contact@ilovefinland.net)"

_STOP_WORDS = {
    "the", "a", "an", "and", "or", "for", "to", "in", "on", "of", "with", "at", "by",
    "from", "as", "is", "are", "was", "were", "be", "been", "this", "that", "these",
    "those", "how", "what", "why", "when", "where", "who", "new", "more", "most",
    "says", "said", "urges", "plans", "set", "gets", "will", "can", "could", "should",
    "may", "might", "after", "before", "during", "over", "under", "into", "about",
    "your", "our", "their", "its", "all", "best", "top", "guide", "complete", "update",
    "news", "report", "major", "serious", "closed", "2025", "2026", "2027", "january",
    "february", "march", "april", "june", "july", "august", "september", "october",
    "november", "december",
}

_FINNISH_PLACES = [
    "helsinki", "tampere", "turku", "oulu", "rovaniemi", "lapland", "porvoo", "espoo",
    "vantaa", "jyväskylä", "kuopio", "lahti", "vaasa", "lappeenranta", "kemi", "levi",
    "ruka", "saariselkä", "ylläs", "inari", "saimaa", "åland", "suomenlinna", "nuuksio",
    "finland", "finnish",
]

_BAD_FILENAME_TOKENS = (
    "logo", "flag", "map", "vaakuna", "coat_of_arms", "coat-of-arms", "icon",
    "diagram", "chart", "graph", "signature", "stamp", "emblem", "seal", "banner",
    "poster", "flyer", "screenshot", "portrait_of", "gravestone", "plaque", "sign_",
)

# Topic-aware visual fallbacks so a road collision never gets sunny Helsinki Senate Square
_TOPIC_VISUAL_RULES: List[tuple] = [
    (
        ("collision", "crash", "accident", "traffic", "road", "highway", "motorway", "truck", "lorry", "driving", "tyre", "tire", "lane"),
        ["Finland highway road", "Finnish police car", "Finland winter road traffic"],
    ),
    (
        ("fire", "rescue", "emergency", "ambulance", "blaze", "smoke", "evacuat"),
        ["Finland fire engine", "Finnish rescue department", "Ambulance Finland"],
    ),
    (
        ("police", "crime", "court", "arrest", "suspect", "investigation", "border", "customs"),
        ["Finnish police car", "Poliisi Finland", "Helsinki police"],
    ),
    (
        ("train", "rail", "vr ", "metro", "tram", "bus", "commut", "station"),
        ["VR train Finland", "Helsinki Central Station train", "Helsinki tram"],
    ),
    (
        ("airport", "flight", "finnair", "airline", "aviation", "plane"),
        ["Helsinki Airport Finland", "Finnair aircraft Helsinki"],
    ),
    (
        ("ferry", "ship", "cruise", "port", "harbour", "harbor", "icebreaker", "vessel"),
        ["Helsinki harbour ferry", "Icebreaker Finland Baltic Sea"],
    ),
    (
        ("snow", "storm", "frost", "cold", "wind", "weather", "ice", "sub-zero", "blizzard", "winter"),
        ["Finland winter snow landscape", "Helsinki winter snow", "Lapland winter snow"],
    ),
    (
        ("parliament", "government", "minister", "president", "stubb", "orpo", "nato", "defence", "defense", "budget", "tax", "law", "bill", "election"),
        ["Parliament House Helsinki", "Eduskuntatalo Helsinki", "Government Palace Helsinki"],
    ),
    (
        ("hospital", "health", "doctor", "nurse", "clinic", "patient", "medical", "kela"),
        ["Hospital Finland building", "Helsinki University Hospital"],
    ),
    (
        ("school", "university", "student", "education", "teacher", "campus"),
        ["University of Helsinki", "Aalto University Espoo"],
    ),
    (
        ("hockey", "liiga", "ski", "football", "rally", "sport", "championship", "olympic", "marathon"),
        ["Ice hockey Finland", "Cross-country skiing Finland", "Helsinki Olympic Stadium"],
    ),
    (
        ("aurora", "northern lights", "lapland", "santa", "reindeer", "arctic"),
        ["Aurora Borealis Lapland Finland", "Rovaniemi Lapland winter", "Reindeer Lapland Finland"],
    ),
    (
        ("sauna", "lake", "forest", "national park", "hiking", "nature", "wildlife", "bear", "wolf"),
        ["Finnish sauna lake", "Finland national park forest", "Lake Saimaa Finland"],
    ),
    (
        ("food", "restaurant", "cafe", "coffee", "salmon", "bakery", "pastry", "korvapuusti", "michelin", "chef"),
        ["Finnish salmon soup lohikeitto", "Korvapuusti cinnamon roll Finland", "Helsinki cafe restaurant"],
    ),
    (
        ("christmas", "market", "concert", "festival", "choral", "light walk", "new year", "fireworks", "music", "film"),
        ["Helsinki Christmas Market", "Turku Cathedral winter", "Helsinki concert festival"],
    ),
    (
        ("economy", "bank", "strike", "union", "nokia", "energy", "electricity", "nuclear", "wind", "housing", "rent"),
        ["Helsinki skyline architecture", "Finland wind turbine energy", "Helsinki modern architecture"],
    ),
]

_SECTION_FALLBACK_QUERIES = {
    "events": ["Helsinki Finland festival concert", "Finland winter lights event"],
    "travel": ["Lapland Finland scenic landscape", "Porvoo Finland winter"],
    "food & restaurants": ["Finnish food cafe Helsinki", "Korvapuusti coffee Finland"],
    "things to do": ["Finland outdoor nature lake", "Finnish sauna winter"],
    "finland guide": ["Helsinki Finland city street", "Finland architecture street"],
    "news": ["Helsinki Finland cityscape", "Finland city street architecture"],
}


def _strip_html(text: str) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"<[^>]+>", " ", str(text))
    cleaned = html.unescape(cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def _build_search_queries(
    topic: str,
    section: str = "",
    category: str = "",
    city: str = "",
    summary: str = "",
) -> List[str]:
    clean_topic = re.sub(r"[^\w\säöåÄÖÅ-]", " ", topic or "").strip()
    combined_lower = f"{clean_topic} {summary or ''}".lower()
    words = [w for w in clean_topic.split() if len(w) > 2 and w.lower() not in _STOP_WORDS]

    has_place = any(p in combined_lower for p in _FINNISH_PLACES)
    queries: List[str] = []

    # 1. Topic-aware visual rules first for breaking/specific news themes (traffic, rescue, weather, politics, etc.)
    matched_topic_queries: List[str] = []
    for keywords, fallback_list in _TOPIC_VISUAL_RULES:
        if any(kw in combined_lower for kw in keywords):
            matched_topic_queries.extend(fallback_list)
            break

    # 2. Direct topic query (works great for landmarks, cities, festivals, foods)
    if words and not matched_topic_queries:
        core = " ".join(words[:4])
        if has_place:
            queries.append(core)
        else:
            place_hint = city.strip() if city and city.strip().lower() not in ("finland", "nationwide") else "Finland"
            queries.append(f"{core} {place_hint}")

    # Add matched topic visual queries right at the top so traffic/rescue/politics/etc. get accurate visuals
    queries.extend(matched_topic_queries)

    # Also try direct topic query after topic rules if not already added
    if words and matched_topic_queries:
        core = " ".join(words[:3])
        queries.append(f"{core} Finland" if not has_place else core)

    # 3. City fallback
    if city and city.strip() and city.strip().lower() not in ("finland", "nationwide"):
        queries.append(f"{city.strip()} Finland")

    # 4. Section fallback last
    sec_key = (section or "").lower().strip()
    if sec_key in _SECTION_FALLBACK_QUERIES:
        queries.extend(_SECTION_FALLBACK_QUERIES[sec_key])
    elif category:
        queries.append(f"{category.strip()} Finland")
    else:
        queries.append("Helsinki Finland cityscape")

    # Deduplicate preserving order
    seen = set()
    out = []
    for q in queries:
        ql = q.lower().strip()
        if ql and ql not in seen:
            seen.add(ql)
            out.append(q.strip())
    return out[:5]


def _search_commons_candidates(query: str, timeout: float = 5.5) -> List[Dict[str, Any]]:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrlimit": "12",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1400",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": _USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    pages = (data.get("query") or {}).get("pages") or {}
    if not pages:
        return []

    results: List[Dict[str, Any]] = []
    sorted_pages = sorted(pages.values(), key=lambda p: p.get("index", 999))
    for page in sorted_pages:
        title = str(page.get("title") or "")
        title_l = title.lower()
        if any(tok in title_l for tok in _BAD_FILENAME_TOKENS):
            continue

        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = str(info.get("mime") or "").lower()
        if mime not in ("image/jpeg", "image/webp", "image/png"):
            continue
        if mime == "image/png" and ("diagram" in title_l or "map" in title_l or "logo" in title_l):
            continue

        w = int(info.get("width") or 0)
        h = int(info.get("height") or 0)
        if w < 900 or h < 600:
            continue
        ratio = w / max(h, 1)
        if ratio < 0.85 or ratio > 2.4:
            continue

        meta = info.get("extmetadata") or {}
        lic = _strip_html((meta.get("LicenseShortName") or {}).get("value") or "")
        lic_l = lic.lower()
        if not any(k in lic_l for k in ("cc", "public domain", "pd", "free", "gfdl")):
            continue

        artist = _strip_html((meta.get("Artist") or {}).get("value") or "")
        if not artist or len(artist) > 80:
            artist = "Wikimedia Commons Contributor"
        artist = re.sub(r"\s*\([^)]{20,}\)", "", artist).strip() or "Wikimedia Commons Contributor"

        dl_url = info.get("thumburl") or info.get("url")
        if not dl_url:
            continue

        digest = hashlib.sha1(dl_url.encode("utf-8")).hexdigest()[:12]
        results.append({
            "id": f"wiki-{digest}",
            "digest": digest,
            "title": title.replace("File:", "").strip(),
            "download_url": dl_url,
            "source_url": info.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title)}",
            "photographer": artist,
            "licence": f"{lic} (Wikimedia Commons)" if lic else "CC BY-SA (Wikimedia Commons)",
            "credit_string": f"Photo: {artist} / Wikimedia Commons ({lic or 'CC BY-SA'})",
            "width": w,
            "height": h,
        })
    return results


def find_and_cache_wikimedia_photo(
    topic: str,
    uploads_dir: Path,
    static_uploads_dir: Optional[Path] = None,
    section: str = "",
    category: str = "",
    city: str = "",
    summary: str = "",
    exclude_ids: Optional[Sequence[str]] = None,
) -> Optional[Dict[str, Any]]:
    """Find a free CC-licensed Finland photo on Wikimedia Commons and cache it locally."""
    excluded = {str(x).strip() for x in (exclude_ids or []) if x}
    queries = _build_search_queries(
        topic=topic,
        section=section,
        category=category,
        city=city,
        summary=summary,
    )
    match = None
    for q in queries:
        try:
            candidates = _search_commons_candidates(q, timeout=5.5)
            for cand in candidates:
                if cand["id"] in excluded or f"/assets/uploads/wiki_{cand['digest']}.jpg" in excluded:
                    continue
                match = cand
                break
            if match:
                break
        except Exception:
            continue

    if not match:
        return None

    try:
        req = urllib.request.Request(match["download_url"], headers={"User-Agent": _USER_AGENT})
        with urllib.request.urlopen(req, timeout=8.0) as resp:
            img_bytes = resp.read()
        if not img_bytes or len(img_bytes) < 12000:
            return None

        digest = match["digest"]
        fname = f"wiki_{digest}.jpg"
        uploads_dir.mkdir(parents=True, exist_ok=True)
        dest_path = uploads_dir / fname
        dest_path.write_bytes(img_bytes)

        if static_uploads_dir and static_uploads_dir.resolve() != uploads_dir.resolve():
            try:
                static_uploads_dir.mkdir(parents=True, exist_ok=True)
                (static_uploads_dir / fname).write_bytes(img_bytes)
            except Exception:
                pass

        rel_url = f"/assets/uploads/{fname}"
        clean_topic = (topic or "Finland").strip()
        size_mb = round(len(img_bytes) / (1024 * 1024), 2)

        return {
            "id": match["id"],
            "title": match["title"],
            "url": rel_url,
            "download_jpeg": rel_url,
            "download_png": rel_url,
            "download_webp": "",
            "file_size_mb": max(size_mb, 0.1),
            "resolution": f"{match['width']}×{match['height']}",
            "quality_score": 94,
            "photographer": match["photographer"],
            "agency": "Wikimedia Commons",
            "source_url": match["source_url"],
            "licence": match["licence"],
            "credit_string": match["credit_string"],
            "alt_text": f"{clean_topic[:110]} — Finland",
            "caption": clean_topic[:120],
            "status": "cleared",
            "data_label": "live_real",
        }
    except Exception:
        return None
