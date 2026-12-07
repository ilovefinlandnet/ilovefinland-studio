"""
ILoveFinland Studio — Free ($0) AI Vision Photo Inspector (v156.0)
Visually inspects candidate photographs using Google Gemini Flash Vision ($0 free tier,
with GPT-4o-mini vision fallback) before an article is published.

Rejects:
- Video game screens, screenshots, text overlays, logos, maps, drawings
- Wrong-season imagery (e.g. summer beach sunbathing for a December winter article)
- Blurry, low-quality, or completely off-topic photographs
"""

import base64
import json
import os
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

import env_loader


def _current_finland_season() -> str:
    m = datetime.now(timezone.utc).month
    if m in (11, 12, 1, 2, 3):
        return "winter (cold/snow/dark Nordic season)"
    if m in (4, 5):
        return "spring"
    if m in (6, 7, 8):
        return "summer"
    return "autumn"


def _parse_vision_json(raw_text: str) -> Optional[Dict[str, Any]]:
    if not raw_text:
        return None
    cleaned = raw_text.strip()
    m = re.search(r"\{.*\}", cleaned, re.S)
    if not m:
        return None
    try:
        obj = json.loads(m.group(0))
        if isinstance(obj, dict) and "score" in obj:
            score = int(round(float(obj.get("score") or 0)))
            return {
                "score": max(1, min(10, score)),
                "matches_topic": bool(obj.get("matches_topic", score >= 7)),
                "matches_season": bool(obj.get("matches_season", True)),
                "is_clean_photo": bool(obj.get("is_clean_photo", score >= 7)),
                "reason": str(obj.get("reason") or "").strip()[:180],
            }
    except Exception:
        return None
    return None


def _call_gemini_vision(b64_img: str, prompt: str, api_key: str, timeout: float = 12.0) -> Optional[Dict[str, Any]]:
    models = ("gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash")
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": "image/jpeg", "data": b64_img}},
                ]
            }
        ],
        "generationConfig": {"temperature": 0.1, "maxOutputTokens": 220},
    }
    data = json.dumps(payload).encode("utf-8")
    for model in models:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            cands = body.get("candidates") or []
            if not cands:
                continue
            parts = ((cands[0].get("content") or {}).get("parts")) or []
            txt = "".join(str(p.get("text") or "") for p in parts)
            parsed = _parse_vision_json(txt)
            if parsed:
                parsed["vision_model"] = model
                return parsed
        except Exception:
            continue
    return None


def _call_openai_vision(b64_img: str, prompt: str, api_key: str, timeout: float = 12.0) -> Optional[Dict[str, Any]]:
    try:
        payload = {
            "model": "gpt-4o-mini",
            "response_format": {"type": "json_object"},
            "temperature": 0.1,
            "max_tokens": 200,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64_img}", "detail": "low"}},
                    ],
                }
            ],
        }
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "User-Agent": "ILoveFinlandStudio/2.1",
            },
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        txt = body["choices"][0]["message"]["content"]
        parsed = _parse_vision_json(txt)
        if parsed:
            parsed["vision_model"] = "gpt-4o-mini"
            return parsed
    except Exception:
        return None
    return None


def verify_photo_with_vision(
    image_bytes: bytes,
    headline: str,
    section: str = "",
    season: str = "",
) -> Dict[str, Any]:
    """Visually inspect an image against an article headline & Finland season.

    Returns dict: {score (1-10), matches_topic, matches_season, is_clean_photo, reason, vision_model}.
    """
    env_loader.load_env(override=False)
    cur_season = season or _current_finland_season()
    prompt = (
        "You are the Photo Editor for ILoveFinland.net, a professional Finnish English-language news & lifestyle site.\n"
        f"Article Headline: \"{headline}\"\n"
        f"Section: {section or 'News'}\n"
        f"Current Season in Finland: {cur_season}\n\n"
        "Inspect this image strictly and score it 1 to 10 for editorial suitability:\n"
        "- Give 8-10 ONLY if it is a crisp, authentic, clean photograph that genuinely fits the headline, Finland, and season.\n"
        "- Give 1-4 (REJECT) if it is a video game, screenshot, text graphic, logo, map, painting, drawing, blurry, wrong country/subject, or obviously the wrong season (e.g. summer beach sunbathing in winter).\n"
        "Return strictly JSON:\n"
        '{"score": 8, "matches_topic": true, "matches_season": true, "is_clean_photo": true, "reason": "One short sentence explaining what is in the photo and why it fits or fails."}'
    )

    # Keep vision payload lightweight (~80KB max) using Pillow if available
    small_bytes = image_bytes
    try:
        import io
        from PIL import Image
        with Image.open(io.BytesIO(image_bytes)) as im:
            if im.mode != "RGB":
                im = im.convert("RGB")
            im.thumbnail((640, 640))
            buf = io.BytesIO()
            im.save(buf, format="JPEG", quality=72)
            small_bytes = buf.getvalue()
    except Exception:
        pass

    b64_img = base64.b64encode(small_bytes).decode("ascii")

    gem_key = (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or "").strip()
    if gem_key:
        res = _call_gemini_vision(b64_img, prompt, gem_key)
        if res:
            return res

    oa_key = (os.environ.get("OPENAI_API_KEY") or "").strip()
    if oa_key and os.environ.get("ILF_DEMO_MODE") != "1":
        res = _call_openai_vision(b64_img, prompt, oa_key)
        if res:
            return res

    # If no Vision key is configured, return neutral pass-through metadata
    return {
        "score": 7,
        "matches_topic": True,
        "matches_season": True,
        "is_clean_photo": True,
        "reason": "Vision API key not configured; scored by metadata relevance.",
        "vision_model": "metadata-fallback",
    }


def select_vision_verified_photo(
    topic: str,
    uploads_dir: Path,
    static_uploads_dir: Optional[Path] = None,
    section: str = "",
    category: str = "",
    city: str = "",
    summary: str = "",
    exclude_ids: Optional[Sequence[str]] = None,
    custom_query: str = "",
    min_score: int = 8,
    max_candidates: int = 4,
) -> Optional[Dict[str, Any]]:
    """Fetch top CC-licensed candidates, visually verify each with AI Vision, and cache the best passing photo."""
    import wikimedia_photo_finder

    candidates = wikimedia_photo_finder.search_photo_candidates(
        topic=topic,
        section=section,
        category=category,
        city=city,
        summary=summary,
        exclude_ids=exclude_ids,
        custom_query=custom_query,
        limit=max_candidates,
    )
    if not candidates:
        return None

    best_passing: Optional[Dict[str, Any]] = None
    best_score = -1

    for cand in candidates[:max_candidates]:
        dl_url = str(cand.get("download_url") or cand.get("thumb_url") or "").strip()
        if not dl_url:
            continue
        try:
            req = urllib.request.Request(dl_url, headers={"User-Agent": wikimedia_photo_finder._USER_AGENT})
            with urllib.request.urlopen(req, timeout=8.0) as resp:
                raw_bytes = resp.read()
            if not raw_bytes or len(raw_bytes) < 12000:
                continue

            verdict = verify_photo_with_vision(raw_bytes, headline=topic, section=section)
            sc = int(verdict.get("score") or 0)
            if sc > best_score:
                best_score = sc
                best_passing = {
                    "cand": cand,
                    "raw_bytes": raw_bytes,
                    "verdict": verdict,
                }
            # Stop immediately on an unmistakable 9/10 or 10/10 visual match
            if sc >= 9 and verdict.get("is_clean_photo"):
                break
        except Exception:
            continue

    if not best_passing:
        return None

    verdict = best_passing["verdict"]
    if int(verdict.get("score") or 0) < min_score:
        return None

    cached = wikimedia_photo_finder.cache_selected_photo(
        candidate=best_passing["cand"],
        topic=topic,
        uploads_dir=uploads_dir,
        static_uploads_dir=static_uploads_dir,
    )
    if not cached:
        return None

    cached["vision_score"] = verdict["score"]
    cached["vision_reason"] = verdict["reason"]
    cached["vision_model"] = verdict.get("vision_model", "")
    cached["vision_verified"] = True
    return cached
