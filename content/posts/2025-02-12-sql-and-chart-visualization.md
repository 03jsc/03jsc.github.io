---
title: 数据查询与图表呈现：SQL 常用语法、ECharts 配置项与 Pyecharts 折线图实战
slug: sql-and-chart-visualization
date: 2025-02-12
updated: 2026-04-24
category: 技术实践
tags: [SQL, ECharts, Pyecharts, 数据可视化]
cover: ./assets/images/cover-night-code.svg
featured: false
summary: 串联从数据库提数到可视化画图的完整小闭环：整理 SQL 查询执行顺序与分组过滤，对比前端 ECharts 与 Python Pyecharts 折线图配置。
---

> [!NOTE] 系列导读 · 前端搭建与数据可视化手记（3 / 3）
> 上一篇：[《前端搭建手记（二）：JavaScript DOM 交互、Vue 常用指令与 Axios 异步请求》](#/post/javascript-vue-and-axios-notes)。

做课程小项目或整理实验结果时，经常要把同一套流程走通：**先用 SQL 从数据表里做聚合筛选，再把统计序列喂给 ECharts 或 Python 的 Pyecharts 生成趋势图**。把这两端最常用的模板记在一处，查起来非常顺手。

## 一、SQL 核心语法分类与 SELECT 执行顺序 {#sql-essentials}

SQL 语句通常按职责分为四类：**DDL**（数据定义：`CREATE` / `ALTER` / `DROP`）、**DML**（数据增删改：`INSERT` / `UPDATE` / `DELETE`）、**DQL**（数据查询：`SELECT`）以及 **DCL**（权限控制）。日常分析里写得最多的是 DQL 聚合查询：

```sql course_stats.sql
-- 统计各专业选修人数不少于 5 人的平均分，并按均分降序取前 10 名
SELECT
    major AS 专业名称,
    COUNT(*) AS 学生人数,
    ROUND(AVG(score), 2) AS 平均成绩
FROM student_scores
WHERE exam_year = 2025 AND score IS NOT NULL
GROUP BY major
HAVING COUNT(*) >= 5
ORDER BY 平均成绩 DESC
LIMIT 0, 10;
```

> [!IMPORTANT] 书写顺序 ≠ 引擎真实执行顺序
> 初学时最容易踩坑的是在 `WHERE` 里引用聚合函数或 `SELECT` 起的别名。实际上数据库引擎的执行先后顺序为：`FROM / JOIN` → `WHERE`（分组前行级过滤） → `GROUP BY` → `HAVING`（分组后聚合过滤） → `SELECT`（投影与别名生效） → `ORDER BY` → `LIMIT`。

多表关联查询时，若只需保留两表都匹配的记录用 `INNER JOIN ... ON ...`；若要保留左表全部对象（即便右表无对应记录也补 `NULL`），则使用 `LEFT JOIN`。

## 二、Web 端 ECharts 五步初始化与核心配置项 {#echarts-frontend}

在网页端集成 Apache ECharts 时，固定遵循**“准备具有显式宽高的容器 → `echarts.init(dom)` 初始化实例 → 编写 `option` 配置对象 → `myChart.setOption(option)` 渲染”**四步：

```javascript echarts_line.js
const chartDom = document.getElementById("trend-chart");
const myChart = echarts.init(chartDom);

const option = {
  title: { text: "模型训练验证集准确率变化", left: "center" },
  tooltip: { trigger: "axis" },
  legend: { data: ["Baseline", "正则化改进"], bottom: 0 },
  grid: { left: "4%", right: "4%", bottom: "12%", containLabel: true },
  xAxis: {
    type: "category",
    boundaryGap: false,
    data: ["Epoch 1", "Epoch 5", "Epoch 10", "Epoch 15", "Epoch 20"]
  },
  yAxis: { type: "value", min: 0.7, max: 1.0 },
  series: [
    { name: "Baseline", type: "line", smooth: true, data: [0.74, 0.83, 0.87, 0.88, 0.87] },
    { name: "正则化改进", type: "line", smooth: true, data: [0.73, 0.85, 0.91, 0.93, 0.94] }
  ]
};

myChart.setOption(option);
window.addEventListener("resize", () => myChart.resize());
```

## 三、Python 端 Pyecharts 链式生成交互式折线图 {#pyecharts-python}

如果数据已经在 Python 脚本里处理完毕、不想额外搭前端页面，直接用 `pyecharts` 就能通过链式调用导出一份带悬浮提示的独立交互式 `.html` 图表文件：

```python pyecharts_line.py
from pyecharts.charts import Line
from pyecharts import options as opts

line = (
    Line()
    .add_xaxis(["第一周", "第二周", "第三周", "第四周", "第五周"])
    .add_yaxis("训练损失 (Loss)", [0.82, 0.51, 0.33, 0.21, 0.15], is_smooth=True)
    .set_global_opts(
        title_opts=opts.TitleOpts(title="阶段训练收敛曲线", pos_left="center"),
        tooltip_opts=opts.TooltipOpts(trigger="axis"),
        yaxis_opts=opts.AxisOpts(is_scale=True),
    )
)

# 一键生成可在浏览器直接打开的交互网页图表
line.render("training_curve.html")
```
