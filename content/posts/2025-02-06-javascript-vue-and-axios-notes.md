---
title: 前端搭建手记（二）：JavaScript DOM 交互、Vue 常用指令与 Axios 异步请求
slug: javascript-vue-and-axios-notes
date: 2025-02-06
updated: 2025-02-10
category: 技术实践
tags: [JavaScript, Vue, Axios, 前端开发]
cover: ./assets/images/cover-sunset-town.jpg
featured: false
summary: 从原生 JS 事件监听过渡到 Vue 数据驱动视图：梳理常用指令对比（v-if 与 v-show、v-bind、v-for、v-model）及 Axios 接口调用模式。
---

> [!NOTE] 系列导读 · 前端搭建与数据可视化手记（2 / 3）
> 上一篇：[《前端搭建手记（一）：HTML 语义化结构与 CSS 盒模型、Flex 及定位体系》](#/post/html-css-layout-essentials) · 下一篇：[《数据查询与图表呈现：SQL 常用语法、ECharts 配置项与 Pyecharts 折线图实战》](#/post/sql-and-chart-visualization)。

在写完静态 HTML/CSS 页面后，下一步就是让界面“活起来”。回顾从原生 JavaScript 操作 DOM 到初学 Vue 与 Axios 的过程，最深刻的转变是从**“手动查找节点改内容”**进化到**“只维护状态数据，让框架自动同步视图”**。

## 一、JavaScript 核心语法与事件交互要点 {#js-dom-events}

日常业务脚本里最常打交道的是数组高阶方法、对象解构与事件委托：

- **声明习惯**：优先使用块级作用域的 `const`（引用不变）与 `let`（需重新赋值），告别存在变量提升隐患的 `var`；判等统一使用严格相等 `===` 避免隐式类型转换陷阱。
- **数组变换三剑客**：`.map()` 做一对一映射转换、`.filter()` 按布尔条件筛选子集、`.slice()` / `.splice(index, count)` 做截取或原地增删。
- **DOM 获取与监听**：通过 `document.querySelector()` 定位元素，配合 `addEventListener('click', handler)` 绑定回调，定时器则分清周期执行的 `setInterval` 与单次延迟的 `setTimeout`（离开组件时记得清理句柄）。

## 二、Vue 响应式入门与高频指令速查 {#vue-directives}

Vue 通过响应式数据绑定省去了繁琐的 `innerHTML` 拼接。下面将初学时记下的 8 个核心指令整理为一个完整的待办清单小组件，所有语法一目了然：

```html vue_todo_demo.html
<div id="app">
  <h3>{{ title }}（共 {{ todos.length }} 项）</h3>

  <!-- v-model 双向绑定表单输入；@keyup.enter 为 v-on:keyup.enter 简写 -->
  <input
    type="text"
    v-model.trim="draft"
    @keyup.enter="addItem"
    placeholder="输入学习任务后按回车添加…"
  />
  <button @click="addItem">添加</button>

  <!-- v-if 在条件为假时直接销毁节点；v-show 仅切换 display: none -->
  <p v-if="todos.length === 0">今天还没有待办事项，去散个步吧 ☀️</p>

  <ul v-show="todos.length > 0">
    <!-- v-for 渲染列表时务必绑定唯一 :key（v-bind:key 简写） -->
    <li v-for="(item, idx) in todos" :key="item.id">
      <span>{{ idx + 1 }}. {{ item.text }}</span>
      <button @click="removeItem(idx)">移除</button>
    </li>
  </ul>
</div>

<script>
  const app = new Vue({
    el: "#app",
    data: {
      title: "忆宸的今日学习清单",
      draft: "",
      todos: [
        { id: 1, text: "推导逻辑回归交叉熵梯度" },
        { id: 2, text: "整理 Vue 指令对比笔记" }
      ]
    },
    methods: {
      addItem() {
        if (!this.draft) return;
        this.todos.push({ id: Date.now(), text: this.draft });
        this.draft = "";
      },
      removeItem(index) {
        this.todos.splice(index, 1);
      }
    }
  });
</script>
```

| 指令（含简写） | 核心职责 | 实践选型提示 |
| :--- | :--- | :--- |
| `v-text` / `{{ }}` | 渲染纯文本内容 | 插值表达式 `{{ }}` 支持局部拼接，最常用 |
| `v-html` | 解析并渲染 HTML 片段 | **仅用于可信内容**，切勿直接渲染未过滤的用户输入以防 XSS |
| `v-on`（`@`） | 绑定点击、键盘等事件监听 | 支持 `.prevent`、`.stop`、`.enter` 等事件修饰符 |
| `v-show` vs `v-if` | 控制元素显隐 | **频繁切换用 `v-show`**（省重绘开销）；首屏条件少变用 `v-if` |
| `v-bind`（`:`） | 动态绑定 `src`、`class`、`style` 等属性 | `:class="{ active: isCurrent }"` 切换激活态最优雅 |
| `v-model` | 表单控件与数据的双向同步 | 可搭配 `.trim`（去首尾空格）、`.number`（转数值）修饰符 |

## 三、Axios 异步网络请求与 Promise 处理 {#axios-http}

前后端分离项目中，前端通过 `axios`（基于 Promise 封装的 HTTP 客户端）向后端接口请求 JSON 数据。配合 `async / await` 语法糖可以让异步逻辑像同步代码一样清晰易读：

```javascript api_client.js
// GET 查询参数通过 params 传递；POST 请求体直接传对象即可自动序列化为 JSON
async function fetchArticlesByCategory(categoryName) {
  try {
    const response = await axios.get("/api/articles", {
      params: { category: categoryName, limit: 10 }
    });
    // Axios 将服务端实际返回的 JSON 挂载在 response.data 下
    return response.data;
  } catch (error) {
    console.error("请求文章列表失败：", error.message);
    return [];
  }
}
```
