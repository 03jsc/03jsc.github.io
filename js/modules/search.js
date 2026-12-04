/**
 * ============================================================================
 * 晴空手记 — 全站即时搜索弹层模块 (search.js)
 * 支持：快捷键 Ctrl/⌘ + K 唤起、标题/摘要/分类/标签/正文检索、关键词高亮、键盘上下选择与空状态引导
 * ============================================================================
 */

import { POSTS_DATA } from "../data/posts.js";
import { SITE_CONFIG } from "../config.js";

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightMatch(text, keyword) {
  if (!keyword) return escapeHtml(text);
  const safeKey = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${safeKey})`, "gi");
  return escapeHtml(text).replace(
    regex,
    '<mark class="search-highlight">$1</mark>'
  );
}

export class SearchModalController {
  constructor(backdropEl, onNavigate) {
    this.backdrop = backdropEl;
    this.onNavigate = onNavigate;
    this.isOpen = false;
    this.activeIndex = 0;
    this.currentResults = [];

    this.indexedPosts = POSTS_DATA.map((post) => ({
      ...post,
      plainBody: stripHtml(post.content)
    }));

    if (this.backdrop) {
      this.bindEvents();
    }
  }

  bindEvents() {
    this.input = this.backdrop.querySelector("[data-search-input]");
    this.resultsBox = this.backdrop.querySelector("[data-search-results]");
    const closeBtn = this.backdrop.querySelector("[data-search-close]");

    closeBtn?.addEventListener("click", () => this.close());
    this.backdrop.addEventListener("click", (e) => {
      if (e.target === this.backdrop) this.close();
    });

    this.input?.addEventListener("input", () => {
      this.activeIndex = 0;
      this.renderResults(this.input.value.trim());
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        this.isOpen ? this.close() : this.open();
        return;
      }

      if (!this.isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        this.close();
      } else if (e.key === "ArrowDown" && this.currentResults.length > 0) {
        e.preventDefault();
        this.activeIndex = (this.activeIndex + 1) % this.currentResults.length;
        this.syncSelectedHighlight();
      } else if (e.key === "ArrowUp" && this.currentResults.length > 0) {
        e.preventDefault();
        this.activeIndex =
          (this.activeIndex - 1 + this.currentResults.length) %
          this.currentResults.length;
        this.syncSelectedHighlight();
      } else if (e.key === "Enter" && this.currentResults[this.activeIndex]) {
        e.preventDefault();
        const chosen = this.currentResults[this.activeIndex];
        this.close();
        this.onNavigate(`#/post/${chosen.slug}`);
      }
    });
  }

  open(initialQuery = "") {
    this.isOpen = true;
    this.backdrop.classList.add("is-open");
    this.backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (this.input) {
      this.input.value = initialQuery;
      this.activeIndex = 0;
      this.renderResults(initialQuery.trim());
      setTimeout(() => this.input.focus(), 40);
    }
  }

  close() {
    this.isOpen = false;
    this.backdrop.classList.remove("is-open");
    this.backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  renderResults(query) {
    if (!this.resultsBox) return;

    if (!query) {
      this.currentResults = this.indexedPosts.slice(0, 4);
      this.resultsBox.innerHTML = `
        <div style="padding: 6px 12px 10px; font-size: 0.8rem; color: var(--text-muted); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <span>最近更新推荐（输入任意技术词、标签或随笔关键词即时检索）</span>
          <span style="display:inline-flex; gap:6px;">
            ${SITE_CONFIG.categories
              .map(
                (c) =>
                  `<a href="#/posts?cat=${encodeURIComponent(c.name)}" class="tag-chip" data-search-jump>${c.name}</a>`
              )
              .join("")}
          </span>
        </div>
        ${this.currentResults
          .map((post, idx) => this.renderItemHtml(post, "", idx === this.activeIndex))
          .join("")}
      `;
      this.bindResultClicks();
      return;
    }

    const qLower = query.toLowerCase();
    this.currentResults = this.indexedPosts.filter((p) => {
      return (
        p.title.toLowerCase().includes(qLower) ||
        p.summary.toLowerCase().includes(qLower) ||
        p.category.toLowerCase().includes(qLower) ||
        p.tags.some((t) => t.toLowerCase().includes(qLower)) ||
        p.plainBody.toLowerCase().includes(qLower)
      );
    });

    if (this.currentResults.length === 0) {
      this.resultsBox.innerHTML = `
        <div class="empty-state-card" style="padding: 36px 18px; border:none; box-shadow:none;">
          <div class="empty-state-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <p class="empty-state-title">没有找到包含「${escapeHtml(query)}」的内容</p>
          <p class="empty-state-desc">试试搜索 Rust、CSS排版、Transformer、无障碍 或 慢车 等关键词。</p>
        </div>
      `;
      return;
    }

    this.resultsBox.innerHTML = this.currentResults
      .map((post, idx) => this.renderItemHtml(post, query, idx === this.activeIndex))
      .join("");
    this.bindResultClicks();
  }

  renderItemHtml(post, query, isSelected) {
    let snippet = post.summary;
    if (query) {
      const idx = post.plainBody.toLowerCase().indexOf(query.toLowerCase());
      if (idx !== -1 && !post.summary.toLowerCase().includes(query.toLowerCase())) {
        const start = Math.max(0, idx - 26);
        snippet =
          (start > 0 ? "…" : "") +
          post.plainBody.slice(start, idx + 76) +
          "…";
      }
    }

    return `
      <a
        href="#/post/${post.slug}"
        class="search-result-item ${isSelected ? "is-selected" : ""}"
        data-search-jump
      >
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
          <span class="category-pill" data-cat="${post.category}">${post.category}</span>
          <span style="font-size:0.76rem; color:var(--text-muted);">${post.date} · 约 ${post.readingMinutes} 分钟</span>
        </div>
        <div class="search-result-title">${highlightMatch(post.title, query)}</div>
        <div class="search-result-snippet">${highlightMatch(snippet, query)}</div>
      </a>
    `;
  }

  syncSelectedHighlight() {
    const items = this.resultsBox.querySelectorAll(".search-result-item");
    items.forEach((el, idx) => {
      el.classList.toggle("is-selected", idx === this.activeIndex);
      if (idx === this.activeIndex) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  bindResultClicks() {
    this.resultsBox.querySelectorAll("[data-search-jump]").forEach((link) => {
      link.addEventListener("click", () => {
        this.close();
      });
    });
  }
}
