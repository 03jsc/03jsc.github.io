# 忆宸手记 · 忆宸 (03jsc) 个人博客

> 记录代码、学习与生活里的微小发现。  
> 在线部署目标地址：`https://03jsc.github.io/`

## ✨ 核心特性

- **专属定制身份**：已同步 GitHub 账号 **[03jsc (忆宸)](https://github.com/03jsc)**、本地化二次元头像与哔哩哔哩 App 协议唤起跳转。
- **双模式高效长期写作**：
  1. **可视化「✍️ 忆宸写作台」（`#/studio`）**：在本地 `127.0.0.1` / `localhost` 环境下，顶部导航自动显示「✍️ 写作台」，提供左栏元信息与快捷语法插入、右栏 1:1 实时排版预览、草稿自动防丢保存，以及一键存盘标准 `.md` 文件。
  2. **命令行零依赖编译**：运行 [`scripts/build_blog.py`](./scripts/build_blog.py) 即可把 [`content/posts/`](./content/posts/) 下所有 `.md` 编译为前端数据，并自动生成标准 **[`feed.xml`](./feed.xml)** 与 **[`sitemap.xml`](./sitemap.xml)**。
- **沉浸式长文阅读体验**：
  - 760px 黄金阅读宽、**标准 / 舒适大字一键切换**、顶部阅读进度条、右侧黏性目录联动（移动端收起为浮动抽屉）。
  - 章节标题悬停 **`#` 直达深链接复制**（如 `#/post/slug?sec=sec-id`）、代码块一键复制、数学公式、`[!TIP]` 语义提示框、宽表格容器横向滚动、插图点击灯箱放大。
  - 支持在 [`js/config.js`](./js/config.js) 填入 `repoId` 与 `categoryId` 后一键开启 **Giscus 评论系统**（自动跟随昼夜主题切换）。

---

## 💻 本地预览与写作

### 方式一：Windows 双击启动（最省心 · 支持直接保存发布）
直接双击项目根目录下的 **[`启动本地预览.bat`](./启动本地预览.bat)**，会自动启动 [`scripts/dev_server.py`](./scripts/dev_server.py) 本地直连创作引擎并打开 `http://127.0.0.1:4173/#/`：
- 在 **「✍️ 写作台 (`#/studio`)」** 可直接读取已有文章编辑、新建文章，点击 **「🚀 保存并发布到博客」** 自动写入 `content/posts/` 并更新全站与 `feed.xml`，无需手动移动文件或敲命令。
- 在 **「生活 (`#/life`)」** 页面点击 **「＋ 发一条日常说说」** 可直接将新说说写入时间线。
- 写完准备同步上线时，双击 **[`一键同步到GitHub.bat`](./一键同步到GitHub.bat)** 即可自动编译、提交并推送到 `03jsc.github.io`！

### 方式二：命令行操作
```bash
# 新建一篇带模板的 Markdown 文章（分类可选：技术实践 | 学习笔记 | 生活随记）
python scripts/build_blog.py new "我的新笔记标题" --cat 技术实践

# 编译更新全站文章与 RSS
python scripts/build_blog.py

# 启动本地静态服务器
python -m http.server 4173 --bind 127.0.0.1
```

---

## 🚀 发布到 GitHub Pages (`https://03jsc.github.io`)

本项目已完成本地 Git 仓库初始化与 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) 自动化部署配置，只需三步即可免费上线：

1. 登录 [GitHub](https://github.com/new)，新建一个公开（Public）仓库，仓库名填写为：**`03jsc.github.io`**（保持空仓库，无需勾选 README）。
2. 在本目录终端运行以下两条命令推送代码：
   ```bash
   git remote add origin https://github.com/03jsc/03jsc.github.io.git
   git push -u origin main
   ```
3. 打开仓库的 **Settings → Pages**，在 **Build and deployment → Source** 下拉框中选择 **`GitHub Actions`**。等待约 30 秒 Action 变绿后，即可通过 **`https://03jsc.github.io/`** 访问你的个人博客！
