---
slug: markdown-workflow-and-rss
title: 给静态博客装上轻量写作引擎：用百行脚本串联 Markdown、公式排版与 RSS 订阅
category: 技术实践
tags: [写作工作流, Python, Markdown, RSS, 静态博客]
date: 2026-12-04
updated: 2026-12-04
featured: true
cover: ./assets/images/hero-coastal-sky.jpg
summary: 真正适合长期写作的个人博客，不该让作者每次发文都去手写 HTML 标签或等待臃肿的打包器。记录本站零第三方依赖的 Markdown 编译与 Atom/RSS 自动化方案。
---

把界面打磨干净之后，决定一个个人博客能不能坚持写上三五年的关键，往往只剩下一件事：**从打开编辑器写下第一行字，到页面成功发布的摩擦力到底有多小。**

如果每次写笔记都要手动拼接 HTML 字符串，不出三篇就会产生畏难情绪；而如果引入几十兆复杂的构建插件链，隔半年重装电脑又容易陷入依赖版本地狱。于是我用 Python 标准库给「晴空手记」配了一个不到四百行的轻量编译脚本 `scripts/build_blog.py`。

## 一、一条命令新建草稿与自动统计字数 {#sec-cli-draft}

日常想记点东西时，只需要在终端运行一行命令，脚本就会在 `content/posts/` 目录下生成带当天日期与 YAML Frontmatter 的 `.md` 模板：

```bash 终端快速新建文章与编译
$ python scripts/build_blog.py new "周末阅读手记" --cat 学习笔记
✓ 已创建新文章草稿: content/posts/2026-12-04-note-130800.md

$ python scripts/build_blog.py
✓ 编译完成：共处理 10 篇 Markdown 文章 -> 已同步更新 js/data/posts.js、feed.xml、sitemap.xml
```

编译时会自动剔除代码块干扰，按「中文字数 + 英文词数」精确计算全文阅读时长，并自动同步生成标准 **RSS 2.0 订阅源（`feed.xml`）** 与搜索引擎站点地图（`sitemap.xml`）。

## 二、原生支持的富排版语法清单 {#sec-md-features}

为了兼顾「技术实践、学习笔记与生活记录」三类写作场景，解析器针对常用语法做了专门增强：

| Markdown 写法 | 渲染产物 | 交互与排版细节 |
| :--- | :--- | :--- |
| `## 标题 {#id}` | 多级锚点标题 | 自动同步右侧固定目录（TOC）与悬停章节链接复制 |
| ```` ```rust ```` | 窗口化代码卡片 | 内置轻量关键字/字符串着色、横向独立滚动与一键复制 |
| `$$ 公式 \| 图注 $$` | 独立数学公式块 | 支持上下标与希腊符号转换，无需担心外部公式 CDN 超时 |
| `> [!TIP]` | 语义化提示卡片 | 支持 NOTE / TIP / IMPORTANT / WARNING 四种视觉强调框 |
| `![描述](路径 "图注")` | 居中画框插图 | 自动挂载 `loading="lazy"` 与点击大图灯箱预览 |

> [!TIP]
> 本地预览时既可以直接运行静态服务器零构建浏览，也可以在推送到 GitHub 后由 `.github/workflows/deploy.yml` 自动执行脚本并发布到 GitHub Pages。

![海岸晴空步道插画](./assets/images/hero-coastal-sky.jpg "晴天海岸步道——愿每一次打开编辑器都像推门看见晴空一样轻松")
