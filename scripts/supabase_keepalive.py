#!/usr/bin/env python3
"""Supabase keep-alive for the 86/Xiangpan art site.

The project exposes a public GET /api/site endpoint through the Supabase Edge
Function. That endpoint performs a real Postgres SELECT on public.site_config
using the server-side key inside the Edge Function. This script intentionally
uses that existing API instead of exposing a service-role key.

Usage:
  SUPABASE_URL=https://YOUR_PROJECT.supabase.co python scripts/supabase_keepalive.py

SUPABASE_URL may also be the Edge Function base URL ending in /functions/v1.
"""

from __future__ import annotations

import os
import sys
import urllib.error
import urllib.request
from urllib.parse import urlparse


def normalize_base(value: str) -> str:
    value = value.strip().rstrip("/")
    if not value:
        raise ValueError("SUPABASE_URL 未设置")
    parsed = urlparse(value)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("SUPABASE_URL 必须是完整的 http(s) URL")
    # Accept either the project URL or the existing /functions/v1 base URL.
    if value.endswith("/functions/v1"):
        return value + "/api/site"
    return value + "/functions/v1/api/site"


def get(url: str) -> tuple[int, bytes]:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "xiangpan-supabase-keepalive/1.0",
            "Accept": "application/json",
        },
        method="GET",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.status, response.read()


def main() -> int:
    raw = os.getenv("SUPABASE_URL", "").strip()
    try:
        url = normalize_base(raw)
        print(f"[keepalive] 请求: {url}")
        status, body = get(url)
        if 200 <= status < 300:
            print(f"[keepalive] Supabase 保活成功，HTTP {status}")
            # Do not print site data; the response can contain personal/site content.
            print(f"[keepalive] 收到 {len(body)} bytes")
            return 0
        print(f"[keepalive] Supabase 返回异常 HTTP {status}", file=sys.stderr)
        return 1
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:500]
        print(f"[keepalive] HTTP 错误 {exc.code}: {detail}", file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"[keepalive] 网络错误: {exc}", file=sys.stderr)
        return 1
    except Exception as exc:
        print(f"[keepalive] 执行失败: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
