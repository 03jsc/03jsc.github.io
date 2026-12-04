---
slug: web-animation-reduced-motion-practice
title: 前端微交互的边界：从 IntersectionObserver 到 prefers-reduced-motion 无障碍实践
category: 技术实践
tags: [动效设计, 前端性能, 无障碍, Web API]
date: 2026-11-04
updated: 2026-11-06
featured: false
cover: ./assets/images/cover-study-desk.jpg
summary: 好的博客动效应当像推开一扇顺滑的木窗：有恰到好处的阻尼反馈，却从不喧宾夺主。本文分享卡片微悬停、单次滚动浮现与减少动态效果的工程实现。
---

在做前端视觉时，很容易陷入两个极端：要么完全静态显得生硬，要么每个元素都在上下浮动、缩放弹跳。经过反复调试，我把个人博客的动效收敛为三条准则：

- **只动合成层属性**：仅对 `transform` 与 `opacity` 做过渡，严禁过渡 `height`、`margin` 或 `top` 引发重排（Reflow）。
- **滚动入场只播一次**：卡片进入视口完成 `12px` 上浮淡入后立即调用 `observer.unobserve(el)`，往回翻看文章时不再反复闪烁。
- **渐进增强兜底**：默认 CSS 保证元素 `opacity: 1` 可见；仅当脚本确认环境就绪且未开启减动效时，才挂载入场过渡类。

## 一、全站微交互时长与缓动规范 {#sec-timing-table}

| 交互场景 | 位移 / 缩放幅度 | 过渡时长 | 缓动曲线 | 减动效模式行为 |
| :--- | :--- | :--- | :--- | :--- |
| 首屏标题组入场 | `translateY(14px -> 0)` | `700ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | 直接静态呈现，无位移等待 |
| 文章卡片悬停 | 卡片 `-4px`，封面 `scale(1.04)` | `280ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | 仅保留边框高亮色变化 |
| 列表滚动渐显 | `translateY(12px -> 0)`（单次） | `480ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | 跳过观察器，立即完全可见 |

## 二、同时兼顾系统偏好与用户手动开关 {#sec-reduced-motion-code}

除了通过媒体查询监听系统级的 `(prefers-reduced-motion: reduce)`，我们还在粒子控制器中联动了该信号，一旦检测到减动效需求便立即停止 `requestAnimationFrame` 循环，节省笔记本续航：

```javascript motion-guard.js
const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

export function shouldReduceMotion() {
  return motionMedia.matches || document.documentElement.dataset.reducedMotion === "true";
}
```
