#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
홈쉴드케어랩 네이버 블로그 RSS 자동 동기화 스크립트
=====================================================
네이버 블로그 RSS(https://rss.blog.naver.com/homeshieldcarelab.xml)를 읽어
같은 폴더 구조의 blog-posts.js 파일을 새로 씁니다.

사용법 (homeshield-webapp 폴더에서):
    python3 scripts/sync_blog_rss.py

- 표준 라이브러리만 사용합니다 (별도 설치 필요 없음, Python 3.8 이상)
- 네트워크가 막혀 있으면 에러 메시지를 보여 주고, 기존 blog-posts.js 는 절대 덮어쓰지 않습니다.
- GitHub Actions(.github/workflows/sync-blog.yml)에서 매일 오전 9시(한국시간) 자동 실행됩니다.
"""

from __future__ import annotations

import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

RSS_URL = "https://rss.blog.naver.com/homeshieldcarelab.xml"
KST = timezone(timedelta(hours=9))

SCRIPT_DIR = Path(__file__).resolve().parent
APP_DIR = SCRIPT_DIR.parent
OUT_FILE = APP_DIR / "blog-posts.js"

SUMMARY_MAX = 120          # 요약 길이(글자 수) 기준
REQUEST_TIMEOUT = 20       # 초
REQUEST_RETRIES = 2        # 실패 시 재시도 횟수
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36 HomeshieldWebappRSSSync/1.0"
)


def log(msg: str) -> None:
    print(msg, flush=True)


def clean_text(value: str) -> str:
    """CDATA·HTML 태그·엔티티·중복 공백을 정리한 순수 텍스트로 만듭니다."""
    if not value:
        return ""
    text = html.unescape(value)
    text = re.sub(r"<script\b[^>]*>.*?</script>", " ", text, flags=re.I | re.S)
    text = re.sub(r"<style\b[^>]*>.*?</style>", " ", text, flags=re.I | re.S)
    text = re.sub(r"<[^>]+>", " ", text)          # 모든 태그 제거 (img 포함)
    text = html.unescape(text)
    text = text.replace("\u00a0", " ").replace("\u200b", "")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def make_summary(description: str, limit: int = SUMMARY_MAX) -> str:
    """본문 HTML을 지우고 120자 내외의 요약 문장으로 다듬습니다."""
    text = clean_text(description)
    # 글 끝에 붙는 점선(.......)과 대괄호 안내 문구 정리
    text = re.sub(r"[.\u2026·]{3,}\s*$", "", text).strip()
    text = re.sub(r"\s*\[[^\]]{0,20}더\s*보기\]\s*$", "", text).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit]
    # 가급적 단어(공백) 경계에서 자르기
    sp = cut.rfind(" ")
    if sp >= int(limit * 0.6):
        cut = cut[:sp]
    cut = cut.rstrip(" ,.;:·-")
    return cut + "…"


def parse_date(pub_date: str) -> tuple[str, float]:
    """RSS pubDate(RFC 2822)를 'YYYY.MM.DD'(한국시간)와 정렬용 타임스탬프로 변환."""
    raw = (pub_date or "").strip()
    if raw:
        try:
            dt = parsedate_to_datetime(raw)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=KST)
            dt_kst = dt.astimezone(KST)
            return dt_kst.strftime("%Y.%m.%d"), dt_kst.timestamp()
        except (TypeError, ValueError, IndexError):
            pass
    return "", 0.0


def canonical_link(link: str) -> str:
    """RSS 링크에서 추적용 쿼리(?fromRss=...)를 떼고 깔끔한 원문 주소로 만듭니다."""
    link = (link or "").strip()
    if not link:
        return ""
    return link.split("?", 1)[0].split("#", 1)[0]


def extract_post_id(guid: str, link: str) -> str:
    """네이버 블로그 글 번호(예: 224525920349)를 추출합니다."""
    for candidate in (link, guid):
        if not candidate:
            continue
        m = re.search(r"blog\.naver\.com/[^/]+/(\d+)", candidate)
        if m:
            return m.group(1)
        m = re.search(r"/(\d{6,})(?:\D|$)", candidate)
        if m:
            return m.group(1)
    return ""


def fetch_rss(url: str | None = None, timeout: int = REQUEST_TIMEOUT, retries: int = REQUEST_RETRIES) -> bytes:
    """RSS XML을 내려받습니다. 실패하면 예외를 그대로 올려보냅니다."""
    target = url or RSS_URL
    last_error: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(
                target,
                headers={
                    "User-Agent": USER_AGENT,
                    "Accept": "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
                    "Cache-Control": "no-cache",
                },
            )
            with urllib.request.urlopen(req, timeout=timeout) as res:
                status = getattr(res, "status", 200)
                if status and status != 200:
                    raise urllib.error.HTTPError(target, status, f"HTTP {status}", res.headers, None)
                data = res.read()
            if not data or not data.strip():
                raise ValueError("RSS 응답이 비어 있습니다.")
            return data
        except Exception as exc:  # noqa: BLE001 - 어떤 이유든 안내 후 종료
            last_error = exc
            if attempt < retries:
                time.sleep(2)
    assert last_error is not None
    raise last_error


def parse_items(xml_bytes: bytes) -> list[dict]:
    """RSS XML을 파싱해 최신순·중복 제거된 글 목록을 돌려줍니다."""
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as exc:
        raise ValueError(f"RSS XML 형식을 읽지 못했습니다: {exc}") from exc

    channel = root.find("channel")
    if channel is None:
        raise ValueError("RSS에 <channel> 항목이 없습니다.")

    rows: list[dict] = []
    seen_links: set[str] = set()
    seen_ids: set[str] = set()

    for item in channel.findall("item"):
        title = clean_text(item.findtext("title") or "")
        link = canonical_link(item.findtext("link") or "")
        guid = clean_text(item.findtext("guid") or "")
        if not title or not link:
            continue
        post_id = extract_post_id(guid, link)
        if link in seen_links or (post_id and post_id in seen_ids):
            continue  # 링크 기준 중복 제거
        seen_links.add(link)
        if post_id:
            seen_ids.add(post_id)

        date_text, ts = parse_date(item.findtext("pubDate") or "")
        summary = make_summary(item.findtext("description") or "")
        rows.append(
            {
                "id": post_id,
                "title": title,
                "link": link,
                "date": date_text,
                "summary": summary,
                "_ts": ts,
            }
        )

    # 최신순 정렬 (날짜를 못 읽은 글은 뒤로)
    rows.sort(key=lambda r: r["_ts"], reverse=True)
    for r in rows:
        r.pop("_ts", None)
    return rows


def render_js(posts: list[dict], synced_at: datetime) -> str:
    """blog-posts.js 내용을 만듭니다."""
    synced_text = synced_at.astimezone(KST).strftime("%Y-%m-%d %H:%M KST")
    payload = json.dumps(posts, ensure_ascii=False, indent=2)
    return (
        "/* =========================================================================\n"
        "   홈쉴드케어랩 네이버 블로그 최신 글 (자동 생성 파일)\n"
        "   -------------------------------------------------------------------------\n"
        "   이 파일은 scripts/sync_blog_rss.py 가 네이버 블로그 RSS 에서 자동으로 만듭니다.\n"
        "   직접 고치지 마세요. (다음 동기화 때 덮어써집니다)\n"
        f"   마지막 동기화: {synced_text}\n"
        "   ========================================================================= */\n\n"
        f"window.BLOG_POSTS = {payload};\n\n"
        f"window.BLOG_POSTS_UPDATED = {json.dumps(synced_text, ensure_ascii=False)};\n"
    )


def existing_posts_equal(path: Path, posts: list[dict]) -> bool:
    """기존 blog-posts.js 안의 글 목록이 새로 읽은 글 목록과 같은지 비교합니다."""
    try:
        text = path.read_text(encoding="utf-8")
    except OSError:
        return False
    m = re.search(
        r"window\.BLOG_POSTS\s*=\s*(\[.*?\]);\s*\n+\s*window\.BLOG_POSTS_UPDATED",
        text,
        flags=re.S,
    )
    if not m:
        return False
    try:
        old_posts = json.loads(m.group(1))
    except (ValueError, TypeError):
        return False
    return old_posts == posts


def write_atomic(path: Path, content: str) -> None:
    """임시 파일에 먼저 쓰고 바꿔치기 → 쓰다가 실패해도 기존 파일이 깨지지 않습니다."""
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(content, encoding="utf-8")
    os.replace(tmp, path)


def main() -> int:
    now = datetime.now(KST)
    log(f"[홈쉴드케어랩] 네이버 블로그 RSS 동기화 시작: {RSS_URL}")

    try:
        xml_bytes = fetch_rss()
        posts = parse_items(xml_bytes)
    except Exception as exc:  # noqa: BLE001
        log("")
        log("❌ 블로그 RSS 동기화 실패 — 기존 blog-posts.js 는 그대로 두었습니다.")
        log(f"   원인: {type(exc).__name__}: {exc}")
        log("   · 인터넷 연결이 되는 곳에서 다시 실행해 주세요: python3 scripts/sync_blog_rss.py")
        log("   · 네이버 블로그 RSS 주소가 바뀌지 않았는지도 확인해 주세요.")
        return 1

    if not posts:
        log("")
        log("⚠️ RSS에서 글을 찾지 못했습니다 (0건). 기존 blog-posts.js 는 그대로 두었습니다.")
        log("   RSS가 비어 있거나 형식이 바뀌었는지 확인해 주세요.")
        return 1

    # 기존 파일과 글 내용이 완전히 같으면 파일을 건드리지 않습니다.
    # (GitHub Actions 에서 '글이 바뀐 날에만' 자동 커밋되도록 하기 위함)
    if OUT_FILE.exists() and existing_posts_equal(OUT_FILE, posts):
        log(f"✅ 완료: 글 {len(posts)}건 — 변경 없음 (기존 blog-posts.js 유지)")
        return 0

    content = render_js(posts, now)
    write_atomic(OUT_FILE, content)
    log(f"✅ 완료: 글 {len(posts)}건 → {OUT_FILE.relative_to(APP_DIR)} (변경됨)")
    log(f"   최신 글: [{posts[0]['date']}] {posts[0]['title']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
