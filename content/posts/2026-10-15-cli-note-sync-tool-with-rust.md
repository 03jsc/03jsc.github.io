---
slug: cli-note-sync-tool-with-rust
title: 周末造轮子：用 Rust 写一个本地 Markdown 双链与图片体积巡检小工具
category: 技术实践
tags: [Rust, 命令行工具, Markdown, 效率工具]
date: 2026-10-15
updated: 2026-10-16
featured: false
cover: ./assets/images/cover-night-code.svg
summary: 当博客与本地知识库积累到两百多篇笔记后，失效的相对路径插图和超过 2MB 的未压缩截图开始拖慢加载。花一个周日下午写了个毫秒级巡检 CLI。
---

写博客时间久了，最怕两件事：一是旧文章里的配图路径重构后悄悄 404 了自己却不知道；二是随手拖进仓库的一张高分屏 PNG 截图体积高达 `4.8MB`，直接让移动端读者的首屏加载卡顿好几秒。

## 一、工具需求拆解 {#sec-cli-goals}

- 递归扫描指定目录下所有 `.md` 源文件中的本地图片与内部文章链接引用。
- 校验目标文件是否存在，并标记体积超过 `600KB` 或缺少替代文本描述的资源。
- 输出清晰的终端诊断报告，并在 GitHub Actions 中支持非零退出码拦截。

```bash 终端运行示例
$ note-doctor check ./content --max-image-kb 600
✓ Scanned 214 markdown notes & 86 media files in 14.2ms
! [WARN] assets/raw/screenshot-retinal.png (1,842 KB > 600 KB) -> 建议转为 WebP/JPG
✓ All internal #/post/* links and image paths are valid!
```

## 二、不同实现方案扫描耗时小记 {#sec-perf-compare}

借着这个小项目顺手对比了原本的脚本与 Rust 多线程（`ignore` + `rayon`）在两百余篇文档规模下的冷启动表现：从约 `310ms` 缩短到了 `14ms`，放进 Git `pre-commit` 钩子里几乎毫无体感延迟。
