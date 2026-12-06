# 忆宸手记 · Yichen Notes

> 晴空之下，拾起代码、学习与生活里的微光与星辰。  
> 一套基于 **原生 ES Modules + 纯 CSS + Python 静态编译** 构建的轻量级中文个人博客模板，开箱即用、零前端打包构建依赖，可直接托管于 **GitHub Pages**。

**在线预览**：https://03jsc.github.io/

---

## 🖼️ 界面预览

### 首页全屏晴空首屏（PC 端 & 手机端自适应满屏）
![首页全屏晴空首屏](./assets/images/docs/preview-home.png)

### 文章列表与多维度检索
![文章列表与检索](./assets/images/docs/preview-posts.png)

### 生活 · 动漫番剧检索与放映厅
![动漫番剧检索与放映厅](./assets/images/docs/preview-anime.png)

---

## ✨ 核心功能说明

| 模块 | 功能亮点 |
| --- | --- |
| **全屏首屏与昼夜主题** | PC 端与手机端统一 `100dvh` 占满全屏，支持昼夜双主题平滑切换、首屏壁纸切换、轮播打字机副标题与底部箭头一键滑入正文。 |
| **沉浸式文章阅读** | Markdown 自动编译为静态数据 + RSS (`feed.xml`) + `sitemap.xml`；支持数学公式渲染、代码高亮与一键复制、侧边黏性目录、章节深链接、图片灯箱、标准/大字阅读切换。 |
| **全站快捷搜索** | 支持 `Ctrl + K`（Mac `⌘ + K`）全局呼出搜索面板，按标题、分类、标签与正文摘要即时筛选。 |
| **生活记录 / 音乐 / 动漫** | 集成日常说说、相册画廊、音乐播放台（支持本地音频、同步歌词与 MV 嵌入）以及基于公开 Bangumi API 的番剧/影视检索与自定义源放映厅。 |
| **实战项目与时间归档** | 支持按开源状态、协议与技术栈展示项目卡片与源码/在线访问入口；自动生成年度时间轴归档。 |
| **评论区与友链自动审核** | 内置轻量评论区（支持排序、点赞、楼中楼回复）与 Giscus 接入；友人帐支持通过 GitHub Issue 模板 + Actions 工作流实现自助提交与自动审核合入。 |
| **本地可视化写作台 (`#/studio`)** | 仅在本机 `127.0.0.1` 运行本地服务时解锁（线上部署自动对访客隐藏），支持浏览器端直接新建/编辑 Markdown 文章、粘贴上传配图、管理说说/相册/友链与背景音乐。 |

---

## 🚀 快速使用与二次部署（Fork 为你自己的博客）

如果你想直接复用这套博客搭建自己的个人站点，按下面 4 步即可完成：

### 1. Fork 或克隆仓库
将仓库 Fork 到自己的 GitHub 账号下，并将仓库重命名为 `<你的用户名>.github.io`（例如 `yourname.github.io`）。

### 2. 替换个人信息与站点配置
仅需修改以下配置文件即可完成去个人化与品牌替换：
- **`js/config.js`**：修改站点名称、副标题、站主昵称、GitHub 链接、社交账号与评论配置。
- **`js/data/pages.js`**：替换「生活记录」「友人帐」与「关于我」中的示例文案与照片。
- **`js/data/projects.js`**：填写你自己的开源或实战项目列表。
- **`content/posts/*.md`**：清空或替换为你自己的 Markdown 博客文章。

### 3. 本地启动预览与写作
需要 **Python 3.10+**，在仓库根目录执行：

```bash
python scripts/dev_server.py --port 4173
```

Windows 用户也可直接双击根目录的 `启动本地预览.bat`。启动后访问：
- 博客首页：`http://127.0.0.1:4173/#/`
- 本地写作台：`http://127.0.0.1:4173/#/studio`

### 4. 自动部署到 GitHub Pages
仓库已内置 `.github/workflows/deploy.yml`：
1. 将修改提交并推送至 `main` 分支；
2. 打开仓库 **Settings → Pages**，在 **Build and deployment → Source** 中选择 **`GitHub Actions`**；
3. 等待工作流运行完成后，即可通过 `https://<你的用户名>.github.io/` 访问。

---

## 📁 目录结构速览

```text
├── index.html                   # 博客入口页面
├── css/                         # 设计变量、布局、组件、文章与媒体页样式
├── js/
│   ├── config.js                # 站点全局配置（品牌、导航、评论等）
│   ├── app.js                   # 路由与页面渲染主入口
│   ├── data/                    # 编译后的文章数据、项目列表、页面配置
│   └── modules/                 # 写作台、搜索、评论、音乐盒、动漫放映厅等模块
├── content/posts/               # Markdown 文章源文件
├── assets/                      # 静态图片、音频与数据资源
├── scripts/
│   ├── build_blog.py            # Markdown -> JS/RSS/Sitemap 静态编译器
│   └── dev_server.py            # 仅监听本机回环的本地预览与创作服务
├── workers/
│   └── anime-proxy-worker.js    # 可选的 Cloudflare Worker 自定义媒体源模板
└── .github/workflows/           # GitHub Pages 自动部署与友链审核工作流
```

---

## 🔒 隐私与安全说明

- **本地管理隔离**：`scripts/dev_server.py` 仅监听本机回环地址 `127.0.0.1`，所有本地写盘 API 不会暴露到公网；线上 GitHub Pages 为纯静态托管，不会向访客展示本地管理入口。
- **脱敏建议**：如果你 Fork 本仓库并公开部署，请避免在 `js/config.js`、`content/posts/` 或提交记录中写入真实姓名、手机号、私人邮箱、精确住址或任何 API Token / 密钥。
- **可选扩展**：`workers/anime-proxy-worker.js` 仅为纯代码代理模板，不含任何内置第三方私有接口或凭据，需由部署者自行配置环境变量。
