#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
================================================================================
晴空手记 (Qingkong Notes) — 本地可视化写作与静态预览一体服务 (dev_server.py)
仅监听本机回环地址 127.0.0.1:4173，提供：
  1. 全站静态资源预览（对 js/data/* 禁用缓存，保存文章后刷新即见）；
  2. 本地创作 API（供 #/studio 写作台直接读取、新建、修改、归档 Markdown 文章并自动编译 RSS）。
线上部署至 GitHub Pages 时无需此脚本，全站直接作为纯静态页面运行。
================================================================================
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import http.server
import json
import re
import shutil
import subprocess
import sys
import threading
import urllib.parse
from pathlib import Path
from typing import Any

from build_blog import POSTS_MD_DIR, ROOT_DIR, build_all, parse_frontmatter
from sync_bilibili_avatar import sync_bilibili_avatar
from sync_kazumi_history import sync_kazumi

TRASH_DIR = ROOT_DIR / "content" / ".trash"
UPLOAD_IMG_DIR = ROOT_DIR / "assets" / "images" / "uploads"
UPLOAD_AUDIO_DIR = ROOT_DIR / "assets" / "audio"
PLAYLIST_JS_FILE = ROOT_DIR / "js" / "data" / "playlist.js"

ALLOWED_IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
ALLOWED_AUDIO_EXTS = {".mp3", ".wav", ".ogg", ".m4a", ".flac"}
PAGES_JS_FILE = ROOT_DIR / "js" / "data" / "pages.js"
COMMENTS_JS_FILE = ROOT_DIR / "js" / "data" / "comments.js"


def load_comments_store() -> dict[str, list[dict[str, Any]]]:
    if not COMMENTS_JS_FILE.exists():
        return {}
    src = COMMENTS_JS_FILE.read_text(encoding="utf-8")
    m = re.search(r"export const COMMENTS_DATA\s*=\s*(\{[\s\S]*\})\s*;", src)
    if not m:
        return {}
    try:
        return json.loads(m.group(1))
    except Exception:
        return {}


def save_comments_store(store: dict[str, list[dict[str, Any]]]) -> None:
    header = (
        "/**\n"
        " * ============================================================================\n"
        " * 忆宸手记 — 哔哩哔哩风格评论区与留言板持久化数据 (comments.js)\n"
        " * 本地预览模式下的留言、楼中楼回复与点赞会自动实时写入此文件\n"
        " * ============================================================================\n"
        " */\n\n"
    )
    body = f"export const COMMENTS_DATA = {json.dumps(store, ensure_ascii=False, indent=2)};\n"
    COMMENTS_JS_FILE.write_text(header + body, encoding="utf-8")

FRIEND_GRADIENTS = [
    "linear-gradient(135deg, #49B1F5 0%, #6E8EF7 100%)",
    "linear-gradient(135deg, #56C596 0%, #379B86 100%)",
    "linear-gradient(135deg, #F08CAE 0%, #F5A97F 100%)",
    "linear-gradient(135deg, #74B9FF 0%, #A29BFE 100%)",
    "linear-gradient(135deg, #5B9BD5 0%, #2E6B9E 100%)",
]


def load_pages_sections() -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    src = PAGES_JS_FILE.read_text(encoding="utf-8")
    m_life = re.search(r"export const LIFE_DATA\s*=\s*(\{[\s\S]*?\});\s*export const FRIENDS_DATA", src)
    m_friends = re.search(r"export const FRIENDS_DATA\s*=\s*(\{[\s\S]*?\});\s*export const ABOUT_DATA", src)
    m_about = re.search(r"export const ABOUT_DATA\s*=\s*(\{[\s\S]*?\});\s*$", src)
    if not (m_life and m_friends and m_about):
        raise ValueError("pages.js 结构解析失败")
    return (
        json.loads(m_life.group(1)),
        json.loads(m_friends.group(1)),
        json.loads(m_about.group(1)),
    )


def save_pages_sections(
    life_obj: dict[str, Any], friends_obj: dict[str, Any], about_obj: dict[str, Any]
) -> None:
    header = (
        "/**\n"
        " * ============================================================================\n"
        " * 忆宸手记 — 生活记录、友人帐与关于站主集中数据配置\n"
        " * 支持在本地预览网页端直接可视化增删「说说」「日常相册」与「友链卡片」\n"
        " * ============================================================================\n"
        " */\n\n"
    )
    body = (
        f"export const LIFE_DATA = {json.dumps(life_obj, ensure_ascii=False, indent=2)};\n\n"
        f"export const FRIENDS_DATA = {json.dumps(friends_obj, ensure_ascii=False, indent=2)};\n\n"
        f"export const ABOUT_DATA = {json.dumps(about_obj, ensure_ascii=False, indent=2)};\n"
    )
    PAGES_JS_FILE.write_text(header + body, encoding="utf-8")


def read_playlist_items() -> list[dict[str, Any]]:
    if not PLAYLIST_JS_FILE.exists():
        return []
    raw = PLAYLIST_JS_FILE.read_text(encoding="utf-8")
    m = re.search(r"PLAYLIST_DATA\s*=\s*(\[[\s\S]*\])\s*;", raw)
    if not m:
        return []
    try:
        return json.loads(m.group(1))
    except Exception:
        return [
            {
                "id": "synth-breeze",
                "title": "晴空微风 · 午后风铃",
                "artist": "Qingkong Synth (内置零外链)",
                "mode": "synth-day",
                "url": "",
            },
            {
                "id": "synth-starlight",
                "title": "海岸星砂 · 夜色潮汐",
                "artist": "Internal Resonance (内置零外链)",
                "mode": "synth-night",
                "url": "",
            },
        ]


def write_playlist_items(items: list[dict[str, Any]]) -> None:
    banner = (
        "/**\n"
        " * ============================================================================\n"
        " * 晴空手记 — 音乐盒播放列表数据 (playlist.js)\n"
        " * 可在本地「✍️ 写作台」直接拖入上传 MP3/WAV 自动管理此列表\n"
        " * ============================================================================\n"
        " */\n\n"
        f"export const PLAYLIST_DATA = {json.dumps(items, ensure_ascii=False, indent=2)};\n"
    )
    PLAYLIST_JS_FILE.write_text(banner, encoding="utf-8")


def safe_md_path(filename: str) -> Path:
    clean_name = Path(filename).name
    if not clean_name.endswith(".md"):
        clean_name += ".md"
    target = (POSTS_MD_DIR / clean_name).resolve()
    if target.parent != POSTS_MD_DIR.resolve():
        raise ValueError("非法的文章文件名路径")
    return target


class QingkongDevHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def log_message(self, fmt: str, *args: Any) -> None:
        try:
            super().log_message(fmt, *args)
        except Exception:
            pass

    def end_headers(self) -> None:
        # 开发预览刷新时应同时读取最新页面、样式、配置和文章数据。
        path = urllib.parse.urlparse(self.path).path
        live_files = {"/", "/index.html", "/feed.xml", "/assets/images/bilibili-avatar.jpg"}
        if path in live_files or path.startswith(("/js/", "/css/", "/api/")):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()

    def send_json(self, payload: dict[str, Any], status: int = 200) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0 or length > 50 * 1024 * 1024:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        route = parsed.path

        if route == "/api/local-status":
            POSTS_MD_DIR.mkdir(parents=True, exist_ok=True)
            count = len(list(POSTS_MD_DIR.glob("*.md")))
            self.send_json({"ok": True, "mode": "local-studio", "postsCount": count})
            return

        if route == "/api/list-posts":
            POSTS_MD_DIR.mkdir(parents=True, exist_ok=True)
            items = []
            for p in sorted(POSTS_MD_DIR.glob("*.md"), reverse=True):
                meta, _ = parse_frontmatter(p.read_text(encoding="utf-8"))
                items.append(
                    {
                        "filename": p.name,
                        "slug": str(meta.get("slug") or p.stem),
                        "title": str(meta.get("title") or p.stem),
                        "category": str(meta.get("category") or "技术实践"),
                        "date": str(meta.get("date") or ""),
                    }
                )
            self.send_json({"ok": True, "posts": items})
            return

        if route == "/api/get-post":
            qs = urllib.parse.parse_qs(parsed.query)
            filename = (qs.get("filename") or [""])[0]
            try:
                md_file = safe_md_path(filename)
                if not md_file.exists():
                    self.send_json({"ok": False, "error": "未找到对应 Markdown 文件"}, 404)
                    return
                meta, body = parse_frontmatter(md_file.read_text(encoding="utf-8"))
                tags = meta.get("tags")
                tags_str = ", ".join(tags) if isinstance(tags, list) else str(tags or "")
                self.send_json(
                    {
                        "ok": True,
                        "filename": md_file.name,
                        "post": {
                            "title": str(meta.get("title") or ""),
                            "slug": str(meta.get("slug") or md_file.stem),
                            "category": str(meta.get("category") or "技术实践"),
                            "tags": tags_str,
                            "date": str(meta.get("date") or dt.date.today().isoformat()),
                            "cover": str(meta.get("cover") or "./assets/images/cover-study-desk.jpg"),
                            "summary": str(meta.get("summary") or ""),
                            "featured": bool(meta.get("featured", False)),
                            "body": body,
                        },
                    }
                )
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 400)
            return

        if route == "/api/list-media":
            UPLOAD_IMG_DIR.mkdir(parents=True, exist_ok=True)
            imgs = [
                f"./assets/images/uploads/{f.name}"
                for f in sorted(UPLOAD_IMG_DIR.iterdir(), reverse=True)
                if f.is_file() and f.suffix.lower() in ALLOWED_IMG_EXTS
            ]
            self.send_json({"ok": True, "images": imgs, "playlist": read_playlist_items()})
            return

        if route == "/api/giscus-lookup":
            qs = urllib.parse.parse_qs(parsed.query)
            repo = (qs.get("repo") or [""])[0].strip()
            if not re.match(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", repo):
                self.send_json({"ok": False, "error": "仓库格式应为 用户名/仓库名（例如 03jsc/03jsc.github.io）"}, 400)
                return
            try:
                node_js = (
                    "const repo = process.argv[1];"
                    "fetch('https://giscus.app/api/discussions/categories?repo=' + encodeURIComponent(repo))"
                    ".then(async r => ({ status: r.status, body: await r.json().catch(() => ({})) }))"
                    ".then(x => console.log(JSON.stringify(x)))"
                    ".catch(e => { console.log(JSON.stringify({ status: 0, error: String(e) })); });"
                )
                proc = subprocess.run(
                    ["node", "-e", node_js, repo],
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    timeout=12,
                )
                payload = json.loads((proc.stdout or "{}").strip() or "{}")
                status_code = int(payload.get("status") or 0)
                body = payload.get("body") or {}
                if status_code == 200 and body.get("repositoryId"):
                    self.send_json(
                        {
                            "ok": True,
                            "repo": repo,
                            "repoId": body["repositoryId"],
                            "categories": body.get("categories") or [],
                        }
                    )
                    return
                err_detail = str(body.get("error") or payload.get("error") or "")
                hint = (
                    f"暂未在 GitHub 检测到已就绪的公开仓库「{repo}」。请确认已完成三步："
                    "① 创建该 Public 公开仓库；② 在仓库 Settings -> General -> Features 勾选 Discussions；"
                    "③ 访问 github.com/apps/giscus 为该仓库安装 Giscus 应用。"
                )
                if err_detail:
                    hint += f"（接口返回：{err_detail}）"
                self.send_json({"ok": False, "error": hint}, 200)
            except Exception as exc:
                self.send_json({"ok": False, "error": f"检测异常：{exc}"}, 500)
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        route = parsed.path

        if route == "/api/sync-kazumi":
            try:
                result = sync_kazumi()
                self.send_json({"ok": True, **result})
            except FileNotFoundError as exc:
                self.send_json({"ok": False, "error": str(exc)}, 404)
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/save-post":
            try:
                data = self.read_json_body()
                markdown_raw = str(data.get("markdown") or "").strip()
                slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", str(data.get("slug") or "note")).strip("-") or "note"
                date_str = str(data.get("date") or dt.date.today().isoformat())
                original_filename = str(data.get("originalFilename") or "").strip()

                if not markdown_raw:
                    self.send_json({"ok": False, "error": "文章内容不能为空"}, 400)
                    return

                POSTS_MD_DIR.mkdir(parents=True, exist_ok=True)
                new_filename = f"{date_str}-{slug}.md"
                target_path = safe_md_path(new_filename)
                target_path.write_text(markdown_raw + "\n", encoding="utf-8")

                # 若编辑已有文章时修改了日期或别名，清理旧文件名避免重复
                if original_filename and original_filename != target_path.name:
                    old_path = safe_md_path(original_filename)
                    if old_path.exists():
                        old_path.unlink()

                build_all()
                self.send_json(
                    {
                        "ok": True,
                        "filename": target_path.name,
                        "slug": slug,
                    }
                )
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/trash-post":
            try:
                data = self.read_json_body()
                filename = str(data.get("filename") or "").strip()
                md_file = safe_md_path(filename)
                if not md_file.exists():
                    self.send_json({"ok": False, "error": "文件不存在"}, 404)
                    return
                TRASH_DIR.mkdir(parents=True, exist_ok=True)
                dest = TRASH_DIR / f"{dt.datetime.now().strftime('%Y%m%d-%H%M%S')}-{md_file.name}"
                shutil.move(str(md_file), str(dest))
                build_all()
                self.send_json({"ok": True, "trashedTo": str(dest.relative_to(ROOT_DIR))})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/add-moment":
            try:
                data = self.read_json_body()
                text = str(data.get("text") or "").strip()
                weather = str(data.get("weather") or "☀️ 晴朗").strip()
                image = str(data.get("image") or "").strip()
                if not text:
                    self.send_json({"ok": False, "error": "说说内容不能为空"}, 400)
                    return

                life_obj, friends_obj, about_obj = load_pages_sections()
                now_str = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
                moment_id = f"m-{dt.datetime.now().strftime('%Y%m%d%H%M%S')}"
                entry: dict[str, Any] = {
                    "id": moment_id,
                    "time": now_str,
                    "weather": weather,
                    "text": text,
                }
                if image:
                    entry["image"] = image
                    entry["imageCaption"] = text[:32]
                entry["likes"] = 1

                life_obj.setdefault("moments", []).insert(0, entry)
                save_pages_sections(life_obj, friends_obj, about_obj)
                self.send_json({"ok": True, "id": moment_id, "time": now_str})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/delete-moment":
            try:
                data = self.read_json_body()
                target_id = str(data.get("id") or "").strip()
                if not target_id:
                    self.send_json({"ok": False, "error": "缺少说说 ID"}, 400)
                    return
                life_obj, friends_obj, about_obj = load_pages_sections()
                before = len(life_obj.get("moments", []))
                life_obj["moments"] = [
                    m for m in life_obj.get("moments", []) if str(m.get("id")) != target_id
                ]
                if len(life_obj["moments"]) == before:
                    self.send_json({"ok": False, "error": "未找到对应说说"}, 404)
                    return
                save_pages_sections(life_obj, friends_obj, about_obj)
                self.send_json({"ok": True})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/add-album":
            try:
                data = self.read_json_body()
                title = str(data.get("title") or "").strip()
                image = str(data.get("image") or "").strip()
                category = str(data.get("category") or "天空与海").strip() or "天空与海"
                location = str(data.get("location") or "日常随手拍").strip() or "日常随手拍"
                exif = str(data.get("exif") or dt.date.today().isoformat()).strip()
                if not title or not image:
                    self.send_json({"ok": False, "error": "请填写照片标题并选择或上传图片"}, 400)
                    return

                life_obj, friends_obj, about_obj = load_pages_sections()
                album_id = f"alb-{dt.datetime.now().strftime('%Y%m%d%H%M%S')}"
                new_album = {
                    "id": album_id,
                    "category": category,
                    "title": title,
                    "image": image,
                    "date": dt.date.today().isoformat(),
                    "exif": exif or "日常记录",
                    "location": location,
                }
                life_obj.setdefault("albums", []).insert(0, new_album)
                save_pages_sections(life_obj, friends_obj, about_obj)
                self.send_json({"ok": True, "album": new_album})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/delete-album":
            try:
                data = self.read_json_body()
                target_id = str(data.get("id") or "").strip()
                if not target_id:
                    self.send_json({"ok": False, "error": "缺少相册照片 ID"}, 400)
                    return
                life_obj, friends_obj, about_obj = load_pages_sections()
                albums = life_obj.get("albums", [])
                kept = [a for a in albums if str(a.get("id")) != target_id]
                if len(kept) == len(albums):
                    self.send_json({"ok": False, "error": "未找到对应相册记录"}, 404)
                    return
                life_obj["albums"] = kept
                save_pages_sections(life_obj, friends_obj, about_obj)
                self.send_json({"ok": True})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/add-friend":
            try:
                data = self.read_json_body()
                name = str(data.get("name") or "").strip()
                url = str(data.get("url") or "").strip()
                desc = str(data.get("desc") or "").strip() or "认真记录技术与生活的独立小站。"
                tag = str(data.get("tag") or "独立博客").strip().lstrip("#") or "独立博客"
                avatar_url = str(data.get("avatarUrl") or "").strip()

                if not name or not url:
                    self.send_json({"ok": False, "error": "友站名称与网址不能为空"}, 400)
                    return
                if not re.match(r"^https?://", url, flags=re.IGNORECASE):
                    url = "https://" + url

                life_obj, friends_obj, about_obj = load_pages_sections()
                f_list = friends_obj.setdefault("list", [])
                friend_id = f"f-{dt.datetime.now().strftime('%Y%m%d%H%M%S')}"
                bg = FRIEND_GRADIENTS[len(f_list) % len(FRIEND_GRADIENTS)]
                clean_initial = name[0].upper() if name else "友"

                new_friend = {
                    "id": friend_id,
                    "name": name,
                    "desc": desc,
                    "url": url,
                    "tag": tag,
                    "avatarUrl": avatar_url,
                    "bg": bg,
                    "initial": clean_initial,
                }
                f_list.append(new_friend)
                save_pages_sections(life_obj, friends_obj, about_obj)
                self.send_json({"ok": True, "friend": new_friend})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/delete-friend":
            try:
                data = self.read_json_body()
                target_id = str(data.get("id") or "").strip()
                target_url = str(data.get("url") or "").strip()
                if not target_id and not target_url:
                    self.send_json({"ok": False, "error": "缺少友链标识"}, 400)
                    return
                life_obj, friends_obj, about_obj = load_pages_sections()
                f_list = friends_obj.get("list", [])
                kept = [
                    f
                    for f in f_list
                    if not (
                        (target_id and str(f.get("id")) == target_id)
                        or (not target_id and target_url and str(f.get("url")) == target_url)
                    )
                ]
                if len(kept) == len(f_list):
                    self.send_json({"ok": False, "error": "未找到对应友链"}, 404)
                    return
                friends_obj["list"] = kept
                save_pages_sections(life_obj, friends_obj, about_obj)
                self.send_json({"ok": True})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/upload-image":
            try:
                data = self.read_json_body()
                orig_name = Path(str(data.get("filename") or "image.png")).name
                ext = Path(orig_name).suffix.lower() or ".png"
                if ext not in ALLOWED_IMG_EXTS:
                    self.send_json({"ok": False, "error": f"不支持的图片格式: {ext}"}, 400)
                    return

                b64 = str(data.get("base64Data") or "")
                if "," in b64:
                    b64 = b64.split(",", 1)[1]
                raw_bytes = base64.b64decode(b64)

                UPLOAD_IMG_DIR.mkdir(parents=True, exist_ok=True)
                stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", Path(orig_name).stem).strip("-") or "img"
                stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
                final_name = f"{stamp}-{stem}{ext}"
                out_path = UPLOAD_IMG_DIR / final_name
                out_path.write_bytes(raw_bytes)

                rel_url = f"./assets/images/uploads/{final_name}"
                self.send_json({"ok": True, "url": rel_url, "filename": final_name})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/upload-audio":
            try:
                data = self.read_json_body()
                orig_name = Path(str(data.get("filename") or "track.mp3")).name
                ext = Path(orig_name).suffix.lower() or ".mp3"
                if ext not in ALLOWED_AUDIO_EXTS:
                    self.send_json({"ok": False, "error": f"不支持的音频格式: {ext}"}, 400)
                    return

                b64 = str(data.get("base64Data") or "")
                if "," in b64:
                    b64 = b64.split(",", 1)[1]
                raw_bytes = base64.b64decode(b64)

                UPLOAD_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
                stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", Path(orig_name).stem).strip("-") or "track"
                stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
                final_name = f"{stamp}-{stem}{ext}"
                out_path = UPLOAD_AUDIO_DIR / final_name
                out_path.write_bytes(raw_bytes)

                title = str(data.get("title") or Path(orig_name).stem).strip()
                artist = str(data.get("artist") or "本地歌单").strip()
                rel_url = f"./assets/audio/{final_name}"

                items = read_playlist_items()
                items.append(
                    {
                        "id": f"audio-{stamp}",
                        "title": title,
                        "artist": artist,
                        "mode": "file",
                        "url": rel_url,
                    }
                )
                write_playlist_items(items)
                self.send_json({"ok": True, "url": rel_url, "playlist": items})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/remove-audio":
            try:
                data = self.read_json_body()
                track_id = str(data.get("id") or "").strip()
                items = read_playlist_items()
                kept = []
                for it in items:
                    if it.get("id") == track_id and it.get("url"):
                        audio_rel = str(it["url"]).lstrip("./")
                        audio_file = (ROOT_DIR / audio_rel).resolve()
                        if audio_file.exists() and audio_file.parent == UPLOAD_AUDIO_DIR.resolve():
                            TRASH_DIR.mkdir(parents=True, exist_ok=True)
                            shutil.move(str(audio_file), str(TRASH_DIR / audio_file.name))
                    else:
                        kept.append(it)
                write_playlist_items(kept)
                self.send_json({"ok": True, "playlist": kept})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/update-site-profile":
            try:
                data = self.read_json_body()
                cfg_file = ROOT_DIR / "js" / "config.js"
                src = cfg_file.read_text(encoding="utf-8")

                def replace_js_field(text: str, field_key: str, new_val: str) -> str:
                    safe_json = json.dumps(new_val, ensure_ascii=False)
                    pattern = rf"({re.escape(field_key)}\s*:\s*)\"(?:[^\"\\]|\\.)*\""
                    return re.sub(pattern, lambda m: m.group(1) + safe_json, text, count=1)

                if "siteTitle" in data and str(data["siteTitle"]).strip():
                    src = replace_js_field(src, "title", str(data["siteTitle"]).strip())
                if "intro" in data:
                    src = replace_js_field(src, "intro", str(data["intro"]).strip())
                if "typewriterSubtitle" in data:
                    src = replace_js_field(src, "typewriterSubtitle", str(data["typewriterSubtitle"]).strip())
                if "typewriterSubtitles" in data:
                    raw_subs = data["typewriterSubtitles"]
                    if isinstance(raw_subs, str):
                        subs_list = [s.strip() for s in raw_subs.splitlines() if s.strip()]
                    elif isinstance(raw_subs, list):
                        subs_list = [str(s).strip() for s in raw_subs if str(s).strip()]
                    else:
                        subs_list = []
                    if subs_list:
                        subs_json = json.dumps(subs_list, ensure_ascii=False, indent=6).replace("\n]", "\n    ]")
                        src = re.sub(
                            r"(typewriterSubtitles\s*:\s*)\[[\s\S]*?\]",
                            lambda m: m.group(1) + subs_json,
                            src,
                            count=1,
                        )
                if "authorName" in data and str(data["authorName"]).strip():
                    src = replace_js_field(src, "name", str(data["authorName"]).strip())
                if "role" in data:
                    src = replace_js_field(src, "role", str(data["role"]).strip())
                if "email" in data:
                    src = replace_js_field(src, "email", str(data["email"]).strip())
                if "bio" in data:
                    src = replace_js_field(src, "bio", str(data["bio"]).strip())
                if "noticeContent" in data:
                    src = replace_js_field(src, "content", str(data["noticeContent"]).strip())
                if "bilibiliUid" in data:
                    buid = re.sub(r"\D+", "", str(data["bilibiliUid"]))
                    src = replace_js_field(src, "uid", buid)
                    if buid:
                        src = replace_js_field(src, "appUrl", f"bilibili://space/{buid}")
                        src = replace_js_field(src, "webUrl", f"https://space.bilibili.com/{buid}")

                cfg_file.write_text(src, encoding="utf-8")
                self.send_json({"ok": True})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/update-giscus-config":
            try:
                data = self.read_json_body()
                repo = str(data.get("repo") or "03jsc/03jsc.github.io").strip()
                repo_id = str(data.get("repoId") or "").strip()
                category = str(data.get("category") or "Announcements").strip() or "Announcements"
                category_id = str(data.get("categoryId") or "").strip()
                enabled = bool(data.get("enabled", bool(repo and repo_id and category_id)))

                if enabled and (not repo or not repo_id or not category_id):
                    self.send_json(
                        {"ok": False, "error": "开启评论前需完整填写 repo、repoId 与 categoryId"},
                        400,
                    )
                    return

                cfg_file = ROOT_DIR / "js" / "config.js"
                src = cfg_file.read_text(encoding="utf-8")
                comments_block = (
                    "comments: {\n"
                    '      provider: "Giscus (GitHub Discussions)",\n'
                    f"      enabled: {'true' if enabled else 'false'},\n"
                    f"      repo: {json.dumps(repo, ensure_ascii=False)},\n"
                    f"      repoId: {json.dumps(repo_id, ensure_ascii=False)},\n"
                    f"      category: {json.dumps(category, ensure_ascii=False)},\n"
                    f"      categoryId: {json.dumps(category_id, ensure_ascii=False)},\n"
                    '      guestbookEnabled: true,\n'
                    '      guide: "在本地写作台点击「💬 评论系统配置」，输入仓库名即可自动拉取 repoId 与 categoryId 并一键开启 GitHub Discussions 评论（自动同步浅色/深色主题）。"\n'
                    "    }"
                )
                updated_src, n = re.subn(
                    r"comments\s*:\s*\{[\s\S]*?\}",
                    lambda _m: comments_block,
                    src,
                    count=1,
                )
                if n == 0:
                    self.send_json({"ok": False, "error": "未在 config.js 中定位到 comments 配置块"}, 500)
                    return
                cfg_file.write_text(updated_src, encoding="utf-8")
                self.send_json({"ok": True, "enabled": enabled})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/comments/add":
            try:
                data = self.read_json_body()
                thread_id = str(data.get("threadId") or "").strip()
                author = str(data.get("author") or "晴空访客").strip()[:32] or "晴空访客"
                website = str(data.get("website") or "").strip()[:200]
                content = str(data.get("content") or "").strip()[:1200]
                parent_id = str(data.get("parentId") or "").strip()
                reply_to = str(data.get("replyTo") or "").strip()[:32]

                if not thread_id or not content:
                    self.send_json({"ok": False, "error": "留言内容不能为空"}, 400)
                    return
                if website and not re.match(r"^https?://", website, flags=re.IGNORECASE):
                    website = "https://" + website

                store = load_comments_store()
                thread_list = store.setdefault(thread_id, [])
                now_str = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
                stamp = dt.datetime.now().strftime("%Y%m%d%H%M%S%f")[:18]
                is_owner = author in ("忆宸", "03jsc", "忆宸 (UP)")

                if parent_id:
                    target_parent = next(
                        (c for c in thread_list if str(c.get("id")) == parent_id),
                        None,
                    )
                    if target_parent is None:
                        self.send_json({"ok": False, "error": "未找到要回复的原评论"}, 404)
                        return
                    reply_obj = {
                        "id": f"rep-{stamp}",
                        "author": author,
                        "isOwner": is_owner,
                        "avatar": "./assets/images/github-avatar.jpg" if is_owner else "",
                        "website": website,
                        "replyTo": reply_to or str(target_parent.get("author") or ""),
                        "content": content,
                        "createdAt": now_str,
                        "likes": 0,
                    }
                    target_parent.setdefault("replies", []).append(reply_obj)
                    save_comments_store(store)
                    self.send_json({"ok": True, "item": reply_obj, "parentId": parent_id})
                else:
                    comment_obj = {
                        "id": f"cmt-{stamp}",
                        "author": author,
                        "isOwner": is_owner,
                        "avatar": "./assets/images/github-avatar.jpg" if is_owner else "",
                        "website": website,
                        "content": content,
                        "createdAt": now_str,
                        "likes": 0,
                        "replies": [],
                    }
                    thread_list.insert(0, comment_obj)
                    save_comments_store(store)
                    self.send_json({"ok": True, "item": comment_obj})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/comments/like":
            try:
                data = self.read_json_body()
                thread_id = str(data.get("threadId") or "").strip()
                comment_id = str(data.get("commentId") or "").strip()
                delta = 1 if int(data.get("delta") or 1) >= 0 else -1
                if not thread_id or not comment_id:
                    self.send_json({"ok": False, "error": "参数不完整"}, 400)
                    return

                store = load_comments_store()
                thread_list = store.get(thread_id, [])
                updated_likes = None
                for c in thread_list:
                    if str(c.get("id")) == comment_id:
                        c["likes"] = max(0, int(c.get("likes") or 0) + delta)
                        updated_likes = c["likes"]
                        break
                    for r in c.get("replies", []):
                        if str(r.get("id")) == comment_id:
                            r["likes"] = max(0, int(r.get("likes") or 0) + delta)
                            updated_likes = r["likes"]
                            break
                    if updated_likes is not None:
                        break

                if updated_likes is None:
                    self.send_json({"ok": False, "error": "未找到目标评论"}, 404)
                    return
                save_comments_store(store)
                self.send_json({"ok": True, "likes": updated_likes})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        if route == "/api/comments/delete":
            try:
                data = self.read_json_body()
                thread_id = str(data.get("threadId") or "").strip()
                comment_id = str(data.get("commentId") or "").strip()
                if not thread_id or not comment_id:
                    self.send_json({"ok": False, "error": "参数不完整"}, 400)
                    return

                store = load_comments_store()
                thread_list = store.get(thread_id, [])
                found = False
                kept_top = []
                for c in thread_list:
                    if str(c.get("id")) == comment_id:
                        found = True
                        continue
                    replies = c.get("replies", [])
                    new_replies = [r for r in replies if str(r.get("id")) != comment_id]
                    if len(new_replies) != len(replies):
                        found = True
                        c["replies"] = new_replies
                    kept_top.append(c)

                if not found:
                    self.send_json({"ok": False, "error": "未找到要删除的评论"}, 404)
                    return
                store[thread_id] = kept_top
                save_comments_store(store)
                self.send_json({"ok": True})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        self.send_json({"ok": False, "error": "未知接口路径"}, 404)


class ReusableThreadingHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = False


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="晴空手记本地创作与静态预览服务")
    parser.add_argument("--port", type=int, default=4173, help="监听端口 (默认 4173)")
    parser.add_argument("--host", default="127.0.0.1", help="绑定地址 (默认仅本机 127.0.0.1)")
    args = parser.parse_args()

    build_all()
    server = ReusableThreadingHTTPServer((args.host, args.port), QingkongDevHandler)
    threading.Thread(target=sync_bilibili_avatar, daemon=True).start()
    print(f"[Qingkong Studio] 本地创作服务已启动: http://{args.host}:{args.port}/#/", flush=True)
    print("   支持在「✍️ 写作台 (#/studio)」直接读取、保存发布文章，以及在「生活 (#/life)」直接发布说说！")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止。")


if __name__ == "__main__":
    main()
