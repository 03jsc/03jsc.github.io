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
      "status": "文献精读 · 持续推进",
      "title": "多尺度决策表与形式概念分析（FCA）系列论文",
      "creator": "Information Sciences & IJCAI Tutorials",
      "note": "围绕 Wu–Leung 多尺度信息系统、尺度偏序格与伽罗瓦概念格生成算法（NextClosure / CbO）做手算推导与笔记沉淀。"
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
    "从初学 Python 语法、动手搭建 HTML/CSS/Vue 与 ECharts 界面，到在草稿纸上手推机器学习、支持向量机对偶与神经网络正反向传播，再到近期围绕粒计算、多尺度决策表与形式概念分析（FCA）展开文献精读，这里收纳了我一路走来的真实思考与笔记沉淀。",
    "在这座保持「晴空蓝 + 雾白实色卡片」清透质感的小站里，我希望技术与科研笔记做到脉络清晰、可复现、没有生硬的套话；而在代码与公式之外，也留存喜欢的二次元番剧、音乐与生活里的温柔瞬间。"
  ],
  "skillGroups": [
    {
      "title": "人工智能与机器学习",
      "items": [
        "Python 科学计算与 NumPy 矩阵矢量化",
        "PyTorch 数据流水线（Dataset / Transforms / TensorBoard）",
        "统计学习（回归、决策树、随机森林、XGBoost、SVM、PCA）",
        "多层神经网络正反向传播推导与泛化调优"
      ]
    },
    {
      "title": "科研阅读与理论方向",
      "items": [
        "粒计算（粗糙集、商空间保真/保假原理、序贯三支决策）",
        "属性约简与 Wu–Leung 多尺度信息系统最优尺度选择",
        "偏序完备格、模糊三角模与重叠函数算子",
        "形式概念分析（FCA 概念格、属性蕴涵、NextClosure / CbO）"
      ]
    },
    {
      "title": "前端开发与数据工具",
      "items": [
        "HTML5 / CSS3（盒模型、Flex 布局与响应式主题）",
        "JavaScript / ES Modules / Vue 基础与 Axios 异步交互",
        "SQL 聚合查询与 ECharts / Pyecharts 交互图表可视化",
        "Markdown 数学公式排版、Git 工作流与 GitHub Pages"
      ]
    }
  ],
  "learningFocus": [
    {
      "period": "2026 秋冬 — 正在推进",
      "topic": "多尺度决策信息系统与形式概念分析（FCA）交叉探索",
      "detail": "精读 Information Sciences 多尺度格模型与 FCA 教程文献，对比粗糙集不可分辨划分与伽罗瓦概念闭合之间的内在关联。"
    },
    {
      "period": "2026 春夏 — 体系沉淀",
      "topic": "机器学习经典模型推导与 PyTorch 视觉实验管线",
      "detail": "系统梳理从线性/逻辑回归、树集成（RF/XGBoost）、SVM 拉格朗日对偶到反向传播链式求导的底层数学逻辑。"
    }
  ],
  "projects": [
    {
      "name": "粒计算与 FCA 科研精读专栏",
      "role": "六篇连贯文献推导手记",
      "tech": [
        "Rough Sets",
        "Multi-Scale",
        "Concept Lattice",
        "CbO Python"
      ],
      "desc": "涵盖三大经典粒计算模型、属性约简综述、Wu–Leung 与尺度偏序格模型，以及 FCA 属性蕴涵和 CbO 无重概念生成算法实现。",
      "linkText": "阅读专栏首篇",
      "url": "#/post/granular-computing-foundations"
    },
    {
      "name": "机器学习与深度学习手推系列",
      "role": "六篇算法与 PyTorch 笔记",
      "tech": [
        "PyTorch",
        "NumPy",
        "SVM & Trees",
        "Backprop"
      ],
      "desc": "串联张量矢量化、Dataset/TensorBoard 实战、回归与梯度下降、PCA/异常检测、RF/XGBoost/SVM 对偶及神经网络反向传播推导。",
      "linkText": "查看推导手记",
      "url": "#/post/trees-ensemble-naive-bayes-svm"
    },
    {
      "name": "Yichen Notes（忆宸手记博客系统）",
      "role": "个人独立博客与本地创作台",
      "tech": [
        "ES Modules",
        "Python DevServer",
        "Web Audio",
        "Giscus"
      ],
      "desc": "零外部前端框架依赖，内置 Markdown 实时双栏写作台、频谱音乐盒、友链与相册本地可视化管理及 Giscus 自动探测向导。",
      "linkText": "阅读建站开篇",
      "url": "#/post/hello-yichen-notes-and-study-journey"
    }
  ]
};
