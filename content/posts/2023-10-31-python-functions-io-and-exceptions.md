---
title: Python 入门札记（三）：函数多参数进阶、文件读写模式与异常捕获
slug: python-functions-io-and-exceptions
date: 2023-10-31
updated: 2023-11-02
category: 学习笔记
tags: [Python, 函数进阶, 文件操作, 异常处理]
cover: ./assets/images/cover-coastal-train.jpg
featured: false
summary: 总结 Python 多返回值解包、*args/**kwargs 不定长参数与 lambda 匿名函数，配合 r/w/a 三种文件流与异常捕获闭环。
---

> [!NOTE] 系列导读 · Python 编程入门札记（3 / 3）
> 上一篇：[《Python 入门札记（二）：六大数据容器特性、序列切片与横向对比》](#/post/python-data-containers-guide)。本篇收尾 Python 基础语法，后续科学计算可继续阅读：[《科学计算与实验环境基石：Jupyter、Markdown 与 NumPy / Tensor 矢量化》](#/post/numpy-tensor-and-jupyter-workflow)。

在掌握基本容器后，写出干净、可复用脚本的最后三块拼图是**灵活的函数签名**、**稳妥的文件流读写**与**防御式的异常捕获**。

## 一、函数多返回值与四类传参机制 {#function-parameters}

Python 函数可以同时用逗号返回多个值（底层实际上打包成了一个 `tuple` 元组），调用端直接按位置解包即可。在参数设计上，除了位置参数与缺省（默认）参数外，`*args` 与 `**kwargs` 在后续阅读 PyTorch 源码时随处可见：

```python func_advanced.py
def summarize_scores(course, *scores, bonus=0, **meta):
    """
    course : 必填位置参数
    *scores: 位置不定长参数，打包为 tuple 元组
    bonus  : 带默认值的关键字参数（默认值参数需放在普通位置参数之后）
    **meta : 关键字不定长参数，打包为 dict 字典
    """
    if not scores:
        return 0.0, 0
    avg = sum(scores) / len(scores) + bonus
    return round(avg, 2), len(scores), meta

mean_val, count, info = summarize_scores(
    "机器学习", 86, 91, 94, bonus=1.5, semester="2026-Spring"
)
print(mean_val, count, info)  # 91.83 3 {'semester': '2026-Spring'}
```

当需要把一个简单计算逻辑作为回调传给高阶函数（例如列表按指定字段排序）时，可以用一行 `lambda 参数: 表达式` 代替完整 `def`：

```python lambda_sort.py
records = [("小王", 88), ("小李", 95), ("小张", 91)]
# 将匿名函数作为排序 key，按成绩降序排列
records.sort(key=lambda item: item[1], reverse=True)
```

## 二、文件读写的三种核心模式（r / w / a） {#file-io-modes}

做实验日志记录或读取本地文本数据集时，`open(path, mode, encoding="utf-8")` 的三种基础模式边界非常清晰：

| 打开模式 | 文件不存在时 | 文件已存在时 | 常用读写方法 |
| :--- | :--- | :--- | :--- |
| **`"r"` 只读** | 抛出 `FileNotFoundError` | 从文件开头读取 | `.read()`、`.readlines()`、`for line in f` |
| **`"w"` 覆盖写** | 自动新建文件 | **清空原有内容**重新写入 | `.write(str)`、`.flush()` |
| **`"a"` 追加写** | 自动新建文件 | 保留原内容，**在文件末尾追加** | `.write(str)` |

实战中强烈建议统一使用 `with open(...) as f:` 上下文管理器——退出缩进块时 Python 会自动执行 `flush()` 与 `close()`，哪怕中途报错也不会造成文件句柄泄漏：

```python file_context.py
# 逐行读取并追加运行日志
with open("train_log.txt", mode="a", encoding="utf-8") as log_file:
    log_file.write("epoch=10, loss=0.0412\n")

with open("train_log.txt", mode="r", encoding="utf-8") as log_file:
    for line in log_file:
        print(line.strip())  # strip() 去掉行尾自带的换行符
```

## 三、异常捕获完整闭环：try - except - else - finally {#exception-handling}

与其让脚本在遇到脏数据或缺失路径时直接崩溃退出，不如显式捕获预期内的特定异常类型（避免笼统裸写 `except:` 吞掉真正的逻辑 Bug）：

```python try_except_demo.py
def load_config_number(filepath: str) -> int:
    f = None
    try:
        f = open(filepath, "r", encoding="utf-8")
        value = int(f.read().strip())
    except FileNotFoundError:
        print(f"[提示] 未找到配置文件 {filepath}，启用默认参数 64")
        return 64
    except ValueError as err:
        print(f"[警告] 配置内容无法解析为整数：{err}")
        return 64
    else:
        # 仅当 try 块未触发任何异常时执行
        return value
    finally:
        # 无论是否发生异常都会执行，常用于兜底释放资源
        if f is not None:
            f.close()
```
