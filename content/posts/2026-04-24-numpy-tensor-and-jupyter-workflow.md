---
title: 科学计算与实验环境基石：Jupyter、Markdown 数学排版与 NumPy / Tensor 矢量化
slug: numpy-tensor-and-jupyter-workflow
date: 2026-04-24
updated: 2026-07-02
category: 技术实践
tags: [NumPy, PyTorch, Tensor, Jupyter]
cover: ./assets/images/cover-study-desk.jpg
featured: false
summary: 整理进入机器学习实验前的三项基本功：Jupyter 交互式调试习惯、NumPy 广播与矩阵运算，以及用向量化（Vectorization）替代显式 Python 循环。
---

> [!NOTE] 系列导读 · 机器学习与深度学习推导笔记（1 / 6）
> 本系列将原本散落在语雀中的 30 余篇机器学习、神经网络与 PyTorch 课堂笔记重新梳理为 6 篇连贯手记。下一篇：[《PyTorch 视觉数据流水线实战：Dataset 封装、Transforms 变换与 TensorBoard 监控》](#/post/pytorch-dataset-transforms-tensorboard)。

正式动手写机器学习实验之前，先把工具链和底层张量运算顺手了，后面调模型会少踩很多维度不匹配的坑。这篇笔记把 Jupyter 交互环境、NumPy 数组与 PyTorch `Tensor` 矢量化的高频要点整理在一起。

## 一、Jupyter Notebook 交互调试与 Markdown 公式笔记 {#jupyter-and-md}

相比每次从头跑一遍完整的 `.py` 脚本，Jupyter Notebook 以单元格（Cell）为单位保存中间变量状态，非常适合边观察张量维度边推导公式：

- **命令模式与编辑模式**：按 `Esc` 进入蓝色边框的命令模式（`A` 在上方插入单元格、`B` 在下方插入、`DD` 删除当前格、`M` 切换为 Markdown 文本格、`Y` 切回代码格）；按 `Enter` 进入绿色边框的代码编辑模式。
- **执行快捷键**：`Shift + Enter` 运行当前单元格并自动跳到下一格；`Ctrl + Enter` 原地运行不跳转，适合反复微调画图参数。
- 在 Markdown 单元格里随手用 `$w^\top x + b$` 记录行内符号、用 `$$ ... $$` 推导损失函数，代码和数学公式就能自然留在同一份实验记录本里。

## 二、NumPy 多维数组创建、变形与广播机制 {#numpy-essentials}

NumPy 的核心数据结构是同构多维数组 `ndarray`。创建与类型转换时最常用的几组接口如下：

```python numpy_basics.py
import numpy as np

# 1. 基础构造与显式指定 dtype
arr = np.array([1, 2, 3, 4], dtype=np.float32)
zeros = np.zeros((3, 4))                  # 3 行 4 列全 0 矩阵
ones = np.ones((2, 3), dtype=np.int64)    # 2 行 3 列全 1 矩阵

# 2. 等差序列 arange（左闭右开）与闭区间等分 linspace
seq = np.arange(0, 10, 2)                 # [0, 2, 4, 6, 8]
grid = np.linspace(0.0, 1.0, 5)           # [0. , 0.25, 0.5 , 0.75, 1. ]

# 3. 形状检查、类型转换与轴向聚合
mat = np.arange(12).reshape(3, 4)
print(mat.shape, mat.astype(np.float64).dtype)
print(mat.mean(axis=0))                   # 沿行方向压缩，求每一列的均值
```

在做矩阵运算时，务必区分**逐元素相乘**与**矩阵乘法**：

- `A * B`：要求两数组同形或满足**广播机制（Broadcasting）**，对应位置元素逐个相乘（Hadamard 积）。
- `A @ B`（等价于 `np.dot(A, B)`）：当输入为一维向量时计算内积 $\sum_i a_i b_i$；当输入为二维矩阵 $(m \times k)$ 与 $(k \times n)$ 时执行标准矩阵乘法，输出维度为 $(m \times n)$。

## 三、PyTorch Tensor 与为什么要坚持矢量化（Vectorization） {#tensor-vectorization}

PyTorch 中的 `torch.Tensor` 在接口设计上与 NumPy 高度对齐（支持 `.shape`、切片、广播与 `@` 矩阵乘，且可通过 `torch.from_numpy(ndarray)` 和 `tensor.numpy()` 零拷贝互转），但多了两项深度学习必需的核心能力：**GPU 显存加速（`.to("cuda")`）**与**自动求导计算图（`requires_grad=True`）**。

在写前向传播或损失函数时，最重要的一条工程习惯是**用矢量化矩阵运算替代显式 `for` 循环**。假设样本特征维度 $n = 10^5$，计算线性组合 $z = w^\top x + b$：

$$
z = \sum_{j=1}^{n} w_j x_j + b = w^\top x + b
$$

```python vectorization_speedup.py
import time
import torch

n = 1_000_000
w = torch.randn(n)
x = torch.randn(n)

# 方式一：Python 显式 for 循环逐项累加（解释器调度开销极大）
t0 = time.perf_counter()
z_loop = 0.0
for j in range(n):
    z_loop += w[j].item() * x[j].item()
t1 = time.perf_counter()

# 方式二：矢量化点积（底层直接调用并行 SIMD / BLAS 指令）
z_vec = torch.dot(w, x).item()
t2 = time.perf_counter()

print(f"显式循环耗时: {(t1 - t0)*1000:.2f} ms | 矢量化耗时: {(t2 - t1)*1000:.3f} ms")
```

哪怕只在 CPU 上运行，底层 C++/BLAS 并行指令带来的矢量化加速往往也能达到数百倍；放到批量样本矩阵 $X \in \mathbb{R}^{m \times n}$ 上，一行 `Z = X @ W + b` 就能同时算完整个 Mini-batch 的线性映射。
