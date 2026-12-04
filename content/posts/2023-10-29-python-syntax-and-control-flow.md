---
title: Python 入门札记（一）：基础类型、字符串格式化与分支循环控制
slug: python-syntax-and-control-flow
date: 2023-10-29
updated: 2023-10-31
category: 学习笔记
tags: [Python, 编程基础, 控制流]
cover: ./assets/images/cover-study-desk.jpg
featured: false
summary: 从 C/C++ 转向 Python 时的第一份课堂手记：梳理动态变量绑定、引号转义与字符串格式化，以及布尔比较与循环跳出控制。
---

> [!NOTE] 系列导读 · Python 编程入门札记（1 / 3）
> 本篇整理自大二初学 Python 时的第 1～2 章课堂笔记。下一篇：[《Python 入门札记（二）：六大数据容器特性、序列切片与横向对比》](#/post/python-data-containers-guide)。

刚从 C/C++ 转过来写 Python 时，最直观的感受是**声明与赋值的合一**——不再需要提前写 `int` 或 `double` 声明类型，解释器会在赋值的瞬间自动推导字面量类型，代码一下子轻快了不少。

## 一、输出控制、动态类型与类型转换 {#io-and-types}

日常调试最常用的是 `print()`。默认情况下每次调用都会在末尾补一个换行符 `\n`；如果希望连续多次输出拼接在同一行，只需显式指定 `end` 参数：

```python basic_io.py
# 默认自动换行；传入 end=' ' 可让下一行输出接在后面
print("Hello", end=" ")
print("Yichen!")  # 输出：Hello Yichen!

# 动态类型绑定与 type() 检查
num = 1           # int
score = 95.5      # float
author = "JSC"    # str
passed = True     # bool

print(type(score))        # <class 'float'>
print(int(11.34), float(7), str(2023))  # 显式类型转换：11 7.0 '2023'
```

需要注意，`type()` 查看的是对象本身的类型；而在做数值与字符串拼接前，若直接用 `+` 连接 `str` 与 `int` 会抛出 `TypeError`，因此更推荐使用格式化语法。

## 二、字符串定义、引号转义与三种格式化 {#string-formatting}

Python 支持单引号 `'...'`、双引号 `"..."` 与三引号 `"""..."""`（三引号不接收变量时常兼作多行块注释）。当字符串内部本身包含引号时，可以单双引号嵌套，或使用反斜杠 `\` 转义：

```python string_format.py
# 单双引号嵌套与反斜杠转义
quote_a = "'JSC'"
quote_b = "\"JSC\""

name = "忆宸"
year = 2023
gpa = 3.865

# 1. 占位符格式化（%s / %d / %m.nf 控制宽度与小数精度）
print("读者：%s，入学年份：%d，均分：%.2f" % (name, year, gpa))

# 2. f-string 快速插值（Python 3.6+ 最简洁的写法）
print(f"读者：{name}，年份：{year}，均分：{gpa:.2f}")
```

其中 `%m.nf`（或 f-string 中的 `:m.nf`）在处理实验指标打印时非常实用：例如 `%.2f` 会自动四舍五入保留两位小数。

## 三、布尔比较与条件分支（if-elif-else） {#branch-control}

Python 用缩进（通常为 4 个空格）代替花括号 `{}` 划分代码块。比较运算符（`==`、`!=`、`>`、`<`、`>=`、`<=`）与逻辑运算符（`and`、`or`、`not`）组合后直接返回 `bool` 值 `True` 或 `False`：

```python condition_demo.py
score = int(input("请输入课程成绩："))

if score >= 90:
    grade = "优秀"
elif score >= 75:
    grade = "良好"
elif score >= 60:
    grade = "及格"
else:
    grade = "待补考"

print(f"评定结果：{grade}")
```

## 四、while / for 循环与 break、continue {#loops}

两类循环各有分工：`while` 适合**结束条件依赖运行状态**的场景，`for ... in ...` 则适合遍历已知序列或配合 `range()` 按步长迭代。

| 语法结构 | 常见用法与左闭右开规则 | 适用场景 |
| :--- | :--- | :--- |
| `range(stop)` | 生成 `0` 到 `stop - 1` 的整数序列 | 固定次数循环 |
| `range(start, stop, step)` | 从 `start` 起按步长 `step` 递增，**不含 `stop`** | 指定区间或隔步遍历 |
| `continue` | 跳过**本轮**剩余语句，直接进入下一轮迭代 | 过滤特定异常值或偶数项 |
| `break` | 立即终止并跳出**当前所在层**的整轮循环 | 找到目标解后提前退出 |

```python loop_control.py
# 计算 1~20 内跳过 3 的倍数后的累加和，超过 60 时提前终止
total = 0
for x in range(1, 21):
    if x % 3 == 0:
        continue
    total += x
    if total > 60:
        print(f"在 x={x} 处超过阈值，当前累加和：{total}")
        break
```

> [!TIP] 初学易错备忘
> 在嵌套循环中，`break` 与 `continue` **只作用于紧邻它的最内层循环**，不会一次性跳出外层循环；若需跨层退出，可封装为函数直接 `return` 或配合布尔标志位处理。
