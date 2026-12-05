"""Import the two public Bilibili follow lists for the blog's anime page."""

import argparse
import json
import subprocess
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import urlencode, urlsplit, urlunsplit

from sync_bilibili_avatar import read_public_url


ENDPOINT = "https://api.bilibili.com/x/space/bangumi/follow/list"
OUTPUT = Path(__file__).resolve().parents[1] / "assets" / "data" / "bilibili-follows.json"
LISTS = {"bangumi": 1, "drama": 2}
PAGE_SIZE = 30


def fetch_page(uid: str, kind: int, page: int) -> dict:
    query = urlencode({"vmid": uid, "type": kind, "follow_status": 0, "pn": page, "ps": PAGE_SIZE})
    return json.loads(read_public_url(f"{ENDPOINT}?{query}", timeout=12))


def normalize_cover(value: str) -> str:
    url = urlsplit(value)
    if url.hostname and url.hostname.endswith((".hdslb.com", ".biliimg.com")):
        return urlunsplit(("https", url.hostname, url.path, url.query, ""))
    return ""


def load_follow_list(uid: str, kind: int) -> dict:
    page = 1
    items = {}
    while True:
        payload = fetch_page(uid, kind, page)
        if payload.get("code") == 53013:
            return {"status": "private", "items": []}
        if payload.get("code") != 0:
            raise ValueError(f"Bilibili API code {payload.get('code')}: {payload.get('message')}")
        data = payload["data"]
        entries = data.get("list") or []
        previous_count = len(items)
        for entry in entries:
            season_id = int(entry["season_id"])
            episode = entry.get("new_ep") or {}
            latest_episode = episode.get("index_show") or ""
            episode_number = str(episode.get("title") or "")
            if not latest_episode and episode_number.isdecimal():
                unit = "话" if kind == LISTS["bangumi"] else "集"
                latest_episode = f"更新至第 {episode_number} {unit}"
            items[season_id] = {
                "seasonId": season_id,
                "mediaId": int(entry.get("media_id") or 0),
                "title": entry["title"],
                "cover": normalize_cover(entry.get("cover") or ""),
                "progress": entry.get("progress") or "",
                "latestEpisode": latest_episode,
            }
        if len(items) >= int(data["total"]):
            return {"status": "ready", "items": list(items.values())}
        if len(items) == previous_count:
            raise ValueError(f"Bilibili stopped returning new entries on page {page}")
        page += 1


def sync(uid: str) -> None:
    try:
        previous = json.loads(OUTPUT.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        previous = {}
    if previous.get("uid") != uid:
        previous = {}

    snapshot = {"uid": uid}
    for name, kind in LISTS.items():
        try:
            snapshot[name] = load_follow_list(uid, kind)
            print(f"{name}: {snapshot[name]['status']}, {len(snapshot[name]['items'])} entries")
        except (OSError, ValueError, KeyError, TypeError, subprocess.SubprocessError) as error:
            print(f"{name}: {error}. Keeping the last successful response if available.")
            snapshot[name] = previous.get(name, {"status": "unavailable", "items": []})

    if "manga" in previous:
        snapshot["manga"] = previous["manga"]

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=OUTPUT.parent, delete=False) as file:
        json.dump(snapshot, file, ensure_ascii=False, indent=2)
        file.write("\n")
        temporary = Path(file.name)
    try:
        temporary.replace(OUTPUT)
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("uid", help="Public Bilibili space UID")
    args = parser.parse_args()
    if not args.uid.isdecimal():
        parser.error("UID must be a number")
    sync(args.uid)
