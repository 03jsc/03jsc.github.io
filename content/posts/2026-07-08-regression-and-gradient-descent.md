---
title: 监督学习推导（一）：线性回归、多项式拟合、逻辑回归与梯度下降优化
slug: regression-and-gradient-descent
date: 2026-07-08
updated: 2026-07-12
category: 学习笔记
tags: [机器学习, 线性回归, 逻辑回归, 梯度下降]
cover: ./assets/images/cover-library-light.jpg
featured: false
summary: 梳理监督学习两大基础任务（回归与二分类）的代价函数设计、为什么逻辑回归放弃均方误差改用交叉熵，以及特征缩放如何加速梯度下降收敛。
---

> [!NOTE] 系列导读 · 机器学习与深度学习推导笔记（3 / 6）
> 上一篇：[《PyTorch 视觉数据流水线实战：Dataset 封装、Transforms 变换与 TensorBoard 监控》](#/post/pytorch-dataset-transforms-tensorboard) · 下一篇：[《无监督学习与模型诊断：K-Means 聚类、PCA 降维、高斯异常检测与精确率/召回率》](#/post/unsupervised-learning-and-metrics)。

监督学习的本质是在给定“特征—真实标签”样本对 $\{(x^{(i)}, y^{(i)})\}_{i=1}^m$ 的前提下寻找映射函数。按输出类型划分，预测连续数值（如房价、温度）属于**回归模型**，预测离散类别（如肿瘤良恶性、猫狗识别）则属于**分类模型**。

## 一、线性回归与多项式特征扩展 {#linear-and-polynomial}

多元线性回归假设预测值 $\hat{y}$ 是输入特征向量 $x \in \mathbb{R}^n$ 的仿射组合：

$$
f_{w,b}(x) = w^\top x + b = \sum_{j=1}^{n} w_j x_j + b
$$

为了衡量整批样本上的预测偏差，引入**均方误差（MSE）代价函数**（系数 $\frac{1}{2m}$ 中的 $\frac{1}{2}$ 是为了求偏导时恰好消去平方项落下来的 $2$）：

$$
J(w, b) = \frac{1}{2m} \sum_{i=1}^{m} \left( f_{w,b}(x^{(i)}) - y^{(i)} \right)^2
$$

当数据分布呈现明显的曲线趋势（例如房屋面积增大到一定阶段后总价增速放缓）时，无需推翻线性模型框架，只需构造 $x^2, x^3$ 或 $\sqrt{x}$ 等高阶/非线性特征代入同一套公式，即**多项式回归**。但引入高次项后各特征的数值跨度会急剧拉大（例如 $x \in [1, 1000]$ 时 $x^3$ 高达 $10^9$），这就引出了特征缩放的必要性。

## 二、梯度下降与特征缩放（Feature Scaling） {#gradient-descent-scaling}

梯度下降沿着代价函数最速下降的反梯度方向同步更新参数（注意 $w$ 与 $b$ 必须基于同一轮旧值先算完偏导再同时赋值更新）：

$$
w_j \leftarrow w_j - \alpha \frac{\partial J(w, b)}{\partial w_j}, \qquad b \leftarrow b - \alpha \frac{\partial J(w, b)}{\partial b}
$$

学习率 $\alpha$ 的选择非常关键：$\alpha$ 过小会导致收敛极其缓慢；$\alpha$ 过大则会越过极小值点来回震荡甚至发散；而当梯度自然趋近于 $0$ 时，即便保持固定学习率 $\alpha$ 不变，每次迈出的步幅也会自动变小直至收敛。

如果两个特征量纲相差悬殊（如卧室数量 $x_1 \in [1, 5]$ 与建筑面积 $x_2 \in [50, 200]$），代价函数的等高线会被拉成狭长的椭圆形，梯度在陡峭方向反复横跳。做完**均值归一化**或 **Z-score 标准化**后，等高线近似正圆，梯度便能直指谷底：

$$
x_j' = \frac{x_j - \mu_j}{\sigma_j}
$$

## 三、逻辑回归（单层感知机）：从 Sigmoid 到二元交叉熵 {#logistic-regression}

面对 $y \in \{0, 1\}$ 的二分类任务，直接用直线拟合极易受远端离群样本拉扯而偏移决策阈值。因此我们在外层套上 **Sigmoid 函数**，将任意实数 $z = w^\top x + b$ 压缩至 $(0, 1)$ 区间，解释为样本属于正类 $y=1$ 的后验概率：

$$
\sigma(z) = \frac{1}{1 + e^{-z}}, \qquad f_{w,b}(x) = \mathbb{P}(y = 1 \mid x; w, b) = \sigma(w^\top x + b)
$$

默认以概率 $0.5$ 为界，等价于线性决策边界 $w^\top x + b \ge 0$ 时判为正类（若替换为多项式特征如 $x_1^2 + x_2^2 - 1 \ge 0$，同样能围出圆形或椭圆等非线性分类边界）。

### 为什么逻辑回归不用均方误差？

若把非线性的 $\sigma(w^\top x + b)$ 直接塞进平方误差公式，得到的代价曲面会出现大量局部平坦与非凸波谷，梯度下降极易卡住。改用基于最大似然估计推导出的**二元交叉熵（Binary Cross-Entropy）**损失后：

$$
\ell\left(f_{w,b}(x^{(i)}), y^{(i)}\right) = -y^{(i)} \log f_{w,b}(x^{(i)}) - (1 - y^{(i)}) \log\left(1 - f_{w,b}(x^{(i)})\right)
$$

整体代价函数 $J(w, b) = \frac{1}{m}\sum_{i=1}^m \ell^{(i)}$ 重新变为严格的**凸函数（碗状曲面）**，并且对 $w_j$ 求偏导后会惊喜地发现，其梯度形式与线性回归完全同构：

$$
\frac{\partial J(w, b)}{\partial w_j} = \frac{1}{m} \sum_{i=1}^{m} \left( \sigma(w^\top x^{(i)} + b) - y^{(i)} \right) x_j^{(i)}
$$
