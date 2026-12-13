export const PROJECTS = [
  {
    name: "Picture AI · 本地图片高清恢复与局部修复",
    repository: "03jsc/picture-ai",
    openSource: true,
    license: "MIT",
    description:
      "在本机运行的图片高清恢复与局部蒙版修复工具，所有推理均在本地完成不上传云端。支持实时前后对比、手动笔刷/橡皮擦微调水印蒙版与 PNG/JPG/WebP 导出，按需接入 SwinIR-M、Real-ESRGAN、LaMa 及可选人脸增强模型。",
    tags: ["Python", "PyTorch", "图像处理", "超分辨率", "局部修复"]
  },
  {
    name: "忆宸手记 · 个人博客",
    repository: "03jsc/03jsc.github.io",
    homepage: "https://03jsc.github.io/",
    openSource: true,
    license: "",
    description:
      "零框架原生 ES Modules + CSS 构建的中文个人博客系统，部署于 GitHub Pages。支持本地写作台可视化增删文章与图库、Markdown + 数学公式编译、2.5D 高清地图测距、友链自动审核工作流、音乐播放台及动漫追番检索。",
    tags: ["JavaScript", "HTML/CSS", "Python", "GitHub Pages"]
  },
  {
    name: "多焦点图像融合",
    repository: "03jsc/multi-focus-image-fusion",
    openSource: true,
    license: "MIT",
    description:
      "用拉普拉斯金字塔融合已经配准的同一场景多焦点照片，保留各张图像里的清晰区域以扩展景深细节。仓库提供普通摄影和纤维显微图像示例。",
    tags: ["Python", "OpenCV", "图像处理", "拉普拉斯金字塔"]
  }
];
