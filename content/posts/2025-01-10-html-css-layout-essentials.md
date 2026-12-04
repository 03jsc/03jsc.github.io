---
title: 前端搭建手记（一）：HTML 语义化结构与 CSS 盒模型、Flex 及定位体系
slug: html-css-layout-essentials
date: 2025-01-10
updated: 2025-01-15
category: 技术实践
tags: [HTML, CSS, 前端布局, Flex]
cover: ./assets/images/hero-coastal-sky.jpg
featured: false
summary: 提炼前端入门阶段最值得反复查阅的排版主干：表单与语义化标签、box-sizing 盒模型计算、Flex 弹性轴向对齐与四类定位规则。
---

> [!NOTE] 系列导读 · 前端搭建与数据可视化手记（1 / 3）
> 本篇提炼自 2025 年寒假自学 Web 前端时的 HTML/CSS 笔记，去除了冗长的标签字典罗列，只保留日常搭界面真正高频使用的布局核心。下一篇：[《前端搭建手记（二）：JavaScript DOM 交互、Vue 核心指令与 Axios 异步请求》](#/post/javascript-vue-and-axios-notes)。

初学 HTML 和 CSS 时很容易陷入“背几十个冷门标签和属性名”的泥潭。真正动手搭几个页面之后就会发现，决定页面骨架整洁与否的其实只有三件事：**语义化文档结构**、**盒模型尺寸计算**以及 **Flex 配合定位的流式编排**。

## 一、HTML 语义化骨架与表单交互要点 {#semantic-html}

相比满屏嵌套没有含义的 `<div>`，用 `<header>`、`<nav>`、`<main>`、`<article>`、`<aside>` 和 `<footer>` 划分区域，不仅代码层次一眼能看懂，对屏幕阅读器和搜索引擎也更友好。在表单控件中，有几个容易忽略的小细节：

- `<label for="input-id">` 与表单项的 `id` 绑定后，点击文字标签也能聚焦输入框或勾选复选框，能明显放大点击热区。
- 同一组单选框 `<input type="radio">` 必须共享相同的 `name` 属性才能实现互斥单选；而下拉列表 `<select>` 的默认选中项通过 `<option selected>` 指定。

## 二、CSS 选择器优先级与盒模型（Box Model） {#box-model}

当多条样式规则命中同一个元素时，层叠权重由低到高依次为：**通配符 `*` < 标签选择器 < 类选择器 `.class` / 伪类 `:hover` < ID 选择器 `#id` < 行内 `style`**。

在计算卡片宽高时，浏览器默认的 `content-box` 会把 `padding` 和 `border` 额外加在 `width` 外面，经常把并排容器撑换行。工程实践里几乎都会在全局重置中开启 `border-box`：

```css box_reset.css
*,
*::before,
*::after {
  box-sizing: border-box;
}

.card-box {
  /* 开启 border-box 后，320px 即包含内边距与边框在内的最终总宽度 */
  width: 320px;
  padding: 20px;
  border: 1px solid #d8e4f2;
  border-radius: 12px;
}
```

> [!TIP] 外边距合并与塌陷防范
> 上下相邻块级元素的垂直 `margin` 会取两者较大值而非简单相加；若子元素的 `margin-top` 意外带着父盒子一起下移（外边距塌陷），只需给父容器加上 `overflow: hidden`、1px 透明边框或直接改用 `padding` / Flex `gap` 即可根治。

## 三、Flex 弹性布局：一维排版的黄金工具 {#flexbox-guide}

过去用 `float` 浮动还要手动清除浮动（`clearfix`），如今导航栏、卡片组、垂直居中等绝大多数一维排版都可以直接交给 `display: flex`：

| 核心属性 | 作用对象 | 常用取值与效果说明 |
| :--- | :--- | :--- |
| `flex-direction` | 父容器 | `row`（默认水平主轴） / `column`（垂直主轴） |
| `justify-content` | 父容器（主轴） | `space-between`（两端贴边平分间距）、`center`（主轴居中） |
| `align-items` | 父容器（交叉轴） | `center`（垂直居中对齐）、`stretch`（等高拉伸） |
| `flex-wrap` + `gap` | 父容器 | `wrap` 允许自动折行；`gap: 16px` 直接控制行列间距，无需写首尾 margin |
| `flex: 1` | 子项 | 自动均分父容器剩余可用空间，配合 `min-width: 0` 防止长文本撑破容器 |

## 四、四类定位机制（Position）：“子绝父相”口诀 {#position-system}

当需要做固定顶栏、卡片右上角角标或全屏弹窗遮罩时，就要用到 `position` 属性：

1. **`relative`（相对定位）**：相对于元素**原本在文档流中的位置**偏移，且**继续保留原有占位**，最常用来给内部绝对定位的子元素充当参照框。
2. **`absolute`（绝对定位）**：脱离正常文档流（不再占位置），相对于**最近的非 `static` 定位祖先元素**偏移——这就是常说的 **“子绝父相”**（子元素 `absolute`，父容器 `relative`）。
3. **`fixed`（固定定位）**：脱离文档流，直接相对于**浏览器视口（Viewport）**固定，适合顶部导航栏、回到顶部按钮与音乐胶囊。
4. **`sticky`（黏性定位）**：滚动未越过阈值（如 `top: 84px`）前表现为常规流元素，跨过阈值后自动吸附固定在视口内，非常适合文章右侧跟随章节滚动的目录卡片。
