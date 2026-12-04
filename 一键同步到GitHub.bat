@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   忆宸手记 · 一键编译并同步推送至 GitHub (03jsc.github.io)
echo ========================================================

python scripts/build_blog.py
if errorlevel 1 (
  echo [错误] Markdown 编译失败，请检查提示信息。
  pause
  exit /b 1
)

git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo.
  echo [提示] 当前尚未绑定远程 GitHub 仓库地址。
  echo 请先在 GitHub 创建名为 03jsc.github.io 的公开仓库，随后将自动为你绑定：
  git remote add origin https://github.com/03jsc/03jsc.github.io.git
  echo 已自动绑定远程地址：https://github.com/03jsc/03jsc.github.io.git
)

git add -A
for /f "tokens=1-2 delims=." %%a in ("%date% %time%") do set NOW_STR=%%a
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "docs: update blog posts and notes (%date%)"
) else (
  echo [提示] 当前没有新的文件改动需要提交，准备检查远程推送状态...
)

echo.
echo 正在推送至 GitHub main 分支...
git push -u origin main
echo.
echo 完成！如果已开启 GitHub Pages (Source: GitHub Actions)，稍候片刻即可访问 https://03jsc.github.io/
pause
