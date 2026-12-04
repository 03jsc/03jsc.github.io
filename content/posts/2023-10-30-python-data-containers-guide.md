---
title: Python 入门札记（二）：六大数据容器特性、序列切片与横向对比
slug: python-data-containers-guide
date: 2023-10-30
updated: 2023-10-31
category: 学习笔记
tags: [Python, 数据结构, 数据容器]
cover: ./assets/images/cover-library-light.jpg
featured: false
summary: 系统整理列表、元组、字符串、集合与字典的增删改查方法，提炼序列切片负步长规律与可变性/哈希去重对比表。
---

> [!NOTE] 系列导读 · Python 编程入门札记（2 / 3）
> 上一篇：[《Python 入门札记（一）：基础类型、字符串格式化与分支循环控制》](#/post/python-syntax-and-control-flow) · 下一篇：[《Python 入门札记（三）：函数多参数进阶、文件读写模式与异常捕获》](#/post/python-functions-io-and-exceptions)。

学完基本控制流后，Python 日常写脚本一半以上的时间都在和五类核心数据容器打交道：`list`（列表）、`tuple`（元组）、`str`（字符串）、`set`（集合）和 `dict`（字典）。把它们的**可变性、有序性与下标规则**放在一起对照，就不容易记混接口。

## 一、序列型容器：List、Tuple 与 Str {#sequence-containers}

列表、元组和字符串都支持**正负下标索引**（正向从 `0` 递增，反向从 `-1` 递减），因此统称为**序列（Sequence）**。核心差异在于可变性：

- **`list`（列表 · 可修改）**：最灵活的动态数组，支持 `.append(x)` 追加单个元素、`.extend(seq)` 批量拼接、`.insert(idx, x)` 指定位置插入，以及 `del list[idx]`、`.pop(idx)`、`.remove(val)` 删除元素。
- **`tuple`（元组 · 不可修改）**：一旦定义便不可增删或替换顶层引用，适合存放坐标、配置项或函数多返回值。单元素元组务必保留末尾逗号 `(x,)`，否则会被当成普通括号表达式。若元组内部嵌套了 `list`，该内部列表本身的元素仍可修改。
- **`str`（字符串 · 不可修改）**：调用 `.replace(old, new)`、`.strip()`（去除首尾空白或指定字符）和 `.split(sep)` 时，都不会改动原字符串，而是**返回一个全新的字符串或列表**。

### 序列切片语法：`seq[start:stop:step]`

切片遵循**左闭右开**原则（包含 `start`，不包含 `stop`），省略起始或结束位置时默认取到边界：

```python slice_examples.py
nums = [0, 1, 2, 3, 4, 5, 6]

print(nums[1:5])      # [1, 2, 3, 4]
print(nums[::2])      # [0, 2, 4, 6]（隔一个取一个）
print(nums[::-1])     # [6, 5, 4, 3, 2, 1, 0]（负步长快速逆序）
print(nums[5:1:-2])   # [5, 3]（从下标 5 向左截到下标 2）
```

## 二、非序列容器：Set 集合与 Dict 字典 {#set-and-dict}

当需求从“按位置存数据”变成“去重”或“按键值快速检索”时，`set` 和 `dict` 的平均时间复杂度可以达到 $O(1)$：

```python set_and_dict.py
# 1. set 集合：自动去重、无序、不支持下标索引（空集合必须写 set() 而非 {}）
tags_a = {"Python", "PyTorch", "NumPy", "Python"}
tags_b = {"PyTorch", "SQL"}

tags_a.add("Pandas")
print(tags_a - tags_b)   # 差集：tags_a 有而 tags_b 没有的元素
print(tags_a | tags_b)   # 并集：合并去重

# 2. dict 字典：Key 不可重复且必须可哈希，通过 Key 读写 Value
scores = {"小王": 88, "小李": 92, "小张": 85}
scores["小赵"] = 95       # 新增键值对
scores["小王"] = 90       # 覆盖更新已有 Key
removed = scores.pop("小张")

for name, val in scores.items():
    print(f"{name} -> {val}")
```

## 三、五大容器横向特性与通用聚合函数 {#container-comparison}

把几类容器放在同一张表里，选型标准一目了然：

| 容器类型 | 字面量示例 | 是否有序 / 支持下标 | 是否允许重复元素 | 是否可原地修改 | 典型用途 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`list` 列表** | `[1, 2, 3]` | 是（支持切片） | 允许 | **可修改** | 顺序收集、动态增删队列 |
| **`tuple` 元组** | `(1, 2, 3)` | 是（支持切片） | 允许 | 不可修改 | 只读配置、字典复合键、多返回值 |
| **`str` 字符串** | `"hello"` | 是（支持切片） | 允许字符重复 | 不可修改 | 文本清洗、路径与模板处理 |
| **`set` 集合** | `{1, 2, 3}` | 否（不支持下标） | **自动去重** | **可修改** | 样本去重、交并差集合运算 |
| **`dict` 字典** | `{"k": 1}` | 按插入保序，按键访问 | Key 唯一，Value 可重 | **可修改** | 键值映射、频次统计、JSON 结构 |

此外，Python 提供了一组跨容器通用的内置统计与排序工具（注意排序内置函数写作 `sorted(..., reverse=True)`，不论传入元组、集合还是字符串，排序后统一返回新 `list`）：

```python builtin_ops.py
data = (42, 15, 89, 7, 63)

print(len(data), max(data), min(data))      # 5 89 7
print(sorted(data))                         # 升序：[7, 15, 42, 63, 89]
print(sorted(data, reverse=True))           # 降序：[89, 63, 42, 15, 7]
```
