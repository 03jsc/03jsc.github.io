---
slug: zero-build-es-modules-blog-architecture
title: 不捆绑重型构建链：用原生 ES Modules 与集中配置搭建可维护静态博客
category: 技术实践
tags: [架构设计, JavaScript, GitHub Pages, ES Modules]
date: 2026-11-26
updated: 2026-11-28
featured: false
cover: ./assets/images/cover-night-code.svg
summary: 两年没更新博客，回来发现 Node 版本不兼容、几十个依赖报警构建失败——这是无数静态博客断更的真实原因。试试回归原生 ES Modules 与单点配置文件的轻量化方案。
---

许多朋友一定经历过这样的场景：周末忽然兴起想写一篇随笔，打开尘封半年的博客仓库运行构建命令，结果迎面撞上满屏的依赖过期报错与构建器插件冲突。折腾完环境，原本想写字的心情也消磨殆尽了。

因此，这套站点采用了**「零构建依赖也可直接运行、日常写作有单文件 Python 脚本辅助生成」**的原生 ES Modules 分层结构。

## 一、单点配置驱动全站品牌与导航 {#sec-central-config}

我们将站点标题、个人简介、社交入口、分类字典、每页文章数乃至音乐盒默认折叠状态全部收拢在 `js/config.js` 中。任何组件都不硬编码站点名字，只需修改一处即可全局生效：

```javascript js/config.js
export const SITE_CONFIG = {
  brand: {
    title: "忆宸手记",
    typewriterSubtitle: "记录代码、学习与生活里的微小发现。",
    heroBannerImage: "./assets/images/hero-coastal-sky.jpg"
  },
  appearance: {
    defaultTheme: "auto",
    postsPerPage: 5,
    enableParticlesByDefault: true
  }
};
```

## 二、路由切换淡入与阅读位置记忆 {#sec-scroll-restoration}

使用 Hash 路由（如 `#/posts`、`#/post/slug`）在 GitHub Pages 纯静态托管环境下有一个天然优势：无论用户在哪个子页面刷新，都不会触发服务端 404，同时还能保持左下角轻音乐播放不断流。

为了让体验与原生多页同样自然，我们在每次路由跳转前以当前路由键记录 `window.scrollY`；当监听到浏览器后退/前进操作时，自动还原当时的滚动高度：

```javascript scroll-memory.js
const scrollMemory = new Map();

function saveCurrentScroll(routeKey) {
  scrollMemory.set(routeKey, window.scrollY);
}

function restoreScrollAfterRender(routeKey, isPopNavigation) {
  if (isPopNavigation && scrollMemory.has(routeKey)) {
    requestAnimationFrame(() => window.scrollTo({ top: scrollMemory.get(routeKey), behavior: "instant" }));
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}
```

## 三、五年后依然能一键跑起来的确定感 {#sec-longevity}

> [!NOTE]
> 不把生命力寄托在易碎的黑盒插件上，依靠浏览器原生支持的 CSS 变量、ES Modules 与干净的标准 Markdown 文件，五年后换一台新电脑，依然只需三秒就能继续写作。
