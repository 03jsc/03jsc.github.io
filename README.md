# 忆宸手记 (Yichen Notes) · 忆宸 (03jsc) 个人博客

> 晴空之下，拾起代码、学习与生活里的微光与星辰。  
> 记录代码、学习与生活里的微小发现。 ／ 得之坦然，失之淡然。争其必然，顺其自然。  
> 在线部署目标地址：`https://03jsc.github.io/`

## ✨ 核心特性

- **专属品牌与身份绑定**：
  - 品牌名 **「忆宸手记 (`Yichen Notes`)」**，同步绑定 GitHub **[03jsc (忆宸)](https://github.com/03jsc)** 本地头像备份与哔哩哔哩 **UID `29051294`**（一键唤起本地哔哩哔哩 App 并直达空间主页）。
  - 首页首屏采用 **Mibbp 经典晴空骨架 × InternalBeyond 光学质感**（昼夜双层交叉溶解插画、棱镜晨光呼吸层、三层海岸潮汐波浪与双句温和轮流打字机副标题）。
- **全站本地网页端可视化管理（零命令行负担）**：
  - 在本机 `127.0.0.1` / `localhost` 运行 [`scripts/dev_server.py`](./scripts/dev_server.py) 时自动解锁全部管理面板，线上 GitHub Pages 部署时对访客自动隐藏：
  1. **✍️ 写作台 (`#/studio`)**：双栏实时 Markdown 创作、拖拽 / `Ctrl+V` 粘贴截图自动上传、已有文章读取修改与回收站归档、**🎵 左下角 36 段频谱音乐盒 MP3/WAV 歌单上传**、**⚙️ 站点名称与轮播副标题可视化设置**。
  2. **🌤️ 生活记录 (`#/life`)**：支持网页直接 **「＋ 发一条日常说说」**（含电脑配图上传与单条删除）以及 **「＋ 上传相册照片」**（自动存入 `assets/images/uploads/` 并持久化至 `js/data/pages.js`，卡片右上角支持一键移除）。
  3. **🤝 友人帐 (`#/friends`)**：支持网页直接 **「＋ 添加新友链」**（支持上传友站头像或自动生成晴空渐变首字头像）与卡片一键移除。
- **沉浸式长文阅读体验**：
  - `760px` 黄金阅读宽、**标准 / 舒适大字一键切换**、顶部阅读进度条、右侧黏性目录联动（移动端收起为浮动抽屉）。
  - 章节标题悬停 **`#` 直达深链接复制**（如 `#/post/slug?sec=sec-id`）、代码块一键复制、数学公式、`[!TIP]` 语义提示框、宽表格容器横向滚动、插图点击灯箱放大。
  - 支持在 [`js/config.js`](./js/config.js) 填入 `repoId` 与 `categoryId` 后一键开启 **Giscus 评论系统**（自动跟随昼夜主题切换）。

---

## 💻 日常使用（Windows 双击即用）

1. **启动本地创作与预览**：双击根目录 **[`启动本地预览.bat`](./启动本地预览.bat)**，自动编译最新文章并打开 `http://127.0.0.1:4173/#/`，即可在浏览器里直接写文章、发说说、传相册照片、管友链、传背景音乐。
2. **同步发布到线上**：双击根目录 **[`一键同步到GitHub.bat`](./一键同步到GitHub.bat)**，自动完成 RSS/Sitemap 构建、Git 提交并推送到 `03jsc.github.io`。

---

## 🚀 首次发布到 GitHub Pages (`https://03jsc.github.io`)

本项目已完成本地 Git 仓库初始化与 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) 自动化部署配置，只需三步即可免费上线：

1. 登录 [GitHub](https://github.com/new)，新建一个公开（Public）仓库，仓库名填写为：**`03jsc.github.io`**（保持空仓库，无需勾选 README）。
2. 双击运行根目录的 **[`一键同步到GitHub.bat`](./一键同步到GitHub.bat)**（或手动执行 `git remote add origin https://github.com/03jsc/03jsc.github.io.git` 与 `git push -u origin main`）。
3. 打开仓库 **Settings → Pages**，在 **Build and deployment → Source** 下拉框中选择 **`GitHub Actions`**。等待约 30 秒 Action 变绿后，即可通过 **`https://03jsc.github.io/`** 访问你的个人博客！
