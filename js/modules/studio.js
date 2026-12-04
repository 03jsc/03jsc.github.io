/**
 * ============================================================================
 * 晴空手记 — 本地可视化 Markdown 写作工作台 (studio.js)
 * 特性：
 * 1. 分栏所见即所得：左侧编辑元信息与 Markdown，右侧 1:1 实时渲染正文排版（代码、公式、表格、提示框）；
 * 2. 自动草稿保护：输入内容实时持久化至 localStorage，刷新不丢失；
 * 3. 一键导出标准 .md 文件（支持现代浏览器直接存盘至 content/posts/ 目录）。
 * ============================================================================
 */

import { SITE_CONFIG } from "../config.js";

const DRAFT_STORAGE_KEY = "qk_studio_draft_v1";

const BUILTIN_COVERS = [
  { label: "晴空海岸步道 (hero-coastal-sky.jpg)", value: "./assets/images/hero-coastal-sky.jpg" },
  { label: "午后窗边书桌 (cover-study-desk.jpg)", value: "./assets/images/cover-study-desk.jpg" },
  { label: "海边慢车月台 (cover-coastal-train.jpg)", value: "./assets/images/cover-coastal-train.jpg" },
  { label: "图书馆午后光束 (cover-library-light.jpg)", value: "./assets/images/cover-library-light.jpg" },
  { label: "薄暮坡道书店 (cover-sunset-town.jpg)", value: "./assets/images/cover-sunset-town.jpg" },
  { label: "静谧夜色终端 (cover-night-code.svg)", value: "./assets/images/cover-night-code.svg" }
];

function getDefaultDraft() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    title: "周末折腾小记：在晴空手记里写下第一篇新笔记",
    slug: "weekend-coding-and-sky-note",
    category: "技术实践",
    tags: "前端实践, 学习记录, 随笔",
    featured: false,
    cover: "./assets/images/cover-study-desk.jpg",
    date: today,
    summary: "用本地实时预览写作台快速排版代码、公式与插图，保存为标准 Markdown 后一行命令即可更新全站与 RSS 订阅源。",
    body: `在这里开始记录今天的技术发现、读书推导或生活瞬间……

## 一、插入一段带语法着色的代码 {#sec-demo-code}

点击上方快捷工具栏即可插入常用块级语法，右侧会实时呈现最终阅读效果：

\`\`\`javascript hello-qingkong.js
export function greetAuthor(name = "忆宸") {
  const now = new Date().toLocaleDateString("zh-CN");
  return \`你好，\${name}！今天是 \${now}，愿写字愉快。\`;
}
\`\`\`

## 二、数学公式与语义提示框 {#sec-demo-math}

$$
Attention(Q, K, V) = softmax( QK^T / \\sqrt{d_k} ) V
| 式 1：使用双美元符号包裹即可渲染带图注的独立公式块
$$

> [!TIP]
> 写完后点击左上角「导出 .md 文件」保存到 \`content/posts/\` 目录，再运行 \`python scripts/build_blog.py\` 即可一键发布！

| 分类名称 | 适合记录的内容 | 默认封面建议 |
| :--- | :--- | :--- |
| \`技术实践\` | 项目复盘、排错笔记、源码剖析 | 窗边书桌 / 夜色终端 |
| \`学习笔记\` | 课程推导、读书摘录、论文精读 | 图书馆午后光束 |
| \`生活随记\` | 周末旅途、追番感想、日常摄影 | 海边慢车 / 薄暮街角 |
`
  };
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMathInline(expr) {
  return escapeHtml(expr.trim())
    .replace(/\\ge/g, "&ge;")
    .replace(/\\le/g, "&le;")
    .replace(/\\times/g, "&times;")
    .replace(/\\cdot/g, "&middot;")
    .replace(/\\approx/g, "&approx;")
    .replace(/\\Rightarrow/g, "&rArr;")
    .replace(/\\rightarrow/g, "&rarr;")
    .replace(/\\Sigma/g, "&Sigma;")
    .replace(/\\sqrt\{([^}]+)\}/g, "&radic;($1)")
    .replace(/\\sqrt/g, "&radic;")
    .replace(/_\{([^}]+)\}/g, "<sub>$1</sub>")
    .replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>")
    .replace(/_([a-zA-Z0-9])/g, "<sub>$1</sub>")
    .replace(/\^([a-zA-Z0-9])/g, "<sup>$1</sup>");
}

function renderInlineMd(text) {
  const stash = [];
  let s = text.replace(/(`+)(.+?)\1/g, (_, ticks, code) => {
    const idx = stash.length;
    const cleaned = ticks.length > 1 ? code.trim() : code;
    stash.push(`<code>${escapeHtml(cleaned)}</code>`);
    return `\x00CODE${idx}\x00`;
  });

  s = escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  stash.forEach((htmlFrag, idx) => {
    s = s.replace(`\x00CODE${idx}\x00`, htmlFrag);
  });
  return s;
}

export function compileMarkdownPreview(mdBody = "") {
  const lines = mdBody.split(/\r?\n/);
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const info = trimmed.slice(3).trim();
      const [lang = "code", ...rest] = info.split(/\s+/);
      const label = rest.length ? `${lang} · ${rest.join(" ")}` : lang;
      i += 1;
      const buf = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1;
      out.push(`
        <div class="code-block-card">
          <div class="code-block-toolbar">
            <span class="code-dots"><span></span><span></span><span></span></span>
            <span>${escapeHtml(label)}</span>
            <button type="button" class="code-copy-btn" data-copy-code>复制代码</button>
          </div>
          <pre><code>${escapeHtml(buf.join("\n"))}</code></pre>
        </div>
      `);
      continue;
    }

    if (trimmed.startsWith("$$")) {
      i += 1;
      const buf = [];
      while (i < lines.length && !lines[i].trim().startsWith("$$")) {
        buf.push(lines[i].trim());
        i += 1;
      }
      i += 1;
      const joined = buf.join(" ");
      const [formula, cap = ""] = joined.split("|");
      out.push(`
        <div class="math-block" role="math">
          <span>${formatMathInline(formula || "")}</span>
          ${cap.trim() ? `<span class="math-block-caption">${escapeHtml(cap.trim())}</span>` : ""}
        </div>
      `);
      continue;
    }

    const headMatch = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (headMatch) {
      const lvl = headMatch[1].length;
      const cleanTitle = headMatch[2].replace(/\s*\{#[a-zA-Z0-9_-]+\}\s*$/, "");
      out.push(`<h${lvl}>${renderInlineMd(cleanTitle)}</h${lvl}>`);
      i += 1;
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^\s)]+)(?:\s+"([^"]+)")?\)$/);
    if (imgMatch) {
      const [, alt, src, cap] = imgMatch;
      const caption = cap || alt;
      out.push(`
        <figure>
          <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" data-lightbox="${escapeHtml(src)}" data-caption="${escapeHtml(caption)}" />
          <figcaption>${escapeHtml(caption)}</figcaption>
        </figure>
      `);
      i += 1;
      continue;
    }

    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1].trim())
    ) {
      const splitCells = (r) =>
        r
          .trim()
          .replace(/^\||\|$/g, "")
          .split(/(?<!\\)\|/)
          .map((c) => c.trim().replace(/\\\|/g, "|"));

      const headers = splitCells(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitCells(lines[i]));
        i += 1;
      }
      out.push(`
        <div class="table-scroll-wrapper">
          <table>
            <thead><tr>${headers.map((h) => `<th>${renderInlineMd(h)}</th>`).join("")}</tr></thead>
            <tbody>${rows
              .map((r) => `<tr>${r.map((c) => `<td>${renderInlineMd(c)}</td>`).join("")}</tr>`)
              .join("")}</tbody>
          </table>
        </div>
      `);
      continue;
    }

    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const alertMatch = (qLines[0] || "").match(/^\[!(NOTE|TIP|IMPORTANT|WARNING)\]\s*(.*)$/i);
      if (alertMatch) {
        const kind = alertMatch[1].toUpperCase();
        const labelMap = {
          NOTE: "💡 补充说明",
          TIP: "✨ 实践小贴士",
          IMPORTANT: "📌 核心要点",
          WARNING: "⚠️ 注意事项"
        };
        const title = alertMatch[2].trim() || labelMap[kind];
        out.push(`
          <blockquote class="callout-box callout-${kind.toLowerCase()}">
            <p><strong>${escapeHtml(title)}</strong></p>
            <p>${renderInlineMd(qLines.slice(1).join(" "))}</p>
          </blockquote>
        `);
      } else {
        out.push(`<blockquote><p>${renderInlineMd(qLines.join(" "))}</p></blockquote>`);
      }
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      out.push(`<ul>${items.map((it) => `<li>${renderInlineMd(it)}</li>`).join("")}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      out.push(`<ol>${items.map((it) => `<li>${renderInlineMd(it)}</li>`).join("")}</ol>`);
      continue;
    }

    const pBuf = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(```|\$\$|#|>\s*|[-*]\s+|\d+\.\s+|!\[)/.test(lines[i].trim())
    ) {
      pBuf.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${renderInlineMd(pBuf.join(" "))}</p>`);
  }

  return out.join("\n");
}

function calcStats(body) {
  const clean = body.replace(/```[\s\S]*?```/g, " ");
  const cjk = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = (clean.match(/[a-zA-Z0-9_]+/g) || []).length;
  const total = cjk + words;
  const mins = Math.max(1, Math.ceil(total / 320));
  return { total, mins };
}

export function buildFullMarkdownFile(draft) {
  const tagsList = draft.tags
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);
  const safeSlug =
    draft.slug.trim().replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "") ||
    "new-note";

  return `---
slug: ${safeSlug}
title: ${draft.title.trim() || "未命名手记"}
category: ${draft.category}
tags: [${tagsList.join(", ")}]
date: ${draft.date}
updated: ${draft.date}
featured: ${draft.featured ? "true" : "false"}
cover: ${draft.cover.trim() || "./assets/images/cover-study-desk.jpg"}
summary: ${draft.summary.trim().replace(/\r?\n/g, " ")}
---

${draft.body.trim()}
`;
}

export function mountStudioView(containerEl, { showToast, copyText }) {
  let draft = getDefaultDraft();
  let editingFilename = "";
  let localServerActive = false;

  try {
    const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      draft = { ...draft, ...parsed };
      editingFilename = parsed.editingFilename || "";
    }
  } catch {}

  containerEl.innerHTML = `
    <div class="page-container" style="max-width: 1320px;">
      <div class="studio-toolbar-card">
        <div style="flex:1; min-width:260px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <span class="section-badge" id="studio-conn-badge">检测本地创作引擎…</span>
            <span id="studio-editing-label" style="font-size:0.8rem; color:var(--color-primary); font-weight:600;"></span>
          </div>
          <h2 style="margin:6px 0 4px; font-size:1.26rem; color:var(--text-heading);">✍️ 晴空写作台（Markdown 实时创作与管理）</h2>
          <div id="studio-post-picker-row" style="display:none; margin-top:8px; flex-wrap:wrap; gap:8px; align-items:center;">
            <select id="studio-existing-select" style="padding:5px 10px; border-radius:8px; border:1px solid var(--border-strong); background:var(--bg-card-subtle); font-size:0.84rem; max-width:360px;">
              <option value="">📂 选择一篇已有文章读取修改…</option>
            </select>
            <button type="button" class="tag-chip" id="studio-new-blank-btn">＋ 新建空白草稿</button>
            <button type="button" class="tag-chip" id="studio-trash-btn" style="display:none; color:#e15b64;">🗑️ 移入回收站</button>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
          <button type="button" class="btn-outline-sky" id="studio-copy-md">复制完整 Markdown</button>
          <button type="button" class="btn-outline-sky" id="studio-reset-tpl">恢复示例模板</button>
          <button type="button" class="profile-btn-primary" id="studio-export-md" style="width:auto; padding:9px 20px;">
            🚀 保存并发布到博客
          </button>
        </div>
      </div>

      <div class="studio-split-grid">
        <!-- 左栏：Frontmatter 元数据 + Markdown 编辑器 -->
        <section class="side-card studio-editor-pane" aria-label="Markdown 源码编辑区">
          <div class="studio-meta-grid">
            <label class="studio-field" style="grid-column: 1 / -1;">
              <span>文章标题 (Title)</span>
              <input type="text" id="st-title" value="${escapeHtml(draft.title)}" placeholder="输入清晰具体的文章标题…" />
            </label>
            <label class="studio-field">
              <span>英文别名 (Slug)</span>
              <input type="text" id="st-slug" value="${escapeHtml(draft.slug)}" placeholder="例如 rust-lifetime-notes" />
            </label>
            <label class="studio-field">
              <span>所属分类</span>
              <select id="st-category">
                ${SITE_CONFIG.categories
                  .map(
                    (c) =>
                      `<option value="${escapeHtml(c.name)}" ${draft.category === c.name ? "selected" : ""}>${escapeHtml(c.name)}</option>`
                  )
                  .join("")}
              </select>
            </label>
            <label class="studio-field">
              <span>标签（逗号分隔）</span>
              <input type="text" id="st-tags" value="${escapeHtml(draft.tags)}" placeholder="Rust, 读书笔记, 随笔" />
            </label>
            <label class="studio-field">
              <span>发布日期</span>
              <input type="date" id="st-date" value="${escapeHtml(draft.date)}" />
            </label>
            <label class="studio-field" style="grid-column: 1 / -1;">
              <span>封面插画（选择内置原创插画或输入路径）</span>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <select id="st-cover-preset" style="flex:1; min-width:200px;">
                  <option value="">-- 快速选择内置晴空插画 --</option>
                  ${BUILTIN_COVERS.map(
                    (it) =>
                      `<option value="${it.value}" ${draft.cover === it.value ? "selected" : ""}>${it.label}</option>`
                  ).join("")}
                </select>
                <input type="text" id="st-cover" value="${escapeHtml(draft.cover)}" style="flex:1.2; min-width:210px;" />
              </div>
            </label>
            <label class="studio-field" style="grid-column: 1 / -1;">
              <span>两行卡片导读摘要 (Summary)</span>
              <textarea id="st-summary" rows="2">${escapeHtml(draft.summary)}</textarea>
            </label>
            <label style="grid-column: 1 / -1; display:inline-flex; align-items:center; gap:8px; font-size:0.86rem; color:var(--text-secondary); cursor:pointer;">
              <input type="checkbox" id="st-featured" ${draft.featured ? "checked" : ""} />
              <span>设为首页「精选文章」置顶推荐</span>
            </label>
          </div>

          <!-- 快捷语法插入条 -->
          <div class="studio-snippet-bar" aria-label="快捷 Markdown 语法插入">
            <button type="button" class="tag-chip" data-insert-md="\n## 新章节标题 {#sec-id}\n\n">＋ H2 章节</button>
            <button type="button" class="tag-chip" data-insert-md="\n\`\`\`javascript example.js\nconsole.log('Hello 晴空手记');\n\`\`\`\n">＋ 代码块</button>
            <button type="button" class="tag-chip" data-insert-md="\n$$\nE = mc^2\n| 式 1：公式说明文字\n$$\n">＋ 数学公式</button>
            <button type="button" class="tag-chip" data-insert-md="\n> [!TIP]\n> 在这里写下关键实践提示或总结。\n">＋ TIP 提示框</button>
            <button type="button" class="tag-chip" data-insert-md="\n| 列一 | 列二 | 说明 |\n| :--- | :--- | :--- |\n| 示例 | 数据 | 支持容器横向滚动 |\n">＋ 表格</button>
            <button type="button" class="tag-chip" data-insert-md='\n![插画描述](./assets/images/cover-coastal-train.jpg "图注说明（点击可放大）")\n'>＋ 灯箱插图</button>
          </div>

          <textarea
            id="st-body"
            class="studio-body-textarea"
            spellcheck="false"
            placeholder="使用标准 Markdown 编写正文…"
          >${escapeHtml(draft.body)}</textarea>

          <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:var(--text-muted);">
            <span id="studio-live-stats">0 字 · 预计阅读 1 分钟</span>
            <span id="studio-save-indicator">✓ 草稿已实时保存于浏览器本地</span>
          </div>
        </section>

        <!-- 右栏：1:1 正文排版实时预览 -->
        <section class="article-main-surface studio-preview-pane" aria-label="文章实时排版预览">
          <div style="margin-bottom:18px; padding-bottom:14px; border-bottom:1px dashed var(--border-subtle);">
            <span class="category-pill" id="pv-cat" data-cat="${escapeHtml(draft.category)}">${escapeHtml(draft.category)}</span>
            <h1 id="pv-title" style="margin:10px 0 8px; font-size:1.58rem; line-height:1.35; color:var(--text-heading);"></h1>
            <p id="pv-summary" style="margin:0; font-size:0.9rem; color:var(--text-muted);"></p>
          </div>
          <div class="prose" id="pv-prose"></div>
        </section>
      </div>
    </div>
  `;

  const els = {
    title: containerEl.querySelector("#st-title"),
    slug: containerEl.querySelector("#st-slug"),
    category: containerEl.querySelector("#st-category"),
    tags: containerEl.querySelector("#st-tags"),
    date: containerEl.querySelector("#st-date"),
    coverPreset: containerEl.querySelector("#st-cover-preset"),
    cover: containerEl.querySelector("#st-cover"),
    summary: containerEl.querySelector("#st-summary"),
    featured: containerEl.querySelector("#st-featured"),
    body: containerEl.querySelector("#st-body"),
    pvCat: containerEl.querySelector("#pv-cat"),
    pvTitle: containerEl.querySelector("#pv-title"),
    pvSummary: containerEl.querySelector("#pv-summary"),
    pvProse: containerEl.querySelector("#pv-prose"),
    stats: containerEl.querySelector("#studio-live-stats"),
    saveState: containerEl.querySelector("#studio-save-indicator")
  };

  const syncPreviewAndSave = () => {
    draft = {
      title: els.title.value,
      slug: els.slug.value,
      category: els.category.value,
      tags: els.tags.value,
      date: els.date.value || new Date().toISOString().slice(0, 10),
      cover: els.cover.value,
      summary: els.summary.value,
      featured: els.featured.checked,
      body: els.body.value
    };

    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ ...draft, editingFilename })
      );
    } catch {}

    const editLabel = containerEl.querySelector("#studio-editing-label");
    const trashBtn = containerEl.querySelector("#studio-trash-btn");
    if (editLabel) {
      editLabel.textContent = editingFilename ? `正在编辑：${editingFilename}` : "当前模式：新建文章草稿";
    }
    if (trashBtn) {
      trashBtn.style.display = localServerActive && editingFilename ? "inline-flex" : "none";
    }

    els.pvCat.textContent = draft.category;
    els.pvCat.dataset.cat = draft.category;
    els.pvTitle.textContent = draft.title || "未命名文章标题";
    els.pvSummary.textContent = draft.summary;
    els.pvProse.innerHTML = compileMarkdownPreview(draft.body);

    const { total, mins } = calcStats(draft.body);
    els.stats.textContent = `正文约 ${total.toLocaleString()} 字 · 预计阅读 ${mins} 分钟`;
    els.saveState.textContent = `✓ 已自动保存 (${new Date().toLocaleTimeString("zh-CN", { hour12: false })})`;
  };

  [
    els.title,
    els.slug,
    els.category,
    els.tags,
    els.date,
    els.cover,
    els.summary,
    els.featured,
    els.body
  ].forEach((input) => {
    input?.addEventListener("input", syncPreviewAndSave);
    input?.addEventListener("change", syncPreviewAndSave);
  });

  els.coverPreset?.addEventListener("change", () => {
    if (els.coverPreset.value) {
      els.cover.value = els.coverPreset.value;
      syncPreviewAndSave();
    }
  });

  containerEl.querySelectorAll("[data-insert-md]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const snippet = btn.dataset.insertMd;
      const ta = els.body;
      const start = ta.selectionStart ?? ta.value.length;
      const end = ta.selectionEnd ?? ta.value.length;
      ta.value = ta.value.slice(0, start) + snippet + ta.value.slice(end);
      ta.focus();
      ta.selectionStart = ta.selectionEnd = start + snippet.length;
      syncPreviewAndSave();
    });
  });

  containerEl.querySelector("#studio-copy-md")?.addEventListener("click", () => {
    const fullMd = buildFullMarkdownFile(draft);
    copyText(fullMd, "已复制完整 Markdown 源码（含 YAML Frontmatter）");
  });

  containerEl.querySelector("#studio-reset-tpl")?.addEventListener("click", () => {
    const fresh = getDefaultDraft();
    editingFilename = "";
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(fresh));
    mountStudioView(containerEl, { showToast, copyText });
    showToast("已恢复默认示例模板");
  });

  // 探测本地 dev_server.py 直连引擎，支持读取已有文章与一键编译发布
  const connBadge = containerEl.querySelector("#studio-conn-badge");
  const pickerRow = containerEl.querySelector("#studio-post-picker-row");
  const existingSelect = containerEl.querySelector("#studio-existing-select");
  const exportBtn = containerEl.querySelector("#studio-export-md");

  const applyLoadedPost = (postData, fname = "") => {
    editingFilename = fname;
    els.title.value = postData.title || "";
    els.slug.value = postData.slug || "";
    els.category.value = postData.category || "技术实践";
    els.tags.value = postData.tags || "";
    els.date.value = postData.date || new Date().toISOString().slice(0, 10);
    els.cover.value = postData.cover || "./assets/images/cover-study-desk.jpg";
    els.summary.value = postData.summary || "";
    els.featured.checked = Boolean(postData.featured);
    els.body.value = postData.body || "";
    syncPreviewAndSave();
  };

  fetch("/api/list-posts")
    .then((r) => (r.ok ? r.json() : null))
    .then((res) => {
      if (!res?.ok) throw new Error("static-only");
      localServerActive = true;
      if (connBadge) {
        connBadge.textContent = `● 本地直连引擎已连接（共 ${res.posts.length} 篇源文件）`;
        connBadge.style.background = "var(--cat-study-bg)";
        connBadge.style.color = "var(--cat-study-text)";
      }
      if (pickerRow) pickerRow.style.display = "flex";
      if (existingSelect) {
        existingSelect.innerHTML =
          `<option value="">📂 选择一篇已有文章读取修改（共 ${res.posts.length} 篇）…</option>` +
          res.posts
            .map(
              (p) =>
                `<option value="${escapeHtml(p.filename)}" ${editingFilename === p.filename ? "selected" : ""}>[${escapeHtml(p.category)}] ${escapeHtml(p.date)} · ${escapeHtml(p.title)}</option>`
            )
            .join("");
      }
      syncPreviewAndSave();
    })
    .catch(() => {
      localServerActive = false;
      if (connBadge) {
        connBadge.textContent = "静态预览模式 · 支持导出 .md 文件";
      }
      if (exportBtn) {
        exportBtn.textContent = "💾 导出 .md 文章文件";
      }
    });

  existingSelect?.addEventListener("change", async () => {
    const fname = existingSelect.value;
    if (!fname) return;
    try {
      const resp = await fetch(`/api/get-post?filename=${encodeURIComponent(fname)}`);
      const data = await resp.json();
      if (data?.ok && data.post) {
        applyLoadedPost(data.post, data.filename);
        showToast(`已载入《${data.post.title}》供编辑`);
      }
    } catch {
      showToast("读取文章失败，请检查本地服务状态");
    }
  });

  containerEl.querySelector("#studio-new-blank-btn")?.addEventListener("click", () => {
    const today = new Date().toISOString().slice(0, 10);
    if (existingSelect) existingSelect.value = "";
    applyLoadedPost(
      {
        title: "",
        slug: `note-${Date.now().toString().slice(-5)}`,
        category: "技术实践",
        tags: "技术笔记",
        date: today,
        cover: "./assets/images/cover-study-desk.jpg",
        summary: "",
        featured: false,
        body: "## 一、背景与记录\n\n在这里开始写下新的内容……\n"
      },
      ""
    );
    els.title.focus();
    showToast("已开启空白新文章草稿");
  });

  containerEl.querySelector("#studio-trash-btn")?.addEventListener("click", async () => {
    if (!localServerActive || !editingFilename) return;
    if (!window.confirm(`确定将「${editingFilename}」安全移入 content/.trash/ 回收站吗？`)) {
      return;
    }
    try {
      const resp = await fetch("/api/trash-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: editingFilename })
      });
      const res = await resp.json();
      if (res?.ok) {
        editingFilename = "";
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        showToast("已安全移入 content/.trash/ 并同步更新文章列表");
        setTimeout(() => window.location.reload(), 600);
      }
    } catch {
      showToast("操作失败，请检查本地服务");
    }
  });

  containerEl.querySelector("#studio-export-md")?.addEventListener("click", async () => {
    const fullMd = buildFullMarkdownFile(draft);
    const safeSlug =
      draft.slug.trim().replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "") ||
      "new-note";
    const fileName = `${draft.date}-${safeSlug}.md`;

    if (localServerActive) {
      try {
        const resp = await fetch("/api/save-post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            markdown: fullMd,
            slug: safeSlug,
            date: draft.date,
            originalFilename: editingFilename
          })
        });
        const res = await resp.json();
        if (res?.ok) {
          editingFilename = res.filename;
          localStorage.setItem(
            DRAFT_STORAGE_KEY,
            JSON.stringify({ ...draft, editingFilename })
          );
          showToast(`🎉 已发布《${draft.title || safeSlug}》并自动更新全站与 RSS！正在跳转阅读…`);
          setTimeout(() => {
            window.location.hash = `#/post/${encodeURIComponent(res.slug)}`;
            window.location.reload();
          }, 650);
          return;
        }
      } catch {}
    }

    if ("showSaveFilePicker" in window) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [
            {
              description: "Markdown Post",
              accept: { "text/markdown": [".md"] }
            }
          ]
        });
        const writable = await handle.createWritable();
        await writable.write(fullMd);
        await writable.close();
        showToast(`已保存 ${fileName}！运行 python scripts/build_blog.py 即可更新全站`);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    const blob = new Blob([fullMd], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`已下载 ${fileName}，放入 content/posts/ 后运行 build_blog.py 即可发布`);
  });

  syncPreviewAndSave();
}
