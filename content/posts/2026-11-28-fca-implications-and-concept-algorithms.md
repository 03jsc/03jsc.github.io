---
title: 形式概念分析笔记（二）：概念标度化、属性蕴涵规则与 NextClosure / CbO 生成算法
slug: fca-implications-and-concept-algorithms
date: 2026-11-28
updated: 2026-11-29
category: 学习笔记
tags: [形式概念分析, 属性蕴涵, NextClosure, CbO算法, Python]
cover: ./assets/images/cover-library-light.jpg
featured: true
summary: 精读 Ignatov (2017) 与 Kuznetsov & Napoli (IJCAI 2015) 两部经典 FCA 教程：打通多值背景概念标度化、严格属性蕴涵 vs 关联规则支持度/置信度，并用 Python 实现高效无重生成的 Close-by-One (CbO) 算法。
---

> [!NOTE] 系列导读 · 粒计算与形式概念分析科研阅读专栏（6 / 6）
> 上一篇：[《形式概念分析笔记（一）：偏序完备格、模糊合取算子与伽罗瓦双向导出》](#/post/lattice-theory-and-fca-basics)。

掌握了形式背景与概念格的代数定义后，把 FCA 真正用到实际数据分析里立刻会遇到三个工程问题：**① 现实表格大多是数值或等级而非 $0/1$ 勾叉，怎么转？② 怎么从概念格里提炼出像“凡会 A 与 B 者必会 C”这样的规则？③ 当属性增加到几十个、幂集高达 $2^{|M|}$ 时，怎样不重不漏地高效算出全部形式概念？**

这篇笔记整合自精读 Dmitry I. Ignatov 的长篇教程 *Introduction to Formal Concept Analysis and Its Applications*（2017）与 Sergei O. Kuznetsov、Amedeo Napoli 在 IJCAI 2015 上的经典讲义 *Formal Concept Analysis: Themes and Variations* 时的手算推导与代码实验。

## 一、多值背景与概念标度化（Conceptual Scaling） {#conceptual-scaling}

现实数据库中的多值形式背景 $(G, M, W, I)$ 记录的是三元关系 $(g, m, w) \in I$，即“对象 $g$ 在属性 $m$ 上的取值为 $w$”（例如年龄为 `21`、职称等级为 `中级`）。FCA 并不机械地随便切一刀了事，而是为每个多值属性 $m$ 设计一张小型的二值标度表（Scale Context）$\mathbb{S}_m = (G_m, M_m, I_m)$，常见标度策略包括：

1. **标称标度（Nominal Scaling）**：适用于无序类别（如颜色、院系），将每个离散取值拆成独立二值列 `m = 红`、`m = 蓝`；
2. **序数标度（Ordinal Scaling）**：适用于存在累积递进语义的等级或阈值（如考分 `≥ 60`、`≥ 80`、`≥ 90`），天然保留偏序包含链——这与我们在第 3、4 篇学习的**多尺度信息系统粒度层**恰好异曲同工；
3. **区间标度（Interordinal Scaling）**：同时引入 `≤ v` 与 `≥ v` 两族派生属性，从而能够刻画任意闭区间段 `[v_1, v_2]` 对应的概念。

需要谨记的是：**标度化并非纯客观的自动机器翻译，而是一种显式的领域建模决策**——选不同的标度粒度，生长出来的导出概念格细节繁简也随之变化。

## 二、频繁项集、关联规则置信度与严格属性蕴涵 $A \to B$ {#implications-vs-association}

同一张二值对象—属性表 $\mathbb{K} = (G, M, I)$，既可以用数据挖掘中的频繁项集视角审视，也可以用 FCA 的闭包蕴涵视角审视。把两套术语放在一张 6 对象背景（$g_1: bce,\; g_2: acd,\; g_3: abcd,\; g_4: ad,\; g_5: abcd,\; g_6: acd$）下对照，界限非常清楚：

- **项集支持度（Support）**：$\operatorname{supp}(B) = \frac{|B'|}{|G|}$，衡量整张表中同时满足属性集 $B$ 的对象占比（分子数的是对象个数 $|B'|$，例如上表中 $a' = \{g_2,g_3,g_4,g_5,g_6\}$，支持度为 $5/6$；$(ab)' = \{g_3, g_5\}$，支持度为 $2/6$）。
- **关联规则置信度（Confidence）**：当 $|A'| > 0$ 时，$\operatorname{conf}(A \to B) = \frac{|(A \cup B)'|}{|A'|}$，衡量在**已经满足前提 $A$ 的对象里**有多少比例同时也满足 $B$（分母变成 $|A'|$，因此 $\operatorname{conf}(a \to b) = 2/5 = 40\%$，而反过来 $\operatorname{conf}(b \to a) = 2/3 \approx 66.7\%$）。
- **FCA 严格属性蕴涵（Attribute Implication）**：记作 $A \to B$，要求在当前形式背景中**不出现任何反例**，等价于三种判据中的任意一条：

$$
A \to B \quad \iff \quad A' \subseteq B' \quad \iff \quad B \subseteq A''
$$

例如上表中满足 $b$ 的对象为 $b' = \{g_1, g_3, g_5\}$，这三人全都具有属性 $c$（$c' = \{g_1, g_2, g_3, g_5, g_6\}$），满足 $b' \subseteq c'$，故严格蕴涵 $\{b\} \to \{c\}$ 在该表中百分之百成立。

> [!WARNING] 空真（Vacuous Truth）边界细节
> 若前提属性组合在当前数据中**没有任何一个对象同时满足**（即 $A' = \emptyset$），按照集合论 $\emptyset \subseteq B'$ 恒成立，严格属性蕴涵 $A \to B$ 判定为**空真成立**；但此时关联规则置信度分母 $|A'| = 0$ 无意义，不能把空真蕴涵误读为“经过大量样本验证的高置信规律”。

## 三、避免指数级重复枚举：NextClosure 与 Close-by-One (CbO) 算法 {#cbo-and-nextclosure}

如果暴力遍历全部 $2^{|M|}$ 个属性子集 $B$ 逐一计算 $(B', B'')$，大量不同子集会反复收敛到同一个闭包上，产生严重的重复计算。FCA 领域最核心的两大无重生成算法都利用了**词典序正则性（Canonicity Test）**来剪枝：

1. **Ganter 的 NextClosure 算法**：给属性集编号 $M = \{1, 2, \dots, n\}$，定义关于第 $i$ 位的词典序小于关系 $A <_i B$，按词典序从小到大每次直接跳向下一个闭集 $A \oplus i = ((A \cap \{1, \dots, i-1\}) \cup \{i\})''$，仅当新补入的属性没有“越界污染” $i$ 之前的低位（即满足 $A <_i A \oplus i$）时才接受。空间开销仅需 $O(|G| + |M|)$，数学上极其精巧。
2. **Kuznetsov 的 Close-by-One (CbO) 算法**：采用深度优先搜索树结构。每次尝试往当前概念 $(X, B)$ 中追加一个尚未包含的属性 $j > \max_{\text{added}}$：计算新外延 $Y = X \cap \{j\}'$ 及对应闭包内涵 $D = Y'$。**正则性剪枝只用看一句话**：检查 $D$ 中新冒出来的伴随属性 $D \setminus B$ 里，是否存在任何编号**小于 $j$** 的属性？
   - 若存在某个 $k < j$ 属于 $D \setminus B$，说明这个概念早在左侧扫描 $k$ 分支时就已经生成过了，**当场剪枝丢弃整棵子树**！
   - 若不存在，则 $(Y, D)$ 必然是首次遇见的合法新概念，递归继续向下扩展大于 $j$ 的属性。

下面是我用纯 Python 实现的标准 **Close-by-One (CbO)** 算法，直接代入上面的 6 对象示例表即可零重复打印全部形式概念：

```python fca_cbo_solver.py
from typing import List, Set, Tuple


def generate_concepts_cbo(
    objects: List[str],
    attributes: List[str],
    context_rows: dict[str, Set[str]],
) -> List[Tuple[Set[str], Set[str]]]:
    """使用 Close-by-One (CbO) 正则性剪枝无重生成全部形式概念"""
    attr_to_objs = {
        m: {g for g in objects if m in context_rows.get(g, set())}
        for m in attributes
    }
    n_attrs = len(attributes)

    def derive_intent(extent: Set[str]) -> Set[str]:
        if not extent:
            return set(attributes)
        return {m for m in attributes if extent.issubset(attr_to_objs[m])}

    results: List[Tuple[Set[str], Set[str]]] = []

    def dfs(extent: Set[str], intent: Set[str], start_idx: int) -> None:
        results.append((extent, intent))
        for j in range(start_idx, n_attrs):
            attr_j = attributes[j]
            if attr_j in intent:
                continue
            new_extent = extent & attr_to_objs[attr_j]
            new_intent = derive_intent(new_extent)

            # CbO 核心正则性检验：新闭包多出的属性中不能含有编号 < j 的属性
            prefix_attrs = set(attributes[:j])
            if (new_intent - intent) & prefix_attrs:
                continue  # 左侧分支已生成过，直接剪枝

            dfs(new_extent, new_intent, j + 1)

    root_extent = set(objects)
    root_intent = derive_intent(root_extent)
    dfs(root_extent, root_intent, 0)
    return results


if __name__ == "__main__":
    G = ["g1", "g2", "g3", "g4", "g5", "g6"]
    M = ["a", "b", "c", "d", "e"]
    table = {
        "g1": {"b", "c", "e"},
        "g2": {"a", "c", "d"},
        "g3": {"a", "b", "c", "d"},
        "g4": {"a", "d"},
        "g5": {"a", "b", "c", "d"},
        "g6": {"a", "c", "d"},
    }
    concepts = generate_concepts_cbo(G, M, table)
    print(f"共无重生成 {len(concepts)} 个形式概念：")
    for idx, (ext, itt) in enumerate(concepts, 1):
        print(f"  C{idx:02d}: 外延={sorted(ext)} | 内涵={sorted(itt)}")
```

回望这一整组六篇精读笔记——从等价类划分（粗糙集）到多视角融合（多粒度），从单属性多刻度升降（Wu–Leung 与尺度格）到对象—属性双向伽罗瓦闭合（形式概念分析与 CbO 算法）——最初散落在不同论文里的符号终于在脑海里连成了一张彼此贯通的知识网。
