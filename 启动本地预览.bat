@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   晴空手记 · 忆宸 (03jsc) 本地写作与预览启动器
echo ========================================================
echo [1/2] 正在编译 content/posts/*.md 文章并更新 feed.xml...
python scripts/build_blog.py
echo.
echo [2/2] 正在打开浏览器并启动本地预览服务 (http://127.0.0.1:4173)...
start "" "http://127.0.0.1:4173/#/"
python -m http.server 4173 --bind 127.0.0.1
