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
import datetime as dt
import http.server
import json
import re
import shutil
import urllib.parse
from pathlib import Path
from typing import Any

from build_blog import POSTS_MD_DIR, ROOT_DIR, build_all, parse_frontmatter

TRASH_DIR = ROOT_DIR / "content" / ".trash"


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

    def end_headers(self) -> None:
        # 本地写作模式下禁用数据脚本缓存，确保每次保存编译后立即看到最新内容
        if self.path.startswith(("/js/data/", "/api/", "/feed.xml")):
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
        if length <= 0 or length > 5 * 1024 * 1024:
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

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        route = parsed.path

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

                pages_file = ROOT_DIR / "js" / "data" / "pages.js"
                src = pages_file.read_text(encoding="utf-8")
                now_str = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
                moment_id = f"m-{dt.datetime.now().strftime('%Y%m%d%H%M%S')}"

                img_lines = (
                    f'      image: {json.dumps(image, ensure_ascii=False)},\n'
                    f'      imageCaption: {json.dumps(text[:28], ensure_ascii=False)},\n'
                    if image
                    else ""
                )
                entry_js = (
                    "    {\n"
                    f"      id: {json.dumps(moment_id)},\n"
                    f"      time: {json.dumps(now_str)},\n"
                    f"      weather: {json.dumps(weather, ensure_ascii=False)},\n"
                    f"      text: {json.dumps(text, ensure_ascii=False)},\n"
                    f"{img_lines}"
                    "      likes: 1\n"
                    "    },\n"
                )

                marker = "moments: [\n"
                if marker not in src:
                    self.send_json({"ok": False, "error": "未定位到 moments 数组结构"}, 500)
                    return

                updated_src = src.replace(marker, marker + entry_js, 1)
                pages_file.write_text(updated_src, encoding="utf-8")
                self.send_json({"ok": True, "id": moment_id, "time": now_str})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, 500)
            return

        self.send_json({"ok": False, "error": "未知接口路径"}, 404)


def main() -> None:
    parser = argparse.ArgumentParser(description="晴空手记本地创作与静态预览服务")
    parser.add_argument("--port", type=int, default=4173, help="监听端口 (默认 4173)")
    parser.add_argument("--host", default="127.0.0.1", help="绑定地址 (默认仅本机 127.0.0.1)")
    args = parser.parse_args()

    build_all()
    server = http.server.ThreadingHTTPServer((args.host, args.port), QingkongDevHandler)
    print(f"✨ 晴空手记本地创作服务已启动: http://{args.host}:{args.port}/#/")
    print("   支持在「✍️ 写作台 (#/studio)」直接读取、保存发布文章，以及在「生活 (#/life)」直接发布说说！")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止。")


if __name__ == "__main__":
    main()
