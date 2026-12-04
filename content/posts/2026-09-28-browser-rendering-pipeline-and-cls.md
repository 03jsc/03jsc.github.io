---
slug: browser-rendering-pipeline-and-cls
title: 浏览器渲染流水线重读笔记：为什么一张未声明尺寸的插画会毁掉阅读体验
category: 学习笔记
tags: [前端性能, 浏览器原理, Core Web Vitals, HTML]
date: 2026-09-28
updated: 2026-09-29
featured: false
cover: ./assets/images/cover-sky-cloud.svg
summary: 正读到关键段落，上方一张慢悠悠加载出来的配图突然把文字往下顶开三百像素——复盘累积布局偏移（CLS）的成因与现代响应式图片加载策略。
---

大家在手机上浏览技术文章时一定遇到过这种恼人的瞬间：眼睛刚刚看准某一行代码，文章上方的一张大图终于解码完成，瞬间把整篇正文往下挤开一大截。这种现象在 Web 性能指标里被称为**累积布局偏移（Cumulative Layout Shift, CLS）**。

## 一、CLS 是如何量化布局跳动的？ {#sec-cls-formula}

浏览器通过「影响比例（Impact Fraction）」与「距离比例（Distance Fraction）」的乘积来衡量单次非预期偏移分数：

$$
Layout\ Shift\ Score = Impact\ Fraction \times Distance\ Fraction < 0.1
| 式 1：Core Web Vitals 中布局稳定性的核心计算模型（小于 0.1 为优秀体验）
$$

## 二、三步消除博客图片引发的重排 {#sec-fix-patterns}

1. **显式预留宽高比**：为卡片封面容器声明固定比例或高度，配合 `object-fit: cover`，在图片字节尚未到达前就把版面坑位稳稳占住。
2. **非首屏图片按需延迟加载**：首屏背景图正常高优加载，而下方列表与正文插图统一加上 `loading="lazy"` 与 `decoding="async"`。
3. **装饰资源绝不阻塞主线程**：背景粒子画布在页面主体渲染完成后再温和启动，且进入阅读页立即静默。
