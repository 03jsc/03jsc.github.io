---
title: PyTorch 视觉数据流水线实战：Dataset 封装、Transforms 变换与 TensorBoard 监控
slug: pytorch-dataset-transforms-tensorboard
date: 2026-05-12
updated: 2026-05-20
category: 技术实践
tags: [PyTorch, Dataset, Transforms, TensorBoard]
cover: ./assets/images/cover-coastal-train.jpg
featured: false
summary: 记录跟练 PyTorch 图像分类数据管线的全套实操细节：善用 dir/help 查阅源码签名，编写自定义 Dataset，串联 torchvision.transforms 并在 TensorBoard 中监控训练曲线。
---

> [!NOTE] 系列导读 · 机器学习与深度学习推导笔记（2 / 6）
> 上一篇：[《科学计算与实验环境基石：Jupyter、Markdown 数学排版与 NumPy / Tensor 矢量化》](#/post/numpy-tensor-and-jupyter-workflow) · 下一篇：[《监督学习推导（一）：线性回归、多项式拟合、逻辑回归与梯度下降优化》](#/post/regression-and-gradient-descent)。

初学 PyTorch 时，面对庞大的子模块很容易记不清某个类该传什么参数。在翻文档之前，Python 内置的两个自省函数堪称探索第三方库的**“两大法宝”**：

- **`dir(obj)`**：列出模块、类或实例下面挂载了哪些属性与子模块（看到前后带双下划线的如 `__init__`、`__getitem__` 即特殊魔术方法）。
- **`help(callable)`**：直接打印函数或类的官方 Docstring、必填参数与默认值说明（注意传入函数对象本身，不要带括号 `()` 调用它）。

## 一、自定义 Dataset：封装本地图像文件夹 {#custom-dataset}

在图像分类任务里，继承 `torch.utils.data.Dataset` 只需重写两个核心魔术方法：**`__getitem__(self, idx)`**（给定索引返回单张图像与对应标签）和 **`__len__(self)`**（返回数据集样本总数）。如果需要合并两个同构子集，PyTorch 还原生支持直接写 `full_set = train_part_a + train_part_b`：

```python custom_image_dataset.py
import os
from PIL import Image
from torch.utils.data import Dataset


class FolderClassDataset(Dataset):
    """读取 root_dir/label_name/*.jpg 结构的自定义数据集"""

    def __init__(self, root_dir: str, label_dir: str, transform=None):
        self.folder_path = os.path.join(root_dir, label_dir)
        self.img_names = sorted(
            f for f in os.listdir(self.folder_path)
            if f.lower().endswith((".jpg", ".jpeg", ".png"))
        )
        self.label = label_dir
        self.transform = transform

    def __getitem__(self, idx: int):
        img_path = os.path.join(self.folder_path, self.img_names[idx])
        img = Image.open(img_path).convert("RGB")
        if self.transform is not None:
            img = self.transform(img)
        return img, self.label

    def __len__(self) -> int:
        return len(self.img_names)
```

## 二、Transforms 图像变换工具箱与输入输出类型对齐 {#torchvision-transforms}

`torchvision.transforms` 就像一条装配流水线。最容易踩坑的地方是**看清每一步变换吃什么类型（`PIL.Image` 还是 `Tensor`）、吐出什么类型**：

| 常用变换类 | 输入类型要求 | 核心作用说明 |
| :--- | :--- | :--- |
| `transforms.Resize((H, W))` | `PIL.Image` 或 `Tensor` | 按指定尺寸缩放（若只传单个整数，则将短边缩放到该值并保持长宽比） |
| `transforms.RandomCrop(size)` | `PIL.Image` 或 `Tensor` | 随机裁剪局部区域，常用于训练阶段的数据增强 |
| `transforms.ToTensor()` | `PIL.Image` 或 `np.ndarray` | 将 `[0, 255]` 的 `HWC` 图像转为 `[0.0, 1.0]` 浮点型 **`CHW`** 张量 |
| `transforms.Normalize(mean, std)` | **仅限 `Tensor`** | 逐通道执行标准化：$x_{\text{norm}} = \frac{x - \mu}{\sigma}$ |
| `transforms.Compose([...])` | 依首项而定 | 将多个变换顺序串联，上一环节输出直接作为下一环节输入 |

```python compose_pipeline.py
from torchvision import transforms

train_transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.RandomCrop(224),
    transforms.ToTensor(),  # 先转为 CHW Tensor，再接 Normalize
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])
```

## 三、TensorBoard：可视化标量曲线与中间特征图 {#tensorboard-logging}

训练过程中光看终端刷数字很难直观判断收敛速度或图像预处理是否正常，使用 `SummaryWriter` 可以把标量（Loss / Accuracy）和图像直接写进事件日志：

```python tensorboard_demo.py
import numpy as np
from PIL import Image
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter("logs/exp_01")

# 1. 记录标量曲线：add_scalar(图表标题, y轴数值, x轴全局步数 global_step)
for step in range(100):
    simulated_loss = 1.0 / (step + 1)
    writer.add_scalar("Train/Loss", simulated_loss, global_step=step)

# 2. 记录图像预览：若传入 NumPy 数组，默认形状常为 (H, W, C)，需显式注明 dataformats='HWC'
# （若已经通过 ToTensor 转为 (C, H, W) 张量，则默认 CHW 即可直接写入）
sample_img = np.array(Image.open("./assets/images/cover-study-desk.jpg"))
writer.add_image("Preview/InputSample", sample_img, global_step=0, dataformats="HWC")

writer.close()
```

随后在终端启动面板（多人共用服务器时建议通过 `--port` 指定独立端口，避免冲突）：

```bash
tensorboard --logdir=logs/exp_01 --port=6007
```

> [!WARNING] 曲线重影小贴士
> 如果修改代码重跑实验后发现 TensorBoard 里的折线来回折返重影，通常是因为旧的事件文件还残留在同一个 `logdir` 目录下叠加渲染了——为每次实验换一个子目录（如 `logs/exp_02`）或清理旧日志即可恢复干净。
