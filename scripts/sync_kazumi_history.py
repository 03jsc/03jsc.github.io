#!/usr/bin/env python3
"""
Sync local Kazumi watch history (histories.hive) into a clean static JSON file
for the blog's Anime Theater (`assets/data/kazumi-history.json`).

Only safe public metadata (Bangumi ID, title, cover, air date, tags, episode progress)
is exported — third-party plugin URLs are intentionally excluded.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import pathlib
import re
import struct
from typing import Any

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT_DIR / "assets" / "data" / "kazumi-history.json"
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
BGM_COVER_RE = re.compile(r"^https://lain\.bgm\.tv/(?:r/\d+/)?pic/cover/l/[0-9a-f]{2}/[0-9a-f]{2}/(\d+)_[\w-]+\.(?:jpg|jpeg|png|webp)$", re.I)
EPISODE_RE = re.compile(r"^(?:第\s*\d+(?:\.\d+)?\s*[集话話回]|EP\.?\s*\d+|OVA|OAD|SP|全\d+[集话])", re.I)


def default_hive_path() -> pathlib.Path:
    appdata = os.environ.get("APPDATA")
    if appdata:
        return pathlib.Path(appdata) / "com.example" / "kazumi" / "hive" / "histories.hive"
    return pathlib.Path.home() / "AppData" / "Roaming" / "com.example" / "kazumi" / "hive" / "histories.hive"


def extract_hive_strings(raw: bytes) -> list[tuple[int, str]]:
    """Extract UTF-8 string tokens from a Hive binary box (type tag 0x04 + uint32 LE length)."""
    tokens: list[tuple[int, str]] = []
    i = 0
    n = len(raw)
    while i < n - 5:
        if raw[i] == 4:
            length = struct.unpack_from("<I", raw, i + 1)[0]
            if 1 <= length <= 2500 and i + 5 + length <= n:
                chunk = raw[i + 5 : i + 5 + length]
                try:
                    text = chunk.decode("utf-8")
                    if text and all(ch.isprintable() or ch in "\r\n\t" for ch in text):
                        tokens.append((i, text.strip()))
                        i += 5 + length
                        continue
                except UnicodeDecodeError:
                    pass
        i += 1
    return tokens


def parse_kazumi_histories(hive_path: pathlib.Path) -> list[dict[str, Any]]:
    raw = hive_path.read_bytes()
    tokens = extract_hive_strings(raw)

    # Locate every Bangumi cover block (grouped by consecutive tokens sharing the same bangumiId)
    IMAGE_KEYS = {"small", "grid", "large", "medium", "common"}
    records_by_id: dict[int, dict[str, Any]] = {}
    order: list[int] = []

    idx = 0
    while idx < len(tokens):
        _, val = tokens[idx]
        m = BGM_COVER_RE.match(val)
        if not m:
            idx += 1
            continue
        bgm_id = int(m.group(1))
        block_start = idx
        block_end = idx
        preferred_cover = val

        # Advance across all adjacent cover variants (small/grid/large/medium/common) for this record
        scan = idx
        while scan < min(len(tokens), idx + 14):
            tv = tokens[scan][1]
            if tv in IMAGE_KEYS:
                scan += 1
                continue
            tm = BGM_COVER_RE.match(tv)
            if tm and int(tm.group(1)) == bgm_id:
                block_end = scan
                if "/r/400/" in tv or (preferred_cover == val and "/r/800/" in tv):
                    preferred_cover = tv
                scan += 1
                continue
            break

        # Look backwards up to 16 tokens before block_start for airDate and titles
        air_date = ""
        date_idx = -1
        for j in range(block_start - 1, max(-1, block_start - 16), -1):
            if DATE_RE.match(tokens[j][1]):
                air_date = tokens[j][1]
                date_idx = j
                break

        title_cn = ""
        title_orig = ""
        if date_idx > 0:
            candidates: list[str] = []
            for j in range(date_idx - 1, max(-1, date_idx - 8), -1):
                cand = tokens[j][1]
                if not cand or len(cand) > 120 or cand.startswith("http") or DATE_RE.match(cand):
                    continue
                if cand in IMAGE_KEYS:
                    break
                candidates.append(cand)
                if len(candidates) >= 3:
                    break
            if candidates:
                title_cn = candidates[0]
                if len(candidates) >= 2:
                    title_orig = candidates[1]
                    if len(title_orig) <= 12 and title_orig.isascii() and title_orig.lower() in {
                        "age", "aafun", "7sefun", "girigiri", "yhdm", "mikan", "ntdm", "nyafun", "mute", "cycanime"
                    }:
                        title_orig = ""

        # Look forward after block_end for tags and episode progress until next record boundary
        tags: list[str] = []
        progress = ""
        for j in range(block_end + 1, min(len(tokens), block_end + 48)):
            t = tokens[j][1]
            if BGM_COVER_RE.match(t):
                break
            if t in IMAGE_KEYS:
                continue
            if t.startswith("http://") or t.startswith("https://"):
                if j + 1 < len(tokens):
                    nxt = tokens[j + 1][1]
                    if EPISODE_RE.match(nxt) or (len(nxt) <= 24 and ("集" in nxt or "话" in nxt or "話" in nxt)):
                        progress = nxt
                continue
            if EPISODE_RE.match(t) and not progress:
                progress = t
                continue
            if len(tags) < 6 and 1 < len(t) <= 18 and not DATE_RE.match(t) and t not in tags:
                if not t.lower().startswith("http"):
                    tags.append(t)

        if title_cn:
            entry = {
                "bangumiId": bgm_id,
                "title": title_cn,
                "originalTitle": title_orig if title_orig != title_cn else "",
                "airDate": air_date,
                "cover": preferred_cover,
                "tags": tags[:5],
                "progress": f"看到 {progress}" if progress else "最近在看",
                "bangumiUrl": f"https://bgm.tv/subject/{bgm_id}",
            }
            if bgm_id in records_by_id:
                if not progress and records_by_id[bgm_id].get("progress", "").startswith("看到 "):
                    entry["progress"] = records_by_id[bgm_id]["progress"]
                order = [x for x in order if x != bgm_id]
            records_by_id[bgm_id] = entry
            order.append(bgm_id)

        idx = block_end + 1

    # Most recently appended records first
    return [records_by_id[bid] for bid in reversed(order)]


def sync_kazumi(hive_path: pathlib.Path | None = None, output_path: pathlib.Path = DEFAULT_OUTPUT) -> dict[str, Any]:
    src = hive_path or default_hive_path()
    if not src.exists():
        raise FileNotFoundError(f"未找到 Kazumi 历史文件: {src}")

    items = parse_kazumi_histories(src)
    payload = {
        "source": "kazumi",
        "updatedAt": dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).isoformat(timespec="seconds"),
        "count": len(items),
        "items": items,
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync Kazumi histories.hive to blog JSON.")
    parser.add_argument("--hive-path", type=pathlib.Path, default=None, help="Path to Kazumi histories.hive")
    parser.add_argument("--output", type=pathlib.Path, default=DEFAULT_OUTPUT, help="Output JSON path")
    args = parser.parse_args()

    result = sync_kazumi(args.hive_path, args.output)
    print(f"Synced {result['count']} Kazumi watch records -> {args.output}")


if __name__ == "__main__":
    main()
