---
slug: attention-mechanism-dimension-walkthrough
title: Transformer 自注意力机制手推笔记：缩放点积为什么一定要除以 √d_k？
category: 学习笔记
tags: [机器学习, Transformer, 数学推导, 深度学习]
date: 2026-11-19
updated: 2026-11-20
featured: false
cover: ./assets/images/cover-library-light.jpg
summary: 重读《Attention Is All You Need》时顺手把方差推导抄在了方格本上：当特征维度 d_k 变大时，不加缩放的点积如何把 Softmax 推向梯度消失的饱和区。
---

第一次读《Attention Is All You Need》原文第 3.2.1 节时，作者只用一句简短的脚注解释了为什么要把点积除以 `\sqrt d_k`。周末在图书馆重新手推了一遍概率分布假设，把完整过程整理在这里备忘。

## 一、缩放点积注意力公式回顾 {#sec-formula-review}

给定查询矩阵 `Q`、键矩阵 `K` 与值矩阵 `V`，缩放点积注意力（Scaled Dot-Product Attention）定义为：

$$
Attention(Q, K, V) = softmax( QK^T / \sqrt{d_k} ) V
| 式 1：引入缩放因子 1 / √d_k 后的标准自注意力表达
$$

## 二、从独立同分布假设看方差膨胀 {#sec-variance-proof}

假设向量 `q` 和 `k` 的各个分量相互独立，且均服从均值为 `0`、方差为 `1` 的标准分布：

- 期望：`E[q_i * k_i] = E[q_i] * E[k_i] = 0`
- 单项方差：`Var(q_i * k_i) = 1`

将 `d_k` 个独立分量求和得到内积 `s = q · k` 时，方差会随维度线性累加：

$$
Var( \Sigma_{i=1..d_k} q_i k_i ) = d_k \Rightarrow Var( (q \cdot k) / \sqrt{d_k} ) = 1
| 式 2：除以 √d_k 将内积的标准差重新拉回 1，避免极值垄断 Softmax 权重
$$

## 三、十行代码直观验证梯度差异 {#sec-numerical-verify}

假设单头维度 `d_k = 128`，如果不除以 `11.31`，内积张量中很容易出现相差 `20` 以上的极值，导致 `softmax` 输出接近硬独热分布，反向传播时的梯度趋近于零：

```python verify_attention_scale.py
import torch

torch.manual_seed(42)
d_k = 128
q = torch.randn(1, 8, d_k, requires_grad=True)
k = torch.randn(1, 8, d_k)

raw_scores = q @ k.transpose(-2, -1)          # 标准差约 11.2，极值差距悬殊
scaled_scores = raw_scores / (d_k ** 0.5)     # 标准差稳定在 1.0 左右，分布平滑
print("未缩放最大概率:", torch.softmax(raw_scores, dim=-1).max().item())
print("缩放后最大概率:", torch.softmax(scaled_scores, dim=-1).max().item())
```

> [!TIP]
> 数学公式里看似不起眼的一个常数分母，往往对应着深度网络训练初期数值稳定性的关键护栏。
