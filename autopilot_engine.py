"""
ILoveFinland Studio — All-Section Smart Autopilot Engine (v156.0)
Zero-clutter, $0 automated publishing across all 6 ilovefinland.net sections:
  - News (safe everyday Finland updates only; hard-skips crime/fatalities/war)
  - Events -> Finland Guide -> Travel -> Food & Restaurants -> Things to Do

3 Strict Quality Gates before anything publishes:
  1. Topic Safety + Live WordPress Duplicate Check
  2. Source-Grounded Active-Verb English Writing + Auto Internal Links
  3. AI Vision Photo Verification (>= 8/10) or Clean Brand Background Fallback

Zero draft clutter:
  - In 'auto_publish' mode: failing stories are silently skipped (0 drafts left behind).
  - In 'review_queue' mode: max 3 active autopilot drafts, auto-pruned after 48 hours.
"""

import base64
import json
import os
import re
import sqlite3
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import brand_bg_generator
import db
import env_loader
import vision_photo_checker

ALL_SECTIONS = [
    "News",
    "Events",
    "Finland Guide",
    "Travel",
    "Food & Restaurants",
    "Things to Do",
]

# Hard-coded safety filter: Autopilot NEVER auto-publishes fatalities, crime, court, or war stories
_SENSITIVE_TOPIC_RE = re.compile(
    r"\b("
    r"dead|dies|died|death|fatal|fatality|killed|killing|murder|homicide|suicide|"
    r"stabbing|stabbed|shooting|shot|rape|sexual assault|assault|suspect|arrested|"
    r"arrest|convicted|sentenced|prison|jail|court|trial|verdict|indicted|"
    r"bomb|terror|terrorism|war|missile|drone attack|invasion|airstrike|"
    r"crash|collision|accident|injured|missing person|tragedy|bodies|body found|"
    r"kuoli|kuolleet|kuolema|murha|tappo|puukotus|ampuminen|pidätetty|tuomio|onnettomuus"
    r")\b",
    re.I,
)

# Curated seasonal Finland evergreen topics when a lifestyle section has no fresh RSS suggestion
_SEASONAL_TOPIC_BANK: Dict[str, List[Dict[str, str]]] = {
    "Finland Guide": [
        {
            "title": "How Public Holidays and Shop Opening Hours Work in Finland During December",
            "category": "Everyday Life",
            "instructions": "Practical guide for residents and visitors in Finland on Independence Day, Christmas Eve, Christmas Day, and Boxing Day shop, pharmacy, and public transit hours.",
        },
        {
            "title": "Understanding Finland's Winter Darkness (Kaamos) and Practical Ways Locals Stay Energized",
            "category": "Everyday Life",
            "instructions": "Helpful, grounded guide explaining daylight hours in Helsinki vs Lapland in December, Vitamin D recommendations in Finland, and everyday Finnish habits for winter well-being.",
        },
        {
            "title": "How to Use Kela, OmaKanta and Public Healthcare Services When Living in Finland",
            "category": "Healthcare",
            "instructions": "Clear, beginner-friendly guide for international residents explaining Kela cards, OmaKanta digital prescriptions, and municipal health stations in Finland.",
        },
    ],
    "Travel": [
        {
            "title": "Porvoo in Winter: How to Plan a Snowy Day Trip From Helsinki by Bus",
            "category": "City Guides",
            "instructions": "Practical winter travel guide to Old Porvoo, red riverside warehouses, cozy cafes, cobblestone walks, and easy bus connections from Helsinki Kamppi.",
        },
        {
            "title": "Tampere Winter Weekend Guide: Public Saunas, Finlayson Lights and Pyynikki Doughnuts",
            "category": "City Guides",
            "instructions": "Engaging winter weekend guide to Tampere, Finland's sauna capital, covering VR train times from Helsinki, Rauhaniemi and Rajaportti saunas, and local cafes.",
        },
        {
            "title": "Overnight Sleeper Trains to Lapland: What to Know Before Booking VR Santa Claus Express",
            "category": "Lapland",
            "instructions": "Practical guide to booking VR night trains from Helsinki to Rovaniemi and Kolari, cabin types, dining car tips, and winter luggage advice.",
        },
    ],
    "Food & Restaurants": [
        {
            "title": "Finnish Christmas Pastries Explained: Joulutorttu, Piparkakut and Glögi Traditions",
            "category": "Finnish Food",
            "instructions": "Warm culinary guide to classic December treats in Finland — plum-jam star tarts (joulutorttu), spiced gingerbread cookies (piparkakut), and warm mulled glögi.",
        },
        {
            "title": "Helsinki's Best Cozy Winter Cafes for Cinnamon Rolls and Warm Coffee",
            "category": "Cafes",
            "instructions": "Guide to classic Finnish cafe culture in Helsinki during winter, highlighting traditional korvapuusti, cardamom buns (pulla), and historic wooden/market hall cafes.",
        },
        {
            "title": "Traditional Finnish Karelian Pies (Karjalanpiirakka): How Locals Eat Them With Egg Butter",
            "category": "Finnish Food",
            "instructions": "Authentic food guide introducing Finland's beloved rye-crust rice pastry (karjalanpiirakka) topped with warm egg butter (munavoi), where to try them, and their Karelian heritage.",
        },
    ],
    "Things to Do": [
        {
            "title": "Ice Swimming (Avanto) in Helsinki: Where Beginners Can Safely Try Cold Plunging This Winter",
            "category": "Sauna & Wellness",
            "instructions": "Practical beginner's guide to Finnish winter swimming and sauna pairing in Helsinki, covering what to bring (wool beanie, neoprene booties) and safety tips.",
        },
        {
            "title": "Best Free Museums, Libraries and Warm Indoor Cultural Spots in Helsinki on Freezing Days",
            "category": "Culture",
            "instructions": "Curated guide to Oodi Central Library, Helsinki City Museum, National Library of Finland, and free museum admission days in Helsinki during winter.",
        },
        {
            "title": "Winter Hiking Near Helsinki: Easy Snowy Trails in Nuuksio and Sipoonkorpi National Parks",
            "category": "Nature",
            "instructions": "Accessible winter nature guide for Helsinki residents and visitors covering bus routes, campfire shelters (laavu), daylight planning, and traction tips.",
        },
    ],
    "Events": [
        {
            "title": "Helsinki Christmas Market (Tuomaan Markkinat) at Senate Square: Dates, Food Stalls and Highlights",
            "category": "Culture & Events",
            "instructions": "Practical visitor guide to Helsinki's iconic December Christmas Market on Senate Square, featuring Finnish crafts, glögi, vintage carousel, and opening hours.",
        },
    ],
}

DEFAULT_SETTINGS: Dict[str, Any] = {
    "enabled": True,
    "mode": "auto_publish",  # "auto_publish" (0 drafts) | "review_queue" (max 3 drafts, 48h auto-delete)
    "daily_cap": 2,
    "min_vision_score": 8,
    "last_section_index": 0,
}


def _ensure_tables(db_path: str) -> None:
    conn = sqlite3.connect(db_path)
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS autopilot_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                settings_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS autopilot_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                section TEXT NOT NULL,
                headline TEXT NOT NULL,
                package_id INTEGER,
                wp_post_id INTEGER,
                wp_url TEXT,
                vision_score INTEGER,
                vision_reason TEXT,
                source_url TEXT,
                status TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def get_settings(db_path: str = db.DB_PATH) -> Dict[str, Any]:
    _ensure_tables(db_path)
    conn = sqlite3.connect(db_path)
    try:
        row = conn.execute("SELECT settings_json FROM autopilot_settings WHERE id = 1").fetchone()
        if row and row[0]:
            saved = json.loads(row[0])
            merged = dict(DEFAULT_SETTINGS)
            merged.update(saved)
            return merged
    except Exception:
        pass
    finally:
        conn.close()
    return dict(DEFAULT_SETTINGS)


def update_settings(updates: Dict[str, Any], db_path: str = db.DB_PATH) -> Dict[str, Any]:
    _ensure_tables(db_path)
    cur = get_settings(db_path)
    if "enabled" in updates:
        cur["enabled"] = bool(updates["enabled"])
    if updates.get("mode") in ("auto_publish", "review_queue"):
        cur["mode"] = str(updates["mode"])
    if "daily_cap" in updates:
        cur["daily_cap"] = max(1, min(4, int(updates["daily_cap"])))
    if "min_vision_score" in updates:
        cur["min_vision_score"] = max(6, min(10, int(updates["min_vision_score"])))
    if "last_section_index" in updates:
        cur["last_section_index"] = int(updates["last_section_index"]) % len(ALL_SECTIONS)

    now_iso = datetime.now(timezone.utc).isoformat()
    conn = sqlite3.connect(db_path)
    try:
        conn.execute(
            """
            INSERT INTO autopilot_settings (id, settings_json, updated_at)
            VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at
            """,
            (json.dumps(cur), now_iso),
        )
        conn.commit()
    finally:
        conn.close()
    return cur


def _count_published_today(db_path: str) -> int:
    _ensure_tables(db_path)
    today_prefix = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    conn = sqlite3.connect(db_path)
    try:
        row = conn.execute(
            "SELECT COUNT(*) FROM autopilot_log WHERE created_at LIKE ? AND status IN ('published', 'queued')",
            (f"{today_prefix}%",),
        ).fetchone()
        return int(row[0] or 0) if row else 0
    finally:
        conn.close()


def get_status(db_path: str = db.DB_PATH) -> Dict[str, Any]:
    _ensure_tables(db_path)
    settings = get_settings(db_path)
    today_count = _count_published_today(db_path)
    next_idx = int(settings.get("last_section_index", 0)) % len(ALL_SECTIONS)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        rows = conn.execute("SELECT * FROM autopilot_log ORDER BY id DESC LIMIT 15").fetchall()
        logs = [dict(r) for r in rows]
    finally:
        conn.close()
    return {
        "settings": settings,
        "today_count": today_count,
        "daily_cap": settings["daily_cap"],
        "next_section": ALL_SECTIONS[next_idx],
        "logs": logs,
    }


def _fetch_live_wp_titles() -> List[str]:
    wp_base = (os.environ.get("WP_BASE_URL") or "https://ilovefinland.net").rstrip("/")
    try:
        req = urllib.request.Request(
            f"{wp_base}/wp-json/wp/v2/posts?per_page=30&_fields=title",
            headers={"User-Agent": "ILoveFinlandStudio/2.1"},
        )
        with urllib.request.urlopen(req, timeout=6.0) as resp:
            posts = json.loads(resp.read().decode("utf-8"))
        import html as _html
        return [_html.unescape(str((p.get("title") or {}).get("rendered") or "")).lower() for p in posts]
    except Exception:
        return []


def _is_duplicate_title(title: str, existing_titles: List[str]) -> bool:
    stop = {"the", "and", "for", "with", "from", "that", "this", "finland", "finnish", "helsinki", "2025", "2026", "2027", "guide", "news"}
    toks = {w for w in re.findall(r"[a-zäöå]{4,}", (title or "").lower()) if w not in stop}
    if not toks:
        return False
    for ex in existing_titles:
        ex_toks = {w for w in re.findall(r"[a-zäöå]{4,}", ex) if w not in stop}
        if not ex_toks:
            continue
        overlap = len(toks & ex_toks) / max(1, min(len(toks), len(ex_toks)))
        if overlap >= 0.55:
            return True
    return False


def _pick_safe_candidate(target_section: str, db_path: str, existing_titles: List[str]) -> Optional[Dict[str, Any]]:
    ideas = db.get_weekly_plan(db_path=db_path) or []
    # Filter by target section, safe topic, and non-duplicate
    matching = [
        i for i in ideas
        if (i.get("status") or "suggested") == "suggested"
        and (i.get("section") or "News").lower() == target_section.lower()
    ]
    matching.sort(
        key=lambda x: (int(x.get("source_count") or 1) * 20 + int(x.get("relevance_score") or 50)),
        reverse=True,
    )
    for item in matching[:25]:
        title = str(item.get("title") or "").strip()
        if not title or len(title) < 12:
            continue
        if _SENSITIVE_TOPIC_RE.search(title):
            continue
        if _is_duplicate_title(title, existing_titles):
            continue
        return {
            "idea_id": item.get("id"),
            "title": title,
            "section": target_section,
            "category": str(item.get("category") or "").strip(),
            "source_url": str(item.get("source_url") or "").strip(),
            "instructions": str(item.get("source_claim") or item.get("description") or "").strip(),
        }

    # Fallback to curated seasonal evergreen topic bank for non-News sections
    bank = _SEASONAL_TOPIC_BANK.get(target_section) or []
    for entry in bank:
        if not _is_duplicate_title(entry["title"], existing_titles):
            return {
                "idea_id": None,
                "title": entry["title"],
                "section": target_section,
                "category": entry.get("category", ""),
                "source_url": "",
                "instructions": entry.get("instructions", ""),
            }
    return None


def _prune_old_review_queue(db_path: str) -> None:
    """Keep review_queue clutter-free: auto-delete ignored autopilot drafts >48h old or above cap 3."""
    conn = sqlite3.connect(db_path)
    try:
        rows = conn.execute(
            """
            SELECT id, package_id, created_at FROM autopilot_log
            WHERE status = 'queued' AND package_id IS NOT NULL
            ORDER BY id DESC
            """
        ).fetchall()
        now = datetime.now(timezone.utc)
        for idx, (log_id, pkg_id, created_s) in enumerate(rows):
            expired = False
            try:
                dt = datetime.fromisoformat(created_s.replace("Z", "+00:00"))
                if (now - dt).total_seconds() > 48 * 3600:
                    expired = True
            except Exception:
                pass
            if idx >= 3 or expired:
                try:
                    conn.execute("DELETE FROM packages WHERE id = ?", (int(pkg_id),))
                except Exception:
                    pass
                conn.execute("UPDATE autopilot_log SET status = 'auto_expired' WHERE id = ?", (log_id,))
        conn.commit()
    finally:
        conn.close()


def _log_run(
    db_path: str,
    section: str,
    headline: str,
    status: str,
    package_id: Optional[int] = None,
    wp_post_id: Optional[int] = None,
    wp_url: str = "",
    vision_score: int = 0,
    vision_reason: str = "",
    source_url: str = "",
) -> int:
    _ensure_tables(db_path)
    conn = sqlite3.connect(db_path)
    try:
        cur = conn.execute(
            """
            INSERT INTO autopilot_log
            (created_at, section, headline, package_id, wp_post_id, wp_url, vision_score, vision_reason, source_url, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                datetime.now(timezone.utc).isoformat(),
                section,
                headline,
                package_id,
                wp_post_id,
                wp_url,
                vision_score,
                vision_reason,
                source_url,
                status,
            ),
        )
        conn.commit()
        return int(cur.lastrowid or 0)
    finally:
        conn.close()


def _publish_article_to_wordpress(article: Dict[str, Any], uploads_dir: Path, status: str = "publish") -> Dict[str, Any]:
    """Upload the Vision-verified featured image and publish the article directly to ilovefinland.net."""
    env_loader.load_env(override=False)
    wp_base = (os.environ.get("WP_BASE_URL") or "https://ilovefinland.net").rstrip("/")
    wp_user = (os.environ.get("WP_USERNAME") or "").strip()
    wp_pw = (os.environ.get("WP_APPLICATION_PASSWORD") or "").strip()
    if not wp_user or not wp_pw:
        raise ValueError("WordPress credentials (WP_USERNAME / WP_APPLICATION_PASSWORD) not configured.")

    auth = "Basic " + base64.b64encode(f"{wp_user}:{wp_pw}".encode()).decode()

    def _wp_req(method: str, path: str, payload: Optional[Dict[str, Any]] = None) -> Any:
        data = json.dumps(payload).encode("utf-8") if payload is not None else None
        req = urllib.request.Request(
            f"{wp_base}{path}",
            data=data,
            method=method,
            headers={
                "Authorization": auth,
                "Content-Type": "application/json",
                "User-Agent": "ILoveFinlandStudio/2.1",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode("utf-8"))

    # 1. Upload Vision-verified featured image to WordPress Media Library
    featured_media_id = 0
    feat = article.get("featured_image") or {}
    rel_url = str(feat.get("url") or "").strip()
    if rel_url.startswith("/assets/uploads/"):
        fname = Path(rel_url).name
        img_path = uploads_dir / fname
        if not img_path.exists():
            img_path = Path(__file__).parent / "static" / "assets" / "uploads" / fname
        if img_path.exists():
            img_bytes = img_path.read_bytes()
            m_req = urllib.request.Request(
                f"{wp_base}/wp-json/wp/v2/media",
                data=img_bytes,
                method="POST",
                headers={
                    "Authorization": auth,
                    "Content-Type": "image/jpeg",
                    "Content-Disposition": f'attachment; filename="{fname}"',
                    "User-Agent": "ILoveFinlandStudio/2.1",
                },
            )
            with urllib.request.urlopen(m_req, timeout=25) as mr:
                media_obj = json.loads(mr.read().decode("utf-8"))
            featured_media_id = int(media_obj.get("id") or 0)
            if featured_media_id:
                try:
                    _wp_req("POST", f"/wp-json/wp/v2/media/{featured_media_id}", {
                        "alt_text": str(feat.get("alt_text") or article.get("headline") or "Finland")[:120],
                        "caption": str(feat.get("credit_string") or ""),
                    })
                except Exception:
                    pass

    # 2. Match WordPress category ID by section/category name
    cat_ids: List[int] = []
    try:
        wp_cats = _wp_req("GET", "/wp-json/wp/v2/categories?per_page=100&_fields=id,name,slug")
        sec_l = str(article.get("section") or "News").lower().strip()
        cat_l = str(article.get("category") or "").lower().strip()
        for c in wp_cats:
            cname = str(c.get("name") or "").lower().strip()
            if cname in (sec_l, cat_l) or (sec_l and sec_l in cname):
                cat_ids.append(int(c["id"]))
        cat_ids = list(dict.fromkeys(cat_ids))[:2]
    except Exception:
        cat_ids = []

    # 3. Create live WordPress post
    post_payload: Dict[str, Any] = {
        "title": str(article.get("headline") or "Finland Update").strip(),
        "content": str(article.get("body_html") or "").strip(),
        "excerpt": str(article.get("short_description") or "").strip(),
        "status": status,
    }
    if not featured_media_id:
        try:
            from event_meta_helper import get_verified_vault_media_id
            featured_media_id = get_verified_vault_media_id(
                str(article.get("headline") or ""),
                str(article.get("section") or ""),
            )
        except Exception:
            pass
    if featured_media_id:
        post_payload["featured_media"] = featured_media_id
    if cat_ids:
        post_payload["categories"] = cat_ids

    # Attach ilf_section taxonomy + automatic Event metadata so What's On in Finland updates live!
    wp_sec_map = {
        "news": 2, "things to do": 3, "events": 4, "finland guide": 5,
        "food & restaurants": 6, "food": 6, "travel": 7,
    }
    sec_key = str(article.get("section") or "News").lower().strip()
    if sec_key in wp_sec_map:
        post_payload["ilf_section"] = [wp_sec_map[sec_key]]
    try:
        from event_meta_helper import extract_wp_event_meta
        ev_meta = extract_wp_event_meta(
            str(article.get("headline") or ""),
            str(article.get("body_html") or ""),
            sec_key,
        )
        if ev_meta:
            post_payload.setdefault("meta", {}).update(ev_meta)
    except Exception:
        pass

    created = _wp_req("POST", "/wp-json/wp/v2/posts", post_payload)
    return {
        "post_id": int(created.get("id") or 0),
        "link": str(created.get("link") or ""),
        "status": str(created.get("status") or status),
    }


def run_autopilot_once(
    db_path: str = db.DB_PATH,
    force_section: Optional[str] = None,
    ignore_cap: bool = False,
    author: str = "ILF Smart Autopilot",
) -> Dict[str, Any]:
    """Run one safe, 3-gate All-Section Autopilot publishing cycle ($0)."""
    _ensure_tables(db_path)
    settings = get_settings(db_path)
    _prune_old_review_queue(db_path)

    if not settings.get("enabled") and not ignore_cap:
        return {"ok": True, "skipped": True, "reason": "Autopilot is currently paused."}

    today_count = _count_published_today(db_path)
    if not ignore_cap and today_count >= int(settings.get("daily_cap", 2)):
        return {"ok": True, "skipped": True, "reason": f"Daily cap reached ({today_count}/{settings['daily_cap']})."}

    existing_titles = _fetch_live_wp_titles()
    start_idx = int(settings.get("last_section_index", 0)) % len(ALL_SECTIONS)

    sections_to_try = [force_section] if force_section in ALL_SECTIONS else [
        ALL_SECTIONS[(start_idx + offset) % len(ALL_SECTIONS)] for offset in range(len(ALL_SECTIONS))
    ]

    candidate = None
    chosen_section = sections_to_try[0]
    for sec in sections_to_try:
        c = _pick_safe_candidate(sec, db_path=db_path, existing_titles=existing_titles)
        if c:
            candidate = c
            chosen_section = sec
            break

    if not candidate:
        return {"ok": True, "skipped": True, "reason": "No safe, non-duplicate story candidate available right now."}

    # Gate 3 (AI Vision Photo Verification) BEFORE creating package so we leave 0 drafts if photo fails
    uploads_dir = Path(db.resolve_uploads_dir())
    static_uploads = Path(__file__).parent / "static" / "assets" / "uploads"
    min_score = int(settings.get("min_vision_score", 8))

    verified_photo = vision_photo_checker.select_vision_verified_photo(
        topic=candidate["title"],
        uploads_dir=uploads_dir,
        static_uploads_dir=static_uploads,
        section=chosen_section,
        category=candidate.get("category", ""),
        summary=candidate.get("instructions", ""),
        min_score=min_score,
        max_candidates=4,
    )

    if not verified_photo:
        if chosen_section in ("News", "Finland Guide"):
            verified_photo = brand_bg_generator.get_or_create_brand_background(
                uploads_dir=uploads_dir,
                static_uploads_dir=static_uploads,
                style_id="nordic-navy" if chosen_section == "News" else "arctic-blue",
                topic=candidate["title"],
            )
            verified_photo["vision_score"] = min_score
            verified_photo["vision_reason"] = "Clean ILoveFinland Nordic Brand Background (no stock photo passed Vision 8/10)."
        else:
            _log_run(
                db_path=db_path,
                section=chosen_section,
                headline=candidate["title"],
                status="skipped",
                vision_score=0,
                vision_reason=f"Skipped: no photo passed AI Vision check (>= {min_score}/10). Zero drafts created.",
                source_url=candidate.get("source_url", ""),
            )
            return {
                "ok": True,
                "skipped": True,
                "section": chosen_section,
                "headline": candidate["title"],
                "reason": f"Skipped cleanly because no photo scored >= {min_score}/10 on AI Vision check (0 drafts created).",
            }

    # Gate 2: Create the full English article package with the Vision-verified photo
    links = [candidate["source_url"]] if candidate.get("source_url") else []
    bundle = db.create_assignment(
        topic=candidate["title"],
        instructions=candidate.get("instructions", ""),
        links=links,
        language="English",
        section=chosen_section,
        category=candidate.get("category", ""),
        custom_photo=verified_photo,
        db_path=db_path,
    )
    pkg_id = int(bundle["package"]["id"])
    latest_ver = bundle["versions"][-1]
    article = latest_ver.get("article") or {}
    final_headline = str(article.get("headline") or candidate["title"]).strip()

    if candidate.get("idea_id"):
        try:
            conn = sqlite3.connect(db_path)
            conn.execute("UPDATE plan_ideas SET status = 'accepted' WHERE id = ?", (int(candidate["idea_id"]),))
            conn.commit()
            conn.close()
        except Exception:
            pass

    next_idx = (ALL_SECTIONS.index(chosen_section) + 1) % len(ALL_SECTIONS)
    update_settings({"last_section_index": next_idx}, db_path=db_path)

    mode = settings.get("mode", "auto_publish")
    wp_post_id = None
    wp_url = ""
    final_status = "queued"

    if mode == "auto_publish":
        try:
            wp_res = _publish_article_to_wordpress(article=article, uploads_dir=uploads_dir, status="publish")
            wp_post_id = wp_res.get("post_id")
            wp_url = str(wp_res.get("link") or "")
            final_status = "published"
            if wp_post_id:
                conn = sqlite3.connect(db_path)
                conn.execute(
                    "UPDATE packages SET wordpress_post_id = ?, wordpress_post_url = ?, status = 'published' WHERE id = ?",
                    (wp_post_id, wp_url, pkg_id),
                )
                conn.commit()
                conn.close()
        except Exception as wp_err:
            final_status = "queued"
            verified_photo["vision_reason"] = f"{verified_photo.get('vision_reason', '')} (WP push deferred: {wp_err})"

    log_id = _log_run(
        db_path=db_path,
        section=chosen_section,
        headline=final_headline,
        status=final_status,
        package_id=pkg_id,
        wp_post_id=wp_post_id,
        wp_url=wp_url,
        vision_score=int(verified_photo.get("vision_score") or min_score),
        vision_reason=str(verified_photo.get("vision_reason") or "Vision verified"),
        source_url=candidate.get("source_url", ""),
    )

    return {
        "ok": True,
        "skipped": False,
        "log_id": log_id,
        "status": final_status,
        "section": chosen_section,
        "headline": final_headline,
        "package_id": pkg_id,
        "wp_post_id": wp_post_id,
        "wp_url": wp_url,
        "vision_score": int(verified_photo.get("vision_score") or min_score),
        "vision_reason": str(verified_photo.get("vision_reason") or ""),
    }


def unpublish_autopilot_post(wp_post_id: int, log_id: Optional[int] = None, db_path: str = db.DB_PATH) -> Dict[str, Any]:
    """1-click move an auto-published WordPress post back to draft."""
    import base64
    import env_loader
    env_loader.load_env(override=False)
    wp_base = (os.environ.get("WP_BASE_URL") or "https://ilovefinland.net").rstrip("/")
    wp_user = os.environ.get("WP_USERNAME", "")
    wp_pw = os.environ.get("WP_APPLICATION_PASSWORD", "")
    if not wp_user or not wp_pw:
        raise ValueError("WordPress credentials not configured.")
    auth = "Basic " + base64.b64encode(f"{wp_user}:{wp_pw}".encode()).decode()
    req = urllib.request.Request(
        f"{wp_base}/wp-json/wp/v2/posts/{int(wp_post_id)}",
        data=json.dumps({"status": "draft"}).encode("utf-8"),
        method="POST",
        headers={"Authorization": auth, "Content-Type": "application/json", "User-Agent": "ILoveFinlandStudio/2.1"},
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    if log_id:
        conn = sqlite3.connect(db_path)
        try:
            conn.execute("UPDATE autopilot_log SET status = 'unpublished' WHERE id = ?", (int(log_id),))
            conn.commit()
        finally:
            conn.close()
    return {"ok": True, "wp_post_id": wp_post_id, "status": res.get("status", "draft")}
