"""
ILoveFinland Studio — Free ($0) Topic-Accurate Editorial Photo Finder (v151.0)
Finds authentic, high-resolution, CC-licensed Finland photography that genuinely
matches the article's subject:
  1. Strict word-boundary (\b) matching — eliminates false substring triggers
     (e.g. "bus" in "business", "port" in "report", "ice" in "price", "fire" in "fireworks").
  2. Entity & Headline-First search — specific Finnish landmarks, cities, dishes,
     and institutions are searched directly (including Wikipedia human-curated lead images).
  3. Relevance Scoring + Hard Junk Filter — rejects B&W historical archive scans,
     maps, flags, logos, plaques, drawings, and wrong-city photos; ranks candidates
     by headline keyword overlap, city match, recency, and editorial framing.
  4. Free Openverse CC-licensed fallback when Wikimedia Commons has no strong match.
"""

import hashlib
import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

_USER_AGENT = "ILoveFinlandStudio/2.1 (https://ilovefinland.net; contact@ilovefinland.net)"

_STOP_WORDS: Set[str] = {
    "the", "a", "an", "and", "or", "for", "to", "in", "on", "of", "with", "at", "by",
    "from", "as", "is", "are", "was", "were", "be", "been", "being", "this", "that",
    "these", "those", "how", "what", "why", "when", "where", "who", "which", "new",
    "more", "most", "says", "said", "urges", "plans", "plan", "set", "gets", "get",
    "will", "can", "could", "should", "may", "might", "after", "before", "during",
    "over", "under", "into", "about", "your", "our", "their", "its", "all", "best",
    "top", "guide", "complete", "update", "news", "report", "reports", "reported",
    "major", "serious", "closed", "close", "closing", "open", "opens", "opening", "year", "years", "day",
    "fail", "fails", "failed", "convince", "critics", "arguments", "debate", "continues",
    "days", "week", "weeks", "month", "months", "today", "tomorrow", "now", "here",
    "there", "still", "just", "also", "very", "much", "many", "some", "few", "first",
    "second", "third", "last", "next", "make", "makes", "made", "take", "takes",
    "want", "wants", "need", "needs", "know", "see", "look", "find", "things", "thing",
    "2024", "2025", "2026", "2027", "january", "february", "march", "april", "june",
    "july", "august", "september", "october", "november", "december",
}

_FINNISH_CITIES: List[str] = [
    "helsinki", "tampere", "turku", "oulu", "rovaniemi", "lapland", "porvoo", "espoo",
    "vantaa", "jyväskylä", "jyvaskyla", "kuopio", "lahti", "vaasa", "lappeenranta",
    "kemi", "levi", "ruka", "saariselkä", "saariselka", "ylläs", "yllas", "inari",
    "saimaa", "åland", "aland", "suomenlinna", "nuuksio", "kotka", "pori", "joensuu",
    "hämeenlinna", "hameenlinna", "seinäjoki", "seinajoki", "mikkeli", "rauma", "naantali",
]

_FINNISH_PLACES: Set[str] = set(_FINNISH_CITIES) | {"finland", "finnish", "suomi"}

# Reject non-photographic, historical, or low-value Wikimedia files
_BAD_FILENAME_TOKENS = (
    "logo", "flag", "map", "vaakuna", "coat_of_arms", "coat-of-arms", "coat of arms",
    "icon", "diagram", "chart", "graph", "signature", "stamp", "emblem", "seal",
    "banner", "poster", "flyer", "screenshot", "gravestone", "headstone", "tombstone",
    "cemetery", "plaque", "memorial_plaque", "sign_", "street_sign", "road_sign",
    "postcard", "postikortti", "engraving", "painting", "drawing", "sketch", "cartoon",
    "caricature", "comic", "book_cover", "front_page", "newspaper", "blueprint",
    "floor_plan", "floorplan", "schema", "ticket", "receipt", "coin", "medal",
    "banknote", "statue_of", "bust_of", "herbarium", "specimen", "microscope",
)

_BAD_META_TOKENS = (
    "coat of arms", "locator map", "svg", "vector", "black and white", "monochrome",
    "postcard", "engraving", "lithograph", "oil on canvas", "watercolor", "drawing",
    "gravestone", "memorial plaque", "historical archive", "museum object",
    "book cover", "newspaper page", "floor plan", "diagram", "schematic",
    # Hard Non-Finland / Foreign Storefront Blacklist (v161.0)
    "united states", "u.s.a", "st paul", "minnesota", "minneapolis", "california",
    "new york", "texas", "florida", "chicago", "seattle", "washington, d.c",
    "target store", "walmart", "boarded up", "boarded-up", "united kingdom",
    "england", "london", "scotland", "australia", "sydney", "melbourne",
    "canada", "toronto", "vancouver", "germany", "berlin", "munich",
    "france", "paris", "spain", "madrid", "italy", "rome", "protest sign",
)

_OLD_YEAR_RE = re.compile(r"\b(18\d{2}|19[0-8]\d)\b")
_MODERN_YEAR_RE = re.compile(r"\b(201\d|202[0-6])\b")

# Word-boundary-safe topic visual rules: (regex_pattern, list_of_editorial_queries)
# ORDER MATTERS: more specific themes (fireworks, christmas, food, tech) come before broad ones.
_TOPIC_VISUAL_RULES: List[Tuple[re.Pattern, List[str]]] = [
    (
        re.compile(r"\b(fireworks|new year'?s eve|lux helsinki|light walk|light festival)\b", re.I),
        ["Helsinki fireworks night", "Lux Helsinki light festival", "Helsinki winter lights night"],
    ),
    (
        re.compile(r"\b(christmas market|tuomaan markkinat|joulutori|christmas|joulupukki|santa claus)\b", re.I),
        ["Helsinki Christmas Market Senate Square", "Rovaniemi Santa Claus Village winter", "Helsinki Christmas lights"],
    ),
    (
        re.compile(r"\b(karelian pie|karjalanpiirakka|piirakka|munavoi|rye bread|ruisleipä)\b", re.I),
        ["Karjalanpiirakka Karelian pie Finland", "Finnish rye bread bakery"],
    ),
    (
        re.compile(r"\b(salmon soup|lohikeitto|fish soup|korvapuusti|cinnamon roll|pullaa|bakery|pastry|cafe|coffee)\b", re.I),
        ["Lohikeitto Finnish salmon soup", "Korvapuusti Finnish cinnamon roll", "Helsinki cafe coffee Finland"],
    ),
    (
        re.compile(r"\b(restaurant|michelin|chef|dining|bistro|food|culinary|cuisine|brunch|market hall)\b", re.I),
        ["Helsinki Old Market Hall food", "Helsinki restaurant dining", "Finnish food dish"],
    ),
    (
        re.compile(r"\b(aurora|northern lights|revontulet)\b", re.I),
        ["Aurora Borealis Lapland Finland", "Northern lights Rovaniemi Finland"],
    ),
    (
        re.compile(r"\b(reindeer|lapland|rovaniemi|inari|saariselkä|saariselka|levi|ylläs|yllas|ruka|arctic)\b", re.I),
        ["Lapland Finland winter landscape", "Reindeer Lapland Finland", "Rovaniemi winter Finland"],
    ),
    (
        re.compile(r"\b(sauna|avanto|ice swimming|cold plunge|lakeside)\b", re.I),
        ["Finnish sauna lake Finland", "Löyly Helsinki sauna", "Finland lake wooden sauna"],
    ),
    (
        re.compile(r"\b(collision|car crash|traffic accident|road accident|motorway|highway|studded tyres|winter tyres|truck crash|lorry|speeding|drunk driving)\b", re.I),
        ["Finland highway road winter", "Finnish police car", "Finland motorway traffic"],
    ),
    (
        re.compile(r"\b(wildfire|house fire|apartment fire|building fire|forest fire|firefighter|firefighters|fire engine|rescue department|pelastuslaitos|ambulance|blaze|evacuation)\b", re.I),
        ["Finland fire engine rescue", "Pelastuslaitos Finland fire truck", "Ambulance Finland emergency"],
    ),
    (
        re.compile(r"\b(police|poliisi|crime|court|arrest|arrested|suspect|stabbing|shooting|robbery|homicide|border guard|rajavartiolaitos|customs|tulli)\b", re.I),
        ["Finnish police car Poliisi", "Helsinki police Finland", "Finnish Border Guard"],
    ),
    (
        re.compile(r"\b(vr train|train|trains|railway|railroad|rail|metro|tram|trams|hsl|commuter|railway station|public transport|city bus)\b", re.I),
        ["VR train Finland", "Helsinki tram street", "Helsinki Central Railway Station"],
    ),
    (
        re.compile(r"\b(airport|helsinki-vantaa|finnair|flight|flights|airline|aviation|runway|passenger plane)\b", re.I),
        ["Helsinki Airport terminal Finland", "Finnair aircraft Helsinki Airport"],
    ),
    (
        re.compile(r"\b(ferry|ferries|cruise ship|harbour|harbor|icebreaker|viking line|silja line|tallink|baltic sea|port of helsinki|port of turku|cargo ship|maritime)\b", re.I),
        ["Helsinki harbour ferry", "Viking Line Silja Line Helsinki", "Icebreaker Finland Baltic Sea"],
    ),
    (
        re.compile(r"\b(snowstorm|snowfall|blizzard|heavy snow|frost|freezing|sub-zero|cold snap|winter storm|black ice|icy roads|weather warning)\b", re.I),
        ["Helsinki winter snow street", "Finland winter snow landscape", "Finland winter road snow"],
    ),
    (
        re.compile(r"\b(parliament|eduskunta|government|prime minister|minister|president|stubb|orpo|nato|defence|defense|military|conscription|election|taxation|budget|legislation)\b", re.I),
        ["Parliament House Helsinki Eduskuntatalo", "Government Palace Helsinki", "Helsinki Senate Square"],
    ),
    (
        re.compile(r"\b(hospital|healthcare|doctor|doctors|nurse|nurses|clinic|patient|medical|kela|pharmacy|vaccine|vaccination|flu|mental health)\b", re.I),
        ["Helsinki University Hospital Meilahti", "Hospital building Finland"],
    ),
    (
        re.compile(r"\b(school|schools|university|universities|student|students|education|teacher|teachers|campus|daycare|kindergarten|aalto)\b", re.I),
        ["University of Helsinki building", "Aalto University Otaniemi Espoo", "Oodi Helsinki Central Library"],
    ),
    (
        re.compile(r"\b(ice hockey|liiga|leijonat|skiing|cross-country skiing|football|huuhkajat|rally|wrc|olympic|marathon|athletics|tennis|basketball)\b", re.I),
        ["Ice hockey Finland arena", "Cross-country skiing Finland", "Helsinki Olympic Stadium"],
    ),
    (
        re.compile(r"\b(electricity|power grid|nuclear|olkiluoto|wind power|wind turbine|solar power|energy price|district heating|renewable energy|climate)\b", re.I),
        ["Wind turbine Finland energy", "Olkiluoto nuclear power plant Finland", "Finland power grid energy"],
    ),
    (
        re.compile(r"\b(housing|apartment|apartments|rent|rental|mortgage|real estate|property|construction|urban development)\b", re.I),
        ["Helsinki residential apartment architecture", "Kalasatama Helsinki modern buildings", "Helsinki architecture street"],
    ),
    (
        re.compile(r"\b(migri|residence permit|work permit|visa|citizenship|immigration|immigrant|expat|international worker|asylum)\b", re.I),
        ["Helsinki city center street Finland", "Helsinki Central Station architecture"],
    ),
    (
        re.compile(r"\b(grocery|supermarket|inflation|food prices|retail|shopping|mall|stockmann|prisma|k-market|lidl|consumer)\b", re.I),
        ["Aleksanterinkatu Helsinki shopping street", "Helsinki Old Market Hall", "Kamppi Helsinki shopping"],
    ),
    (
        re.compile(r"\b(tech|startup|startups|slush|nokia|supercell|artificial intelligence|software|cyber|data center|gaming|economy|bank|layoffs|unemployment|strike|union)\b", re.I),
        ["Keilaniemi Espoo Finland business", "Helsinki modern business architecture", "Helsinki skyline cityscape"],
    ),
    (
        re.compile(r"\b(concert|festival|choral|opera|symphony|music|theatre|theater|museum|exhibition|art gallery|film festival|flow festival|ruisrock|tuska)\b", re.I),
        ["Helsinki Music Centre Musiikkitalo", "Kiasma Helsinki museum", "Helsinki concert festival"],
    ),
    (
        re.compile(r"\b(national park|nuuksio|saimaa|hiking|forest|mushroom|berry|wildlife|bear|wolf|ringed seal|archipelago|nature trail)\b", re.I),
        ["Nuuksio National Park Finland", "Lake Saimaa Finland nature", "Finland forest lake landscape"],
    ),
]

_SECTION_FALLBACK_QUERIES: Dict[str, List[str]] = {
    "events": ["Helsinki festival concert", "Helsinki Senate Square evening"],
    "travel": ["Porvoo Finland scenic", "Lapland Finland landscape"],
    "food & restaurants": ["Helsinki Old Market Hall food", "Finnish cafe coffee Helsinki"],
    "things to do": ["Nuuksio National Park Finland", "Finnish sauna lake"],
    "finland guide": ["Helsinki Finland street architecture", "Oodi Helsinki library"],
    "news": ["Helsinki Finland cityscape", "Helsinki city street architecture"],
}


def _strip_html(text: str) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"<[^>]+>", " ", str(text))
    cleaned = html.unescape(cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def _extract_keywords(text: str) -> List[str]:
    clean = re.sub(r"[^\w\säöåÄÖÅ-]", " ", text or "").strip()
    out: List[str] = []
    seen: Set[str] = set()
    for w in clean.split():
        wl = w.lower().strip("-")
        if len(wl) > 2 and wl not in _STOP_WORDS and not wl.isdigit() and wl not in seen:
            seen.add(wl)
            out.append(w)
    return out


def _detect_city(text: str, explicit_city: str = "") -> str:
    if explicit_city and explicit_city.strip().lower() not in ("", "finland", "nationwide", "various"):
        return explicit_city.strip()
    low = (text or "").lower()
    for c in _FINNISH_CITIES:
        if re.search(r"\b" + re.escape(c) + r"\b", low):
            return c.capitalize()
    return ""


def _build_search_queries(
    topic: str,
    section: str = "",
    category: str = "",
    city: str = "",
    summary: str = "",
    custom_query: str = "",
) -> Tuple[List[str], List[str], str]:
    """Return (ordered_queries, headline_keywords, detected_city)."""
    if custom_query and custom_query.strip():
        cq = custom_query.strip()
        kws = _extract_keywords(cq)
        det_city = _detect_city(cq, city)
        queries = [cq]
        if "finland" not in cq.lower():
            queries.append(f"{cq} Finland")
        return queries, kws, det_city

    headline_kws = _extract_keywords(topic)
    det_city = _detect_city(f"{topic} {summary}", city)
    headline_low = (topic or "").lower()
    has_place_in_headline = any(re.search(r"\b" + re.escape(p) + r"\b", headline_low) for p in _FINNISH_PLACES)

    queries: List[str] = []

    # 1. Direct headline entity query FIRST when headline names a concrete Finnish place/landmark/subject
    if headline_kws:
        core_3 = " ".join(headline_kws[:3])
        core_4 = " ".join(headline_kws[:4])
        if has_place_in_headline:
            queries.append(core_4)
            if core_3 != core_4:
                queries.append(core_3)
        else:
            place_hint = det_city if det_city else "Finland"
            queries.append(f"{core_3} {place_hint}")

    # 2. Topic-aware visual rules matched on HEADLINE first (word-boundary safe!)
    matched_rule_queries: List[str] = []
    for pattern, rule_queries in _TOPIC_VISUAL_RULES:
        if pattern.search(topic or ""):
            matched_rule_queries.extend(rule_queries)
            break

    # Only fall back to matching summary if headline didn't trigger any visual rule
    if not matched_rule_queries and summary:
        for pattern, rule_queries in _TOPIC_VISUAL_RULES:
            if pattern.search(summary):
                matched_rule_queries.extend(rule_queries)
                break

    # If a city is known (e.g. Turku, Tampere, Oulu), prepend a city-scoped version of the top rule
    if matched_rule_queries and det_city and det_city.lower() not in ("helsinki", "finland"):
        top_r = matched_rule_queries[0]
        if det_city.lower() not in top_r.lower():
            # Replace generic "Helsinki" or "Finland" with the actual article city for first attempt
            city_scoped = re.sub(r"\bHelsinki\b", det_city, top_r, flags=re.I)
            if det_city.lower() not in city_scoped.lower():
                city_scoped = f"{det_city} {top_r}"
            queries.append(city_scoped)

    queries.extend(matched_rule_queries)

    # 3. City fallback
    if det_city:
        queries.append(f"{det_city} Finland")

    # 4. Section fallback (only as last resort)
    sec_key = (section or "").lower().strip()
    if sec_key in _SECTION_FALLBACK_QUERIES:
        queries.extend(_SECTION_FALLBACK_QUERIES[sec_key])
    elif category:
        queries.append(f"{category.strip()} Finland")
    else:
        queries.append("Helsinki Finland cityscape")

    # Deduplicate preserving order
    seen: Set[str] = set()
    deduped: List[str] = []
    for q in queries:
        ql = re.sub(r"\s+", " ", q).strip().lower()
        if ql and ql not in seen:
            seen.add(ql)
            deduped.append(re.sub(r"\s+", " ", q).strip())
    return deduped[:6], [k.lower() for k in headline_kws], det_city


def _is_junk_candidate(
    title_l: str,
    desc_l: str,
    cats_l: str,
    allow_historical: bool = False,
    artist_l: str = "",
) -> bool:
    if any(tok in title_l for tok in _BAD_FILENAME_TOKENS):
        return True
    meta_blob = f"{title_l} {desc_l} {cats_l} {artist_l}"
    if any(tok in meta_blob for tok in _BAD_META_TOKENS):
        return True
    if not allow_historical:
        if _OLD_YEAR_RE.search(title_l) or _OLD_YEAR_RE.search(cats_l):
            return True
    return False


def _score_candidate(
    cand: Dict[str, Any],
    headline_kws: List[str],
    query_kws: List[str],
    det_city: str,
    allow_historical: bool = False,
    season_hint: str = "",
) -> int:
    title_l = (cand.get("title") or "").lower()
    desc_l = (cand.get("description") or "").lower()
    cats_l = (cand.get("categories") or "").lower()
    date_s = str(cand.get("date_original") or "")
    meta_all = f"{title_l} {desc_l} {cats_l} {date_s.lower()}"

    score = 0
    # 1. Headline keyword overlap (strongest signal of actual relevance)
    for kw in headline_kws:
        if len(kw) < 3:
            continue
        pat = r"\b" + re.escape(kw)
        if re.search(pat, title_l):
            score += 18
        elif re.search(pat, desc_l) or re.search(pat, cats_l):
            score += 10

    # 2. Active search query keyword overlap
    for kw in query_kws:
        if len(kw) < 3 or kw in headline_kws:
            continue
        pat = r"\b" + re.escape(kw)
        if re.search(pat, title_l):
            score += 10
        elif re.search(pat, desc_l) or re.search(pat, cats_l):
            score += 6

    # 3. City accuracy (+12 right city, -25 wrong Finnish city)
    if det_city:
        dc_l = det_city.lower()
        if re.search(r"\b" + re.escape(dc_l) + r"\b", meta_all):
            score += 12
        else:
            for other_c in _FINNISH_CITIES:
                if other_c != dc_l and other_c != "lapland" and re.search(r"\b" + re.escape(other_c) + r"\b", title_l):
                    score -= 25
                    break

    # 4. Season awareness (prevent bright summer photos on Christmas/winter stories & vice versa)
    if season_hint == "winter":
        if any(w in meta_all for w in ("winter", "snow", "christmas", "joulu", "december", "january", "february", "talvi", "lights", "evening", "night")):
            score += 10
        if any(w in meta_all for w in ("summer", "july", "june", "august", "kesä", "-06-", "-07-", "-08-")):
            score -= 18
    elif season_hint == "summer":
        if any(w in meta_all for w in ("summer", "july", "june", "august", "midsummer", "kesä")):
            score += 10
        if any(w in meta_all for w in ("winter", "snow", "talvi", "-12-", "-01-", "-02-")):
            score -= 18

    # 5. Finland authenticity bonus
    if any(tok in meta_all for tok in ("finland", "finnish", "suomi", "helsinki", "tampere", "turku", "oulu", "lapland", "espoo", "porvoo")):
        score += 8

    # 6. Modern photography preference
    if not allow_historical:
        if _MODERN_YEAR_RE.search(date_s) or _MODERN_YEAR_RE.search(title_l):
            score += 6
        elif _OLD_YEAR_RE.search(date_s):
            score -= 30

    # 7. Editorial framing & crisp resolution bonus
    w = int(cand.get("width") or 0)
    h = int(cand.get("height") or 0)
    ratio = w / max(h, 1)
    if 1.15 <= ratio <= 1.85:
        score += 5
    if w >= 1400:
        score += 4

    # 8. Wikipedia curated lead image bonus
    if cand.get("is_wiki_lead"):
        score += 22

    return score


def _search_wikipedia_lead_photo(
    query: str,
    allow_historical: bool = False,
    timeout: float = 4.5,
) -> Optional[Dict[str, Any]]:
    """Fetch Wikipedia's human-curated lead image for a specific entity/landmark/dish."""
    try:
        params = urllib.parse.urlencode({
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": query,
            "gsrlimit": "3",
            "prop": "pageimages|pageterms",
            "piprop": "original|name",
            "pilicense": "free",
        })
        url = f"https://en.wikipedia.org/w/api.php?{params}"
        req = urllib.request.Request(url, headers={"User-Agent": _USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        pages = (data.get("query") or {}).get("pages") or {}
        if not pages:
            return None

        sorted_pages = sorted(pages.values(), key=lambda p: p.get("index", 999))
        for page in sorted_pages:
            page_title = str(page.get("title") or "")
            img_name = str(page.get("pageimage") or "")
            orig = page.get("original") or {}
            img_url = str(orig.get("source") or "")
            w = int(orig.get("width") or 0)
            h = int(orig.get("height") or 0)
            if not img_url or not img_name or w < 800 or h < 500:
                continue
            if not img_url.lower().endswith((".jpg", ".jpeg", ".webp")):
                continue
            ratio = w / max(h, 1)
            if ratio < 0.75 or ratio > 2.3:
                continue
            if _is_junk_candidate(img_name.lower(), page_title.lower(), "", allow_historical=allow_historical):
                continue

            # Fetch clean thumburl + attribution from Wikimedia Commons for this exact file
            commons_params = urllib.parse.urlencode({
                "action": "query",
                "format": "json",
                "titles": f"File:{img_name}",
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": "1400",
            })
            c_url = f"https://commons.wikimedia.org/w/api.php?{commons_params}"
            c_req = urllib.request.Request(c_url, headers={"User-Agent": _USER_AGENT})
            with urllib.request.urlopen(c_req, timeout=timeout) as c_resp:
                c_data = json.loads(c_resp.read().decode("utf-8"))
            c_pages = (c_data.get("query") or {}).get("pages") or {}
            c_page = next(iter(c_pages.values()), {})
            infos = c_page.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            meta = info.get("extmetadata") or {}
            lic = _strip_html((meta.get("LicenseShortName") or {}).get("value") or "")
            lic_l = lic.lower()
            if not any(k in lic_l for k in ("cc", "public domain", "pd", "free", "gfdl")):
                continue
            desc = _strip_html((meta.get("ImageDescription") or {}).get("value") or "")
            cats = _strip_html((meta.get("Categories") or {}).get("value") or "")
            date_orig = _strip_html((meta.get("DateTimeOriginal") or {}).get("value") or "")
            artist = _strip_html((meta.get("Artist") or {}).get("value") or "")
            if _is_junk_candidate(img_name.lower(), desc.lower(), cats.lower(), allow_historical=allow_historical, artist_l=artist.lower()):
                continue
            if not artist or len(artist) > 80:
                artist = "Wikimedia Commons Contributor"
            artist = re.sub(r"\s*\([^)]{20,}\)", "", artist).strip() or "Wikimedia Commons Contributor"

            dl_url = info.get("thumburl") or info.get("url") or img_url
            digest = hashlib.sha1(dl_url.encode("utf-8")).hexdigest()[:12]
            return {
                "id": f"wiki-{digest}",
                "digest": digest,
                "title": f"{page_title} — {img_name}",
                "description": f"{page_title}. {desc}",
                "categories": cats,
                "date_original": date_orig,
                "download_url": dl_url,
                "source_url": info.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(img_name)}",
                "photographer": artist,
                "agency": "Wikimedia Commons",
                "licence": f"{lic} (Wikimedia Commons)" if lic else "CC BY-SA (Wikimedia Commons)",
                "credit_string": f"Photo: {artist} / Wikimedia Commons ({lic or 'CC BY-SA'})",
                "width": int(info.get("width") or w),
                "height": int(info.get("height") or h),
                "is_wiki_lead": True,
            }
    except Exception:
        return None
    return None


def _search_commons_candidates(
    query: str,
    allow_historical: bool = False,
    timeout: float = 5.5,
) -> List[Dict[str, Any]]:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrlimit": "20",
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
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = str(info.get("mime") or "").lower()
        if mime not in ("image/jpeg", "image/webp"):
            # Skip PNGs on Wikimedia Commons (overwhelmingly maps, charts, diagrams, screenshots)
            continue

        w = int(info.get("width") or 0)
        h = int(info.get("height") or 0)
        if w < 900 or h < 600:
            continue
        ratio = w / max(h, 1)
        if ratio < 0.8 or ratio > 2.35:
            continue

        meta = info.get("extmetadata") or {}
        lic = _strip_html((meta.get("LicenseShortName") or {}).get("value") or "")
        lic_l = lic.lower()
        if not any(k in lic_l for k in ("cc", "public domain", "pd", "free", "gfdl")):
            continue

        desc = _strip_html((meta.get("ImageDescription") or {}).get("value") or "")
        obj_name = _strip_html((meta.get("ObjectName") or {}).get("value") or "")
        cats = _strip_html((meta.get("Categories") or {}).get("value") or "")
        date_orig = _strip_html((meta.get("DateTimeOriginal") or {}).get("value") or "")
        artist = _strip_html((meta.get("Artist") or {}).get("value") or "")

        if _is_junk_candidate(title_l, f"{obj_name} {desc}".lower(), cats.lower(), allow_historical=allow_historical, artist_l=artist.lower()):
            continue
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
            "title": (obj_name or title.replace("File:", "")).strip(),
            "description": desc,
            "categories": cats,
            "date_original": date_orig,
            "download_url": dl_url,
            "source_url": info.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title)}",
            "photographer": artist,
            "agency": "Wikimedia Commons",
            "licence": f"{lic} (Wikimedia Commons)" if lic else "CC BY-SA (Wikimedia Commons)",
            "credit_string": f"Photo: {artist} / Wikimedia Commons ({lic or 'CC BY-SA'})",
            "width": w,
            "height": h,
            "is_wiki_lead": False,
        })
    return results


def _search_openverse_candidates(
    query: str,
    allow_historical: bool = False,
    timeout: float = 5.5,
) -> List[Dict[str, Any]]:
    """Free ($0) CC-licensed photo fallback via Openverse public API (Flickr + Wikimedia)."""
    try:
        params = urllib.parse.urlencode({
            "q": query,
            "page_size": "15",
            "license_type": "commercial",
            "category": "photograph",
            "extension": "jpg",
        })
        url = f"https://api.openverse.org/v1/images/?{params}"
        req = urllib.request.Request(url, headers={"User-Agent": _USER_AGENT, "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        items = data.get("results") or []
        results: List[Dict[str, Any]] = []
        for item in items:
            dl_url = str(item.get("url") or "")
            if not dl_url or not dl_url.startswith("http"):
                continue
            w = int(item.get("width") or 0)
            h = int(item.get("height") or 0)
            if w and h:
                if w < 850 or h < 550:
                    continue
                ratio = w / max(h, 1)
                if ratio < 0.75 or ratio > 2.35:
                    continue
            title = str(item.get("title") or "").strip()
            tags_list = [str(t.get("name") or "") for t in (item.get("tags") or []) if isinstance(t, dict)]
            tags_str = " ".join(tags_list)
            creator = str(item.get("creator") or "Openverse Contributor").strip()
            if _is_junk_candidate(title.lower(), tags_str.lower(), "", allow_historical=allow_historical, artist_l=creator.lower()):
                continue
            if len(creator) > 70:
                creator = creator[:67] + "..."
            lic = str(item.get("license") or "CC BY").upper()
            lic_ver = str(item.get("license_version") or "").strip()
            lic_full = f"CC {lic} {lic_ver}".strip() if not lic.startswith("CC") and lic != "PDM" and lic != "CC0" else f"{lic} {lic_ver}".strip()
            src_name = str(item.get("source") or "Openverse").capitalize()
            digest = hashlib.sha1(dl_url.encode("utf-8")).hexdigest()[:12]
            results.append({
                "id": f"ov-{digest}",
                "digest": digest,
                "title": title or query,
                "description": tags_str,
                "categories": tags_str,
                "date_original": "",
                "download_url": dl_url,
                "source_url": str(item.get("foreign_landing_url") or dl_url),
                "photographer": creator,
                "agency": f"{src_name} / Openverse",
                "licence": f"{lic_full} ({src_name})",
                "credit_string": f"Photo: {creator} / {src_name} ({lic_full})",
                "width": w or 1200,
                "height": h or 800,
                "is_wiki_lead": False,
            })
        return results
    except Exception:
        return []


def find_and_cache_wikimedia_photo(
    topic: str,
    uploads_dir: Path,
    static_uploads_dir: Optional[Path] = None,
    section: str = "",
    category: str = "",
    city: str = "",
    summary: str = "",
    exclude_ids: Optional[Sequence[str]] = None,
    custom_query: str = "",
) -> Optional[Dict[str, Any]]:
    """Find the most relevant free ($0) CC-licensed Finland photo and cache it locally."""
    excluded = {str(x).strip() for x in (exclude_ids or []) if x}
    blob = f"{topic} {summary}"
    allow_historical = bool(re.search(r"\b(history|historical|archive|century|19[0-8]\d|18\d\d|war|independence 1917|heritage)\b", blob, re.I))
    season_hint = ""
    if re.search(r"\b(christmas|winter|snow|snowfall|frost|freezing|december|january|february|santa|aurora|light walk|lux helsinki|new year)\b", blob, re.I):
        season_hint = "winter"
    elif re.search(r"\b(summer|midsummer|juhannus|july|august|beach|heatwave)\b", blob, re.I):
        season_hint = "summer"

    queries, headline_kws, det_city = _build_search_queries(
        topic=topic,
        section=section,
        category=category,
        city=city,
        summary=summary,
        custom_query=custom_query,
    )

    scored_pool: List[Tuple[int, Dict[str, Any], str]] = []
    seen_digests: Set[str] = set()

    def _add_candidate(cand: Dict[str, Any], q_used: str) -> None:
        d = cand["digest"]
        if d in seen_digests:
            return
        if cand["id"] in excluded or f"/assets/uploads/wiki_{d}.jpg" in excluded:
            return
        seen_digests.add(d)
        q_kws = [k.lower() for k in _extract_keywords(q_used)]
        sc = _score_candidate(
            cand,
            headline_kws=headline_kws,
            query_kws=q_kws,
            det_city=det_city,
            allow_historical=allow_historical,
            season_hint=season_hint,
        )
        scored_pool.append((sc, cand, q_used))

    # Tier 1: Wikipedia human-curated lead image (try crisp 2-word entity like "Turku Cathedral" first, then full primary query)
    wiki_lead_queries: List[str] = []
    if custom_query and custom_query.strip():
        wiki_lead_queries.append(custom_query.strip())
    else:
        raw_kws = _extract_keywords(topic)
        if len(raw_kws) >= 2:
            wiki_lead_queries.append(" ".join(raw_kws[:2]))
        if queries and queries[0] not in wiki_lead_queries:
            wiki_lead_queries.append(queries[0])

    for wq in wiki_lead_queries[:2]:
        lead = _search_wikipedia_lead_photo(wq, allow_historical=allow_historical)
        if lead:
            _add_candidate(lead, wq)
            break

    # Also ensure the crisp 2-word entity (+ season if winter) is searched on Commons when not custom_query
    if not custom_query:
        raw_kws = _extract_keywords(topic)
        if len(raw_kws) >= 2:
            entity_2 = " ".join(raw_kws[:2])
            if season_hint == "winter" and "winter" not in entity_2.lower():
                queries.insert(0, f"{entity_2} winter")
            if entity_2 not in queries:
                queries.insert(1 if season_hint == "winter" else 0, entity_2)

    # Tier 2: Relevance-scored Wikimedia Commons search across top queries
    for idx, q in enumerate(queries[:4]):
        try:
            cands = _search_commons_candidates(q, allow_historical=allow_historical, timeout=5.5)
            for c in cands:
                _add_candidate(c, q)
            # Stop early if we already have an unmistakable high-relevance match (>= 38)
            if scored_pool and max(x[0] for x in scored_pool) >= 38 and idx >= 1:
                break
        except Exception:
            continue

    # Tier 3: Free Openverse CC photo fallback if Wikimedia didn't yield a strong match
    best_so_far = max((x[0] for x in scored_pool), default=-999)
    if best_so_far < 24 and queries:
        ov_cands = _search_openverse_candidates(queries[0], allow_historical=allow_historical, timeout=5.5)
        for c in ov_cands:
            _add_candidate(c, queries[0])
        if not ov_cands and len(queries) > 1:
            for c in _search_openverse_candidates(queries[1], allow_historical=allow_historical, timeout=5.5):
                _add_candidate(c, queries[1])

    if not scored_pool:
        return None

    # Sort descending by relevance score
    scored_pool.sort(key=lambda item: item[0], reverse=True)

    # Try downloading top candidates in order (skipping any corrupt/tiny/unreachable file)
    for best_score, match, matched_query in scored_pool[:6]:
        try:
            req = urllib.request.Request(match["download_url"], headers={"User-Agent": _USER_AGENT})
            with urllib.request.urlopen(req, timeout=8.0) as resp:
                img_bytes = resp.read()
            if not img_bytes or len(img_bytes) < 15000:
                continue

            img_bytes = _optimize_image_bytes(img_bytes, max_width=1400, quality=84)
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
                "quality_score": min(99, max(78, 70 + best_score)),
                "relevance_score": best_score,
                "matched_query": matched_query,
                "photographer": match["photographer"],
                "agency": match.get("agency") or "Wikimedia Commons",
                "source_url": match["source_url"],
                "licence": match["licence"],
                "credit_string": match["credit_string"],
                "alt_text": f"{clean_topic[:110]} — Finland",
                "caption": clean_topic[:120],
                "status": "cleared",
                "data_label": "live_real",
            }
        except Exception:
            continue

    return None


def _optimize_image_bytes(img_bytes: bytes, max_width: int = 1400, quality: int = 84) -> bytes:
    """Compress & resize editorial images with Pillow ($0) for fast WordPress PageSpeed."""
    try:
        import io
        from PIL import Image, ImageOps
        with Image.open(io.BytesIO(img_bytes)) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode not in ("RGB", "L"):
                im = im.convert("RGB")
            elif im.mode == "L":
                im = im.convert("RGB")
            w, h = im.size
            if w > max_width:
                new_h = max(1, int(round(h * (max_width / float(w)))))
                im = im.resize((max_width, new_h), Image.Resampling.LANCZOS)
            out = io.BytesIO()
            im.save(out, format="JPEG", quality=quality, optimize=True, progressive=True)
            compressed = out.getvalue()
            if compressed and len(compressed) >= 8000:
                return compressed
    except Exception:
        pass
    return img_bytes


def search_photo_candidates(
    topic: str,
    section: str = "",
    category: str = "",
    city: str = "",
    summary: str = "",
    exclude_ids: Optional[Sequence[str]] = None,
    custom_query: str = "",
    limit: int = 6,
) -> List[Dict[str, Any]]:
    """Return the top N relevance-scored CC-licensed photo candidates for visual picker UI ($0)."""
    excluded = {str(x).strip() for x in (exclude_ids or []) if x}
    blob = f"{topic} {summary}"
    allow_historical = bool(re.search(r"\b(history|historical|archive|century|19[0-8]\d|18\d\d|war|independence 1917|heritage)\b", blob, re.I))
    season_hint = ""
    if re.search(r"\b(christmas|winter|snow|snowfall|frost|freezing|december|january|february|santa|aurora|light walk|lux helsinki|new year)\b", blob, re.I):
        season_hint = "winter"
    elif re.search(r"\b(summer|midsummer|juhannus|july|august|beach|heatwave)\b", blob, re.I):
        season_hint = "summer"

    queries, headline_kws, det_city = _build_search_queries(
        topic=topic,
        section=section,
        category=category,
        city=city,
        summary=summary,
        custom_query=custom_query,
    )

    if not custom_query:
        raw_kws = _extract_keywords(topic)
        if len(raw_kws) >= 2:
            entity_2 = " ".join(raw_kws[:2])
            if season_hint == "winter" and "winter" not in entity_2.lower():
                queries.insert(0, f"{entity_2} winter")
            if entity_2 not in queries:
                queries.insert(1 if season_hint == "winter" else 0, entity_2)

    scored_pool: List[Tuple[int, Dict[str, Any], str]] = []
    seen_digests: Set[str] = set()

    def _add(cand: Dict[str, Any], q_used: str) -> None:
        d = cand["digest"]
        if d in seen_digests:
            return
        if cand["id"] in excluded or f"/assets/uploads/wiki_{d}.jpg" in excluded:
            return
        seen_digests.add(d)
        q_kws = [k.lower() for k in _extract_keywords(q_used)]
        sc = _score_candidate(
            cand,
            headline_kws=headline_kws,
            query_kws=q_kws,
            det_city=det_city,
            allow_historical=allow_historical,
            season_hint=season_hint,
        )
        scored_pool.append((sc, cand, q_used))

    # Tier 1: Wikipedia lead image
    wiki_lead_q = custom_query.strip() if custom_query and custom_query.strip() else (
        " ".join(_extract_keywords(topic)[:2]) if len(_extract_keywords(topic)) >= 2 else (queries[0] if queries else "")
    )
    if wiki_lead_q:
        lead = _search_wikipedia_lead_photo(wiki_lead_q, allow_historical=allow_historical)
        if lead:
            _add(lead, wiki_lead_q)

    # Tier 2: Wikimedia Commons
    for idx, q in enumerate(queries[:3]):
        try:
            for c in _search_commons_candidates(q, allow_historical=allow_historical, timeout=5.0):
                _add(c, q)
            if len(scored_pool) >= limit * 2 and idx >= 1:
                break
        except Exception:
            continue

    # Tier 3: Openverse fallback if fewer than `limit` strong matches
    if len(scored_pool) < limit and queries:
        for c in _search_openverse_candidates(queries[0], allow_historical=allow_historical, timeout=5.0):
            _add(c, queries[0])

    scored_pool.sort(key=lambda item: item[0], reverse=True)
    out: List[Dict[str, Any]] = []
    for sc, cand, q_used in scored_pool[: max(1, min(limit, 12))]:
        out.append({
            "id": cand["id"],
            "digest": cand["digest"],
            "title": cand["title"],
            "thumb_url": cand["download_url"],
            "download_url": cand["download_url"],
            "source_url": cand["source_url"],
            "photographer": cand["photographer"],
            "agency": cand.get("agency") or "Wikimedia Commons",
            "licence": cand["licence"],
            "credit_string": cand["credit_string"],
            "width": cand["width"],
            "height": cand["height"],
            "relevance_score": sc,
            "matched_query": q_used,
        })
    return out


def cache_selected_photo(
    candidate: Dict[str, Any],
    topic: str,
    uploads_dir: Path,
    static_uploads_dir: Optional[Path] = None,
) -> Optional[Dict[str, Any]]:
    """Download, Pillow-compress, and cache a user-picked candidate photo ($0)."""
    dl_url = str(candidate.get("download_url") or candidate.get("thumb_url") or "").strip()
    if not dl_url or not dl_url.startswith(("http://", "https://")):
        return None
    try:
        req = urllib.request.Request(dl_url, headers={"User-Agent": _USER_AGENT})
        with urllib.request.urlopen(req, timeout=9.0) as resp:
            raw_bytes = resp.read()
        if not raw_bytes or len(raw_bytes) < 8000:
            return None

        img_bytes = _optimize_image_bytes(raw_bytes, max_width=1400, quality=84)
        digest = str(candidate.get("digest") or hashlib.sha1(dl_url.encode("utf-8")).hexdigest()[:12])
        fname = f"wiki_{digest}.jpg"
        uploads_dir.mkdir(parents=True, exist_ok=True)
        (uploads_dir / fname).write_bytes(img_bytes)

        if static_uploads_dir and static_uploads_dir.resolve() != uploads_dir.resolve():
            try:
                static_uploads_dir.mkdir(parents=True, exist_ok=True)
                (static_uploads_dir / fname).write_bytes(img_bytes)
            except Exception:
                pass

        rel_url = f"/assets/uploads/{fname}"
        clean_topic = (topic or "Finland").strip()
        size_mb = round(len(img_bytes) / (1024 * 1024), 2)
        w = int(candidate.get("width") or 1200)
        h = int(candidate.get("height") or 800)

        return {
            "id": str(candidate.get("id") or f"wiki-{digest}"),
            "title": str(candidate.get("title") or clean_topic[:100]),
            "url": rel_url,
            "download_jpeg": rel_url,
            "download_png": rel_url,
            "download_webp": "",
            "file_size_mb": max(size_mb, 0.05),
            "resolution": f"{w}×{h}",
            "quality_score": 96,
            "relevance_score": int(candidate.get("relevance_score") or 50),
            "matched_query": str(candidate.get("matched_query") or ""),
            "photographer": str(candidate.get("photographer") or "Wikimedia Commons Contributor"),
            "agency": str(candidate.get("agency") or "Wikimedia Commons"),
            "source_url": str(candidate.get("source_url") or dl_url),
            "licence": str(candidate.get("licence") or "CC BY-SA (Wikimedia Commons)"),
            "credit_string": str(candidate.get("credit_string") or "Photo: Wikimedia Commons"),
            "alt_text": f"{clean_topic[:110]} — Finland",
            "caption": clean_topic[:120],
            "status": "cleared",
            "data_label": "live_real",
        }
    except Exception:
        return None
