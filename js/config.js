/**
 * ============================================================================
 * 晴空手记 (Qingkong Notes) — 全站集中配置文件
 * 修改此文件即可统一替换站点名称、个人品牌、导航结构、主题参数与外部服务接入配置
 * ============================================================================
 */

export const SITE_CONFIG = {
  // 1. 站点基础品牌（支持一键全局替换）
  brand: {
    title: "晴空手记",
    enTitle: "Qingkong Notes",
    kicker: "CLEAR SKY · CODE & DAILY NOTES",
    intro: "写给未来的自己：把每一次排错、读书与抬头看云的瞬间留存下来。",
    // 打字机副标题（首次完成后停留，避免持续闪烁干扰）
    typewriterSubtitle: "记录代码、学习与生活里的微小发现。",
    heroBannerImage: "./assets/images/hero-coastal-sky.jpg",
    heroBannerAltImage: "./assets/images/cover-study-desk.jpg",
    heroBannerDarkImage: "./assets/images/cover-sunset-town.jpg",
    subpageBannerImage: "./assets/images/cover-coastal-train.jpg",
    logo: "./assets/favicon.svg",
    sinceYear: 2024,
    icpOrNote: "忆宸 (03jsc) 的个人手记 · 基于 GitHub Pages 构建"
  },

  // 2. 站主个人名片（右侧栏与关于页共用）
  author: {
    name: "忆宸",
    handle: "@03jsc",
    githubUrl: "https://github.com/03jsc",
    role: "技术实践 · 学习笔记 · 二次元与日常记录",
    // 默认使用你的 GitHub 头像本地备份（加载更快且防断链）；如需改回原创手绘插画头像可改为 "./assets/images/avatar.jpg"
    avatar: "./assets/images/github-avatar.jpg",
    location: "GitHub · 03jsc",
    email: "03jsc@users.noreply.github.com",
    // 哔哩哔哩配置：支持唤起本地已登录的哔哩哔哩 App（bilibili:// 协议）；填入数字 uid 后外部访客可直达你的 B 站空间
    bilibili: {
      uid: "", // 可在哔哩哔哩 App「我的 -> 空间 -> 右上角分享/UID」查看数字 UID 填入此处，例如 "12345678"
      appUrl: "bilibili://user_center",
      webUrl: "https://space.bilibili.com"
    },
    bio: "你好，我是忆宸（03jsc）。在这里记录代码实践、课程与读书笔记，也留存二次元与生活里的温柔瞬间。",
    announcement: {
      title: "晴空小黑板",
      content: "欢迎来到忆宸（@03jsc）的「晴空手记」！日常通过 Markdown 记录技术折腾、学习推导与生活碎片，欢迎去 GitHub 或哔哩哔哩找我玩。",
      updatedAt: "2026-12-04 更新"
    },
    socials: [
      {
        id: "github",
        label: "GitHub · 03jsc (忆宸)",
        url: "https://github.com/03jsc",
        external: true
      },
      {
        id: "bilibili",
        label: "哔哩哔哩（唤起已登录 App / 个人空间）",
        url: "https://space.bilibili.com",
        action: "open-bilibili",
        external: false
      },
      {
        id: "rss",
        label: "RSS 订阅 (feed.xml)",
        url: "./feed.xml",
        external: true
      },
      {
        id: "email",
        label: "复制联系邮箱",
        url: "mailto:03jsc@users.noreply.github.com",
        action: "copy-email",
        external: false
      }
    ]
  },

  // 3. 顶部主导航菜单
  navigation: [
    { key: "home", label: "首页", path: "#/" },
    { key: "posts", label: "文章", path: "#/posts" },
    { key: "life", label: "生活", path: "#/life" },
    { key: "archives", label: "归档", path: "#/archives" },
    { key: "friends", label: "友链", path: "#/friends" },
    { key: "about", label: "关于", path: "#/about" }
  ],

  // 4. 固定核心分类（技术实践、学习笔记、生活随记）
  categories: [
    {
      name: "技术实践",
      slug: "tech",
      description: "前端架构、性能优化、工程化排错与命令行工具开发实录。"
    },
    {
      name: "学习笔记",
      slug: "study",
      description: "读书摘录、计算机基础推导、论文精读与体系化知识卡片。"
    },
    {
      name: "生活随记",
      slug: "life",
      description: "晴天散步、海岸慢车、书桌器物与季节更替里的温柔日常。"
    }
  ],

  // 5. 主题、列表分页与动效参数
  appearance: {
    defaultTheme: "auto", // 'light' | 'dark' | 'auto'（跟随系统）
    primaryColor: "#49B1F5",
    postsPerPage: 5,
    homeFeaturedCount: 2,
    homeLatestCount: 5,
    enableParticlesByDefault: true,
    particleMaxCountDesktop: 18,
    particleMaxCountMobile: 8
  },

  // 6. 可收起背景轻音乐配置（绝不自动播放，仅在访客主动点击时启用）
  musicPlayer: {
    enabled: true,
    defaultCollapsed: false,
    trackTitle: "晴空微风 · 午后风铃",
    trackArtist: "Web Audio 原生轻音乐（可配置 MP3）",
    // 若配置了 audioUrl（如 './assets/audio/breeze.mp3'），优先播放外链/本地音频；留空则使用内置 Web Audio 柔和钢琴风铃合成器，零外链失效风险
    audioUrl: ""
  },

  // 7. 外部服务接入说明（评论、统计、RSS、友链自动化，演示环境清晰标注）
  integrations: {
    comments: {
      provider: "Giscus (GitHub Discussions)",
      enabled: false, // 填入下方 repoId 与 categoryId 后将此项改为 true，即可自动渲染支持昼夜主题同步的真实评论框
      repo: "03jsc/03jsc.github.io",
      repoId: "",
      category: "Announcements",
      categoryId: "",
      guide: "部署到 03jsc.github.io 后，前往 giscus.app 获取仓库的 repoId 与 categoryId 填入 js/config.js 并将 enabled 设为 true，即可零后端启用 GitHub Discussions 评论（自动跟随本站浅色/深色模式切换）。"
    },
    analytics: {
      provider: "Umami / Cloudflare Web Analytics",
      guide: "可在 index.html 底部按需挂载轻量无 Cookie 的 Umami 统计脚本。"
    }
  }
};
