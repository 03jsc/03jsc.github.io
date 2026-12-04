#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
================================================================================
晴空手记 (Qingkong Notes) — 零依赖 Markdown 写作编译与 RSS/Sitemap 生成工具
用法：
  1. 编译全部 Markdown 文章并更新 js/data/posts.js、feed.xml、sitemap.xml：
     python scripts/build_blog.py

  2. 快速新建一篇带 Frontmatter 模板的 Markdown 文章：
     python scripts/build_blog.py new "文章标题" --cat 技术实践
================================================================================
"""

from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
POSTS_MD_DIR = ROOT_DIR / "content" / "posts"
OUTPUT_POSTS_JS = ROOT_DIR / "js" / "data" / "posts.js"
OUTPUT_RSS_XML = ROOT_DIR / "feed.xml"
OUTPUT_SITEMAP_XML = ROOT_DIR / "sitemap.xml"

SITE_BASE_URL = "https://03jsc.github.io"
SITE_TITLE = "忆宸手记"
SITE_DESC = "晴空之下，拾起代码、学习与生活里的微光与星辰。"


# ------------------------------ 1. Frontmatter 解析 ------------------------------

def parse_frontmatter(raw_text: str) -> tuple[dict[str, Any], str]:
    text = raw_text.lstrip("\ufeff")
    if not text.startswith("---"):
        return {}, text

    parts = re.split(r"^---\s*$", text, maxsplit=2, flags=re.MULTILINE)
    if len(parts) < 3:
        return {}, text

    fm_lines = parts[1].strip().splitlines()
    body = parts[2].strip()
    meta: dict[str, Any] = {}

    for line in fm_lines:
        line = line.strip()
        if not line or line.startswith("#") or ":" not in line:
            continue
        key, val = line.split(":", 1)
        key = key.strip()
        val = val.strip()

        if val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
            meta[key] = [
                item.strip().strip("\"'")
                for item in inner.split(",")
                if item.strip()
            ]
        elif val.lower() in ("true", "false"):
            meta[key] = val.lower() == "true"
        elif re.fullmatch(r"\d+", val):
            meta[key] = int(val)
        else:
            meta[key] = val.strip("\"'")

    return meta, body


# ------------------------------ 2. 轻量代码语法着色 ------------------------------

KEYWORDS_RE = re.compile(
    r"\b(export|const|let|var|function|return|if|else|for|while|new|import|from|async|await|"
    r"pub|fn|struct|impl|use|mut|match|def|class|True|False|None)\b"
)
TYPES_RE = re.compile(r"\b(Map|Set|Option|Result|String|Vec|str|Promise|Array|boolean|number)\b")
NUMBERS_RE = re.compile(r"\b(\d+(?:\.\d+)?(?:px|rem|ms|vh|vw|%)?)\b")


def highlight_code(code: str, lang: str) -> str:
    escaped = html.escape(code)
    lang_lower = lang.lower()

    placeholders: list[str] = []

    def stash(fragment: str) -> str:
        idx = len(placeholders)
        placeholders.append(fragment)
        return f"\x00TOK{idx}\x00"

    # 1. 注释保护
    if lang_lower in ("css",):
        escaped = re.sub(
            r"(/\*[\s\S]*?\*/)",
            lambda m: stash(f'<span class="tok-cm">{m.group(1)}</span>'),
            escaped,
        )
    elif lang_lower in ("python", "py", "bash", "sh", "yaml"):
        escaped = re.sub(
            r"(#[^\n]*)",
            lambda m: stash(f'<span class="tok-cm">{m.group(1)}</span>'),
            escaped,
        )
    else:
        escaped = re.sub(
            r"(/\*[\s\S]*?\*/|//[^\n]*)",
            lambda m: stash(f'<span class="tok-cm">{m.group(1)}</span>'),
            escaped,
        )

    # 2. 字符串保护
    escaped = re.sub(
        r"(&quot;.*?&quot;|'[^'\n]*')",
        lambda m: stash(f'<span class="tok-str">{m.group(1)}</span>'),
        escaped,
    )

    # 3. 关键字、类型与数值着色
    if lang_lower == "css":
        escaped = re.sub(
            r"^(\s*[.#a-zA-Z0-9_-]+)(?=\s*\{)",
            r'<span class="tok-kw">\1</span>',
            escaped,
            flags=re.MULTILINE,
        )
    else:
        escaped = KEYWORDS_RE.sub(r'<span class="tok-kw">\1</span>', escaped)
        escaped = TYPES_RE.sub(r'<span class="tok-ty">\1</span>', escaped)

    escaped = NUMBERS_RE.sub(r'<span class="tok-num">\1</span>', escaped)
    escaped = re.sub(
        r"\b([a-zA-Z_][a-zA-Z0-9_-]*)(?=\()",
        r'<span class="tok-fn">\1</span>',
        escaped,
    )

    for idx, frag in enumerate(placeholders):
        escaped = escaped.replace(f"\x00TOK{idx}\x00", frag)

    return escaped


# ------------------------------ 3. 行内与块级 Markdown 转换 ------------------------------

MATH_SYMBOL_MAP = [
    (r"\Longleftrightarrow", "⟺"),
    (r"\Leftrightarrow", "⇔"),
    (r"\Longrightarrow", "⟹"),
    (r"\implies", "⟹"),
    (r"\Rightarrow", "⇒"),
    (r"\Leftarrow", "⇐"),
    (r"\rightarrow", "→"),
    (r"\leftarrow", "←"),
    (r"\mapsto", "↦"),
    (r"\iff", "⟺"),
    (r"\to", "→"),
    (r"\nsubseteq", "⊈"),
    (r"\subseteq", "⊆"),
    (r"\supseteq", "⊇"),
    (r"\subsetneq", "⊊"),
    (r"\subset", "⊂"),
    (r"\supset", "⊃"),
    (r"\setminus", "∖"),
    (r"\oplus", "⊕"),
    (r"\otimes", "⊗"),
    (r"\lVert", "‖"),
    (r"\rVert", "‖"),
    (r"\cdots", "⋯"),
    (r"\ldots", "…"),
    (r"\dots", "…"),
    (r"\prime", "′"),
    (r"\middle|", " | "),
    (r"\bigcup", "⋃"),
    (r"\bigcap", "⋂"),
    (r"\bigvee", "⋁"),
    (r"\bigwedge", "⋀"),
    (r"\cup", "∪"),
    (r"\cap", "∩"),
    (r"\notin", "∉"),
    (r"\in", "∈"),
    (r"\forall", "∀"),
    (r"\exists", "∃"),
    (r"\emptyset", "∅"),
    (r"\varnothing", "∅"),
    (r"\preceq", "≼"),
    (r"\succeq", "≽"),
    (r"\prec", "≺"),
    (r"\succ", "≻"),
    (r"\leq", "≤"),
    (r"\geq", "≥"),
    (r"\le", "≤"),
    (r"\ge", "≥"),
    (r"\neq", "≠"),
    (r"\ne", "≠"),
    (r"\approx", "≈"),
    (r"\equiv", "≡"),
    (r"\sim", "∼"),
    (r"\vee", "∨"),
    (r"\wedge", "∧"),
    (r"\neg", "¬"),
    (r"\circ", "∘"),
    (r"\times", "×"),
    (r"\cdot", "·"),
    (r"\pm", "±"),
    (r"\partial", "∂"),
    (r"\nabla", "∇"),
    (r"\infty", "∞"),
    (r"\top", "⊤"),
    (r"\perp", "⊥"),
    (r"\langle", "⟨"),
    (r"\rangle", "⟩"),
    (r"\sum", "∑"),
    (r"\prod", "∏"),
    (r"\alpha", "α"),
    (r"\beta", "β"),
    (r"\gamma", "γ"),
    (r"\delta", "δ"),
    (r"\epsilon", "ε"),
    (r"\varepsilon", "ε"),
    (r"\zeta", "ζ"),
    (r"\eta", "η"),
    (r"\theta", "θ"),
    (r"\lambda", "λ"),
    (r"\mu", "μ"),
    (r"\nu", "ν"),
    (r"\xi", "ξ"),
    (r"\pi", "π"),
    (r"\rho", "ρ"),
    (r"\sigma", "σ"),
    (r"\tau", "τ"),
    (r"\phi", "φ"),
    (r"\varphi", "φ"),
    (r"\chi", "χ"),
    (r"\psi", "ψ"),
    (r"\omega", "ω"),
    (r"\Delta", "Δ"),
    (r"\Gamma", "Γ"),
    (r"\Lambda", "Λ"),
    (r"\Sigma", "Σ"),
    (r"\Pi", "Π"),
    (r"\Omega", "Ω"),
    (r"\mathbb{R}", "ℝ"),
    (r"\mathbb{N}", "ℕ"),
    (r"\mathbb{Z}", "ℤ"),
    (r"\mathbb{K}", "𝕂"),
    (r"\mathbb{S}", "𝕊"),
    (r"\mathbb{E}", "𝔼"),
    (r"\mathbb{P}", "ℙ"),
    (r"\mathcal{P}", "𝒫"),
    (r"\mathcal{L}", "ℒ"),
    (r"\mathcal{B}", "ℬ"),
    (r"\mathcal{C}", "𝒞"),
    (r"\mathcal{D}", "𝒟"),
    (r"\mathcal{F}", "ℱ"),
    (r"\mathcal{N}", "𝒩"),
    (r"\mathcal{O}", "𝒪"),
    (r"\mathcal{X}", "𝒳"),
    (r"\mathcal{Y}", "𝒴"),
    (r"\{", "{"),
    (r"\}", "}"),
    (r"\|", "‖"),
    (r"\mid", " | "),
    (r"\qquad", " &nbsp;&nbsp;&nbsp; "),
    (r"\quad", " &nbsp; "),
    (r"\,", " "),
    (r"\;", " "),
    (r"\ell", "ℓ"),
    (r"\log", '<span class="math-rm">log</span>'),
    (r"\exp", '<span class="math-rm">exp</span>'),
    (r"\max", '<span class="math-rm">max</span>'),
    (r"\min", '<span class="math-rm">min</span>'),
    (r"\arg", '<span class="math-rm">arg </span>'),
    (r"\sin", '<span class="math-rm">sin</span>'),
    (r"\cos", '<span class="math-rm">cos</span>'),
    (r"\tanh", '<span class="math-rm">tanh</span>'),
]


def format_math_expr(expr: str) -> str:
    s = html.escape(expr.strip())
    s = re.sub(r"\\(?:left|right)(?![a-zA-Z])", "", s)

    # 先转换符号（对字母结尾的 LaTeX 命令强制要求词边界，彻底杜绝 \to 误伤 \top、\in 误伤 \infty）
    for k, v in MATH_SYMBOL_MAP:
        if k[-1].isalpha():
            s = re.sub(re.escape(k) + r"(?![a-zA-Z])", lambda _, rep=v: rep, s)
        else:
            s = s.replace(k, v)

    # 由内向外迭代解析带花括号的结构（支持任意多层嵌套，如 \frac{|D_{\text{left}}|}{|D|} 或 \underline{\sum_{i=1}^m R_i}）
    for _ in range(6):
        prev = s
        s = re.sub(
            r"\\(?:text|mathrm|operatorname|mathbf)\{([^{}]*)\}",
            r'<span class="math-rm">\1</span>',
            s,
        )
        s = re.sub(r"\\overline\{([^{}]*)\}", r'<span class="math-overline">\1</span>', s)
        s = re.sub(r"\\underline\{([^{}]*)\}", r'<span class="math-underline">\1</span>', s)
        s = re.sub(r"\\hat\{([^{}]*)\}", r"\1&#770;", s)
        s = re.sub(r"\\tilde\{([^{}]*)\}", r"\1&#771;", s)
        s = re.sub(r"\\sqrt\{([^{}]*)\}", r"&radic;(\1)", s)
        s = re.sub(r"_\{([^{}]*)\}", r"<sub>\1</sub>", s)
        s = re.sub(r"\^\{([^{}]*)\}", r"<sup>\1</sup>", s)
        s = re.sub(
            r"\\frac\{([^{}]*)\}\{([^{}]*)\}",
            r'<span class="math-frac"><span class="math-num">\1</span><span class="math-den">\2</span></span>',
            s,
        )
        if s == prev:
            break

    s = re.sub(r"\\sqrt(?![a-zA-Z])", "&radic;", s)
    s = re.sub(r"_([a-zA-Z0-9])", r"<sub>\1</sub>", s)
    s = re.sub(r"\^([a-zA-Z0-9'′⊤+-])", r"<sup>\1</sup>", s)
    return s


def render_inline(text: str) -> str:
    stash: list[str] = []

    def save_frag(html_frag: str) -> str:
        idx = len(stash)
        stash.append(html_frag)
        return f"\x00INL{idx}\x00"

    # 1. 保护行内代码 `...`
    s = re.sub(
        r"(`+)(.+?)\1",
        lambda m: save_frag(
            f"<code>{html.escape(m.group(2).strip() if len(m.group(1)) > 1 else m.group(2))}</code>"
        ),
        text,
    )

    # 2. 保护并渲染行内数学公式 $...$
    s = re.sub(
        r"(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)",
        lambda m: save_frag(f'<span class="math-inline">{format_math_expr(m.group(1))}</span>'),
        s,
    )

    s = html.escape(s)

    # 3. 粗体、斜体、行内链接（站内 #/ 链接原地平滑跳转，外链新窗口打开）
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", s)
    s = re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        lambda m: (
            f'<a href="{m.group(2)}" target="_blank" rel="noopener noreferrer">{m.group(1)}</a>'
            if m.group(2).startswith("http")
            else f'<a href="{m.group(2)}">{m.group(1)}</a>'
        ),
        s,
    )

    for idx, frag in enumerate(stash):
        s = s.replace(f"\x00INL{idx}\x00", frag)
    return s


def slugify_heading(title: str, index: int) -> str:
    m = re.search(r"\{#([a-zA-Z0-9_-]+)\}\s*$", title)
    if m:
        return m.group(1)
    ascii_part = re.sub(r"[^a-zA-Z0-9]+", "-", title).strip("-").lower()
    return f"sec-{ascii_part or index}"


def markdown_to_html(md_body: str) -> str:
    lines = md_body.splitlines()
    out: list[str] = []
    i = 0
    heading_idx = 0

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # 1) 围栏代码块 ```lang label
        if stripped.startswith("```"):
            header = stripped[3:].strip()
            parts = header.split(None, 1)
            lang = parts[0] if parts else "text"
            label = f"{lang} · {parts[1]}" if len(parts) > 1 else lang
            i += 1
            code_lines: list[str] = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            i += 1
            highlighted = highlight_code("\n".join(code_lines), lang)
            out.append(
                f'<div class="code-block-card">'
                f'<div class="code-block-toolbar">'
                f'<span class="code-dots"><span></span><span></span><span></span></span>'
                f"<span>{html.escape(label)}</span>"
                f'<button type="button" class="code-copy-btn" data-copy-code>复制代码</button>'
                f"</div>"
                f"<pre><code>{highlighted}</code></pre>"
                f"</div>"
            )
            continue

        # 2) 独立数学公式块 $$ ... $$
        if stripped.startswith("$$"):
            if stripped.endswith("$$") and len(stripped) > 4:
                joined = stripped[2:-2].strip()
                i += 1
            else:
                i += 1
                math_lines: list[str] = []
                while i < len(lines) and not lines[i].strip().startswith("$$"):
                    math_lines.append(lines[i].strip())
                    i += 1
                i += 1
                joined = " ".join(math_lines)

            cap_parts = re.split(r"\s+\|\|\s+|\s+\|\s+(?=(?:式|注|图|表|公式)\s*\d*)", joined, maxsplit=1)
            if len(cap_parts) == 2:
                formula_raw, caption_raw = cap_parts[0], cap_parts[1]
            else:
                formula_raw, caption_raw = joined, ""
            caption_html = (
                f'<span class="math-block-caption">{html.escape(caption_raw.strip())}</span>'
                if caption_raw.strip()
                else ""
            )
            out.append(
                f'<div class="math-block" role="math" aria-label="{html.escape(formula_raw.strip())}">'
                f"<span>{format_math_expr(formula_raw)}</span>"
                f"{caption_html}"
                f"</div>"
            )
            continue

        # 2.5) 水平分割线 ---
        if re.fullmatch(r"-{3,}|\*{3,}", stripped):
            out.append("<hr />")
            i += 1
            continue

        # 3) 多级标题 ## / ### / ####
        m_head = re.match(r"^(#{2,4})\s+(.+)$", stripped)
        if m_head:
            heading_idx += 1
            level = len(m_head.group(1))
            raw_title = m_head.group(2).strip()
            sec_id = slugify_heading(raw_title, heading_idx)
            clean_title = re.sub(r"\s*\{#[a-zA-Z0-9_-]+\}\s*$", "", raw_title)
            out.append(f'<h{level} id="{sec_id}">{render_inline(clean_title)}</h{level}>')
            i += 1
            continue

        # 4) 独立插图行 ![alt](src "caption")
        m_img = re.match(r'^!\[([^\]]*)\]\(([^\s)]+)(?:\s+"([^"]+)")?\)$', stripped)
        if m_img:
            alt_txt, src_url, cap_txt = m_img.group(1), m_img.group(2), m_img.group(3) or m_img.group(1)
            out.append(
                f"<figure>"
                f'<img src="{html.escape(src_url)}" alt="{html.escape(alt_txt)}" loading="lazy" referrerpolicy="no-referrer" '
                f'data-lightbox="{html.escape(src_url)}" data-caption="{html.escape(cap_txt)}" />'
                f"<figcaption>{html.escape(cap_txt)}</figcaption>"
                f"</figure>"
            )
            i += 1
            continue

        # 5) GFM 表格（支持单元格内转义竖线 \|）
        if "|" in stripped and i + 1 < len(lines) and re.match(r"^\|?[\s:-]+\|[\s|:-]+$", lines[i + 1].strip()):
            def split_table_row(row_str: str) -> list[str]:
                trimmed = row_str.strip().strip("|")
                return [c.strip().replace(r"\|", "|") for c in re.split(r"(?<!\\)\|", trimmed)]

            headers = split_table_row(stripped)
            i += 2
            rows: list[list[str]] = []
            while i < len(lines) and "|" in lines[i].strip():
                rows.append(split_table_row(lines[i]))
                i += 1
            th_html = "".join(f"<th>{render_inline(h)}</th>" for h in headers)
            trs_html = "".join(
                "<tr>" + "".join(f"<td>{render_inline(cell)}</td>" for cell in row) + "</tr>"
                for row in rows
            )
            out.append(
                f'<div class="table-scroll-wrapper"><table>'
                f"<thead><tr>{th_html}</tr></thead>"
                f"<tbody>{trs_html}</tbody>"
                f"</table></div>"
            )
            continue

        # 6) 引用块与 [!TIP] / [!NOTE] 提示块
        if stripped.startswith(">"):
            quote_lines: list[str] = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote_lines.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1

            first = quote_lines[0] if quote_lines else ""
            m_alert = re.match(r"^\[!(NOTE|TIP|IMPORTANT|WARNING)\]\s*(.*)$", first, re.IGNORECASE)
            if m_alert:
                kind = m_alert.group(1).upper()
                title_override = m_alert.group(2).strip()
                label_map = {
                    "NOTE": "💡 补充说明",
                    "TIP": "✨ 实践小贴士",
                    "IMPORTANT": "📌 核心要点",
                    "WARNING": "⚠️ 注意事项",
                }
                badge_title = title_override or label_map.get(kind, kind)
                rest_text = " ".join(quote_lines[1:]).strip()
                out.append(
                    f'<blockquote class="callout-box callout-{kind.lower()}">'
                    f'<p><strong>{render_inline(badge_title)}</strong></p>'
                    f"<p>{render_inline(rest_text)}</p>"
                    f"</blockquote>"
                )
            else:
                out.append(f"<blockquote><p>{render_inline(' '.join(quote_lines))}</p></blockquote>")
            continue

        # 7) 无序列表
        if re.match(r"^[-*]\s+", stripped):
            items: list[str] = []
            while i < len(lines) and re.match(r"^[-*]\s+", lines[i].strip()):
                items.append(re.sub(r"^[-*]\s+", "", lines[i].strip()))
                i += 1
            out.append("<ul>" + "".join(f"<li>{render_inline(it)}</li>" for it in items) + "</ul>")
            continue

        # 8) 有序列表
        if re.match(r"^\d+\.\s+", stripped):
            items = []
            while i < len(lines) and re.match(r"^\d+\.\s+", lines[i].strip()):
                items.append(re.sub(r"^\d+\.\s+", "", lines[i].strip()))
                i += 1
            out.append("<ol>" + "".join(f"<li>{render_inline(it)}</li>" for it in items) + "</ol>")
            continue

        # 9) 普通段落
        para_lines = [stripped]
        i += 1
        while (
            i < len(lines)
            and lines[i].strip()
            and not lines[i].strip().startswith(("```", "$$", "#", ">", "- ", "* ", "![", "|", "---"))
            and not re.match(r"^\d+\.\s+", lines[i].strip())
        ):
            para_lines.append(lines[i].strip())
            i += 1
        out.append(f"<p>{render_inline(' '.join(para_lines))}</p>")

    return "\n      ".join(out)


def count_words_and_minutes(md_body: str) -> tuple[str, int]:
    clean = re.sub(r"```[\s\S]*?```", " ", md_body)
    cjk_chars = len(re.findall(r"[\u4e00-\u9fff]", clean))
    en_words = len(re.findall(r"[a-zA-Z0-9_]+", clean))
    total = max(350, cjk_chars + en_words)
    minutes = max(3, math.ceil(total / 320))
    return f"{total:,}", minutes


# ------------------------------ 4. 构建导出 posts.js、feed.xml 与 sitemap.xml ------------------------------

def build_all() -> None:
    if not POSTS_MD_DIR.exists():
        print(f"[ERROR] Markdown 目录不存在: {POSTS_MD_DIR}")
        sys.exit(1)

    md_files = sorted(POSTS_MD_DIR.glob("*.md"))
    if not md_files:
        print(f"[WARN] {POSTS_MD_DIR} 下暂无 .md 文件，跳过编译。")
        return

    posts: list[dict[str, Any]] = []
    for path in md_files:
        raw = path.read_text(encoding="utf-8")
        meta, body = parse_frontmatter(raw)
        slug = str(meta.get("slug") or path.stem)
        word_count_auto, read_min_auto = count_words_and_minutes(body)

        post_obj = {
            "slug": slug,
            "title": str(meta.get("title") or slug),
            "category": str(meta.get("category") or "技术实践"),
            "tags": meta.get("tags") if isinstance(meta.get("tags"), list) else ["随记"],
            "date": str(meta.get("date") or dt.date.today().isoformat()),
            "updated": str(meta.get("updated") or meta.get("date") or dt.date.today().isoformat()),
            "readingMinutes": int(meta.get("readingMinutes") or read_min_auto),
            "wordCount": str(meta.get("wordCount") or word_count_auto),
            "featured": bool(meta.get("featured", False)),
            "cover": str(meta.get("cover") or "./assets/images/cover-study-desk.jpg"),
            "summary": str(meta.get("summary") or ""),
            "content": markdown_to_html(body),
        }
        posts.append(post_obj)

    posts.sort(key=lambda p: p["date"], reverse=True)

    # 1) 写入 js/data/posts.js
    js_banner = (
        "/**\n"
        " * ============================================================================\n"
        " * 晴空手记 — 文章数据源 (由 scripts/build_blog.py 从 content/posts/*.md 自动编译生成)\n"
        " * 日常写作请直接编辑 content/posts/ 下的 Markdown 文件并运行 python scripts/build_blog.py\n"
        " * ============================================================================\n"
        " */\n\n"
        f"export const POSTS_DATA = {json.dumps(posts, ensure_ascii=False, indent=2)};\n"
    )
    OUTPUT_POSTS_JS.write_text(js_banner, encoding="utf-8")

    # 2) 生成标准 RSS 2.0 feed.xml
    now_rfc822 = dt.datetime.now(dt.timezone.utc).strftime("%a, %d %b %Y %H:%M:%S GMT")
    rss_items = []
    for p in posts:
        link = f"{SITE_BASE_URL}/#/post/{p['slug']}"
        rss_items.append(
            f"    <item>\n"
            f"      <title>{html.escape(p['title'])}</title>\n"
            f"      <link>{link}</link>\n"
            f"      <guid>{link}</guid>\n"
            f"      <category>{html.escape(p['category'])}</category>\n"
            f"      <pubDate>{p['date']}T08:00:00+08:00</pubDate>\n"
            f"      <description><![CDATA[{p['summary']}]]></description>\n"
            f"    </item>"
        )

    rss_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0">\n'
        "  <channel>\n"
        f"    <title>{SITE_TITLE}</title>\n"
        f"    <link>{SITE_BASE_URL}/</link>\n"
        f"    <description>{SITE_DESC}</description>\n"
        "    <language>zh-CN</language>\n"
        f"    <lastBuildDate>{now_rfc822}</lastBuildDate>\n"
        + "\n".join(rss_items)
        + "\n  </channel>\n</rss>\n"
    )
    OUTPUT_RSS_XML.write_text(rss_xml, encoding="utf-8")

    # 3) 生成 sitemap.xml
    urls = [f"{SITE_BASE_URL}/"] + [f"{SITE_BASE_URL}/#/post/{p['slug']}" for p in posts]
    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(f"  <url><loc>{u}</loc></url>" for u in urls)
        + "\n</urlset>\n"
    )
    OUTPUT_SITEMAP_XML.write_text(sitemap_xml, encoding="utf-8")

    print(
        f"[OK] 编译完成：共处理 {len(posts)} 篇 Markdown 文章 -> 已同步更新 js/data/posts.js、feed.xml、sitemap.xml",
        flush=True,
    )


def create_new_post(title: str, category: str) -> None:
    POSTS_MD_DIR.mkdir(parents=True, exist_ok=True)
    today = dt.date.today().isoformat()
    slug_base = re.sub(r"[^a-zA-Z0-9]+", "-", title).strip("-").lower()
    if not slug_base:
        slug_base = f"note-{dt.datetime.now().strftime('%H%M%S')}"
    filename = f"{today}-{slug_base}.md"
    filepath = POSTS_MD_DIR / filename

    cover_map = {
        "技术实践": "./assets/images/cover-study-desk.jpg",
        "学习笔记": "./assets/images/cover-library-light.jpg",
        "生活随记": "./assets/images/cover-coastal-train.jpg",
    }
    cover = cover_map.get(category, "./assets/images/cover-study-desk.jpg")

    template = f"""---
slug: {slug_base}
title: {title}
category: {category}
tags: [笔记, 随想]
date: {today}
updated: {today}
featured: false
cover: {cover}
summary: 在这里写下一两句简短的文章导读摘要，将会显示在首页与文章列表的交错卡片上。
---

在这里开始正文写作……

## 一、小节标题

支持标准 Markdown 段落、`行内代码`、**加粗强调**、代码块、公式与表格。

> [!TIP]
> 运行 `python scripts/build_blog.py` 即可自动编译更新全站列表与 `feed.xml`！
"""
    filepath.write_text(template, encoding="utf-8")
    print(f"✓ 已创建新文章草稿: {filepath}")


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="晴空手记 Markdown 构建工具")
    sub = parser.add_subparsers(dest="cmd")

    new_p = sub.add_parser("new", help="创建一篇新的 Markdown 文章")
    new_p.add_argument("title", help="文章标题")
    new_p.add_argument("--cat", default="技术实践", choices=["技术实践", "学习笔记", "生活随记"])

    args = parser.parse_args()
    if args.cmd == "new":
        create_new_post(args.title, args.cat)
    else:
        build_all()


if __name__ == "__main__":
    main()
