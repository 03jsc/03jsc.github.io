/**
 * ============================================================================
 * 晴空手记 — 文章数据源 (由 scripts/build_blog.py 从 content/posts/*.md 自动编译生成)
 * 日常写作请直接编辑 content/posts/ 下的 Markdown 文件并运行 python scripts/build_blog.py
 * ============================================================================
 */

export const POSTS_DATA = [
  {
    "slug": "markdown-workflow-and-rss",
    "title": "给静态博客装上轻量写作引擎：用百行脚本串联 Markdown、公式排版与 RSS 订阅",
    "category": "技术实践",
    "tags": [
      "写作工作流",
      "Python",
      "Markdown",
      "RSS",
      "静态博客"
    ],
    "date": "2026-12-04",
    "updated": "2026-12-04",
    "readingMinutes": 3,
    "wordCount": "584",
    "featured": true,
    "cover": "./assets/images/hero-coastal-sky.jpg",
    "summary": "真正适合长期写作的个人博客，不该让作者每次发文都去手写 HTML 标签或等待臃肿的打包器。记录本站零第三方依赖的 Markdown 编译与 Atom/RSS 自动化方案。",
    "content": "<p>把界面打磨干净之后，决定一个个人博客能不能坚持写上三五年的关键，往往只剩下一件事：<strong>从打开编辑器写下第一行字，到页面成功发布的摩擦力到底有多小。</strong></p>\n      <p>如果每次写笔记都要手动拼接 HTML 字符串，不出三篇就会产生畏难情绪；而如果引入几十兆复杂的构建插件链，隔半年重装电脑又容易陷入依赖版本地狱。于是我用 Python 标准库给「晴空手记」配了一个不到四百行的轻量编译脚本 <code>scripts/build_blog.py</code>。</p>\n      <h2 id=\"sec-cli-draft\">一、一条命令新建草稿与自动统计字数</h2>\n      <p>日常想记点东西时，只需要在终端运行一行命令，脚本就会在 <code>content/posts/</code> 目录下生成带当天日期与 YAML Frontmatter 的 <code>.md</code> 模板：</p>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>bash · 终端快速新建文章与编译</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code>$ python scripts/build_blog.py <span class=\"tok-kw\">new</span> <span class=\"tok-str\">&quot;周末阅读手记&quot;</span> --cat 学习笔记\n✓ 已创建新文章草稿: content/posts/<span class=\"tok-num\">2026</span>-<span class=\"tok-num\">12</span>-<span class=\"tok-num\">04</span>-note-<span class=\"tok-num\">130800</span>.md\n\n$ python scripts/build_blog.py\n✓ 编译完成：共处理 <span class=\"tok-num\">10</span> 篇 Markdown 文章 -&gt; 已同步更新 js/data/posts.js、feed.xml、sitemap.xml</code></pre></div>\n      <p>编译时会自动剔除代码块干扰，按「中文字数 + 英文词数」精确计算全文阅读时长，并自动同步生成标准 <strong>RSS 2.0 订阅源（<code>feed.xml</code>）</strong> 与搜索引擎站点地图（<code>sitemap.xml</code>）。</p>\n      <h2 id=\"sec-md-features\">二、原生支持的富排版语法清单</h2>\n      <p>为了兼顾「技术实践、学习笔记与生活记录」三类写作场景，解析器针对常用语法做了专门增强：</p>\n      <div class=\"table-scroll-wrapper\"><table><thead><tr><th>Markdown 写法</th><th>渲染产物</th><th>交互与排版细节</th></tr></thead><tbody><tr><td><code>## 标题 {#id}</code></td><td>多级锚点标题</td><td>自动同步右侧固定目录（TOC）与悬停章节链接复制</td></tr><tr><td><code>```rust</code></td><td>窗口化代码卡片</td><td>内置轻量关键字/字符串着色、横向独立滚动与一键复制</td></tr><tr><td><code>$$ 公式 | 图注 $$</code></td><td>独立数学公式块</td><td>支持上下标与希腊符号转换，无需担心外部公式 CDN 超时</td></tr><tr><td><code>&gt; [!TIP]</code></td><td>语义化提示卡片</td><td>支持 NOTE / TIP / IMPORTANT / WARNING 四种视觉强调框</td></tr><tr><td><code>![描述](路径 &quot;图注&quot;)</code></td><td>居中画框插图</td><td>自动挂载 <code>loading=&quot;lazy&quot;</code> 与点击大图灯箱预览</td></tr></tbody></table></div>\n      <blockquote class=\"callout-box callout-tip\"><p><strong>✨ 实践小贴士</strong></p><p>本地预览时既可以直接运行静态服务器零构建浏览，也可以在推送到 GitHub 后由 <code>.github/workflows/deploy.yml</code> 自动执行脚本并发布到 GitHub Pages。</p></blockquote>\n      <figure><img src=\"./assets/images/hero-coastal-sky.jpg\" alt=\"海岸晴空步道插画\" loading=\"lazy\" data-lightbox=\"./assets/images/hero-coastal-sky.jpg\" data-caption=\"晴天海岸步道——愿每一次打开编辑器都像推门看见晴空一样轻松\" /><figcaption>晴天海岸步道——愿每一次打开编辑器都像推门看见晴空一样轻松</figcaption></figure>"
  },
  {
    "slug": "css-typography-and-longform-reading",
    "title": "为长期阅读做减法：中文个人博客的排版尺度、对比度与动效克制",
    "category": "技术实践",
    "tags": [
      "前端工程",
      "CSS排版",
      "设计系统",
      "无障碍"
    ],
    "date": "2026-12-01",
    "updated": "2026-12-03",
    "readingMinutes": 4,
    "wordCount": "1,068",
    "featured": true,
    "cover": "./assets/images/cover-study-desk.jpg",
    "summary": "很多个人博客在搭建初期容易陷入特效堆砌，却忽略了写作者和读者停留最久的地方其实是正文容器。本文复盘晴空手记在字号、行高、毛玻璃边界与昼夜对比度上的具体取舍。",
    "content": "<p>折腾个人博客是一件很容易让人上瘾的事：今天想加一套全屏樱花粒子，明天想换上高透明度的全站毛玻璃卡片，后天又想接入自动播放的歌单。但当真正坐下来写一篇三千字的排错复盘或读书笔记时，那些曾经觉得「很酷」的装饰往往会变成分散注意力的噪音。</p>\n      <p>在重新设计<strong>「晴空手记」</strong>时，我给自己定下了一条核心标尺：<strong>首页负责传递清透温柔的第一印象，而一旦滚入文章列表与正文区域，可读性拥有一票否决权。</strong></p>\n      <h2 id=\"sec-measure-and-rhythm\">一、中文正文的黄金宽度与垂直韵律</h2>\n      <p>不同于以词为单位切分空格的拉丁字母，汉字呈方块等宽密集排列。如果正文容器像早期宽屏论坛那样铺满 <code>1100px</code>，读者每次换行扫视都很容易「串行」；反之若窄于 <code>600px</code>，代码块与技术术语又会频繁折行。</p>\n      <p>经过多轮实测，我们将正文阅读区锁定在 <code>760px</code>（落在 <code>720px—800px</code> 的舒适区间内），每行大约容纳 <strong>38—44 个汉字</strong>，配合桌面端 <code>17px</code> 字号（支持正文顶部一键切换舒适大字模式）与 <code>1.82</code> 倍行高，形成呼吸感充足的版面：</p>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>css · article-typography.css</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code><span class=\"tok-cm\">/* 晴空手记正文排版令牌：兼顾长文沉浸阅读与中英混排节奏 */</span>\n<span class=\"tok-kw\">.article-prose-container</span> {\n  max-width: <span class=\"tok-num\">760px</span>;\n  margin-inline: auto;\n}\n<span class=\"tok-kw\">\n.prose</span> {\n  font-size: <span class=\"tok-fn\">clamp</span>(<span class=\"tok-num\">1rem</span>, <span class=\"tok-num\">0.96rem</span> + <span class=\"tok-num\">0.25vw</span>, <span class=\"tok-num\">1.0625rem</span>); <span class=\"tok-cm\">/* 移动端 16px -&gt; 桌面端 17px 平滑过渡 */</span>\n  line-height: <span class=\"tok-num\">1.82</span>;\n  color: <span class=\"tok-fn\">var</span>(--text-primary);\n}</code></pre></div>\n      <h3 id=\"sec-glass-restraint\">为什么正文卡片坚持不使用毛玻璃？</h3>\n      <p>许多二次元风格主题喜欢把半透明背景直接垫在正文底下，透出背后的彩色插画。短期看确实通透，但一旦遇到明暗交错的插画区域，局部对比度就会骤降。</p>\n      <blockquote class=\"callout-box callout-important\"><p><strong>📌 核心要点</strong></p><p>毛玻璃（Frosted Glass）只少量用于滚动后的顶部固定导航栏、搜索遮罩和角落里的迷你浮动工具；文章列表卡片与文章详情一律使用 <code>#FFFFFF</code>（浅色）与 <code>#192231</code>（深色）实色背景。</p></blockquote>\n      <h2 id=\"sec-contrast-math\">二、昼夜主题的亮度对比度计算</h2>\n      <p>深色模式绝不是简单地把白底换成纯黑 <code>#000000</code>、黑字换成纯白 <code>#FFFFFF</code>。在暗光环境下，高达 <code>21:1</code> 的极端对比度会引发明显的「光晕眩光（Halation）」。按照 WCAG 2.1 相对亮度对比度公式：</p>\n      <div class=\"math-block\" role=\"math\" aria-label=\"CR = (L_{lighter} + 0.05) / (L_{darker} + 0.05) \\ge 4.5 : 1\"><span>CR = (L<sub>lighter</sub> + 0.05) / (L<sub>darker</sub> + 0.05) &ge; 4.5 : 1</span><span class=\"math-block-caption\">式 1：WCAG 相对亮度对比度准则，晴空手记在浅色与深色模式下均控制在约 10.8 : 1 的舒适区间</span></div>\n      <p>下面整理了本站浅色与深色两套语义令牌的具体对比数据（宽表格支持在容器内独立横向滚动，不会撑破手机屏幕）：</p>\n      <div class=\"table-scroll-wrapper\"><table><thead><tr><th>语义令牌 (CSS Token)</th><th>浅色模式（日间雾白）</th><th>深色模式（静谧夜蓝）</th><th>正文对比度</th><th>适用组件范围</th></tr></thead><tbody><tr><td><code>--bg-page</code></td><td><code>#F4F7FB</code></td><td><code>#111722</code></td><td>—</td><td>全局页面底层画布，消除大面积刺眼反光</td></tr><tr><td><code>--bg-card</code></td><td><code>#FFFFFF</code></td><td><code>#192231</code></td><td>11.4 : 1 / 10.6 : 1</td><td>交错文章卡片、正文阅读容器、侧栏名片</td></tr><tr><td><code>--color-primary</code></td><td><code>#49B1F5</code></td><td><code>#63B8F6</code></td><td>4.6 : 1+</td><td>主按钮、阅读进度条、目录激活态、链接高亮</td></tr><tr><td><code>--color-pink</code></td><td><code>#F08CAE</code></td><td><code>#F29CB9</code></td><td>点缀辅助色</td><td>精选角标、说说喜欢按钮、首屏微量花瓣</td></tr></tbody></table></div>\n      <h2 id=\"sec-illustration-and-focus\">三、插画氛围与安静阅读的切换边界</h2>\n      <p>我很喜欢日系动画背景里那种干净的晴空与午后窗景。为了让二次元元素成为加分项而非干扰项，我们将插画集中在首屏欢迎区、头像和文章封面中，并在进入文章详情页时自动关闭画布上的漂浮光点。</p>\n      <figure><img src=\"./assets/images/cover-study-desk.jpg\" alt=\"窗外晴空云层与安静的午后书桌插画\" loading=\"lazy\" data-lightbox=\"./assets/images/cover-study-desk.jpg\" data-caption=\"图 1：晴天午后的写作桌面（点击任意正文插图均可平滑放大查看细节）\" /><figcaption>图 1：晴天午后的写作桌面（点击任意正文插图均可平滑放大查看细节）</figcaption></figure>\n      <h3 id=\"sec-checklist\">长期写作博客自检清单</h3>\n      <ul><li>首屏不设强制等待的 Loading 遮罩，打开页面即可直接滚动或点击「开始阅读」。</li><li>打字机副标题只播放一轮便安静停驻，告别永无休止的光标闪烁。</li><li>浏览器点击「返回」按钮时，精确回到刚才在文章列表里读到的卡片位置。</li><li>全面尊重操作系统 <code>prefers-reduced-motion: reduce</code> 偏好。</li></ul>"
  },
  {
    "slug": "zero-build-es-modules-blog-architecture",
    "title": "不捆绑重型构建链：用原生 ES Modules 与集中配置搭建可维护静态博客",
    "category": "技术实践",
    "tags": [
      "架构设计",
      "JavaScript",
      "GitHub Pages",
      "ES Modules"
    ],
    "date": "2026-11-26",
    "updated": "2026-11-28",
    "readingMinutes": 3,
    "wordCount": "436",
    "featured": false,
    "cover": "./assets/images/cover-night-code.svg",
    "summary": "两年没更新博客，回来发现 Node 版本不兼容、几十个依赖报警构建失败——这是无数静态博客断更的真实原因。试试回归原生 ES Modules 与单点配置文件的轻量化方案。",
    "content": "<p>许多朋友一定经历过这样的场景：周末忽然兴起想写一篇随笔，打开尘封半年的博客仓库运行构建命令，结果迎面撞上满屏的依赖过期报错与构建器插件冲突。折腾完环境，原本想写字的心情也消磨殆尽了。</p>\n      <p>因此，这套站点采用了<strong>「零构建依赖也可直接运行、日常写作有单文件 Python 脚本辅助生成」</strong>的原生 ES Modules 分层结构。</p>\n      <h2 id=\"sec-central-config\">一、单点配置驱动全站品牌与导航</h2>\n      <p>我们将站点标题、个人简介、社交入口、分类字典、每页文章数乃至音乐盒默认折叠状态全部收拢在 <code>js/config.js</code> 中。任何组件都不硬编码站点名字，只需修改一处即可全局生效：</p>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>javascript · js/config.js</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code><span class=\"tok-kw\">export</span> <span class=\"tok-kw\">const</span> SITE_CONFIG = {\n  brand: {\n    title: <span class=\"tok-str\">&quot;晴空手记&quot;</span>,\n    typewriterSubtitle: <span class=\"tok-str\">&quot;记录代码、学习与生活里的微小发现。&quot;</span>,\n    heroBannerImage: <span class=\"tok-str\">&quot;./assets/images/hero-coastal-sky.jpg&quot;</span>\n  },\n  appearance: {\n    defaultTheme: <span class=\"tok-str\">&quot;auto&quot;</span>,\n    postsPerPage: <span class=\"tok-num\">5</span>,\n    enableParticlesByDefault: true\n  }\n};</code></pre></div>\n      <h2 id=\"sec-scroll-restoration\">二、路由切换淡入与阅读位置记忆</h2>\n      <p>使用 Hash 路由（如 <code>#/posts</code>、<code>#/post/slug</code>）在 GitHub Pages 纯静态托管环境下有一个天然优势：无论用户在哪个子页面刷新，都不会触发服务端 404，同时还能保持左下角轻音乐播放不断流。</p>\n      <p>为了让体验与原生多页同样自然，我们在每次路由跳转前以当前路由键记录 <code>window.scrollY</code>；当监听到浏览器后退/前进操作时，自动还原当时的滚动高度：</p>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>javascript · scroll-memory.js</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code><span class=\"tok-kw\">const</span> scrollMemory = <span class=\"tok-kw\">new</span> <span class=\"tok-ty\">Map</span>();\n\n<span class=\"tok-kw\">function</span> <span class=\"tok-fn\">saveCurrentScroll</span>(routeKey) {\n  scrollMemory.<span class=\"tok-fn\">set</span>(routeKey, window.scrollY);\n}\n\n<span class=\"tok-kw\">function</span> <span class=\"tok-fn\">restoreScrollAfterRender</span>(routeKey, isPopNavigation) {\n  <span class=\"tok-kw\">if</span> (isPopNavigation &amp;&amp; scrollMemory.<span class=\"tok-fn\">has</span>(routeKey)) {\n    <span class=\"tok-fn\">requestAnimationFrame</span>(() =&gt; window.<span class=\"tok-fn\">scrollTo</span>({ top: scrollMemory.<span class=\"tok-fn\">get</span>(routeKey), behavior: <span class=\"tok-str\">&quot;instant&quot;</span> }));\n  } <span class=\"tok-kw\">else</span> {\n    window.<span class=\"tok-fn\">scrollTo</span>({ top: <span class=\"tok-num\">0</span>, behavior: <span class=\"tok-str\">&quot;instant&quot;</span> });\n  }\n}</code></pre></div>\n      <h2 id=\"sec-longevity\">三、五年后依然能一键跑起来的确定感</h2>\n      <blockquote class=\"callout-box callout-note\"><p><strong>💡 补充说明</strong></p><p>不把生命力寄托在易碎的黑盒插件上，依靠浏览器原生支持的 CSS 变量、ES Modules 与干净的标准 Markdown 文件，五年后换一台新电脑，依然只需三秒就能继续写作。</p></blockquote>"
  },
  {
    "slug": "attention-mechanism-dimension-walkthrough",
    "title": "Transformer 自注意力机制手推笔记：缩放点积为什么一定要除以 √d_k？",
    "category": "学习笔记",
    "tags": [
      "机器学习",
      "Transformer",
      "数学推导",
      "深度学习"
    ],
    "date": "2026-11-19",
    "updated": "2026-11-20",
    "readingMinutes": 3,
    "wordCount": "399",
    "featured": false,
    "cover": "./assets/images/cover-library-light.jpg",
    "summary": "重读《Attention Is All You Need》时顺手把方差推导抄在了方格本上：当特征维度 d_k 变大时，不加缩放的点积如何把 Softmax 推向梯度消失的饱和区。",
    "content": "<p>第一次读《Attention Is All You Need》原文第 3.2.1 节时，作者只用一句简短的脚注解释了为什么要把点积除以 <code>\\sqrt d_k</code>。周末在图书馆重新手推了一遍概率分布假设，把完整过程整理在这里备忘。</p>\n      <h2 id=\"sec-formula-review\">一、缩放点积注意力公式回顾</h2>\n      <p>给定查询矩阵 <code>Q</code>、键矩阵 <code>K</code> 与值矩阵 <code>V</code>，缩放点积注意力（Scaled Dot-Product Attention）定义为：</p>\n      <div class=\"math-block\" role=\"math\" aria-label=\"Attention(Q, K, V) = softmax( QK^T / \\sqrt{d_k} ) V\"><span>Attention(Q, K, V) = softmax( QK<sup>T</sup> / &radic;(d<sub>k</sub>) ) V</span><span class=\"math-block-caption\">式 1：引入缩放因子 1 / √d_k 后的标准自注意力表达</span></div>\n      <h2 id=\"sec-variance-proof\">二、从独立同分布假设看方差膨胀</h2>\n      <p>假设向量 <code>q</code> 和 <code>k</code> 的各个分量相互独立，且均服从均值为 <code>0</code>、方差为 <code>1</code> 的标准分布：</p>\n      <ul><li>期望：<code>E[q_i * k_i] = E[q_i] * E[k_i] = 0</code></li><li>单项方差：<code>Var(q_i * k_i) = 1</code></li></ul>\n      <p>将 <code>d_k</code> 个独立分量求和得到内积 <code>s = q · k</code> 时，方差会随维度线性累加：</p>\n      <div class=\"math-block\" role=\"math\" aria-label=\"Var( \\Sigma_{i=1..d_k} q_i k_i ) = d_k \\Rightarrow Var( (q \\cdot k) / \\sqrt{d_k} ) = 1\"><span>Var( &Sigma;<sub>i=1..d<sub>k</sub></sub> q<sub>i</sub> k<sub>i</sub> ) = d<sub>k</sub> &rArr; Var( (q &middot; k) / &radic;(d<sub>k</sub>) ) = 1</span><span class=\"math-block-caption\">式 2：除以 √d_k 将内积的标准差重新拉回 1，避免极值垄断 Softmax 权重</span></div>\n      <h2 id=\"sec-numerical-verify\">三、十行代码直观验证梯度差异</h2>\n      <p>假设单头维度 <code>d_k = 128</code>，如果不除以 <code>11.31</code>，内积张量中很容易出现相差 <code>20</code> 以上的极值，导致 <code>softmax</code> 输出接近硬独热分布，反向传播时的梯度趋近于零：</p>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>python · verify_attention_scale.py</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code><span class=\"tok-kw\">import</span> torch\n\ntorch.<span class=\"tok-fn\">manual_seed</span>(<span class=\"tok-num\">42</span>)\nd_k = <span class=\"tok-num\">128</span>\nq = torch.<span class=\"tok-fn\">randn</span>(<span class=\"tok-num\">1</span>, <span class=\"tok-num\">8</span>, d_k, requires_grad=<span class=\"tok-kw\">True</span>)\nk = torch.<span class=\"tok-fn\">randn</span>(<span class=\"tok-num\">1</span>, <span class=\"tok-num\">8</span>, d_k)\n\nraw_scores = q @ k.<span class=\"tok-fn\">transpose</span>(-<span class=\"tok-num\">2</span>, -<span class=\"tok-num\">1</span>)          <span class=\"tok-cm\"># 标准差约 11.2，极值差距悬殊</span>\nscaled_scores = raw_scores / (d_k ** <span class=\"tok-num\">0.5</span>)     <span class=\"tok-cm\"># 标准差稳定在 1.0 左右，分布平滑</span>\n<span class=\"tok-fn\">print</span>(<span class=\"tok-str\">&quot;未缩放最大概率:&quot;</span>, torch.<span class=\"tok-fn\">softmax</span>(raw_scores, dim=-<span class=\"tok-num\">1</span>).<span class=\"tok-fn\">max</span>().<span class=\"tok-fn\">item</span>())\n<span class=\"tok-fn\">print</span>(<span class=\"tok-str\">&quot;缩放后最大概率:&quot;</span>, torch.<span class=\"tok-fn\">softmax</span>(scaled_scores, dim=-<span class=\"tok-num\">1</span>).<span class=\"tok-fn\">max</span>().<span class=\"tok-fn\">item</span>())</code></pre></div>\n      <blockquote class=\"callout-box callout-tip\"><p><strong>✨ 实践小贴士</strong></p><p>数学公式里看似不起眼的一个常数分母，往往对应着深度网络训练初期数值稳定性的关键护栏。</p></blockquote>"
  },
  {
    "slug": "late-autumn-coastal-slow-train",
    "title": "十一月末的海边慢车：带着旧相机与半本诗集去吹晴天的风",
    "category": "生活随记",
    "tags": [
      "海岸慢车",
      "摄影日常",
      "散步",
      "随笔"
    ],
    "date": "2026-11-12",
    "updated": "2026-11-12",
    "readingMinutes": 3,
    "wordCount": "577",
    "featured": false,
    "cover": "./assets/images/cover-coastal-train.jpg",
    "summary": "把手机调成勿扰模式，买一张早上八点半的单节海岸慢车票。当列车驶出隧道、整片晴空与反光的海面同时撞进车窗时，攒了一整周的疲惫忽然就轻了下来。",
    "content": "<p>连续两周埋头改重构分支之后，周六早上醒来看到窗帘缝隙里漏进一道格外清亮的蓝光。看了一眼天气预报：晴，能见度二十二公里，微风。几乎没有犹豫，把充好电的富士相机和那本读了一半的小开本随笔塞进帆布包，出门赶上了早班慢车。</p>\n      <h2 id=\"sec-window-seat\">一、靠窗座位与驶出隧道的三秒钟</h2>\n      <p>我很喜欢非热门时段的地方沿海支线列车。米白与天蓝涂装的单节列车停在安静的露天月台边，车厢里只有零星背着画板的学生和拎着竹篮的老人，车轮压过铁轨接缝时发出规律的「咔哒——咔哒」声，像某种让人安心的节拍器。</p>\n      <figure><img src=\"./assets/images/cover-coastal-train.jpg\" alt=\"停靠在海边露天月台的白蓝涂装慢车\" loading=\"lazy\" data-lightbox=\"./assets/images/cover-coastal-train.jpg\" data-caption=\"图 1：上午九点四十分的无人看守海边小站月台（点击可放大查看插画细节）\" /><figcaption>图 1：上午九点四十分的无人看守海边小站月台（点击可放大查看插画细节）</figcaption></figure>\n      <p>列车穿过最后一段山体隧道的瞬间，原本昏暗的车厢被骤然涌入的日光填满——左手边是层层叠叠向天际推开的白色积云，右手边则是泛着碎银色波光的海湾。那一刻甚至舍不得立刻举起取景器，只想安静地多看几眼。</p>\n      <h2 id=\"sec-small-discoveries\">二、散步途中记在备忘录里的三件小事</h2>\n      <ol><li>无人小站月台木棚下的长椅晒着暖洋洋的太阳，海风吹过来带着一点点咸味。</li><li>海堤边的自动贩卖机已经换上了热饮红标，热柠檬茶握在手里刚刚好暖透指尖。</li><li>傍晚四点五十分之后，西边的云脚会先变成杏色，再慢慢晕开一层很轻的樱粉色，只持续不到十五分钟。</li></ol>\n      <figure><img src=\"./assets/images/cover-sunset-town.jpg\" alt=\"傍晚返程前走过的安静坡道与街角书店\" loading=\"lazy\" data-lightbox=\"./assets/images/cover-sunset-town.jpg\" data-caption=\"图 2：返程前在坡道街角偶遇的旧书店与单车\" /><figcaption>图 2：返程前在坡道街角偶遇的旧书店与单车</figcaption></figure>\n      <blockquote><p>写代码讲究确定性与高效率，但生活好像恰恰相反——那些没有明确目的地的绕路、在月台多等一班车的二十分钟，反而在记忆里留存得最久。</p></blockquote>"
  },
  {
    "slug": "web-animation-reduced-motion-practice",
    "title": "前端微交互的边界：从 IntersectionObserver 到 prefers-reduced-motion 无障碍实践",
    "category": "技术实践",
    "tags": [
      "动效设计",
      "前端性能",
      "无障碍",
      "Web API"
    ],
    "date": "2026-11-04",
    "updated": "2026-11-06",
    "readingMinutes": 3,
    "wordCount": "391",
    "featured": false,
    "cover": "./assets/images/cover-study-desk.jpg",
    "summary": "好的博客动效应当像推开一扇顺滑的木窗：有恰到好处的阻尼反馈，却从不喧宾夺主。本文分享卡片微悬停、单次滚动浮现与减少动态效果的工程实现。",
    "content": "<p>在做前端视觉时，很容易陷入两个极端：要么完全静态显得生硬，要么每个元素都在上下浮动、缩放弹跳。经过反复调试，我把个人博客的动效收敛为三条准则：</p>\n      <ul><li><strong>只动合成层属性</strong>：仅对 <code>transform</code> 与 <code>opacity</code> 做过渡，严禁过渡 <code>height</code>、<code>margin</code> 或 <code>top</code> 引发重排（Reflow）。</li><li><strong>滚动入场只播一次</strong>：卡片进入视口完成 <code>12px</code> 上浮淡入后立即调用 <code>observer.unobserve(el)</code>，往回翻看文章时不再反复闪烁。</li><li><strong>渐进增强兜底</strong>：默认 CSS 保证元素 <code>opacity: 1</code> 可见；仅当脚本确认环境就绪且未开启减动效时，才挂载入场过渡类。</li></ul>\n      <h2 id=\"sec-timing-table\">一、全站微交互时长与缓动规范</h2>\n      <div class=\"table-scroll-wrapper\"><table><thead><tr><th>交互场景</th><th>位移 / 缩放幅度</th><th>过渡时长</th><th>缓动曲线</th><th>减动效模式行为</th></tr></thead><tbody><tr><td>首屏标题组入场</td><td><code>translateY(14px -&gt; 0)</code></td><td><code>700ms</code></td><td><code>cubic-bezier(0.22, 1, 0.36, 1)</code></td><td>直接静态呈现，无位移等待</td></tr><tr><td>文章卡片悬停</td><td>卡片 <code>-4px</code>，封面 <code>scale(1.04)</code></td><td><code>280ms</code></td><td><code>cubic-bezier(0.22, 1, 0.36, 1)</code></td><td>仅保留边框高亮色变化</td></tr><tr><td>列表滚动渐显</td><td><code>translateY(12px -&gt; 0)</code>（单次）</td><td><code>480ms</code></td><td><code>cubic-bezier(0.22, 1, 0.36, 1)</code></td><td>跳过观察器，立即完全可见</td></tr></tbody></table></div>\n      <h2 id=\"sec-reduced-motion-code\">二、同时兼顾系统偏好与用户手动开关</h2>\n      <p>除了通过媒体查询监听系统级的 <code>(prefers-reduced-motion: reduce)</code>，我们还在粒子控制器中联动了该信号，一旦检测到减动效需求便立即停止 <code>requestAnimationFrame</code> 循环，节省笔记本续航：</p>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>javascript · motion-guard.js</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code><span class=\"tok-kw\">const</span> motionMedia = window.<span class=\"tok-fn\">matchMedia</span>(<span class=\"tok-str\">&quot;(prefers-reduced-motion: reduce)&quot;</span>);\n\n<span class=\"tok-kw\">export</span> <span class=\"tok-kw\">function</span> <span class=\"tok-fn\">shouldReduceMotion</span>() {\n  <span class=\"tok-kw\">return</span> motionMedia.matches || document.documentElement.dataset.reducedMotion === <span class=\"tok-str\">&quot;true&quot;</span>;\n}</code></pre></div>"
  },
  {
    "slug": "rust-ownership-mental-model-notes",
    "title": "《深入浅出 Rust》读书笔记（一）：把所有权、借用与生命周期画成内存草图",
    "category": "学习笔记",
    "tags": [
      "Rust",
      "系统编程",
      "读书笔记",
      "内存安全"
    ],
    "date": "2026-10-27",
    "updated": "2026-10-29",
    "readingMinutes": 3,
    "wordCount": "385",
    "featured": false,
    "cover": "./assets/images/cover-library-light.jpg",
    "summary": "初学 Rust 最容易和借用检查器（Borrow Checker）较劲。换一个视角，把 &T 与 &mut T 理解成编译期静态验证的「读写锁契约」，很多报错信息一下子就变得通情达理了。",
    "content": "<p>写惯了带垃圾回收（GC）的 JavaScript/TypeScript 之后，刚接触 Rust 的前两周几乎每天都在和编译器报错打交道。这周读完《深入浅出 Rust》前半部分，试着用前端熟悉的状态不可变思维重新梳理了一遍所有权模型。</p>\n      <h2 id=\"sec-rwlock-analogy\">一、借用规则其实就是编译期的读写锁</h2>\n      <p>Rust 的核心所有权与借用铁律，本质上是为了在编译期彻底消除<strong>「可变状态 + 共享别名（Shared Mutability）」</strong>同时出现：</p>\n      <ol><li>同一作用域时刻，要么拥有<strong>任意多个不可变引用 <code>&amp;T</code></strong>（共享只读），要么只拥有<strong>唯一一个可变引用 <code>&amp;mut T</code></strong>（独占读写）。</li><li>引用的存活区间绝不能超过被引用值（Owner）本身的生命周期，从根源杜绝悬垂指针（Dangling Pointer）。</li></ol>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>rust · src/excerpt.rs</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code><span class=\"tok-cm\">// 利用切片引用零拷贝提取文章首行标题，生命周期保证返回值不越过正文文本存活期</span>\n<span class=\"tok-kw\">pub</span> <span class=\"tok-kw\">fn</span> extract_first_heading&lt;&#x27;a&gt;(markdown: &amp;&#x27;a <span class=\"tok-ty\">str</span>) -&gt; <span class=\"tok-ty\">Option</span>&lt;&amp;&#x27;a <span class=\"tok-ty\">str</span>&gt; {\n    markdown\n        .<span class=\"tok-fn\">lines</span>()\n        .<span class=\"tok-fn\">find</span>(|line| line.<span class=\"tok-fn\">starts_with</span>(<span class=\"tok-str\">&quot;# &quot;</span>))\n        .<span class=\"tok-fn\">map</span>(|line| line.<span class=\"tok-fn\">trim_start_matches</span>(<span class=\"tok-str\">&quot;# &quot;</span>).<span class=\"tok-fn\">trim</span>())\n}</code></pre></div>\n      <h2 id=\"sec-nll-tip\">二、非词法作用域生命周期（NLL）带来的便利</h2>\n      <p>早期学习资料里常提到引用会一直持续到花括号 <code>}</code> 结束，但现代 Rust 编译器早已支持 <strong>Non-Lexical Lifetimes (NLL)</strong>：只要某个只读借用在后续代码里不再被读取，它的借用期就会在最后一次使用处自动结束，紧接着声明 <code>&amp;mut</code> 完全合法。</p>\n      <blockquote class=\"callout-box callout-tip\"><p><strong>✨ 实践小贴士</strong></p><p>遇到生命周期标注困惑时，不要急着按编译器提示盲目加静态标注或到处 <code>.clone()</code>，先在纸上画出「谁持有堆内存、谁只是借来看一眼」，往往两分钟就能理顺。</p></blockquote>"
  },
  {
    "slug": "cli-note-sync-tool-with-rust",
    "title": "周末造轮子：用 Rust 写一个本地 Markdown 双链与图片体积巡检小工具",
    "category": "技术实践",
    "tags": [
      "Rust",
      "命令行工具",
      "Markdown",
      "效率工具"
    ],
    "date": "2026-10-15",
    "updated": "2026-10-16",
    "readingMinutes": 3,
    "wordCount": "350",
    "featured": false,
    "cover": "./assets/images/cover-night-code.svg",
    "summary": "当博客与本地知识库积累到两百多篇笔记后，失效的相对路径插图和超过 2MB 的未压缩截图开始拖慢加载。花一个周日下午写了个毫秒级巡检 CLI。",
    "content": "<p>写博客时间久了，最怕两件事：一是旧文章里的配图路径重构后悄悄 404 了自己却不知道；二是随手拖进仓库的一张高分屏 PNG 截图体积高达 <code>4.8MB</code>，直接让移动端读者的首屏加载卡顿好几秒。</p>\n      <h2 id=\"sec-cli-goals\">一、工具需求拆解</h2>\n      <ul><li>递归扫描指定目录下所有 <code>.md</code> 源文件中的本地图片与内部文章链接引用。</li><li>校验目标文件是否存在，并标记体积超过 <code>600KB</code> 或缺少替代文本描述的资源。</li><li>输出清晰的终端诊断报告，并在 GitHub Actions 中支持非零退出码拦截。</li></ul>\n      <div class=\"code-block-card\"><div class=\"code-block-toolbar\"><span class=\"code-dots\"><span></span><span></span><span></span></span><span>bash · 终端运行示例</span><button type=\"button\" class=\"code-copy-btn\" data-copy-code>复制代码</button></div><pre><code>$ note-doctor check ./content --max-image-kb <span class=\"tok-num\">600</span>\n✓ Scanned <span class=\"tok-num\">214</span> markdown notes &amp; <span class=\"tok-num\">86</span> media files in <span class=\"tok-num\">14.2ms</span>\n! [WARN] assets/raw/screenshot-retinal.png (<span class=\"tok-num\">1</span>,<span class=\"tok-num\">842</span> KB &gt; <span class=\"tok-num\">600</span> KB) -&gt; 建议转为 WebP/JPG\n✓ All internal <span class=\"tok-cm\">#/post/* links and image paths are valid!</span></code></pre></div>\n      <h2 id=\"sec-perf-compare\">二、不同实现方案扫描耗时小记</h2>\n      <p>借着这个小项目顺手对比了原本的脚本与 Rust 多线程（<code>ignore</code> + <code>rayon</code>）在两百余篇文档规模下的冷启动表现：从约 <code>310ms</code> 缩短到了 <code>14ms</code>，放进 Git <code>pre-commit</code> 钩子里几乎毫无体感延迟。</p>"
  },
  {
    "slug": "browser-rendering-pipeline-and-cls",
    "title": "浏览器渲染流水线重读笔记：为什么一张未声明尺寸的插画会毁掉阅读体验",
    "category": "学习笔记",
    "tags": [
      "前端性能",
      "浏览器原理",
      "Core Web Vitals",
      "HTML"
    ],
    "date": "2026-09-28",
    "updated": "2026-09-29",
    "readingMinutes": 3,
    "wordCount": "350",
    "featured": false,
    "cover": "./assets/images/cover-sky-cloud.svg",
    "summary": "正读到关键段落，上方一张慢悠悠加载出来的配图突然把文字往下顶开三百像素——复盘累积布局偏移（CLS）的成因与现代响应式图片加载策略。",
    "content": "<p>大家在手机上浏览技术文章时一定遇到过这种恼人的瞬间：眼睛刚刚看准某一行代码，文章上方的一张大图终于解码完成，瞬间把整篇正文往下挤开一大截。这种现象在 Web 性能指标里被称为<strong>累积布局偏移（Cumulative Layout Shift, CLS）</strong>。</p>\n      <h2 id=\"sec-cls-formula\">一、CLS 是如何量化布局跳动的？</h2>\n      <p>浏览器通过「影响比例（Impact Fraction）」与「距离比例（Distance Fraction）」的乘积来衡量单次非预期偏移分数：</p>\n      <div class=\"math-block\" role=\"math\" aria-label=\"Layout\\ Shift\\ Score = Impact\\ Fraction \\times Distance\\ Fraction &lt; 0.1\"><span>Layout\\ Shift\\ Score = Impact\\ Fraction &times; Distance\\ Fraction &lt; 0.1</span><span class=\"math-block-caption\">式 1：Core Web Vitals 中布局稳定性的核心计算模型（小于 0.1 为优秀体验）</span></div>\n      <h2 id=\"sec-fix-patterns\">二、三步消除博客图片引发的重排</h2>\n      <ol><li><strong>显式预留宽高比</strong>：为卡片封面容器声明固定比例或高度，配合 <code>object-fit: cover</code>，在图片字节尚未到达前就把版面坑位稳稳占住。</li><li><strong>非首屏图片按需延迟加载</strong>：首屏背景图正常高优加载，而下方列表与正文插图统一加上 <code>loading=&quot;lazy&quot;</code> 与 <code>decoding=&quot;async&quot;</code>。</li><li><strong>装饰资源绝不阻塞主线程</strong>：背景粒子画布在页面主体渲染完成后再温和启动，且进入阅读页立即静默。</li></ol>"
  },
  {
    "slug": "sunday-morning-desk-and-pour-over",
    "title": "周日清晨的书桌整理术：浅烘埃塞手冲、方格笔记本与安静的两小时",
    "category": "生活随记",
    "tags": [
      "书桌日常",
      "手冲咖啡",
      "周末记录",
      "阅读"
    ],
    "date": "2026-09-14",
    "updated": "2026-09-14",
    "readingMinutes": 3,
    "wordCount": "350",
    "featured": false,
    "cover": "./assets/images/cover-sunset-town.jpg",
    "summary": "把桌面上散落了一周的数据线收进木盒，烧一壶 92℃ 的水冲一杯柑橘调的耶加雪菲。在打开编辑器之前，先用纸笔把下周想做的事慢慢写下来。",
    "content": "<p>工作日的书桌总是越用越满：测试用的手机、两三根不同接口的充电线、贴满便签的显示器边框。到了周日早晨，我习惯先花十五分钟把桌面彻底清空，只留下键盘、一只陶瓷杯和一本摊开的 B5 方格本。</p>\n      <h2 id=\"sec-coffee-recipe\">一、最近常冲的一支水洗耶加雪菲参数</h2>\n      <p>进入秋天之后特别偏爱干净明亮的花果酸质，记录一下最近稳定好喝的一组懒人三段式冲煮比例：</p>\n      <div class=\"table-scroll-wrapper\"><table><thead><tr><th>咖啡豆风味</th><th>粉水比</th><th>水温</th><th>研磨度</th><th>分段注水时间轴</th></tr></thead><tbody><tr><td>埃塞俄比亚 · 水洗耶加雪菲（柑橘 / 白花 / 伯爵茶感）</td><td><code>15g : 225ml</code> (1:15)</td><td><code>92℃</code></td><td>中细研磨（白砂糖颗粒感）</td><td><code>0:00</code> 闷蒸 30ml -&gt; <code>0:30</code> 绕圈至 135ml -&gt; <code>1:15</code> 中心注水至 225ml（<code>2:05</code> 移走滤杯）</td></tr></tbody></table></div>\n      <h2 id=\"sec-paper-first\">二、先在纸上画草图，再打开屏幕</h2>\n      <p>我越来越发现，一上来就盯着闪烁的光标很容易陷入局部细节。趁着咖啡还温热的那半小时，不看任何消息推送，用钢笔在方格纸上画几笔组件结构或者梳理一下这周学到的新概念，思路反而比直接敲键盘清晰得多。</p>\n      <p>愿你在这个周末，也能拥有一段不被打扰的晴朗时光。</p>"
  }
];
