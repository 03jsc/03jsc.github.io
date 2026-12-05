/**
 * ============================================================================
 * 忆宸手记 — 本地可视化 Markdown 写作工作台 (studio.js)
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
    title: "周末折腾小记：在忆宸手记里写下第一篇新笔记",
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

const STUDIO_MATH_MAP = [
  ["\\Longleftrightarrow", "⟺"],
  ["\\Leftrightarrow", "⇔"],
  ["\\Longrightarrow", "⟹"],
  ["\\implies", "⟹"],
  ["\\Rightarrow", "⇒"],
  ["\\rightarrow", "→"],
  ["\\mapsto", "↦"],
  ["\\iff", "⟺"],
  ["\\to", "→"],
  ["\\nsubseteq", "⊈"],
  ["\\subseteq", "⊆"],
  ["\\supseteq", "⊇"],
  ["\\subset", "⊂"],
  ["\\bigcup", "⋃"],
  ["\\bigcap", "⋂"],
  ["\\bigvee", "⋁"],
  ["\\bigwedge", "⋀"],
  ["\\cup", "∪"],
  ["\\cap", "∩"],
  ["\\notin", "∉"],
  ["\\in", "∈"],
  ["\\forall", "∀"],
  ["\\exists", "∃"],
  ["\\emptyset", "∅"],
  ["\\preceq", "≼"],
  ["\\succeq", "≽"],
  ["\\prec", "≺"],
  ["\\succ", "≻"],
  ["\\leq", "≤"],
  ["\\geq", "≥"],
  ["\\le", "≤"],
  ["\\ge", "≥"],
  ["\\neq", "≠"],
  ["\\ne", "≠"],
  ["\\approx", "≈"],
  ["\\equiv", "≡"],
  ["\\vee", "∨"],
  ["\\wedge", "∧"],
  ["\\oplus", "⊕"],
  ["\\setminus", "∖"],
  ["\\lVert", "‖"],
  ["\\rVert", "‖"],
  ["\\cdots", "⋯"],
  ["\\ldots", "…"],
  ["\\dots", "…"],
  ["\\prime", "′"],
  ["\\times", "×"],
  ["\\cdot", "·"],
  ["\\pm", "±"],
  ["\\partial", "∂"],
  ["\\nabla", "∇"],
  ["\\infty", "∞"],
  ["\\top", "⊤"],
  ["\\langle", "⟨"],
  ["\\rangle", "⟩"],
  ["\\sum", "∑"],
  ["\\prod", "∏"],
  ["\\Sigma", "Σ"],
  ["\\alpha", "α"],
  ["\\beta", "β"],
  ["\\gamma", "γ"],
  ["\\varepsilon", "ε"],
  ["\\epsilon", "ε"],
  ["\\theta", "θ"],
  ["\\lambda", "λ"],
  ["\\mu", "μ"],
  ["\\sigma", "σ"],
  ["\\mathbb{R}", "ℝ"],
  ["\\mathbb{N}", "ℕ"],
  ["\\mathbb{K}", "𝕂"],
  ["\\mathbb{S}", "𝕊"],
  ["\\mathbb{P}", "ℙ"],
  ["\\mathcal{P}", "𝒫"],
  ["\\mathcal{L}", "ℒ"],
  ["\\mathcal{B}", "ℬ"],
  ["\\mathcal{N}", "𝒩"],
  ["\\middle|", " | "],
  ["\\mid", " | "],
  ["\\qquad", " &nbsp;&nbsp;&nbsp; "],
  ["\\quad", " &nbsp; "],
  ["\\;", " "],
  ["\\,", " "],
  ["\\ell", "ℓ"],
  ["\\log", '<span class="math-rm">log</span>'],
  ["\\exp", '<span class="math-rm">exp</span>'],
  ["\\max", '<span class="math-rm">max</span>'],
  ["\\min", '<span class="math-rm">min</span>'],
  ["\\arg", '<span class="math-rm">arg </span>'],
  ["\\tanh", '<span class="math-rm">tanh</span>'],
  ["\\{", "{"],
  ["\\}", "}"],
  ["\\|", "‖"]
];

function formatMathInline(expr) {
  let s = escapeHtml(expr.trim()).replace(/\\(?:left|right)(?![a-zA-Z])/g, "");
  for (const [k, v] of STUDIO_MATH_MAP) {
    if (/[a-zA-Z]$/.test(k)) {
      const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      s = s.replace(new RegExp(`${escaped}(?![a-zA-Z])`, "g"), v);
    } else {
      s = s.split(k).join(v);
    }
  }
  for (let pass = 0; pass < 6; pass++) {
    const prev = s;
    s = s
      .replace(/\\(?:text|mathrm|operatorname|mathbf)\{([^{}]*)\}/g, '<span class="math-rm">$1</span>')
      .replace(/\\overline\{([^{}]*)\}/g, '<span class="math-overline">$1</span>')
      .replace(/\\underline\{([^{}]*)\}/g, '<span class="math-underline">$1</span>')
      .replace(/\\hat\{([^{}]*)\}/g, "$1&#770;")
      .replace(/\\sqrt\{([^{}]*)\}/g, "&radic;($1)")
      .replace(/_\{([^{}]*)\}/g, "<sub>$1</sub>")
      .replace(/\^\{([^{}]*)\}/g, "<sup>$1</sup>")
      .replace(
        /\\frac\{([^{}]*)\}\{([^{}]*)\}/g,
        '<span class="math-frac"><span class="math-num">$1</span><span class="math-den">$2</span></span>'
      );
    if (s === prev) break;
  }
  return s
    .replace(/\\sqrt(?![a-zA-Z])/g, "&radic;")
    .replace(/_([a-zA-Z0-9])/g, "<sub>$1</sub>")
    .replace(/\^([a-zA-Z0-9'′⊤+-])/g, "<sup>$1</sup>");
}

function renderInlineMd(text) {
  const stash = [];
  let s = text.replace(/(`+)(.+?)\1/g, (_, ticks, code) => {
    const idx = stash.length;
    const cleaned = ticks.length > 1 ? code.trim() : code;
    stash.push(`<code>${escapeHtml(cleaned)}</code>`);
    return `\x00INL${idx}\x00`;
  });

  s = s.replace(/(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)/g, (_, expr) => {
    const idx = stash.length;
    stash.push(`<span class="math-inline">${formatMathInline(expr)}</span>`);
    return `\x00INL${idx}\x00`;
  });

  s = escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  stash.forEach((htmlFrag, idx) => {
    s = s.replace(`\x00INL${idx}\x00`, htmlFrag);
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
      let joined = "";
      if (trimmed.endsWith("$$") && trimmed.length > 4) {
        joined = trimmed.slice(2, -2).trim();
        i += 1;
      } else {
        i += 1;
        const buf = [];
        while (i < lines.length && !lines[i].trim().startsWith("$$")) {
          buf.push(lines[i].trim());
          i += 1;
        }
        i += 1;
        joined = buf.join(" ");
      }
      const [formula, cap = ""] = joined.split(/\s+\|\|\s+|\s+\|\s+(?=(?:式|注|图|表|公式)\s*\d*)/);
      out.push(`
        <div class="math-block" role="math">
          <span>${formatMathInline(formula || "")}</span>
          ${cap.trim() ? `<span class="math-block-caption">${escapeHtml(cap.trim())}</span>` : ""}
        </div>
      `);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      out.push("<hr />");
      i += 1;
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

export function mountStudioView(containerEl, { showToast, copyText, initialPanel = "" }) {
  let draft = getDefaultDraft();
  let editingFilename = "";
  let localServerActive = false;
  const giscusCfg = SITE_CONFIG.integrations?.comments || {};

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
          <h2 style="margin:6px 0 4px; font-size:1.26rem; color:var(--text-heading);">✍️ 忆宸写作台（Markdown 实时创作与管理）</h2>
          <div id="studio-post-picker-row" style="display:none; margin-top:8px; flex-wrap:wrap; gap:8px; align-items:center;">
            <select id="studio-existing-select" style="padding:5px 10px; border-radius:8px; border:1px solid var(--border-strong); background:var(--bg-card-subtle); font-size:0.84rem; max-width:360px;">
              <option value="">📂 选择一篇已有文章读取修改…</option>
            </select>
            <button type="button" class="tag-chip" id="studio-new-blank-btn">＋ 新建空白草稿</button>
            <button type="button" class="tag-chip" id="studio-trash-btn" style="display:none; color:#e15b64;">🗑️ 移入回收站</button>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
          <button type="button" class="btn-outline-sky" id="studio-toggle-giscus-cfg" style="display:none;">💬 评论系统配置</button>
          <button type="button" class="btn-outline-sky" id="studio-toggle-site-cfg" style="display:none;">⚙️ 站点资料设置</button>
          <button type="button" class="btn-outline-sky" id="studio-toggle-music-mgr" style="display:none;">🎵 音乐歌单管理</button>
          <button type="button" class="btn-outline-sky" id="studio-copy-md">复制完整 Markdown</button>
          <button type="button" class="btn-outline-sky" id="studio-reset-tpl">恢复示例模板</button>
          <button type="button" class="profile-btn-primary" id="studio-export-md" style="width:auto; padding:9px 20px;">
            🚀 保存并发布到博客
          </button>
        </div>
      </div>

      <!-- Giscus 评论系统可视化探测与一键绑定面板（点击上方「💬 评论系统配置」展开，直接写回 js/config.js） -->
      <section id="studio-giscus-cfg-card" class="side-card" style="display:none; margin-bottom:20px; padding:20px 24px; border-color:var(--color-primary-border);">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <strong style="font-size:1.02rem; color:var(--text-heading);">💬 Giscus 评论系统（GitHub Discussions 零后端留言）</strong>
            <span class="section-badge ${giscusCfg.enabled && giscusCfg.repoId ? "" : "is-pink"}">
              ${giscusCfg.enabled && giscusCfg.repoId ? `✓ 已启用 · ${escapeHtml(giscusCfg.repo)}` : "待绑定仓库 ID"}
            </span>
          </div>
          <button type="button" class="profile-btn-primary" id="giscus-save-btn" style="width:auto; padding:7px 18px;">
            💾 保存并应用评论配置
          </button>
        </div>

        <div style="padding:12px 15px; border-radius:10px; background:var(--bg-card-subtle); border:1px solid var(--border-subtle); margin-bottom:14px; font-size:0.85rem; color:var(--text-secondary); line-height:1.72;">
          <div style="font-weight:650; color:var(--text-heading); margin-bottom:6px;">⚡ 首次启用只需在 GitHub 点三下（全程免费、无广告、自动同步本站浅色/深色主题）：</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <a href="https://github.com/new?name=03jsc.github.io&visibility=public" target="_blank" rel="noopener noreferrer" class="tag-chip local-action-chip">
              ① 新建公开仓库 03jsc.github.io ↗
            </a>
            <a href="https://github.com/03jsc/03jsc.github.io/settings" target="_blank" rel="noopener noreferrer" class="tag-chip local-action-chip">
              ② 在仓库 Settings 勾选 Discussions ↗
            </a>
            <a href="https://github.com/apps/giscus" target="_blank" rel="noopener noreferrer" class="tag-chip local-action-chip">
              ③ 安装 Giscus 官方应用 ↗
            </a>
          </div>
          <div>完成后点击下方 <strong>「🔍 一键自动检测填充」</strong>，系统会自动查询并填入 <code>repoId</code> 与 <code>categoryId</code>（也支持将 giscus.app 生成的 <code>&lt;script&gt;</code> 标签直接粘贴到下方解析框）。</div>
        </div>

        <div class="studio-meta-grid" style="grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));">
          <label class="studio-field" style="grid-column: 1 / -1;">
            <span>GitHub 公开仓库（格式：用户名/仓库名）</span>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <input
                type="text"
                id="giscus-repo-input"
                value="${escapeHtml(giscusCfg.repo || "03jsc/03jsc.github.io")}"
                placeholder="03jsc/03jsc.github.io"
                style="flex:1; min-width:220px;"
              />
              <button type="button" class="btn-outline-sky" id="giscus-lookup-btn" style="padding:7px 15px;">
                🔍 一键自动检测填充 ID
              </button>
            </div>
            <span id="giscus-lookup-msg" style="font-size:0.8rem; color:var(--color-primary); margin-top:4px; display:none;"></span>
          </label>

          <label class="studio-field">
            <span>仓库 Repository ID (data-repo-id)</span>
            <input type="text" id="giscus-repo-id" value="${escapeHtml(giscusCfg.repoId || "")}" placeholder="自动检测填充，如 R_kgDO..." />
          </label>

          <label class="studio-field">
            <span>Discussion 讨论分类名称 (data-category)</span>
            <div style="display:flex; gap:6px;">
              <input type="text" id="giscus-cat-name" value="${escapeHtml(giscusCfg.category || "Announcements")}" placeholder="Announcements" style="flex:1;" />
              <select id="giscus-cat-picker" style="display:none; max-width:150px;"></select>
            </div>
          </label>

          <label class="studio-field">
            <span>分类 Category ID (data-category-id)</span>
            <input type="text" id="giscus-cat-id" value="${escapeHtml(giscusCfg.categoryId || "")}" placeholder="自动检测填充，如 DIC_kwDO..." />
          </label>

          <label class="studio-field" style="justify-content:flex-end;">
            <span>全站评论开关</span>
            <span style="display:inline-flex; align-items:center; gap:8px; height:38px; cursor:pointer; color:var(--text-heading); font-weight:600;">
              <input type="checkbox" id="giscus-enabled-chk" ${giscusCfg.enabled ? "checked" : ""} />
              <span>启用文章底部留言与友人帐留言板</span>
            </span>
          </label>

          <label class="studio-field" style="grid-column: 1 / -1;">
            <span>可选：粘贴 giscus.app 代码片段自动解析（粘贴即自动填入上方四项）</span>
            <textarea id="giscus-paste-snippet" rows="2" placeholder="可选：如果已在 https://giscus.app/zh-CN 复制了 <script src=&quot;https://giscus.app/client.js&quot; ...> 代码，粘贴到这里会自动提取全部参数"></textarea>
          </label>
        </div>
      </section>

      <!-- 站点与个人资料可视化修改面板（点击上方「⚙️ 站点资料设置」展开，直接写回 js/config.js） -->
      <section id="studio-site-cfg-card" class="side-card" style="display:none; margin-bottom:20px; padding:20px 24px;">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
          <strong style="font-size:1rem; color:var(--text-heading);">⚙️ 站点名称与个人信息快速修改（保存即写入 js/config.js）</strong>
          <button type="button" class="profile-btn-primary" id="cfg-save-btn" style="width:auto; padding:7px 18px;">💾 保存站点资料</button>
        </div>
        <div class="studio-meta-grid" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));">
          <label class="studio-field">
            <span>博客站点名称</span>
            <input type="text" id="cfg-site-title" value="${escapeHtml(SITE_CONFIG.brand.title)}" />
          </label>
          <label class="studio-field">
            <span>站主昵称</span>
            <input type="text" id="cfg-author-name" value="${escapeHtml(SITE_CONFIG.author.name)}" />
          </label>
          <label class="studio-field">
            <span>哔哩哔哩数字 UID</span>
            <input type="text" id="cfg-bili-uid" value="${escapeHtml(SITE_CONFIG.author.bilibili?.uid || "")}" />
          </label>
          <label class="studio-field">
            <span>常用联系邮箱</span>
            <input type="text" id="cfg-email" value="${escapeHtml(SITE_CONFIG.author.email)}" />
          </label>
          <label class="studio-field">
            <span>首屏一句导语</span>
            <input type="text" id="cfg-intro" value="${escapeHtml(SITE_CONFIG.brand.intro)}" />
          </label>
          <label class="studio-field" style="grid-column: 1 / -1;">
            <span>打字机轮播副标题（每行一句，首页将温和轮流展示）</span>
            <textarea id="cfg-subtitle" rows="2">${escapeHtml((SITE_CONFIG.brand.typewriterSubtitles || [SITE_CONFIG.brand.typewriterSubtitle]).join("\n"))}</textarea>
          </label>
          <label class="studio-field" style="grid-column: 1 / -1;">
            <span>个人身份标签</span>
            <input type="text" id="cfg-role" value="${escapeHtml(SITE_CONFIG.author.role)}" />
          </label>
          <label class="studio-field" style="grid-column: 1 / -1;">
            <span>侧栏个人简介 (Bio)</span>
            <textarea id="cfg-bio" rows="2">${escapeHtml(SITE_CONFIG.author.bio)}</textarea>
          </label>
          <label class="studio-field" style="grid-column: 1 / -1;">
            <span>小黑板公告内容</span>
            <textarea id="cfg-notice" rows="2">${escapeHtml(SITE_CONFIG.author.announcement.content)}</textarea>
          </label>
        </div>
      </section>

      <!-- 本地音乐歌单管理抽屉卡片（点击上方「🎵 音乐歌单管理」展开） -->
      <section id="studio-music-mgr-card" class="side-card" style="display:none; margin-bottom:20px; padding:18px 22px;">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <strong style="font-size:1rem; color:var(--text-heading);">🎵 博客左下角音乐盒歌单管理（支持拖入上传 MP3 / WAV / OGG / FLAC）</strong>
          <span style="font-size:0.78rem; color:var(--text-muted);">上传后自动存入 assets/audio/ 并写入 js/data/playlist.js</span>
        </div>
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:12px; align-items:end; margin-bottom:14px;">
          <label class="studio-field">
            <span>显示曲名（选填，留空默认取文件名）</span>
            <input type="text" id="mgr-audio-title" placeholder="例如：晴る - Instrumental" />
          </label>
          <label class="studio-field">
            <span>歌手 / 来源备注</span>
            <input type="text" id="mgr-audio-artist" placeholder="例如：Yorushika / 本地收藏" />
          </label>
          <div>
            <input type="file" id="mgr-audio-file" accept=".mp3,.wav,.ogg,.m4a,.flac" style="display:none;" />
            <div class="studio-dropzone" id="mgr-audio-dropzone" style="padding:8px 12px;">
              🎵 点击或拖拽音频文件至此自动加入歌单
            </div>
          </div>
        </div>
        <div id="mgr-playlist-items" style="display:flex; flex-direction:column; gap:6px;"></div>
      </section>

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
            <button type="button" class="tag-chip" data-insert-md="\n\`\`\`javascript example.js\nconsole.log('Hello 忆宸手记');\n\`\`\`\n">＋ 代码块</button>
            <button type="button" class="tag-chip" data-insert-md="\n$$\nE = mc^2\n| 式 1：公式说明文字\n$$\n">＋ 数学公式</button>
            <button type="button" class="tag-chip" data-insert-md="\n> [!TIP]\n> 在这里写下关键实践提示或总结。\n">＋ TIP 提示框</button>
            <button type="button" class="tag-chip" data-insert-md="\n| 列一 | 列二 | 说明 |\n| :--- | :--- | :--- |\n| 示例 | 数据 | 支持容器横向滚动 |\n">＋ 表格</button>
            <button type="button" class="tag-chip" data-insert-md='\n![插画描述](./assets/images/cover-coastal-train.jpg "图注说明（点击可放大）")\n'>＋ 灯箱插图</button>
          </div>

          <!-- 本地图片拖拽上传条（连接本地 dev_server 时自动激活，亦支持在编辑框直接 Ctrl+V 粘贴截图） -->
          <div id="studio-img-upload-wrap" style="display:none; flex-direction:column; gap:6px;">
            <input type="file" id="studio-img-file-input" accept="image/*" style="display:none;" />
            <div class="studio-dropzone" id="studio-img-dropzone">
              🖼️ 拖拽图片至此或点击上传插图（亦可在下方正文框直接 <code>Ctrl + V</code> 粘贴截图），自动插入灯箱语法
            </div>
            <div id="studio-last-uploaded-bar" style="display:none; font-size:0.78rem; color:var(--text-secondary); align-items:center; justify-content:space-between; gap:8px;">
              <span id="studio-last-uploaded-path" style="font-family:var(--font-mono);"></span>
              <button type="button" class="tag-chip" id="studio-use-as-cover-btn">设为本文封面</button>
            </div>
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
      const giscusCfgBtn = containerEl.querySelector("#studio-toggle-giscus-cfg");
      const giscusCfgCard = containerEl.querySelector("#studio-giscus-cfg-card");
      const siteCfgBtn = containerEl.querySelector("#studio-toggle-site-cfg");
      const musicMgrBtn = containerEl.querySelector("#studio-toggle-music-mgr");
      const imgUploadWrap = containerEl.querySelector("#studio-img-upload-wrap");
      if (giscusCfgBtn) giscusCfgBtn.style.display = "inline-flex";
      if (siteCfgBtn) siteCfgBtn.style.display = "inline-flex";
      if (musicMgrBtn) musicMgrBtn.style.display = "inline-flex";
      if (imgUploadWrap) imgUploadWrap.style.display = "flex";
      if (initialPanel === "giscus" && giscusCfgCard) {
        giscusCfgCard.style.display = "block";
        setTimeout(() => {
          giscusCfgCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      }
      refreshMusicManagerList();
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
        setTimeout(() => {
          sessionStorage.setItem("yk_skip_next_splash", "1");
          window.location.reload();
        }, 600);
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

  /* ---------------- 本地图片拖拽/粘贴上传 & 音乐盒歌单管理 ---------------- */

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  let lastUploadedImgUrl = "";

  const uploadImageFile = async (file) => {
    if (!file || !localServerActive) return;
    try {
      showToast(`正在上传插图 ${file.name}…`);
      const base64Data = await readFileAsDataUrl(file);
      const resp = await fetch("/api/upload-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, base64Data })
      });
      const out = await resp.json();
      if (!out?.ok) {
        showToast(out?.error || "图片上传失败");
        return;
      }
      lastUploadedImgUrl = out.url;
      const altLabel = file.name.replace(/\.[^.]+$/, "");
      const mdImg = `\n![${altLabel}](${out.url} "${altLabel}")\n`;
      const ta = els.body;
      const pos = ta.selectionStart ?? ta.value.length;
      ta.value = ta.value.slice(0, pos) + mdImg + ta.value.slice(pos);
      syncPreviewAndSave();

      const bar = containerEl.querySelector("#studio-last-uploaded-bar");
      const pathSpan = containerEl.querySelector("#studio-last-uploaded-path");
      if (bar && pathSpan) {
        pathSpan.textContent = `✓ 已上传：${out.url}`;
        bar.style.display = "flex";
      }
      showToast(`🖼️ 图片已上传并插入正文：${out.filename}`);
    } catch {
      showToast("图片上传出错，请检查本地服务状态");
    }
  };

  const imgDropzone = containerEl.querySelector("#studio-img-dropzone");
  const imgInput = containerEl.querySelector("#studio-img-file-input");

  imgDropzone?.addEventListener("click", () => imgInput?.click());
  imgInput?.addEventListener("change", () => {
    if (imgInput.files?.[0]) {
      uploadImageFile(imgInput.files[0]);
      imgInput.value = "";
    }
  });

  [imgDropzone, els.body].forEach((zone) => {
    zone?.addEventListener("dragover", (e) => {
      if (!localServerActive) return;
      if (Array.from(e.dataTransfer?.types || []).includes("Files")) {
        e.preventDefault();
        imgDropzone?.classList.add("is-dragover");
      }
    });
    zone?.addEventListener("dragleave", () => {
      imgDropzone?.classList.remove("is-dragover");
    });
    zone?.addEventListener("drop", (e) => {
      if (!localServerActive) return;
      imgDropzone?.classList.remove("is-dragover");
      const file = Array.from(e.dataTransfer?.files || []).find((f) =>
        f.type.startsWith("image/")
      );
      if (file) {
        e.preventDefault();
        uploadImageFile(file);
      }
    });
  });

  els.body?.addEventListener("paste", (e) => {
    if (!localServerActive) return;
    const item = Array.from(e.clipboardData?.items || []).find((it) =>
      it.type.startsWith("image/")
    );
    if (item) {
      e.preventDefault();
      const file = item.getAsFile();
      if (file) uploadImageFile(file);
    }
  });

  containerEl
    .querySelector("#studio-use-as-cover-btn")
    ?.addEventListener("click", () => {
      if (lastUploadedImgUrl) {
        els.cover.value = lastUploadedImgUrl;
        syncPreviewAndSave();
        showToast("已将该上传图片设为当前文章封面");
      }
    });

  // 音乐盒歌单管理逻辑
  const musicMgrBtn = containerEl.querySelector("#studio-toggle-music-mgr");
  const musicMgrCard = containerEl.querySelector("#studio-music-mgr-card");
  const audioDropzone = containerEl.querySelector("#mgr-audio-dropzone");
  const audioFileInput = containerEl.querySelector("#mgr-audio-file");
  const playlistSlot = containerEl.querySelector("#mgr-playlist-items");

  function renderPlaylistManagerItems(items = []) {
    if (!playlistSlot) return;
    playlistSlot.innerHTML = items
      .map(
        (it) => `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 12px; border-radius:8px; background:var(--bg-card-subtle); border:1px solid var(--border-subtle); font-size:0.84rem;">
        <div style="min-width:0;">
          <strong style="color:var(--text-heading);">${escapeHtml(it.title)}</strong>
          <span style="color:var(--text-muted); margin-left:8px;">${escapeHtml(it.artist || "")}</span>
          ${it.url ? `<code style="margin-left:8px; font-size:0.75rem; color:var(--color-primary);">${escapeHtml(it.url)}</code>` : `<span class="section-badge" style="margin-left:8px;">内置合成</span>`}
        </div>
        ${
          it.url
            ? `<button type="button" class="tag-chip" data-del-audio="${escapeHtml(it.id)}" style="color:#e15b64;">移除</button>`
            : ""
        }
      </div>
    `
      )
      .join("");

    playlistSlot.querySelectorAll("[data-del-audio]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.delAudio;
        const resp = await fetch("/api/remove-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id })
        });
        const out = await resp.json();
        if (out?.ok) {
          renderPlaylistManagerItems(out.playlist);
          showToast("已从歌单移除该音频（刷新页面后左下角音乐盒同步生效）");
        }
      });
    });
  }

  function refreshMusicManagerList() {
    fetch("/api/list-media")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.ok && Array.isArray(res.playlist)) {
          renderPlaylistManagerItems(res.playlist);
        }
      })
      .catch(() => {});
  }

  musicMgrBtn?.addEventListener("click", () => {
    if (!musicMgrCard) return;
    const nextOpen = musicMgrCard.style.display === "none";
    musicMgrCard.style.display = nextOpen ? "block" : "none";
    if (nextOpen) refreshMusicManagerList();
  });

  const uploadAudioFile = async (file) => {
    if (!file || !localServerActive) return;
    try {
      showToast(`正在上传音频 ${file.name}…`);
      const base64Data = await readFileAsDataUrl(file);
      const titleInput = containerEl.querySelector("#mgr-audio-title");
      const artistInput = containerEl.querySelector("#mgr-audio-artist");
      const resp = await fetch("/api/upload-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          title: titleInput?.value.trim() || file.name.replace(/\.[^.]+$/, ""),
          artist: artistInput?.value.trim() || "本地收藏",
          base64Data
        })
      });
      const out = await resp.json();
      if (!out?.ok) {
        showToast(out?.error || "音频上传失败");
        return;
      }
      if (titleInput) titleInput.value = "";
      renderPlaylistManagerItems(out.playlist);
      showToast("🎵 音频已加入歌单！刷新页面即可在左下角频谱音乐盒播放");
    } catch {
      showToast("音频上传异常，请检查文件大小与服务状态");
    }
  };

  audioDropzone?.addEventListener("click", () => audioFileInput?.click());
  audioFileInput?.addEventListener("change", () => {
    if (audioFileInput.files?.[0]) {
      uploadAudioFile(audioFileInput.files[0]);
      audioFileInput.value = "";
    }
  });
  audioDropzone?.addEventListener("dragover", (e) => {
    e.preventDefault();
    audioDropzone.classList.add("is-dragover");
  });
  audioDropzone?.addEventListener("dragleave", () => {
    audioDropzone.classList.remove("is-dragover");
  });
  audioDropzone?.addEventListener("drop", (e) => {
    e.preventDefault();
    audioDropzone.classList.remove("is-dragover");
    const file = e.dataTransfer?.files?.[0];
    if (file) uploadAudioFile(file);
  });

  // Giscus 评论系统可视化探测、脚本解析与保存逻辑
  const giscusToggleBtn = containerEl.querySelector("#studio-toggle-giscus-cfg");
  const giscusCard = containerEl.querySelector("#studio-giscus-cfg-card");
  const giscusLookupBtn = containerEl.querySelector("#giscus-lookup-btn");
  const giscusLookupMsg = containerEl.querySelector("#giscus-lookup-msg");
  const giscusCatPicker = containerEl.querySelector("#giscus-cat-picker");
  const giscusPasteBox = containerEl.querySelector("#giscus-paste-snippet");

  giscusToggleBtn?.addEventListener("click", () => {
    if (!giscusCard) return;
    giscusCard.style.display = giscusCard.style.display === "none" ? "block" : "none";
  });

  giscusLookupBtn?.addEventListener("click", async () => {
    if (!localServerActive) return;
    const repoVal = containerEl.querySelector("#giscus-repo-input")?.value.trim() || "";
    if (!repoVal) {
      showToast("请先输入 GitHub 仓库名（如 03jsc/03jsc.github.io）");
      return;
    }
    if (giscusLookupMsg) {
      giscusLookupMsg.style.display = "block";
      giscusLookupMsg.style.color = "var(--color-primary)";
      giscusLookupMsg.textContent = `正在向 Giscus 查询仓库 ${repoVal} 的 Discussions 配置…`;
    }
    try {
      const resp = await fetch(`/api/giscus-lookup?repo=${encodeURIComponent(repoVal)}`);
      const out = await resp.json();
      if (!out?.ok) {
        if (giscusLookupMsg) {
          giscusLookupMsg.style.color = "#d9534f";
          giscusLookupMsg.textContent = out?.error || "未能获取到仓库信息";
        }
        showToast("暂未检测到就绪仓库，请查看面板上方的三步指引");
        return;
      }
      const repoIdEl = containerEl.querySelector("#giscus-repo-id");
      const catNameEl = containerEl.querySelector("#giscus-cat-name");
      const catIdEl = containerEl.querySelector("#giscus-cat-id");
      const enabledChk = containerEl.querySelector("#giscus-enabled-chk");
      if (repoIdEl) repoIdEl.value = out.repoId || "";

      const cats = Array.isArray(out.categories) ? out.categories : [];
      if (cats.length > 0) {
        const preferred =
          cats.find((c) => c.name === "Announcements") ||
          cats.find((c) => c.name === "General") ||
          cats[0];
        if (catNameEl) catNameEl.value = preferred.name;
        if (catIdEl) catIdEl.value = preferred.id;
        if (enabledChk) enabledChk.checked = true;

        if (giscusCatPicker) {
          giscusCatPicker.style.display = "block";
          giscusCatPicker.innerHTML = cats
            .map(
              (c) =>
                `<option value="${escapeHtml(c.id)}" data-cat-name="${escapeHtml(c.name)}" ${c.id === preferred.id ? "selected" : ""}>${escapeHtml(c.name)}</option>`
            )
            .join("");
          giscusCatPicker.onchange = () => {
            const selOpt = giscusCatPicker.selectedOptions[0];
            if (selOpt) {
              if (catIdEl) catIdEl.value = selOpt.value;
              if (catNameEl) catNameEl.value = selOpt.dataset.catName || selOpt.textContent;
            }
          };
        }
      }
      if (giscusLookupMsg) {
        giscusLookupMsg.style.color = "var(--cat-study-text)";
        giscusLookupMsg.textContent = `✓ 检测成功！已自动填充 repoId (${out.repoId}) 与「${catNameEl?.value || ""}」分类 ID，点击右上角「💾 保存并应用评论配置」即可生效！`;
      }
      showToast("✨ 已自动填充 Giscus 仓库与分类 ID！");
    } catch {
      if (giscusLookupMsg) {
        giscusLookupMsg.style.color = "#d9534f";
        giscusLookupMsg.textContent = "查询请求失败，请检查网络连接或使用下方代码粘贴解析";
      }
    }
  });

  giscusPasteBox?.addEventListener("input", () => {
    const raw = giscusPasteBox.value || "";
    const pick = (attr) => {
      const m = raw.match(new RegExp(`${attr}=["']([^"']+)["']`, "i"));
      return m ? m[1].trim() : "";
    };
    const pRepo = pick("data-repo");
    const pRepoId = pick("data-repo-id");
    const pCat = pick("data-category");
    const pCatId = pick("data-category-id");
    if (pRepo) containerEl.querySelector("#giscus-repo-input").value = pRepo;
    if (pRepoId) containerEl.querySelector("#giscus-repo-id").value = pRepoId;
    if (pCat) containerEl.querySelector("#giscus-cat-name").value = pCat;
    if (pCatId) containerEl.querySelector("#giscus-cat-id").value = pCatId;
    if (pRepoId && pCatId) {
      containerEl.querySelector("#giscus-enabled-chk").checked = true;
      showToast("✨ 已从粘贴代码中自动提取 repoId 与 categoryId！");
    }
  });

  containerEl.querySelector("#giscus-save-btn")?.addEventListener("click", async () => {
    if (!localServerActive) return;
    const repo = containerEl.querySelector("#giscus-repo-input")?.value.trim() || "";
    const repoId = containerEl.querySelector("#giscus-repo-id")?.value.trim() || "";
    const category = containerEl.querySelector("#giscus-cat-name")?.value.trim() || "Announcements";
    const categoryId = containerEl.querySelector("#giscus-cat-id")?.value.trim() || "";
    const enabled = Boolean(containerEl.querySelector("#giscus-enabled-chk")?.checked);

    if (enabled && (!repo || !repoId || !categoryId)) {
      showToast("开启评论前，请先点击「🔍 一键自动检测填充 ID」或填齐 repoId 与 categoryId");
      return;
    }
    try {
      const resp = await fetch("/api/update-giscus-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, repo, repoId, category, categoryId })
      });
      const out = await resp.json();
      if (out?.ok) {
        showToast(
          out.enabled
            ? "🎉 Giscus 评论系统已启用并写入 js/config.js！正在刷新…"
            : "✓ Giscus 评论配置已保存（当前设为关闭）"
        );
        setTimeout(() => {
          sessionStorage.setItem("yk_skip_next_splash", "1");
          window.location.reload();
        }, 650);
      } else {
        showToast(out?.error || "保存评论配置失败");
      }
    } catch {
      showToast("保存失败，请检查本地预览服务");
    }
  });

  // 站点资料设置保存逻辑
  const siteCfgBtn = containerEl.querySelector("#studio-toggle-site-cfg");
  const siteCfgCard = containerEl.querySelector("#studio-site-cfg-card");
  siteCfgBtn?.addEventListener("click", () => {
    if (!siteCfgCard) return;
    siteCfgCard.style.display = siteCfgCard.style.display === "none" ? "block" : "none";
  });

  containerEl.querySelector("#cfg-save-btn")?.addEventListener("click", async () => {
    if (!localServerActive) return;
    const rawSubLines = (containerEl.querySelector("#cfg-subtitle")?.value || "")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      siteTitle: containerEl.querySelector("#cfg-site-title")?.value || "",
      authorName: containerEl.querySelector("#cfg-author-name")?.value || "",
      bilibiliUid: containerEl.querySelector("#cfg-bili-uid")?.value || "",
      email: containerEl.querySelector("#cfg-email")?.value || "",
      intro: containerEl.querySelector("#cfg-intro")?.value || "",
      typewriterSubtitle: rawSubLines[0] || "",
      typewriterSubtitles: rawSubLines,
      role: containerEl.querySelector("#cfg-role")?.value || "",
      bio: containerEl.querySelector("#cfg-bio")?.value || "",
      noticeContent: containerEl.querySelector("#cfg-notice")?.value || ""
    };
    try {
      const resp = await fetch("/api/update-site-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const out = await resp.json();
      if (out?.ok) {
        showToast("✓ 站点资料已更新并写入 js/config.js！正在刷新页面…");
        setTimeout(() => {
          sessionStorage.setItem("yk_skip_next_splash", "1");
          window.location.reload();
        }, 600);
      } else {
        showToast(out?.error || "保存失败");
      }
    } catch {
      showToast("保存站点资料失败，请检查本地服务");
    }
  });

  syncPreviewAndSave();
}
