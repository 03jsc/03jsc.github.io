"""Refresh the About page avatar from the public Bilibili account card."""

import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
from urllib.request import Request, urlopen

ROOT_DIR = Path(__file__).resolve().parents[1]
AVATAR_PATH = ROOT_DIR / "assets" / "images" / "bilibili-avatar.jpg"
MAX_AVATAR_BYTES = 512 * 1024
USER_AGENT = "YichenNotes/1.0"


def read_public_url(url: str, timeout: int) -> bytes:
    # Windows 自带 curl 使用系统证书，也适用于未配置证书包的 MSYS2 Python。
    if os.name == "nt" and "SystemRoot" in os.environ:
        curl = Path(os.environ["SystemRoot"]) / "System32" / "curl.exe"
        if curl.is_file():
            return subprocess.run(
                [
                    str(curl), "--fail", "--silent", "--show-error",
                    "--max-time", str(timeout), "--max-filesize", str(MAX_AVATAR_BYTES),
                    "--user-agent", USER_AGENT, url,
                ],
                capture_output=True,
                check=True,
                timeout=timeout + 2,
            ).stdout

    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=timeout) as response:
        return response.read(MAX_AVATAR_BYTES + 1)


def sync_bilibili_avatar() -> None:
    config = (ROOT_DIR / "js" / "config.js").read_text(encoding="utf-8")
    uid_match = re.search(r'bilibili:\s*\{\s*uid:\s*"(\d+)"', config)
    if not uid_match:
        print("[Bilibili] 未配置 UID，保留本地头像。")
        return
    uid = uid_match.group(1)

    try:
        payload = json.loads(read_public_url(
            f"https://api.bilibili.com/x/web-interface/card?mid={uid}",
            timeout=7,
        ))
        if payload.get("code") != 0:
            raise ValueError(f"资料接口返回 {payload.get('code')}")
        card = payload["data"]["card"]
        if str(card.get("mid")) != uid:
            raise ValueError("资料接口返回的 UID 不匹配")

        face = urlsplit(card["face"])
        if (
            face.scheme not in {"http", "https"}
            or not re.fullmatch(r"i\d+\.(?:hdslb\.com|biliimg\.com)", face.netloc)
            or not face.path.startswith("/bfs/face/")
        ):
            raise ValueError("头像地址不属于 B 站头像 CDN")
        image_url = urlunsplit(("https", face.netloc, f"{face.path}@160w_160h_1c.jpg", "", ""))
        image = read_public_url(image_url, timeout=9)
        if len(image) > MAX_AVATAR_BYTES or not image.startswith(b"\xff\xd8\xff") or not image.endswith(b"\xff\xd9"):
            raise ValueError("头像不是有效的 JPEG 图片")

        if AVATAR_PATH.exists() and AVATAR_PATH.read_bytes() == image:
            print("[Bilibili] 头像已是最新。")
            return

        with tempfile.NamedTemporaryFile(dir=AVATAR_PATH.parent, delete=False) as temp:
            temp_path = Path(temp.name)
            temp.write(image)
        try:
            temp_path.replace(AVATAR_PATH)
        finally:
            temp_path.unlink(missing_ok=True)
        print(f"[Bilibili] 已同步 UID {uid} 的头像。")
    except (OSError, ValueError, KeyError, TypeError, AttributeError, subprocess.SubprocessError) as error:
        print(f"[Bilibili] 本次无法同步头像，保留本地副本。{error}")


if __name__ == "__main__":
    sync_bilibili_avatar()
