/**
 * ============================================================================
 * 忆宸手记 — 生活记录、友人帐与关于站主集中数据配置
 * 支持在本地预览网页端直接可视化增删「说说」「日常相册」与「友链卡片」
 * ============================================================================
 */

export const LIFE_DATA = {
  "mediaNow": [
    {
      "type": "最近在读",
      "status": "阅读中 · 68%",
      "title": "《深入浅出 Rust》",
      "creator": "范长春 著 · 机械工业出版社",
      "note": "配合小工具实战重读生命周期与 Trait 对象章节，纸质书空白处记满了内存草图。"
    },
    {
      "type": "最近在看",
      "status": "二刷慢看",
      "title": "《葬送的芙莉莲》",
      "creator": "斋藤圭一郎 导演 · MADHOUSE",
      "note": "很喜欢旅途里那些不赶时间的日常片段，和写长期博客的心境意外地契合。"
    },
    {
      "type": "最近在听",
      "status": "单曲循环",
      "title": "《晴る (Sunny)》 & 海岸白噪音",
      "creator": "ヨルシカ (Yorushika)",
      "note": "整理笔记或调 CSS 间距时的固定背景音，前奏一响就像推开窗看见晴天。"
    }
  ],
  "moments": [
    {
      "id": "m-20261203",
      "time": "2026-12-03 21:40",
      "weather": "🌙 晴夜 · 9℃",
      "text": "把博客的昼夜切换过渡色又微调了一轮，深色模式背景定在了 #111722 深蓝灰，关灯看代码终于不再刺眼了。顺手给左下角音乐盒做了一个零外链依赖的晴空风铃合成音色。",
      "likes": 18
    },
    {
      "id": "m-20261129",
      "time": "2026-11-29 15:15",
      "weather": "☀️ 晴朗 · 16℃",
      "text": "下午阳光正好斜照在木桌角，冲了一壶浅烘耶加雪菲，花两个小时把堆积的浏览器书签清理到了只剩三个文件夹。清爽的书桌和清爽的代码库一样治愈。",
      "image": "./assets/images/cover-study-desk.jpg",
      "imageCaption": "周日下午三点一刻的窗边书桌",
      "likes": 29
    },
    {
      "id": "m-20261121",
      "time": "2026-11-21 17:42",
      "weather": "🌇 晚霞 · 微风",
      "text": "下班早走了一站路，刚好遇上天空从晴空蓝过渡到浅樱粉的十五分钟。电线杆剪影和转角书店的暖黄灯光配在一起，简直像动画分镜。",
      "image": "./assets/images/cover-sunset-town.jpg",
      "imageCaption": "坡道街角的晚霞与单车",
      "likes": 34
    },
    {
      "id": "m-20261110",
      "time": "2026-11-10 10:20",
      "weather": "📚 图书馆 · 安静",
      "text": "周末泡在老校区图书馆三楼靠窗位，把自注意力机制的方差缩放推导重新在方格纸上算了一遍。不带手机进阅览室的专注度真的翻倍。",
      "likes": 21
    }
  ],
  "albums": [
    {
      "id": "alb-1",
      "category": "书桌日常",
      "title": "晴天午后的写作角",
      "image": "./assets/images/cover-study-desk.jpg",
      "date": "2026-11-29",
      "exif": "35mm · f/2.0 · ISO 160",
      "location": "书房窗边"
    },
    {
      "id": "alb-2",
      "category": "天空与海",
      "title": "海岸步道与盛夏感积云",
      "image": "./assets/images/hero-coastal-sky.jpg",
      "date": "2026-11-12",
      "exif": "23mm · f/5.6 · ISO 100",
      "location": "东海沿海支线"
    },
    {
      "id": "alb-5",
      "category": "天空与海",
      "title": "停靠在海边小站的白蓝慢车",
      "image": "./assets/images/cover-coastal-train.jpg",
      "date": "2026-11-12",
      "exif": "35mm · f/4.0 · ISO 125",
      "location": "海湾无人月台"
    },
    {
      "id": "alb-3",
      "category": "旅途风景",
      "title": "薄暮时分的坡道书店",
      "image": "./assets/images/cover-sunset-town.jpg",
      "date": "2026-11-21",
      "exif": "50mm · f/1.8 · ISO 400",
      "location": "旧街转角"
    },
    {
      "id": "alb-4",
      "category": "书桌日常",
      "title": "午后三点的图书馆光束",
      "image": "./assets/images/cover-library-light.jpg",
      "date": "2026-11-10",
      "exif": "35mm · f/2.8 · ISO 250",
      "location": "市图书馆三楼"
    }
  ]
};

export const FRIENDS_DATA = {
  "notice": "本地预览模式下可直接点击右上角「＋ 添加友链」或卡片上的「移除」管理友人帐，数据实时写入 js/data/pages.js。",
  "mySiteInfo": {
    "name": "忆宸手记",
    "url": "https://03jsc.github.io/",
    "avatar": "https://avatars.githubusercontent.com/u/141252209?v=4",
    "desc": "晴空之下，拾起代码、学习与生活里的微光与星辰。"
  },
  "requirements": [
    "站点支持 HTTPS 安全访问，页面干净无侵入式弹窗广告。",
    "以个人原创的技术实践、读书笔记或生活随笔为主，持续更新满 5 篇以上。",
    "申请前烦请先在贵站添加「忆宸手记」友链，随后可通过 GitHub Issue 或邮件发送站点四要素。"
  ],
  "list": [
    {
      "id": "f-mibbp",
      "name": "Mibbp Blog",
      "desc": "清透干脆的个人技术博客，算法题解、图形学实验与 Linux 学习手记。",
      "url": "https://mibbp.github.io/",
      "tag": "算法与技术",
      "avatarUrl": "",
      "bg": "linear-gradient(135deg, #49B1F5 0%, #6E8EF7 100%)",
      "initial": "M"
    },
    {
      "id": "f-ib",
      "name": "Internal Beyond",
      "desc": "边界之外：离线运行的单文件个人空间项目，维系记忆与情感的连续性。",
      "url": "https://github.com/Sui-IB/InternalBeyond",
      "tag": "灵感与美学",
      "avatarUrl": "",
      "bg": "linear-gradient(135deg, #5B89C8 0%, #314E82 100%)",
      "initial": "IB"
    },
    {
      "id": "f-xinghui",
      "name": "星绘手账铺",
      "desc": "专注计算模拟、图神经网络笔记与日常胶片摄影的安静角落。",
      "url": "https://www.xinghuisama.top",
      "tag": "科研与前端",
      "avatarUrl": "",
      "bg": "linear-gradient(135deg, #56C596 0%, #379B86 100%)",
      "initial": "星"
    },
    {
      "id": "f-yuimi",
      "name": "茶屋自习室",
      "desc": "用 Astro 搭建的清透手账风博客，记录开发笔记与日常灵感。",
      "url": "https://github.com/Yuimi-chaya/Yuimi-chaya.github.io",
      "tag": "手账与前端",
      "avatarUrl": "",
      "bg": "linear-gradient(135deg, #F08CAE 0%, #F5A97F 100%)",
      "initial": "茶"
    }
  ]
};

export const ABOUT_DATA = {
  "storyParagraphs": [
    "你好，我是忆宸（GitHub @03jsc ｜ B站 UID: 29051294）。欢迎来到「忆宸手记」——这是我在互联网上为自己保留的一间朝南靠窗的小书房。",
    "起初建站只是为了把平时折腾代码、课程实验、读书推导时的思考沉淀下来，避免零散记在备忘录里的经验慢慢遗忘。写着写着发现，除了技术本身，追过的番剧、周末拍到的晴空云层与日常里的微小感悟，同样值得被认真收藏。",
    "因此这个博客保持了「晴空蓝 + 雾白实色卡片」的清透面貌，同时融入了我喜欢的二次元氛围：技术与学习笔记力求清晰可复现，生活模块则忠于当下的热爱与心情。"
  ],
  "skillGroups": [
    {
      "title": "前端与界面工程",
      "items": [
        "HTML5 语义化与 WCAG 无障碍体验",
        "现代 CSS（Grid / Tokens / 响应式排版）",
        "TypeScript / 原生 ES Modules / React / Astro",
        "Web 渲染性能优化与克制微交互"
      ]
    },
    {
      "title": "系统工具与工程化",
      "items": [
        "Rust 命令行工具与文本处理",
        "Node.js 构建脚本与静态站点生成",
        "Git 工作流与 GitHub Actions 自动化",
        "Linux 基础运维与容器化部署"
      ]
    },
    {
      "title": "长期关注与爱好",
      "items": [
        "机器学习基础数学推导与可视化",
        "技术文档信息架构与中文排版美学",
        "35mm 定焦街拍与海岸线慢车旅行",
        "手冲浅烘咖啡与方格笔记本手账"
      ]
    }
  ],
  "learningFocus": [
    {
      "period": "2026 Q4 — 正在推进",
      "topic": "Rust 系统编程与本地优先（Local-First）知识库工具链",
      "detail": "结合《深入浅出 Rust》完成 Markdown 双链解析、图片无损压缩巡检与静态索引生成。"
    },
    {
      "period": "长期持续",
      "topic": "高可读性 Web 排版系统与无障碍动效规范",
      "detail": "探索中英文混排间距、暗色模式视觉疲劳控制以及零框架损耗的微交互模式。"
    }
  ],
  "projects": [
    {
      "name": "Yichen Notes（忆宸手记博客主题）",
      "role": "独立定制与前端工程",
      "tech": [
        "ES Modules",
        "CSS Tokens",
        "Web Audio",
        "GitHub Pages"
      ],
      "desc": "即本站源码：零构建依赖、支持昼夜对比度自适应、目录联动、全文检索与可收起频谱音乐盒的中文个人博客。",
      "linkText": "查看架构文章",
      "url": "#/post/zero-build-es-modules-blog-architecture"
    },
    {
      "name": "note-doctor CLI",
      "role": "个人开源小工具",
      "tech": [
        "Rust",
        "Rayon",
        "Markdown AST"
      ],
      "desc": "毫秒级扫描本地数百篇 Markdown 笔记中的失效双链、断链配图与超标大图体积，适合接入博客发布前检查。",
      "linkText": "阅读开发实录",
      "url": "#/post/cli-note-sync-tool-with-rust"
    },
    {
      "name": "Attention Visualizer Notebook",
      "role": "学习笔记配套实验",
      "tech": [
        "Python",
        "PyTorch",
        "Math Notes"
      ],
      "desc": "将 Transformer 缩放点积注意力的方差变化、Softmax 饱和现象与梯度衰减做成直观可交互的实验脚本。",
      "linkText": "查看推导手记",
      "url": "#/post/attention-mechanism-dimension-walkthrough"
    }
  ]
};
