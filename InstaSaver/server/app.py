"""InstaSaver 백엔드 — 인스타그램 게시물/릴스 링크를 받아 영상 직접 주소를 돌려준다.

yt-dlp 를 사용한다. 공개 게시물만 대상으로 하며, 비공개 계정은 지원하지 않는다.
"""
import os
import re
import time
from collections import defaultdict, deque
from urllib.parse import urlparse

import yt_dlp
from fastapi import FastAPI, Header, HTTPException, Request
from pydantic import BaseModel

API_KEY = os.environ.get("API_KEY")            # 설정하면 X-API-Key 헤더 필수
COOKIES_FILE = os.environ.get("IG_COOKIES")    # (선택) 로그인 필요 콘텐츠용 cookies.txt
RATE_LIMIT = int(os.environ.get("RATE_LIMIT_PER_MIN", "20"))

app = FastAPI(title="InstaSaver")

# 허용: instagram.com/{reel|reels|p|tv}/<id>, instagram.com/<user>/{reel|p}/<id>, instagr.am 단축 링크
_PATH_RE = re.compile(r"^/(?:[A-Za-z0-9._]+/)?(?:reels?|p|tv)/[A-Za-z0-9_-]+/?$")
_HOSTS = {"instagram.com", "www.instagram.com", "m.instagram.com"}


class ResolveRequest(BaseModel):
    url: str


def validate_instagram_url(raw: str) -> str:
    """SSRF 방지: 인스타그램 게시물 URL 형태만 통과시키고 정규화해서 반환."""
    raw = raw.strip()
    if len(raw) > 300:
        raise ValueError("링크가 너무 깁니다.")
    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("올바른 링크가 아닙니다.")
    if (parsed.hostname or "").lower() not in _HOSTS:
        raise ValueError("인스타그램 링크만 지원합니다.")
    if not _PATH_RE.match(parsed.path):
        raise ValueError("게시물/릴스 링크가 아닙니다.")
    return f"https://www.instagram.com{parsed.path}"


_hits: dict[str, deque] = defaultdict(deque)


def _check_rate(ip: str) -> None:
    now = time.monotonic()
    q = _hits[ip]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        raise HTTPException(429, "요청이 너무 많습니다. 잠시 후 다시 시도하세요.")
    q.append(now)


def _pick_video(info: dict) -> dict:
    """영상+소리가 합쳐진 mp4 포맷 중 가장 화질 좋은 것을 고른다."""
    if info.get("entries"):               # 여러 장짜리 게시물 → 첫 번째 영상
        info = next((e for e in info["entries"] if e and e.get("formats")), info["entries"][0])
    formats = [
        f for f in info.get("formats", [])
        if f.get("url") and f.get("vcodec") not in (None, "none")
        and f.get("acodec") not in (None, "none") and f.get("ext") == "mp4"
    ]
    if formats:
        best = max(formats, key=lambda f: (f.get("height") or 0, f.get("tbr") or 0))
        return {**info, "url": best["url"]}
    if info.get("url"):
        return info
    raise ValueError("이 게시물에서 영상을 찾지 못했습니다.")


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/api/resolve")
def resolve(body: ResolveRequest, request: Request, x_api_key: str | None = Header(default=None)):
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(401, "인증에 실패했습니다.")
    _check_rate(request.client.host if request.client else "unknown")
    try:
        url = validate_instagram_url(body.url)
    except ValueError as e:
        raise HTTPException(400, str(e))

    opts = {"quiet": True, "no_warnings": True, "skip_download": True, "noplaylist": True}
    if COOKIES_FILE:
        opts["cookiefile"] = COOKIES_FILE
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = _pick_video(ydl.extract_info(url, download=False))
    except yt_dlp.utils.DownloadError:
        raise HTTPException(422, "영상을 가져오지 못했습니다. 공개 게시물인지 확인해 주세요.")
    except ValueError as e:
        raise HTTPException(422, str(e))

    return {
        "title": info.get("title") or info.get("description"),
        "thumbnail": info.get("thumbnail"),
        "duration": info.get("duration"),
        "video_url": info["url"],
    }
