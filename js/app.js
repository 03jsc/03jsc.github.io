/**
 * ============================================================================
 * 晴空手记 (Qingkong Notes) — 主应用与路由视图控制器 (app.js)
 * ============================================================================
 */

import { SITE_CONFIG } from "./config.js";
import { POSTS_DATA } from "./data/posts.js";
import { LIFE_DATA, FRIENDS_DATA, ABOUT_DATA } from "./data/pages.js";
import { PROJECTS } from "./data/projects.js";
import { SkyParticlesController } from "./modules/particles.js";
import { GentleMusicPlayer } from "./modules/audio-player.js";
import { SearchModalController } from "./modules/search.js";
import { mountStudioView } from "./modules/studio.js";
import { mountBiliComments, getThreadMessageCount } from "./modules/comments.js";
import { getSiteRuntime, mountHomeStatus, renderHomeStatus } from "./modules/home-status.js";
import { mountMusicRoom, renderMusicRoom } from "./modules/life-media.js";
import { mountAnimeTheater, renderAnimeTheater } from "./modules/anime-theater.js";
import { LIFE_BANNER_WALLPAPERS, mountBannerCarousel, renderBannerControls, renderBannerImages } from "./modules/banner-carousel.js";

/* ------------------------------ 工具函数与 SVG 图标库 ------------------------------ */

const ICONS = {
  screen: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>`,
  music: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/></svg>`,
  github: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>`,
  rss: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>`,
  email: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  bilibili: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="4"/><path d="m8 2 3 4"/><path d="m16 2-3 4"/><path d="M9 12v2"/><path d="M15 12v2"/></svg>`,
  calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  chevronDown: `<svg class="disclosure-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  sparkle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
  folder: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`,
  bell: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`
};

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getAllTagsWithCount() {
  const map = new Map();
  POSTS_DATA.forEach((p) => {
    p.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1));
  });
  return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
}

function getCategoryCounts() {
  const counts = {};
  SITE_CONFIG.categories.forEach((c) => {
    counts[c.name] = 0;
  });
  POSTS_DATA.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  return counts;
}

/* ------------------------------ 全局状态与存储键 ------------------------------ */

const THEME_KEY = "qk_theme_mode";
const REDUCED_MOTION_KEY = "qk_reduced_motion";
const LIKED_MOMENTS_KEY = "qk_liked_moments";
const HERO_ALT_SCENE_KEY = "qk_hero_alt_scene";
const LARGE_PROSE_KEY = "qk_large_prose";

class QingkongBlogApp {
  constructor() {
    this.appRoot = document.getElementById("app-view");
    this.headerEl = document.getElementById("site-header");
    this.progressTrack = document.getElementById("reading-progress-track");
    this.progressBar = document.getElementById("reading-progress-bar");
    this.backToTopBtn = document.getElementById("back-to-top-btn");
    this.mobileTocBtn = document.getElementById("mobile-toc-btn");
    this.mobileTocSheet = document.getElementById("mobile-toc-sheet");
    this.toastEl = document.getElementById("toast-pill");

    this.currentRouteKey = "";
    this.scrollMemory = new Map();
    this.isProgrammaticNav = false;
    this.typewriterTimer = null;
    this.typewriterPhraseIndex = 0;
    this.revealObserver = null;
    this.activeAlbumFilter = "全部";

    this.likedMoments = new Set(
      JSON.parse(localStorage.getItem(LIKED_MOMENTS_KEY) || "[]")
    );

    this.initThemeAndMotion();
    this.renderStaticChrome();

    this.particles = new SkyParticlesController(
      document.getElementById("sky-particles")
    );
    this.musicPlayer = new GentleMusicPlayer(
      document.getElementById("music-capsule"),
      (msg) => this.showToast(msg)
    );
    this.searchModal = new SearchModalController(
      document.getElementById("search-modal-backdrop"),
      (targetHash) => this.navigate(targetHash)
    );

    this.syncParticleToggleUI();
    this.bindGlobalEvents();
    this.handleRouteChange(false);
  }

  /* ------------------------------ 主题与无障碍减动效 ------------------------------ */

  initThemeAndMotion() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : SITE_CONFIG.appearance.defaultTheme === "dark" ||
            (SITE_CONFIG.appearance.defaultTheme === "auto" && prefersDark)
          ? "dark"
          : "light";

    document.documentElement.dataset.theme = initialTheme;

    const savedReduced = localStorage.getItem(REDUCED_MOTION_KEY);
    if (savedReduced === "true") {
      document.documentElement.dataset.reducedMotion = "true";
    }

    requestAnimationFrame(() => {
      document.documentElement.classList.add("motion-ready");
    });
  }

  toggleTheme() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    this.syncThemeToggleUI();

    // InternalBeyond 风格：切换昼夜时背景双层平滑交叉溶解，首屏文字轻柔重写过渡
    const heroContent = document.querySelector(".hero-content");
    if (
      heroContent &&
      document.documentElement.dataset.reducedMotion !== "true"
    ) {
      heroContent.classList.add("is-theme-rewriting");
      setTimeout(() => heroContent.classList.remove("is-theme-rewriting"), 280);
    }

    // 若已挂载 Giscus 评论 iframe，同步通知其切换昼夜主题
    document.querySelectorAll("iframe.giscus-frame").forEach((frame) => {
      frame.contentWindow?.postMessage(
        { giscus: { setConfig: { theme: next === "dark" ? "dark_dimmed" : "light" } } },
        "https://giscus.app"
      );
    });

    this.showToast(next === "dark" ? "已切换至静谧夜空深色模式" : "已切换至清透晴空浅色模式");
  }

  toggleReducedMotion() {
    const current = document.documentElement.dataset.reducedMotion === "true";
    const next = !current;
    document.documentElement.dataset.reducedMotion = String(next);
    localStorage.setItem(REDUCED_MOTION_KEY, String(next));
    this.particles?.syncLoopState();
    this.syncReducedMotionUI();
    if (this.currentRouteKey === "#/" || this.currentRouteKey === "") {
      if (!window.__ykSplashFinished && document.getElementById("splash-screen")) {
      window.addEventListener("yk:splash-done", () => this.startHeroTypewriter(), { once: true });
    } else {
      this.startHeroTypewriter();
    }
    }
    this.showToast(next ? "已开启减少动态效果模式（关闭粒子与位移动画）" : "已恢复柔和动态效果");
  }

  /* ------------------------------ 顶部导航、抽屉与页脚初始化 ------------------------------ */

  renderStaticChrome() {
    document.querySelectorAll("[data-brand-title]").forEach((el) => {
      el.textContent = SITE_CONFIG.brand.title;
    });
    const splashAvatar = document.querySelector("[data-splash-avatar]");
    if (splashAvatar && SITE_CONFIG.author?.avatar) {
      splashAvatar.src = SITE_CONFIG.author.avatar;
    }
    const splashTitle = document.querySelector("[data-splash-title]");
    if (splashTitle) {
      const en = (SITE_CONFIG.brand.enTitle || "Yichen Notes").split(/\s+/)[0].toUpperCase();
      splashTitle.textContent = `${en} · ${SITE_CONFIG.brand.title}`;
    }

    const navList = document.getElementById("desktop-nav-links");
    const mobileList = document.getElementById("mobile-drawer-links");

    const isLocalHost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const navItems = isLocalHost
      ? [...SITE_CONFIG.navigation, { key: "studio", label: "✍️ 写作台", path: "#/studio" }]
      : SITE_CONFIG.navigation;

    if (navList) navList.innerHTML = navItems.map((item) => this.renderNavItem(item)).join("");
    if (mobileList) mobileList.innerHTML = navItems.map((item) => this.renderNavItem(item, true)).join("");

    const footerNote = document.getElementById("footer-note");
    if (footerNote) {
      const yearNow = new Date().getFullYear();
      footerNote.textContent = `© ${SITE_CONFIG.brand.sinceYear}–${yearNow} ${SITE_CONFIG.brand.title} · By ${SITE_CONFIG.author.name} · ${SITE_CONFIG.brand.icpOrNote}`;
    }

    this.syncThemeToggleUI();
    this.syncReducedMotionUI();
  }

  renderNavItem(item, mobile = false) {
    const label = escapeHtml(item.label);
    const linkClass = mobile ? "mobile-drawer-link" : "nav-link";
    if (!item.children) {
      return `<li><a href="${item.path}" class="${linkClass}" data-nav-key="${item.key}" data-internal-link>
        <span>${label}</span>${mobile ? ICONS.arrowRight : ""}
      </a></li>`;
    }
    const children = item.children.map((child) => `<li>
      <a href="${child.path}" class="life-menu-link" data-nav-key="${child.key}" data-internal-link>
        ${ICONS[child.icon]}<span>${escapeHtml(child.label)}</span>
      </a>
    </li>`).join("");
    if (mobile) {
      return `<li><details class="life-menu-mobile" data-mobile-nav-group="${item.key}">
        <summary class="${linkClass}" data-nav-group="${item.key}">${label}${ICONS.chevronDown}</summary>
        <ul>${children}</ul>
      </details></li>`;
    }
    return `<li class="life-menu" data-nav-dropdown>
      <button type="button" class="${linkClass} life-menu-toggle" data-nav-group="${item.key}"
        aria-expanded="false" aria-controls="nav-${item.key}-panel">${label}${ICONS.chevronDown}</button>
      <div class="life-menu-panel" id="nav-${item.key}-panel" hidden><ul>${children}</ul></div>
    </li>`;
  }

  bindNavDropdown() {
    const menu = this.headerEl?.querySelector("[data-nav-dropdown]");
    if (!menu) return;
    const button = menu.querySelector("button");
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    let openedByHover = false;

    const setOpen = (open) => {
      panel.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      if (!open) openedByHover = false;
    };

    menu.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && panel.hidden) {
        openedByHover = true;
        setOpen(true);
      }
    });
    menu.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse" && !menu.contains(document.activeElement)) setOpen(false);
    });
    button.addEventListener("click", () => {
      setOpen(panel.hidden || openedByHover);
      openedByHover = false;
    });
    menu.addEventListener("focusout", (event) => {
      if (!menu.contains(event.relatedTarget)) setOpen(false);
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        button.focus();
        setOpen(false);
      }
    });
    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target) || event.target.closest(".life-menu-link")) setOpen(false);
    });
    window.addEventListener("hashchange", () => setOpen(false));
  }

  syncThemeToggleUI() {
    const isDark = document.documentElement.dataset.theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", isDark ? "切换为浅色模式" : "切换为深色模式");
      btn.setAttribute("title", isDark ? "切换为浅色模式" : "切换为深色模式");
      btn.innerHTML = isDark
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    });
  }

  syncParticleToggleUI() {
    const on = this.particles?.userEnabled;
    document.querySelectorAll("[data-particle-toggle]").forEach((btn) => {
      btn.classList.toggle("is-off", !on);
      btn.setAttribute("aria-pressed", String(Boolean(on)));
      btn.setAttribute("title", on ? "关闭首页晴空微光花瓣装饰" : "开启首页晴空微光花瓣装饰");
      btn.setAttribute("aria-label", on ? "关闭漂浮装饰粒子" : "开启漂浮装饰粒子");
    });
  }

  syncReducedMotionUI() {
    const isReduced = document.documentElement.dataset.reducedMotion === "true";
    document.querySelectorAll("[data-motion-toggle-label]").forEach((el) => {
      el.textContent = isReduced ? "动态效果：已精简" : "减少动态效果";
    });
  }

  /* ------------------------------ 全局事件绑定 ------------------------------ */

  bindGlobalEvents() {
    this.bindNavDropdown();
    // 记录点击内部链接触发的主动导航（区分浏览器后退/前进按钮）
    document.addEventListener("click", (e) => {
      this.showClickSpark(e);
      const internalLink = e.target.closest("a[href^='#/']");
      if (internalLink) {
        this.saveCurrentScroll();
        this.isProgrammaticNav = true;
        this.closeMobileDrawer();
        this.closeMobileToc();
      }

      // 社交动作：复制邮箱或查看 RSS 订阅提示
      const actionBtn = e.target.closest("[data-social-action]");
      if (actionBtn) {
        e.preventDefault();
        const act = actionBtn.dataset.socialAction;
        if (act === "copy-email") {
          this.copyText(
            SITE_CONFIG.author.email,
            `已复制联系邮箱：${SITE_CONFIG.author.email}`
          );
        } else if (act === "open-bilibili") {
          const biliCfg = SITE_CONFIG.author.bilibili || {};
          const uid = String(biliCfg.uid || "").trim();
          const appScheme = uid
            ? `bilibili://space/${uid}`
            : biliCfg.appUrl || "bilibili://user_center";
          const webUrl = uid
            ? `https://space.bilibili.com/${uid}`
            : biliCfg.webUrl || "https://space.bilibili.com";

          try {
            const wakeFrame = document.createElement("iframe");
            wakeFrame.style.display = "none";
            wakeFrame.src = appScheme;
            document.body.appendChild(wakeFrame);
            setTimeout(() => wakeFrame.remove(), 1200);
          } catch {}

          window.open(webUrl, "_blank", "noopener,noreferrer");
          this.showToast(
            uid
              ? `正在打开忆宸的哔哩哔哩主页 (UID: ${uid})`
              : "正在唤起本机哔哩哔哩 App / 个人空间（可在 config.js 补充 UID 供访客直达）"
          );
        } else if (act === "rss-info") {
          this.navigate("#/about");
          setTimeout(() => {
            this.showToast("可在关于页底部复制 RSS 订阅地址或接入静态 feed.xml");
          }, 180);
        }
      }

      // 代码一键复制
      const copyCodeBtn = e.target.closest("[data-copy-code]");
      if (copyCodeBtn) {
        const pre = copyCodeBtn.closest(".code-block-card")?.querySelector("pre");
        if (pre) {
          this.copyText(pre.innerText, "代码已复制到剪贴板").then(() => {
            copyCodeBtn.textContent = "已复制 ✓";
            copyCodeBtn.classList.add("is-copied");
            setTimeout(() => {
              copyCodeBtn.textContent = "复制代码";
              copyCodeBtn.classList.remove("is-copied");
            }, 1800);
          });
        }
      }

      // 图片放大灯箱（排除相册本地删除角标点击）
      if (e.target.closest("[data-delete-album]")) {
        return;
      }
      const lightboxTarget = e.target.closest("[data-lightbox]");
      if (lightboxTarget) {
        const src = lightboxTarget.dataset.lightbox || lightboxTarget.getAttribute("src");
        const caption =
          lightboxTarget.dataset.caption || lightboxTarget.getAttribute("alt") || "";
        this.openLightbox(src, caption);
      }

      // 目录锚点平滑跳转（不破坏 #/post/slug 路由）
      const tocLink = e.target.closest("[data-toc-target]");
      if (tocLink) {
        e.preventDefault();
        const headingId = tocLink.dataset.tocTarget;
        const targetHeading = document.getElementById(headingId);
        if (targetHeading) {
          targetHeading.scrollIntoView({ behavior: "smooth", block: "start" });
          this.closeMobileToc();
        }
      }
    });

    // 导航栏右侧控制按钮
    document.querySelectorAll("[data-search-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.closeMobileDrawer();
        this.searchModal.open();
      });
    });

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => this.toggleTheme());
    });

    document.querySelectorAll("[data-particle-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const enabled = this.particles.toggle();
        this.syncParticleToggleUI();
        this.showToast(
          enabled ? "已开启首页稀疏微光与樱瓣装饰" : "已关闭漂浮装饰，界面保持纯净静态"
        );
      });
    });

    document.querySelectorAll("[data-motion-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => this.toggleReducedMotion());
    });

    // 移动端抽屉开关
    document
      .getElementById("mobile-menu-open")
      ?.addEventListener("click", () => this.openMobileDrawer());
    document
      .getElementById("mobile-menu-close")
      ?.addEventListener("click", () => this.closeMobileDrawer());
    document
      .getElementById("mobile-drawer-backdrop")
      ?.addEventListener("click", () => this.closeMobileDrawer());

    // 移动端文章目录开关
    this.mobileTocBtn?.addEventListener("click", () => {
      this.mobileTocSheet?.classList.toggle("is-open");
    });

    // 回到顶部
    this.backToTopBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // 灯箱关闭
    const lightboxBackdrop = document.getElementById("lightbox-backdrop");
    lightboxBackdrop?.addEventListener("click", (e) => {
      if (
        e.target === lightboxBackdrop ||
        e.target.closest("[data-lightbox-close]")
      ) {
        this.closeLightbox();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeLightbox();
        this.closeMobileDrawer();
        this.closeMobileToc();
      }
    });

    // 滚动监听：更新固定导航样式、回到顶部按钮与文章阅读进度/目录高亮
    window.addEventListener(
      "scroll",
      () => {
        this.syncHeaderAndScrollUI();
      },
      { passive: true }
    );

    // 路由监听：保留浏览器返回时的阅读位置
    window.addEventListener("hashchange", () => {
      const isPop = !this.isProgrammaticNav;
      this.isProgrammaticNav = false;
      this.handleRouteChange(isPop);
    });
  }

  showClickSpark(event) {
    if (event.button !== 0 || event.detail === 0 || (event.pointerType && event.pointerType !== "mouse")) return;
    if (document.documentElement.dataset.reducedMotion === "true" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (event.target.closest("input, textarea, [contenteditable='true'], .leaflet-container")) return;

    const spark = document.createElement("span");
    spark.className = "site-click-spark";
    spark.setAttribute("aria-hidden", "true");
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    spark.innerHTML = "<i></i><i></i><i></i><i></i>";
    document.body.append(spark);
    window.setTimeout(() => spark.remove(), 520);
  }

  /* ------------------------------ 路由解析与页面切换 ------------------------------ */

  saveCurrentScroll() {
    if (this.currentRouteKey) {
      this.scrollMemory.set(this.currentRouteKey, window.scrollY);
    }
  }

  navigate(targetHash) {
    if (window.location.hash === targetHash) return;
    this.saveCurrentScroll();
    this.isProgrammaticNav = true;
    window.location.hash = targetHash;
  }

  parseHash() {
    const raw = window.location.hash || "#/";
    const normalized = raw.startsWith("#/") ? raw.slice(1) : "/";
    const [pathname, queryStr = ""] = normalized.split("?");
    const params = new URLSearchParams(queryStr);
    return { fullKey: raw || "#/", pathname, params };
  }

  handleRouteChange(isPopNavigation = false) {
    // 若是通过浏览器后退/前进触发，先保存离开前路由的滚动高度
    if (isPopNavigation && this.currentRouteKey) {
      this.scrollMemory.set(this.currentRouteKey, window.scrollY);
    }

    const { fullKey, pathname, params } = this.parseHash();
    this.currentRouteKey = fullKey;
    this.stopHeroTypewriter();
    this.disposeHomeStatus?.();
    this.disposeHomeStatus = null;
    this.disposeMusicRoom?.();
    this.disposeMusicRoom = null;
    this.disposeAnimeTheater?.();
    this.disposeAnimeTheater = null;
    this.disposeBannerCarousel?.();
    this.disposeBannerCarousel = null;

    let activeNavKey = "home";
    let pageTitle = SITE_CONFIG.brand.title;
    let isArticleDetail = false;

    if (pathname === "/" || pathname === "") {
      activeNavKey = "home";
      pageTitle = `${SITE_CONFIG.brand.title} — ${SITE_CONFIG.brand.typewriterSubtitle}`;
      this.renderHomeView();
    } else if (pathname === "/posts") {
      activeNavKey = "posts";
      pageTitle = `文章列表 · ${SITE_CONFIG.brand.title}`;
      this.renderPostsView(params);
    } else if (pathname === "/projects") {
      activeNavKey = "projects";
      pageTitle = `实战项目 · ${SITE_CONFIG.brand.title}`;
      this.renderProjectsView();
    } else if (pathname.startsWith("/post/")) {
      const slug = decodeURIComponent(pathname.replace("/post/", "").trim());
      const post = POSTS_DATA.find((p) => p.slug === slug);
      if (post) {
        activeNavKey = "posts";
        isArticleDetail = true;
        pageTitle = `${post.title} · ${SITE_CONFIG.brand.title}`;
        this.renderPostDetailView(post, params);
      } else {
        activeNavKey = "";
        pageTitle = `404 未找到页面 · ${SITE_CONFIG.brand.title}`;
        this.renderNotFoundView(pathname);
      }
    } else if (pathname === "/studio") {
      activeNavKey = "studio";
      isArticleDetail = true; // 写作预览时同样静默漂浮粒子，保证专注创作
      pageTitle = `写作台 · ${SITE_CONFIG.brand.title}`;
      this.renderStudioView(params);
    } else if (pathname === "/life") {
      activeNavKey = "life-log";
      pageTitle = `生活记录 · ${SITE_CONFIG.brand.title}`;
      this.renderLifeView();
    } else if (pathname === "/life/anime") {
      activeNavKey = "life-anime";
      pageTitle = `动漫 · ${SITE_CONFIG.brand.title}`;
      this.renderLifeMediaView("anime");
    } else if (pathname === "/life/music") {
      activeNavKey = "life-music";
      pageTitle = `音乐 · ${SITE_CONFIG.brand.title}`;
      this.renderLifeMediaView("music");
    } else if (pathname === "/archives") {
      activeNavKey = "archives";
      pageTitle = `时间归档 · ${SITE_CONFIG.brand.title}`;
      this.renderArchivesView(params);
    } else if (pathname === "/friends") {
      activeNavKey = "friends";
      pageTitle = `友人帐 · ${SITE_CONFIG.brand.title}`;
      this.renderFriendsView();
    } else if (pathname === "/about") {
      activeNavKey = "about";
      pageTitle = `关于站主 · ${SITE_CONFIG.brand.title}`;
      this.renderAboutView();
    } else {
      activeNavKey = "";
      pageTitle = `404 页面走丢了 · ${SITE_CONFIG.brand.title}`;
      this.renderNotFoundView(pathname);
    }

    document.title = pageTitle;

    // 更新导航激活态
    document.querySelectorAll("[data-nav-key]").forEach((el) => {
      const isMatch = el.dataset.navKey === activeNavKey;
      el.classList.toggle("is-active", isMatch);
      if (isMatch) {
        el.setAttribute("aria-current", "page");
      } else {
        el.removeAttribute("aria-current");
      }
    });

    const activeGroup = SITE_CONFIG.navigation.find((item) => item.children?.some((child) => child.key === activeNavKey));
    document.querySelectorAll("[data-nav-group]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.navGroup === activeGroup?.key);
    });
    if (activeGroup) {
      const mobileGroup = document.querySelector(`[data-mobile-nav-group="${activeGroup.key}"]`);
      if (mobileGroup) mobileGroup.open = true;
    }

    // 正文阅读区域自动关闭持续漂浮装饰，保持阅读稳定
    this.particles?.setReadingMode(isArticleDetail);
    this.progressTrack?.classList.toggle("is-active", isArticleDetail);
    if (!isArticleDetail) {
      this.mobileTocBtn?.classList.add("is-hidden");
      this.closeMobileToc();
    }

    // 页面切换简短淡入
    this.appRoot.classList.remove("view-fade-enter");
    void this.appRoot.offsetWidth;
    this.appRoot.classList.add("view-fade-enter");

    // 恢复滚动位置（后退时回到阅读原位，新打开页面回到顶部）
    if (isPopNavigation && this.scrollMemory.has(fullKey)) {
      const targetY = this.scrollMemory.get(fullKey);
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: "instant" });
        this.syncHeaderAndScrollUI();
      });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      this.syncHeaderAndScrollUI();
    }

    this.setupScrollReveal();
  }

  /* ------------------------------ 公共组件模板生成器 ------------------------------ */

  renderLifeSections(activeKey) {
    const { children } = SITE_CONFIG.navigation.find(({ key }) => key === "life");
    return `<nav class="life-sections" aria-label="生活分栏">${children.map((child) => `
      <a href="${child.path}" data-nav-key="${child.key}"${child.key === activeKey ? ' class="is-active" aria-current="page"' : ""}>
        ${ICONS[child.icon]}${escapeHtml(child.label)}
      </a>`).join("")}</nav>`;
  }

  renderLifeMediaView(section) {
    const isAnime = section === "anime";
    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "生活",
        title: isAnime ? "动漫" : "音乐",
        desc: isAnime ? "搜索番剧与影视 · 选集放映厅 · Kazumi 与 B 站追番" : "歌词、歌单与播放台",
        wallpapers: LIFE_BANNER_WALLPAPERS[section]
      })}
      <div class="page-container">
        ${this.renderLifeSections(`life-${section}`)}
        ${isAnime ? renderAnimeTheater(SITE_CONFIG.author.bilibili.webUrl) : renderMusicRoom()}
      </div>`;
    this.disposeBannerCarousel = mountBannerCarousel(this.appRoot.querySelector(".banner-carousel"));
    if (isAnime) {
      this.disposeAnimeTheater = mountAnimeTheater(this.appRoot.querySelector("[data-anime-theater]"));
    } else {
      this.disposeMusicRoom = mountMusicRoom(this.appRoot.querySelector("[data-music-room]"));
    }
  }

  renderSocialButtonsHtml(className) {
    return SITE_CONFIG.author.socials
      .map((item) => {
        const icon = ICONS[item.id] || ICONS.sparkle;
        if (item.action) {
          return `<button type="button" class="${className}" data-social-action="${item.action}" aria-label="${escapeHtml(item.label)}" title="${escapeHtml(item.label)}">${icon}</button>`;
        }
        return `<a href="${item.url}" class="${className}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(item.label)}" title="${escapeHtml(item.label)}">${icon}</a>`;
      })
      .join("");
  }

  renderPostCardHtml(post, index, showPinnedBadge = false) {
    const isReversed = index % 2 === 1;
    return `
      <article class="post-card reveal-item ${isReversed ? "is-reversed" : ""}">
        <a href="#/post/${post.slug}" class="post-card-cover" aria-label="阅读全文：${escapeHtml(post.title)}">
          ${
            showPinnedBadge && post.featured
              ? `<span class="post-pinned-ribbon">${ICONS.sparkle} 精选推荐</span>`
              : ""
          }
          <img
            src="${post.cover}"
            alt="${escapeHtml(post.title)} 封面插画"
            loading="lazy"
            decoding="async"
            width="520"
            height="320"
          />
        </a>
        <div class="post-card-body">
          <div>
            <div class="post-card-top-meta">
              <a href="#/posts?cat=${encodeURIComponent(post.category)}" class="category-pill" data-cat="${escapeHtml(post.category)}">
                ${escapeHtml(post.category)}
              </a>
              <span class="meta-dot-item">${ICONS.calendar} ${post.date}</span>
              <span class="meta-dot-item">${ICONS.clock} 约 ${post.readingMinutes} 分钟</span>
            </div>
            <h3 class="post-card-title" style="margin-top:10px;">
              <a href="#/post/${post.slug}">${escapeHtml(post.title)}</a>
            </h3>
            <p class="post-card-excerpt" style="margin-top:8px;">
              ${escapeHtml(post.summary)}
            </p>
          </div>
          <div class="post-card-footer">
            <div class="post-tag-row">
              ${post.tags
                .slice(0, 3)
                .map(
                  (tag) =>
                    `<a href="#/posts?tag=${encodeURIComponent(tag)}" class="tag-chip">#${escapeHtml(tag)}</a>`
                )
                .join("")}
            </div>
            <a href="#/post/${post.slug}" class="post-read-link">
              阅读全文 ${ICONS.arrowRight}
            </a>
          </div>
        </div>
      </article>
    `;
  }

  renderSidebarHtml() {
    const catCounts = getCategoryCounts();
    const allTags = getAllTagsWithCount();
    const recentPosts = [...POSTS_DATA]
      .sort((a, b) => b.updated.localeCompare(a.updated))
      .slice(0, 4);

    return `
      <aside class="side-column" aria-label="站主资料与侧边栏导航">
        <!-- 1. 个人名片 -->
        <section class="side-card profile-card reveal-item">
          <div class="profile-avatar-wrap">
            <img
              src="${SITE_CONFIG.author.avatar}"
              alt="${escapeHtml(SITE_CONFIG.author.name)} 的头像"
              class="profile-avatar"
              width="88"
              height="88"
            />
            <span class="profile-status-dot" title="持续写作更新中"></span>
          </div>
          <h2 class="profile-name">${escapeHtml(SITE_CONFIG.author.name)}</h2>
          <p class="profile-role">${escapeHtml(SITE_CONFIG.author.role)}</p>
          <p class="profile-bio">${escapeHtml(SITE_CONFIG.author.bio)}</p>
          <div class="profile-stats">
            <a href="#/posts" class="profile-stat-item">
              <span class="profile-stat-num">${POSTS_DATA.length}</span>
              <span class="profile-stat-label">文章</span>
            </a>
            <a href="#/archives" class="profile-stat-item">
              <span class="profile-stat-num">${SITE_CONFIG.categories.length}</span>
              <span class="profile-stat-label">分类</span>
            </a>
            <a href="#/archives" class="profile-stat-item">
              <span class="profile-stat-num">${allTags.length}</span>
              <span class="profile-stat-label">标签</span>
            </a>
          </div>
          <a href="#/about" class="profile-btn-primary">
            认识站主 · 关于${escapeHtml(SITE_CONFIG.brand.title)}
          </a>
          <div class="profile-social-row">
            ${this.renderSocialButtonsHtml("profile-social-icon")}
          </div>
        </section>

        <!-- 2. 简短公告（带 Mibbp 经典小铃铛轻晃动效） -->
        <section class="side-card reveal-item">
          <h3 class="widget-title">
            <span class="bell-ring-anim">${ICONS.bell}</span>
            <span>${escapeHtml(SITE_CONFIG.author.announcement.title)}</span>
          </h3>
          <p class="notice-text">${escapeHtml(SITE_CONFIG.author.announcement.content)}</p>
          <div class="notice-meta">
            <span>📍 ${escapeHtml(SITE_CONFIG.author.location)}</span>
            <span>${escapeHtml(SITE_CONFIG.author.announcement.updatedAt)}</span>
          </div>
        </section>

        <!-- 3. 文章分类 -->
        <section class="side-card reveal-item">
          <h3 class="widget-title">
            ${ICONS.folder}
            <span>文章分类</span>
          </h3>
          <ul class="side-cat-list">
            ${SITE_CONFIG.categories
              .map(
                (cat) => `
              <li>
                <a href="#/posts?cat=${encodeURIComponent(cat.name)}" class="side-cat-link">
                  <span>${escapeHtml(cat.name)}</span>
                  <span class="side-cat-count">${catCounts[cat.name] || 0}</span>
                </a>
              </li>
            `
              )
              .join("")}
          </ul>
        </section>

        <!-- 4. 最近更新（移动端精简隐藏以控制底部滚动长度） -->
        <section class="side-card side-widget-secondary-mobile reveal-item">
          <h3 class="widget-title">
            ${ICONS.clock}
            <span>最近更新</span>
          </h3>
          <ul class="recent-post-list">
            ${recentPosts
              .map(
                (p) => `
              <li class="recent-post-item">
                <a href="#/post/${p.slug}">
                  <img src="${p.cover}" alt="" class="recent-post-thumb" loading="lazy" width="58" height="46"/>
                  <div>
                    <span class="recent-post-title">${escapeHtml(p.title)}</span>
                    <span class="recent-post-date">更新于 ${p.updated}</span>
                  </div>
                </a>
              </li>
            `
              )
              .join("")}
          </ul>
        </section>

        <!-- 5. Mibbp 同款「站点资讯」统计卡（纯本地实时统计，零外部脚本阻塞） -->
        <section class="side-card side-widget-secondary-mobile reveal-item">
          <h3 class="widget-title">
            ${ICONS.sparkle}
            <span>站点资讯</span>
          </h3>
          <div class="webinfo-list">
            <div class="webinfo-row">
              <span>文章数目 :</span>
              <span class="webinfo-val">${POSTS_DATA.length} 篇</span>
            </div>
            <div class="webinfo-row">
              <span>已运行时间 :</span>
              <span class="webinfo-val">${getSiteRuntime(SITE_CONFIG.brand.sinceYear).days} 天</span>
            </div>
            <div class="webinfo-row">
              <span>本站总字数 :</span>
              <span class="webinfo-val">${(POSTS_DATA.reduce((s, p) => s + (parseInt(String(p.wordCount).replace(/,/g, ""), 10) || 0), 0) / 1000).toFixed(1)}k</span>
            </div>
            <div class="webinfo-row">
              <span>最后更新 :</span>
              <span class="webinfo-val">${recentPosts[0]?.updated || "近期"}</span>
            </div>
          </div>
        </section>
      </aside>
    `;
  }

  renderSubpageBannerHtml({ breadcrumb, title, desc, cover, wallpapers }) {
    const bgSrc = cover || SITE_CONFIG.brand.subpageBannerImage;
    return `
      <section class="subpage-banner${wallpapers ? " banner-carousel" : ""}">
        ${wallpapers ? renderBannerImages(wallpapers) : `<img src="${bgSrc}" alt="" class="subpage-banner-bg" aria-hidden="true" />`}
        <div class="subpage-banner-scrim"></div>
        <div class="subpage-banner-inner">
          <nav class="subpage-breadcrumb" aria-label="面包屑导航">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <span>${breadcrumb}</span>
          </nav>
          <h1 class="subpage-title">${escapeHtml(title)}</h1>
          ${desc ? `<p class="subpage-desc">${escapeHtml(desc)}</p>` : ""}
        </div>
        ${wallpapers ? renderBannerControls(wallpapers) : ""}
        <div class="subpage-wave-edge" aria-hidden="true">
          <svg viewBox="0 0 1440 28" preserveAspectRatio="none">
            <path d="M0,12 C420,30 1020,-4 1440,16 L1440,28 L0,28 Z"></path>
          </svg>
        </div>
      </section>
    `;
  }

  /* ------------------------------ 1. 首页视图 (Home) ------------------------------ */

  renderHomeView() {
    const useAltScene = localStorage.getItem(HERO_ALT_SCENE_KEY) === "true";
    const dayHeroImg =
      useAltScene && SITE_CONFIG.brand.heroBannerAltImage
        ? SITE_CONFIG.brand.heroBannerAltImage
        : SITE_CONFIG.brand.heroBannerImage;
    const nightHeroImg =
      SITE_CONFIG.brand.heroBannerDarkImage || dayHeroImg;

    const featuredPosts = POSTS_DATA.filter((p) => p.featured).slice(
      0,
      SITE_CONFIG.appearance.homeFeaturedCount
    );
    const featuredSlugs = new Set(featuredPosts.map((p) => p.slug));
    const latestPosts = POSTS_DATA.filter((p) => !featuredSlugs.has(p.slug)).slice(
      0,
      SITE_CONFIG.appearance.homeLatestCount
    );

    const subtitleFull = SITE_CONFIG.brand.typewriterSubtitle;

    this.appRoot.innerHTML = `
      <!-- 全屏大图晴空首屏（Mibbp 经典骨架 × InternalBeyond 双层交叉溶解与棱镜晨光） -->
      <section class="hero-banner" aria-label="站点欢迎区">
        <img
          src="${dayHeroImg}"
          alt="晴空与积云日间插画背景"
          class="hero-bg-layer is-day"
          data-hero-day-bg
          fetchpriority="high"
        />
        <img
          src="${nightHeroImg}"
          alt=""
          class="hero-bg-layer is-night"
          aria-hidden="true"
        />
        <div class="hero-prism-glow" aria-hidden="true"></div>
        <div class="hero-scrim"></div>

        <div class="hero-content">
          <span class="hero-kicker hero-entrance">${escapeHtml(SITE_CONFIG.brand.kicker)}</span>
          <h1 class="hero-title hero-entrance">${escapeHtml(SITE_CONFIG.brand.title)}</h1>
          <div class="hero-ib-rule" aria-hidden="true"></div>
          <p class="hero-intro hero-entrance-delay-1">${escapeHtml(SITE_CONFIG.brand.intro)}</p>

          <div class="hero-typewriter-wrap hero-entrance-delay-1" aria-label="${escapeHtml((SITE_CONFIG.brand.typewriterSubtitles || [subtitleFull]).join(" / "))}">
            <span id="typewriter-text"></span>
            <span id="typewriter-cursor" class="typewriter-cursor" aria-hidden="true"></span>
          </div>

          <div class="hero-socials hero-entrance-delay-2" aria-label="社交与订阅链接">
            ${this.renderSocialButtonsHtml("hero-social-link")}
          </div>

          <div class="hero-cta-group hero-entrance-delay-2">
            <button type="button" class="btn-primary-hero" id="hero-start-reading">
              <span>开始阅读</span>
              ${ICONS.arrowRight}
            </button>
            <button type="button" class="btn-secondary-hero" id="hero-random-post">
              <span>随机漫步一篇</span>
            </button>
            <button type="button" class="btn-secondary-hero" id="hero-switch-scene" title="在「海岸步道」与「窗边书桌」首屏插画间切换">
              <span>切换首屏窗景</span>
            </button>
          </div>
        </div>

        <button type="button" class="hero-scroll-cue" id="hero-scroll-down" aria-label="向下滚动进入文章列表">
          <span>SCROLL</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </button>

        <div class="hero-wave-edge" aria-hidden="true">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
            <path class="wave-layer wave-1" d="M0,26 C320,58 720,0 1120,30 C1280,42 1380,22 1440,18 L1440,60 L0,60 Z"></path>
            <path class="wave-layer wave-2" d="M0,34 C400,8 840,56 1240,24 C1340,16 1400,26 1440,30 L1440,60 L0,60 Z"></path>
            <path class="wave-layer wave-3" d="M0,38 C360,58 1060,12 1440,36 L1440,60 L0,60 Z"></path>
          </svg>
        </div>
      </section>

      <!-- 主阅读容器：1200px 宽，主栏 : 侧栏 ≈ 3 : 1 -->
      <div class="page-container" id="home-reading-start">
        <div class="blog-two-col home-reading-grid">
          <div class="main-column">
            <!-- 精选文章区块 -->
            <section aria-labelledby="featured-heading">
              <div class="section-header">
                <div class="section-title-group">
                  <h2 class="section-title" id="featured-heading">精选文章</h2>
                  <span class="section-badge is-pink">站主置顶推荐</span>
                </div>
                <a href="#/posts" class="section-more-link">全部 ${POSTS_DATA.length} 篇文章 ${ICONS.arrowRight}</a>
              </div>
              <div class="post-card-list">
                ${featuredPosts
                  .map((post, idx) => this.renderPostCardHtml(post, idx, true))
                  .join("")}
              </div>
            </section>

            <!-- 最新文章区块 -->
            <section aria-labelledby="latest-heading">
              <div class="section-header">
                <div class="section-title-group">
                  <h2 class="section-title" id="latest-heading">最新更新</h2>
                  <span class="section-badge">技术 · 学习 · 生活</span>
                </div>
                <a href="#/archives" class="section-more-link">按时间归档 ${ICONS.arrowRight}</a>
              </div>
              <div class="post-card-list">
                ${latestPosts
                  .map((post, idx) =>
                    this.renderPostCardHtml(post, idx + featuredPosts.length, false)
                  )
                  .join("")}
              </div>

              <div style="text-align:center; margin-top:26px;">
                <a href="#/posts" class="btn-outline-sky">
                  浏览全部文章与标签筛选 ${ICONS.arrowRight}
                </a>
              </div>
            </section>
          </div>

          ${this.renderSidebarHtml()}
          ${renderHomeStatus()}
        </div>
      </div>
    `;

    this.disposeHomeStatus = mountHomeStatus(this.appRoot.querySelector("[data-home-status]"), {
      sinceYear: SITE_CONFIG.brand.sinceYear,
      defaultWeather: SITE_CONFIG.homeStatus.defaultWeather,
      ownerLocation: SITE_CONFIG.homeStatus.ownerLocation
    });

    // 绑定首屏按钮行为
    const scrollToReading = () => {
      document
        .getElementById("home-reading-start")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document
      .getElementById("hero-start-reading")
      ?.addEventListener("click", scrollToReading);
    document
      .getElementById("hero-scroll-down")
      ?.addEventListener("click", scrollToReading);
    document
      .getElementById("hero-random-post")
      ?.addEventListener("click", () => {
        const random =
          POSTS_DATA[Math.floor(Math.random() * POSTS_DATA.length)];
        this.navigate(`#/post/${random.slug}`);
      });
    document
      .getElementById("hero-switch-scene")
      ?.addEventListener("click", () => {
        if (document.documentElement.dataset.theme === "dark") {
          this.showToast("当前为深色夜空模式（薄暮街角场景），切回浅色模式可浏览双晴空插画");
          return;
        }
        const currentAlt = localStorage.getItem(HERO_ALT_SCENE_KEY) === "true";
        const nextAlt = !currentAlt;
        localStorage.setItem(HERO_ALT_SCENE_KEY, String(nextAlt));
        const heroDayBg = document.querySelector("[data-hero-day-bg]");
        if (heroDayBg) {
          heroDayBg.src = nextAlt
            ? SITE_CONFIG.brand.heroBannerAltImage
            : SITE_CONFIG.brand.heroBannerImage;
        }
        this.showToast(nextAlt ? "已切换首屏为「午后窗边书桌」插画" : "已切换首屏为「晴空海岸步道」插画");
      });

    if (!window.__ykSplashFinished && document.getElementById("splash-screen")) {
      window.addEventListener("yk:splash-done", () => this.startHeroTypewriter(), { once: true });
    } else {
      this.startHeroTypewriter();
    }
  }

  stopHeroTypewriter() {
    if (this.typewriterTimer) {
      window.clearTimeout(this.typewriterTimer);
      this.typewriterTimer = null;
    }
  }

  startHeroTypewriter() {
    this.stopHeroTypewriter();
    const textEl = document.getElementById("typewriter-text");
    const cursorEl = document.getElementById("typewriter-cursor");
    if (!textEl || !cursorEl) return;

    const rawList = Array.isArray(SITE_CONFIG.brand.typewriterSubtitles)
      ? SITE_CONFIG.brand.typewriterSubtitles.filter((s) => String(s || "").trim())
      : [];
    const phrases =
      rawList.length > 0
        ? rawList
        : [SITE_CONFIG.brand.typewriterSubtitle || "记录代码、学习与生活里的微小发现。"];

    const prefersReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.reducedMotion === "true";

    if (prefersReduced) {
      cursorEl.classList.add("is-done");
      textEl.textContent = phrases[this.typewriterPhraseIndex % phrases.length];
      if (phrases.length > 1) {
        const swapStatic = () => {
          if (!document.body.contains(textEl)) return;
          this.typewriterPhraseIndex =
            (this.typewriterPhraseIndex + 1) % phrases.length;
          textEl.textContent = phrases[this.typewriterPhraseIndex];
          this.typewriterTimer = window.setTimeout(swapStatic, 5200);
        };
        this.typewriterTimer = window.setTimeout(swapStatic, 5200);
      }
      return;
    }

    cursorEl.classList.remove("is-done", "is-resting");
    let charIdx = 0;
    let isDeleting = false;

    const step = () => {
      if (!document.body.contains(textEl)) {
        this.stopHeroTypewriter();
        return;
      }
      const currentPhrase = phrases[this.typewriterPhraseIndex % phrases.length];

      if (!isDeleting) {
        charIdx += 1;
        textEl.textContent = currentPhrase.slice(0, charIdx);
        cursorEl.classList.remove("is-resting");

        if (charIdx >= currentPhrase.length) {
          if (phrases.length === 1) {
            this.typewriterTimer = window.setTimeout(() => {
              cursorEl.classList.add("is-done");
            }, 550);
            return;
          }
          // 整句打完后安静停留阅读，光标半透静息不频闪
          cursorEl.classList.add("is-resting");
          isDeleting = true;
          this.typewriterTimer = window.setTimeout(step, 3400);
          return;
        }
        this.typewriterTimer = window.setTimeout(step, 72);
      } else {
        charIdx -= 1;
        textEl.textContent = currentPhrase.slice(0, Math.max(0, charIdx));
        cursorEl.classList.remove("is-resting");

        if (charIdx <= 0) {
          isDeleting = false;
          this.typewriterPhraseIndex =
            (this.typewriterPhraseIndex + 1) % phrases.length;
          this.typewriterTimer = window.setTimeout(step, 380);
          return;
        }
        this.typewriterTimer = window.setTimeout(step, 34);
      }
    };

    this.typewriterTimer = window.setTimeout(step, 180);
  }

  /* ------------------------------ 2. 文章列表视图 (Posts) ------------------------------ */

  renderPostsView(params) {
    const activeCat = params.get("cat") || "全部";
    const activeTag = params.get("tag") || "";
    const keyword = (params.get("q") || "").trim();
    const currentPage = Math.max(1, parseInt(params.get("page") || "1", 10) || 1);

    const catCounts = getCategoryCounts();
    const allTags = getAllTagsWithCount();

    const filtered = POSTS_DATA.filter((post) => {
      if (activeCat !== "全部" && post.category !== activeCat) return false;
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (keyword) {
        const q = keyword.toLowerCase();
        const inMeta =
          post.title.toLowerCase().includes(q) ||
          post.summary.toLowerCase().includes(q) ||
          post.tags.some((t) => t.toLowerCase().includes(q));
        if (!inMeta) return false;
      }
      return true;
    });

    const perPage = SITE_CONFIG.appearance.postsPerPage;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const safePage = Math.min(currentPage, totalPages);
    const pagedPosts = filtered.slice(
      (safePage - 1) * perPage,
      safePage * perPage
    );

    const buildQueryUrl = (overrides = {}) => {
      const next = new URLSearchParams();
      const cat = overrides.cat !== undefined ? overrides.cat : activeCat;
      const tag = overrides.tag !== undefined ? overrides.tag : activeTag;
      const q = overrides.q !== undefined ? overrides.q : keyword;
      const page = overrides.page !== undefined ? overrides.page : 1;

      if (cat && cat !== "全部") next.set("cat", cat);
      if (tag) next.set("tag", tag);
      if (q) next.set("q", q);
      if (page > 1) next.set("page", String(page));

      const qs = next.toString();
      return qs ? `#/posts?${qs}` : "#/posts";
    };

    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "文章列表",
        title: activeCat === "全部" ? "全部文章与手记" : `分类：${activeCat}`,
        desc: "涵盖技术实践、读书推导与日常随笔。支持按分类、标签与关键词组合筛选。"
      })}

      <div class="page-container">
        <div class="blog-two-col">
          <div class="main-column">
            <!-- 分类、标签与关键词筛选控制台 -->
            <section class="filter-panel" aria-label="文章筛选工具栏">
              <div class="filter-top-row">
                <div class="filter-tabs" role="tablist" aria-label="文章分类筛选">
                  <button
                    type="button"
                    class="filter-tab-btn ${activeCat === "全部" ? "is-active" : ""}"
                    data-cat-select="全部"
                  >
                    全部 <span>(${POSTS_DATA.length})</span>
                  </button>
                  ${SITE_CONFIG.categories
                    .map(
                      (c) => `
                    <button
                      type="button"
                      class="filter-tab-btn ${activeCat === c.name ? "is-active" : ""}"
                      data-cat-select="${escapeHtml(c.name)}"
                    >
                      ${escapeHtml(c.name)} <span>(${catCounts[c.name] || 0})</span>
                    </button>
                  `
                    )
                    .join("")}
                </div>

                <form class="filter-search-box" id="posts-inline-search-form">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <input
                    type="search"
                    class="filter-search-input"
                    id="posts-inline-search-input"
                    placeholder="筛选标题、摘要或标签…"
                    value="${escapeHtml(keyword)}"
                    aria-label="在文章列表中搜索关键词"
                  />
                  ${
                    keyword
                      ? `<button type="button" class="filter-clear-btn" id="posts-clear-keyword" aria-label="清空搜索词">✕</button>`
                      : ""
                  }
                </form>
              </div>

              <details class="filter-tags-disclosure">
                <summary class="panel-summary">
                  <span class="panel-summary-text">
                    <span class="panel-summary-title">标签筛选</span>
                    <span class="panel-summary-meta${activeTag ? " is-filtered" : ""}">
                      ${activeTag ? `已选 #${escapeHtml(activeTag)}` : `${allTags.length} 个标签`}
                    </span>
                  </span>
                  ${ICONS.chevronDown}
                </summary>
                <div class="filter-tags-row">
                  <button type="button" class="tag-chip ${!activeTag ? "is-active" : ""}"
                    data-tag-select="" aria-pressed="${!activeTag}">全部标签</button>
                  ${allTags.map(([tag, count]) => `
                    <button
                      type="button"
                      class="tag-chip ${activeTag === tag ? "is-active" : ""}"
                      data-tag-select="${escapeHtml(tag)}"
                      aria-pressed="${activeTag === tag}"
                    >
                      #${escapeHtml(tag)} (${count})
                    </button>
                  `).join("")}
                </div>
              </details>
            </section>

            <!-- 筛选结果统计条 -->
            <div style="display:flex; align-items:center; justify-content:space-between; font-size:0.88rem; color:var(--text-muted); padding: 0 4px;">
              <span>
                共匹配到 <strong style="color:var(--text-heading);">${filtered.length}</strong> 篇文章
                ${activeTag ? ` · 当前标签「#${escapeHtml(activeTag)}」` : ""}
                ${keyword ? ` · 关键词「${escapeHtml(keyword)}」` : ""}
              </span>
              ${
                activeCat !== "全部" || activeTag || keyword
                  ? `<a href="#/posts" style="color:var(--color-primary); font-weight:600;">重置筛选</a>`
                  : `<span>第 ${safePage} / ${totalPages} 页</span>`
              }
            </div>

            <!-- 列表内容或无结果状态 -->
            <div id="posts-results-slot">
              ${
                pagedPosts.length > 0
                  ? `<div class="post-card-list">
                      ${pagedPosts
                        .map((post, idx) =>
                          this.renderPostCardHtml(post, idx, true)
                        )
                        .join("")}
                    </div>`
                  : `<div class="empty-state-card">
                      <div class="empty-state-icon" aria-hidden="true">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M12 13v4"/><path d="M12 9h.01"/></svg>
                      </div>
                      <h2 class="empty-state-title">没有找到符合当前筛选条件的文章</h2>
                      <p class="empty-state-desc">可以尝试减少标签限制、更换搜索词，或一键重置查看全部文章。</p>
                      <a href="#/posts" class="btn-outline-sky">重置全部筛选条件</a>
                    </div>`
              }
            </div>

            <!-- 分页器 -->
            ${
              totalPages > 1
                ? `<nav class="pagination-bar" aria-label="文章列表分页">
                    <button
                      type="button"
                      class="page-btn"
                      ${safePage <= 1 ? "disabled" : ""}
                      data-page-goto="${safePage - 1}"
                    >
                      ← 上一页
                    </button>
                    ${Array.from({ length: totalPages }, (_, i) => i + 1)
                      .map(
                        (pNum) => `
                      <button
                        type="button"
                        class="page-btn ${pNum === safePage ? "is-active" : ""}"
                        data-page-goto="${pNum}"
                        aria-current="${pNum === safePage ? "page" : "false"}"
                      >
                        ${pNum}
                      </button>
                    `
                      )
                      .join("")}
                    <button
                      type="button"
                      class="page-btn"
                      ${safePage >= totalPages ? "disabled" : ""}
                      data-page-goto="${safePage + 1}"
                    >
                      下一页 →
                    </button>
                  </nav>`
                : ""
            }
          </div>

          ${this.renderSidebarHtml()}
        </div>
      </div>
    `;

    // 绑定筛选与骨架轻微反馈
    const applyFilterWithSkeleton = (targetHash) => {
      if (targetHash === (window.location.hash || "#/posts")) return;
      const slot = document.getElementById("posts-results-slot");
      if (slot && document.documentElement.dataset.reducedMotion !== "true") {
        slot.innerHTML = `<div class="post-card-list"><div class="skeleton-card"></div><div class="skeleton-card"></div></div>`;
        setTimeout(() => this.navigate(targetHash), 130);
      } else {
        this.navigate(targetHash);
      }
    };

    this.appRoot.querySelectorAll("[data-cat-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyFilterWithSkeleton(
          buildQueryUrl({ cat: btn.dataset.catSelect, page: 1 })
        );
      });
    });

    this.appRoot.querySelectorAll("[data-tag-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.tagSelect;
        const nextTag = chosen === activeTag ? "" : chosen;
        applyFilterWithSkeleton(buildQueryUrl({ tag: nextTag, page: 1 }));
      });
    });

    this.appRoot.querySelectorAll("[data-page-goto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetPage = parseInt(btn.dataset.pageGoto, 10);
        this.navigate(buildQueryUrl({ page: targetPage }));
      });
    });

    const searchForm = document.getElementById("posts-inline-search-form");
    const searchInput = document.getElementById("posts-inline-search-input");
    searchForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.navigate(buildQueryUrl({ q: searchInput.value.trim(), page: 1 }));
    });
    document
      .getElementById("posts-clear-keyword")
      ?.addEventListener("click", () => {
        this.navigate(buildQueryUrl({ q: "", page: 1 }));
      });
  }

  /* ------------------------------ 3. 文章详情视图 (Post Detail) ------------------------------ */

  renderPostDetailView(post, params = new URLSearchParams()) {
    const idx = POSTS_DATA.findIndex((p) => p.slug === post.slug);
    const prevPost = idx > 0 ? POSTS_DATA[idx - 1] : null;
    const nextPost = idx < POSTS_DATA.length - 1 ? POSTS_DATA[idx + 1] : null;

    const relatedPosts = POSTS_DATA.filter((p) => p.slug !== post.slug)
      .map((p) => {
        let score = p.category === post.category ? 2 : 0;
        p.tags.forEach((t) => {
          if (post.tags.includes(t)) score += 3;
        });
        return { post: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.post);

    this.appRoot.innerHTML = `
      <!-- 紧凑文章头图，快速进入正文 -->
      <header class="subpage-banner">
        <img src="${post.cover}" alt="" class="subpage-banner-bg" aria-hidden="true" />
        <div class="subpage-banner-scrim"></div>
        <div class="subpage-banner-inner" style="max-width: 1140px;">
          <nav class="subpage-breadcrumb" aria-label="面包屑导航">
            <a href="#/">首页</a>
            <span aria-hidden="true">/</span>
            <a href="#/posts?cat=${encodeURIComponent(post.category)}">${escapeHtml(post.category)}</a>
            <span aria-hidden="true">/</span>
            <span>正文阅读</span>
          </nav>
          <h1 class="subpage-title" style="max-width: 860px;">${escapeHtml(post.title)}</h1>
          <div class="article-meta-bar">
            <span class="article-meta-chip">${ICONS.calendar} 发布于 ${post.date}</span>
            <span class="article-meta-chip">↻ 更新于 ${post.updated}</span>
            <span class="article-meta-chip">${ICONS.clock} 约 ${post.readingMinutes} 分钟（${post.wordCount} 字）</span>
          </div>
        </div>
        <div class="subpage-wave-edge" aria-hidden="true">
          <svg viewBox="0 0 1440 28" preserveAspectRatio="none">
            <path d="M0,12 C420,30 1020,-4 1440,16 L1440,28 L0,28 Z"></path>
          </svg>
        </div>
      </header>

      <div class="article-layout">
        <article class="article-main-surface">
          <div class="article-prose-container">
            <!-- 顶部标签条与阅读辅助小开关（字号调节 & 链接复制） -->
            <div class="reading-assist-bar">
              <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                <a href="#/posts?cat=${encodeURIComponent(post.category)}" class="category-pill" data-cat="${escapeHtml(post.category)}">
                  ${escapeHtml(post.category)}
                </a>
                ${post.tags
                  .map(
                    (t) =>
                      `<a href="#/posts?tag=${encodeURIComponent(t)}" class="tag-chip">#${escapeHtml(t)}</a>`
                  )
                  .join("")}
              </div>
              <div class="reading-tools-group" aria-label="正文阅读辅助工具">
                <button
                  type="button"
                  class="reading-tool-btn ${localStorage.getItem(LARGE_PROSE_KEY) === "true" ? "is-active" : ""}"
                  id="toggle-prose-size-btn"
                  title="切换标准字号或舒适大字模式"
                >
                  Aa ${localStorage.getItem(LARGE_PROSE_KEY) === "true" ? "大字阅读中" : "舒适大字"}
                </button>
                <button type="button" class="reading-tool-btn" id="copy-post-url-btn" title="复制本文分享链接">
                  🔗 复制链接
                </button>
              </div>
            </div>

            <!-- 正文内容（760px 宽，17px 字号，1.82 行高） -->
            <div class="prose ${localStorage.getItem(LARGE_PROSE_KEY) === "true" ? "is-large-font" : ""}" id="article-prose-body">
              ${post.content}
            </div>

            <!-- 版权与署名说明 -->
            <div class="article-license-box">
              <div><strong>本文作者：</strong>${escapeHtml(SITE_CONFIG.author.name)}（${escapeHtml(SITE_CONFIG.brand.title)}）</div>
              <div><strong>版权声明：</strong>除特别注明外，本站原创文章采用 CC BY-NC-SA 4.0 许可协议，转载请注明出处与原文链接。</div>
            </div>

            <!-- 上一篇 / 下一篇 -->
            <nav class="prev-next-grid" aria-label="上一篇与下一篇文章">
              ${
                prevPost
                  ? `<a href="#/post/${prevPost.slug}" class="prev-next-card">
                      <span class="prev-next-label">← 上一篇（更新）</span>
                      <span class="prev-next-title">${escapeHtml(prevPost.title)}</span>
                    </a>`
                  : `<div class="prev-next-card" style="opacity:0.6;">
                      <span class="prev-next-label">← 上一篇</span>
                      <span class="prev-next-title">已经是最新一篇文章啦</span>
                    </div>`
              }
              ${
                nextPost
                  ? `<a href="#/post/${nextPost.slug}" class="prev-next-card" style="text-align:right;">
                      <span class="prev-next-label">下一篇（更早） →</span>
                      <span class="prev-next-title">${escapeHtml(nextPost.title)}</span>
                    </a>`
                  : `<div class="prev-next-card" style="text-align:right; opacity:0.6;">
                      <span class="prev-next-label">下一篇 →</span>
                      <span class="prev-next-title">已经是第一篇存档文章啦</span>
                    </div>`
              }
            </nav>

            <!-- 相关文章推荐 -->
            <section style="margin-top:34px;" aria-labelledby="related-posts-heading">
              <h2 class="widget-title" id="related-posts-heading" style="font-size:1.08rem;">
                ${ICONS.sparkle}
                <span>相关阅读推荐</span>
              </h2>
              <div class="related-posts-grid">
                ${relatedPosts
                  .map(
                    (rp) => `
                  <a href="#/post/${rp.slug}" class="related-mini-card">
                    <img src="${rp.cover}" alt="${escapeHtml(rp.title)}" loading="lazy" />
                    <div class="related-mini-body">
                      <span style="font-size:0.74rem; color:var(--color-primary); font-weight:600;">${escapeHtml(rp.category)}</span>
                      <div class="related-mini-title" style="margin-top:4px;">${escapeHtml(rp.title)}</div>
                    </div>
                  </a>
                `
                  )
                  .join("")}
              </div>
            </section>

            <!-- 哔哩哔哩风格直接评论与互动区 -->
            <section id="article-comments-slot" style="margin-top:38px; padding-top:26px; border-top:1px solid var(--border-subtle);"></section>
          </div>
        </article>

        <!-- 右侧固定目录 (Sticky TOC) -->
        <aside class="article-toc-aside" aria-label="文章章节目录">
          <div class="toc-card">
            <div class="toc-header">
              <strong style="font-size:0.94rem; color:var(--text-heading);">文章目录</strong>
              <span class="toc-progress-pill" data-reading-percent>0%</span>
            </div>
            <ul class="toc-list" id="desktop-toc-list"></ul>
          </div>
          <a href="#/posts" class="side-card" style="padding:14px 18px; font-size:0.88rem; font-weight:600; color:var(--text-secondary); display:flex; align-items:center; justify-content:space-between;">
            <span>← 返回文章列表</span>
            <span>${POSTS_DATA.length} 篇</span>
          </a>
        </aside>
      </div>
    `;

    this.buildArticleToc(post.slug);
    this.mountCommentsSection("article-comments-slot", `post:${post.slug}`, "评论", "发一条友善的评论交流想法…（支持 Ctrl + Enter 快捷发送）");

    // 若 URL 带有 ?sec=章节ID，渲染后自动平滑滚动至对应小节
    const targetSec = params.get("sec");
    if (targetSec) {
      setTimeout(() => {
        document
          .getElementById(targetSec)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }

    document
      .getElementById("toggle-prose-size-btn")
      ?.addEventListener("click", (e) => {
        const proseEl = document.getElementById("article-prose-body");
        if (!proseEl) return;
        const isLarge = proseEl.classList.toggle("is-large-font");
        localStorage.setItem(LARGE_PROSE_KEY, String(isLarge));
        e.currentTarget.classList.toggle("is-active", isLarge);
        e.currentTarget.textContent = isLarge ? "Aa 大字阅读中" : "Aa 舒适大字";
        this.showToast(isLarge ? "已切换为 18.5px 舒适大字阅读模式" : "已恢复 17px 标准阅读字号");
      });

    document
      .getElementById("copy-post-url-btn")
      ?.addEventListener("click", () => {
        this.copyText(window.location.href, "已复制本文分享链接");
      });
  }

  buildArticleToc(postSlug = "") {
    const prose = document.getElementById("article-prose-body");
    const desktopToc = document.getElementById("desktop-toc-list");
    if (!prose || !desktopToc) return;

    const headings = Array.from(prose.querySelectorAll("h2, h3"));
    if (headings.length === 0) {
      desktopToc.innerHTML = `<li style="font-size:0.84rem; color:var(--text-muted);">本文为短篇随记，无多级章节</li>`;
      this.mobileTocBtn?.classList.add("is-hidden");
      return;
    }

    const itemsHtml = headings
      .map((h, i) => {
        if (!h.id) h.id = `heading-${i}`;
        const cleanTitleText = h.textContent.trim();
        const level = h.tagName === "H3" ? "3" : "2";

        // 为正文小节标题挂载悬停可点击的 # 章节直达链接复制按钮
        if (postSlug && !h.querySelector(".heading-anchor-btn")) {
          const anchorBtn = document.createElement("button");
          anchorBtn.type = "button";
          anchorBtn.className = "heading-anchor-btn";
          anchorBtn.textContent = "#";
          anchorBtn.title = "复制本小节直达分享链接";
          anchorBtn.setAttribute("aria-label", `复制章节「${cleanTitleText}」直达链接`);
          anchorBtn.addEventListener("click", () => {
            const base = `${window.location.origin}${window.location.pathname}`;
            const deepUrl = `${base}#/post/${encodeURIComponent(postSlug)}?sec=${encodeURIComponent(h.id)}`;
            this.copyText(deepUrl, `已复制章节直达链接：#${h.id}`);
          });
          h.appendChild(anchorBtn);
        }

        return `
          <li>
            <a href="#${h.id}" class="toc-link ${i === 0 ? "is-active" : ""}" data-toc-target="${h.id}" data-level="${level}">
              ${escapeHtml(cleanTitleText)}
            </a>
          </li>
        `;
      })
      .join("");

    desktopToc.innerHTML = itemsHtml;

    // 同步渲染移动端可收起目录面板
    if (this.mobileTocSheet) {
      this.mobileTocSheet.innerHTML = `
        <div class="toc-header">
          <strong style="font-size:0.92rem; color:var(--text-heading);">章节目录</strong>
          <span class="toc-progress-pill" data-reading-percent>0%</span>
        </div>
        <ul class="toc-list">${itemsHtml}</ul>
      `;
    }

    if (window.innerWidth <= 992) {
      this.mobileTocBtn?.classList.remove("is-hidden");
    } else {
      this.mobileTocBtn?.classList.add("is-hidden");
    }
  }

  mountCommentsSection(slotId, threadId, headingLabel = "评论", placeholder = "") {
    const slot = document.getElementById(slotId);
    if (!slot) return;
    const cfg = SITE_CONFIG.integrations?.comments;

    this.checkIsLocalStudio().then((isLocalOk) => {
      if (!document.body.contains(slot)) return;

      // 优先渲染哔哩哔哩风格免登录直接留言与楼中楼互动区
      mountBiliComments(slot, {
        threadId,
        heading: headingLabel,
        placeholder: placeholder || "发一条友善的评论见证当下…（支持 Ctrl + Enter 快捷发送）",
        isLocalStudio: isLocalOk,
        showToast: (msg) => this.showToast(msg)
      });

      // 若已配置 Giscus，在评论区底部附带可选的 GitHub Discussions 扩展入口
      if (cfg?.enabled && cfg.repo && cfg.repoId && cfg.categoryId) {
        const giscusWrap = document.createElement("div");
        giscusWrap.style.cssText = "margin-top:24px; padding-top:18px; border-top:1px dashed var(--border-subtle);";
        giscusWrap.innerHTML = `<div class="giscus"></div>`;
        const script = document.createElement("script");
        script.src = "https://giscus.app/client.js";
        script.async = true;
        script.crossOrigin = "anonymous";
        script.setAttribute("data-repo", cfg.repo);
        script.setAttribute("data-repo-id", cfg.repoId);
        script.setAttribute("data-category", cfg.category || "Announcements");
        script.setAttribute("data-category-id", cfg.categoryId);
        script.setAttribute("data-mapping", "specific");
        script.setAttribute("data-term", threadId);
        script.setAttribute("data-reactions-enabled", "1");
        script.setAttribute("data-emit-metadata", "0");
        script.setAttribute("data-input-position", "top");
        script.setAttribute(
          "data-theme",
          document.documentElement.dataset.theme === "dark" ? "dark_dimmed" : "light"
        );
        script.setAttribute("data-lang", "zh-CN");
        giscusWrap.appendChild(script);
        slot.appendChild(giscusWrap);
      }
    });
  }

  renderStudioView(params = new URLSearchParams()) {
    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "本地写作台",
        title: `${SITE_CONFIG.brand.title} · Markdown 实时写作台`,
        desc: `左侧编写 YAML 元信息与 Markdown，右侧 1:1 实时预览「${SITE_CONFIG.brand.title}」排版效果，草稿自动保存不丢失。`,
        cover: "./assets/images/cover-study-desk.jpg"
      })}
      <div id="studio-mount-root"></div>
    `;
    const mountRoot = document.getElementById("studio-mount-root");
    if (mountRoot) {
      mountStudioView(mountRoot, {
        showToast: (msg) => this.showToast(msg),
        copyText: (txt, msg) => this.copyText(txt, msg),
        initialPanel: params.get("panel") || ""
      });
    }
  }

  /* ------------------------------ 本地预览 API 辅助（检测与上传图片） ------------------------------ */

  checkIsLocalStudio() {
    const isLocalHost =
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname === "localhost";
    if (!isLocalHost) return Promise.resolve(false);
    if (!this._localStudioPromise) {
      this._localStudioPromise = fetch("/api/local-status")
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => Boolean(res?.ok))
        .catch(() => false);
    }
    return this._localStudioPromise;
  }

  async uploadLocalImageFile(file) {
    if (!file) return null;
    const base64Data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("读取本地图片失败"));
      reader.readAsDataURL(file);
    });
    const resp = await fetch("/api/upload-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name || "photo.jpg",
        base64Data
      })
    });
    const out = await resp.json();
    if (!out?.ok || !out.url) {
      throw new Error(out?.error || "图片上传失败");
    }
    return out.url;
  }

  /* ------------------------------ 4. 生活记录视图 (Life) ------------------------------ */

  renderLifeView() {
    const albumCategories = [
      "全部",
      ...new Set(LIFE_DATA.albums.map((a) => a.category))
    ];

    const filteredAlbums =
      this.activeAlbumFilter === "全部"
        ? LIFE_DATA.albums
        : LIFE_DATA.albums.filter((a) => a.category === this.activeAlbumFilter);

    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "生活记录",
        title: "晴空日常 · 说说与光影切片",
        desc: "在代码之外，记录最近读过的书、散步遇见的云层，以及书桌与旅途里的微小欢喜。",
        cover: "./assets/images/cover-sunset-town.jpg"
      })}

      <div class="page-container">
        ${this.renderLifeSections("life-log")}
        <!-- 最近在读、在看、在听 三张小卡片 -->
        <section aria-labelledby="media-now-heading">
          <div class="section-header">
            <div class="section-title-group">
              <h2 class="section-title" id="media-now-heading">最近在读 · 在看 · 在听</h2>
              <span class="section-badge is-pink">近期精神食粮</span>
            </div>
          </div>
          <div class="media-now-grid">
            ${LIFE_DATA.mediaNow
              .map(
                (item) => `
              <article class="media-now-card reveal-item">
                <div class="media-now-header">
                  <span>${escapeHtml(item.type)}</span>
                  <span class="media-now-status">${escapeHtml(item.status)}</span>
                </div>
                <h3 class="media-now-title">${escapeHtml(item.title)}</h3>
                <div class="media-now-creator">${escapeHtml(item.creator)}</div>
                <p class="media-now-note">${escapeHtml(item.note)}</p>
              </article>
            `
              )
              .join("")}
          </div>
        </section>

        <!-- 核心双栏：左侧说说时间线 + 右侧光影日常相册 -->
        <div class="life-grid-layout">
          <section aria-labelledby="moments-heading">
            <div class="section-header">
              <div class="section-title-group">
                <h2 class="section-title" id="moments-heading">晴空碎碎念</h2>
                <span class="section-badge">${LIFE_DATA.moments.length} 条瞬间</span>
              </div>
              <button type="button" class="tag-chip local-action-chip" id="toggle-moment-composer" style="display:none;">
                ＋ 发一条日常说说
              </button>
            </div>

            <!-- 本地直连模式下可用的快捷发说说卡片 -->
            <form id="local-moment-form" class="local-crud-panel">
              <div class="local-crud-row">
                <input type="text" id="moment-weather-input" class="local-crud-input" value="☀️ 晴朗 · 好心情" placeholder="天气与状态（如 ☀️ 晴朗 · 18℃）" />
                <select id="moment-img-select" class="local-crud-input">
                  <option value="">不附带配图</option>
                  <option value="./assets/images/hero-coastal-sky.jpg">内置插画：晴空海岸步道</option>
                  <option value="./assets/images/cover-study-desk.jpg">内置插画：午后窗边书桌</option>
                  <option value="./assets/images/cover-coastal-train.jpg">内置插画：海边慢车月台</option>
                  <option value="./assets/images/cover-sunset-town.jpg">内置插画：薄暮街角书店</option>
                </select>
                <label class="local-upload-btn" title="从电脑选择配图并自动存入 assets/images/uploads/">
                  <span>📷 上传配图</span>
                  <input type="file" id="moment-file-input" accept="image/*" hidden />
                </label>
              </div>
              <textarea id="moment-text-input" class="local-crud-input" rows="3" placeholder="记录此刻的一句想法、追番进度或生活碎片…" style="width:100%; resize:vertical;"></textarea>
              <div style="display:flex; justify-content:flex-end; gap:8px;">
                <button type="button" class="tag-chip" id="cancel-moment-btn">收起</button>
                <button type="button" class="profile-btn-primary" id="submit-moment-btn" style="width:auto; padding:7px 18px;">发布到时间线</button>
              </div>
            </form>

            <div class="moments-timeline" id="moments-timeline-wrap">
              ${LIFE_DATA.moments
                .map((m) => {
                  const isLiked = this.likedMoments.has(m.id);
                  const count = m.likes + (isLiked ? 1 : 0);
                  return `
                  <article class="moment-card reveal-item">
                    <div class="moment-header">
                      <time class="moment-time">${escapeHtml(m.time)}</time>
                      <span class="moment-mood">${escapeHtml(m.weather)}</span>
                    </div>
                    <p class="moment-text">${escapeHtml(m.text)}</p>
                    ${
                      m.image
                        ? `<div class="moment-photo">
                            <img
                              src="${m.image}"
                              alt="${escapeHtml(m.imageCaption || "日常随手拍")}"
                              loading="lazy"
                              data-lightbox="${m.image}"
                              data-caption="${escapeHtml(m.imageCaption || m.text)}"
                            />
                          </div>`
                        : ""
                    }
                    <div class="moment-footer">
                      <span>来自 ${escapeHtml(SITE_CONFIG.brand.title)} · 日常速记</span>
                      <div style="display:flex; align-items:center; gap:8px;">
                        <button
                          type="button"
                          class="local-moment-del-btn"
                          data-delete-moment="${escapeHtml(m.id)}"
                          title="删除这条日常说说"
                        >
                          删除
                        </button>
                        <button
                          type="button"
                          class="moment-like-btn ${isLiked ? "is-liked" : ""}"
                          data-like-moment="${m.id}"
                          aria-pressed="${isLiked}"
                        >
                          <span>${isLiked ? "♥ 已喜欢" : "♡ 喜欢"}</span>
                          <span>${count}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                `;
                })
                .join("")}
            </div>
          </section>

          <section aria-labelledby="album-heading">
            <div class="section-header" style="flex-wrap:wrap; gap:10px;">
              <div class="section-title-group">
                <h2 class="section-title" id="album-heading">日常光影相册</h2>
                <span class="section-badge">${LIFE_DATA.albums.length} 张</span>
              </div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;" role="tablist" aria-label="相册主题筛选">
                ${albumCategories
                  .map(
                    (cat) => `
                  <button
                    type="button"
                    class="tag-chip ${this.activeAlbumFilter === cat ? "is-active" : ""}"
                    data-album-cat="${escapeHtml(cat)}"
                  >
                    ${escapeHtml(cat)}
                  </button>
                `
                  )
                  .join("")}
                <button type="button" class="tag-chip local-action-chip" id="toggle-album-composer" style="display:none;">
                  ＋ 上传相册照片
                </button>
              </div>
            </div>

            <!-- 本地直连模式下可用的相册照片上传面板 -->
            <form id="local-album-form" class="local-crud-panel">
              <div style="font-size:0.86rem; font-weight:650; color:var(--text-heading);">
                📷 添加照片至「日常光影相册」（自动存入本地并写入 pages.js）
              </div>
              <div class="local-crud-row">
                <label class="local-upload-btn">
                  <span>📁 选择电脑照片</span>
                  <input type="file" id="album-file-input" accept="image/*" hidden />
                </label>
                <img id="album-upload-preview" class="local-upload-thumb" alt="上传预览" />
                <input
                  type="text"
                  id="album-img-input"
                  class="local-crud-input"
                  placeholder="上传后自动填入路径，也可直接粘贴图片路径/URL *"
                />
              </div>
              <div class="local-crud-row">
                <input
                  type="text"
                  id="album-title-input"
                  class="local-crud-input"
                  placeholder="照片标题 *（如：雨后晴空的阳台积云）"
                />
                <input
                  type="text"
                  id="album-cat-input"
                  class="local-crud-input"
                  list="album-cat-suggestions"
                  value="${this.activeAlbumFilter !== "全部" ? escapeHtml(this.activeAlbumFilter) : "天空与海"}"
                  placeholder="相册分类（可选已有或输入新分类）"
                  style="max-width:180px;"
                />
                <datalist id="album-cat-suggestions">
                  <option value="天空与海"></option>
                  <option value="书桌日常"></option>
                  <option value="旅途风景"></option>
                  <option value="二次元与周边"></option>
                </datalist>
              </div>
              <div class="local-crud-row">
                <input
                  type="text"
                  id="album-loc-input"
                  class="local-crud-input"
                  placeholder="拍摄地点（如：校园窗边 / 海湾步道）"
                />
                <input
                  type="text"
                  id="album-exif-input"
                  class="local-crud-input"
                  placeholder="镜头参数或小记（如：35mm · f/2.0 或 周末随手拍）"
                />
              </div>
              <div style="display:flex; justify-content:flex-end; gap:8px;">
                <button type="button" class="tag-chip" id="cancel-album-btn">收起</button>
                <button type="button" class="profile-btn-primary" id="submit-album-btn" style="width:auto; padding:7px 18px;">保存到相册</button>
              </div>
            </form>

            <div class="album-grid" id="album-grid-wrap">
              ${filteredAlbums
                .map(
                  (alb) => `
                <figure class="album-item reveal-item" style="margin:0;" data-lightbox="${alb.image}" data-caption="${escapeHtml(`${alb.title} · ${alb.location} (${alb.exif})`)}">
                  <button
                    type="button"
                    class="local-card-del-btn is-overlay"
                    data-delete-album="${escapeHtml(alb.id)}"
                    data-album-title="${escapeHtml(alb.title)}"
                    title="从相册移除此照片"
                    aria-label="删除照片 ${escapeHtml(alb.title)}"
                  >✕</button>
                  <img src="${alb.image}" alt="${escapeHtml(alb.title)}" loading="lazy" />
                  <figcaption class="album-caption">
                    <h3 class="album-title">${escapeHtml(alb.title)}</h3>
                    <div class="album-exif">
                      <span>📍 ${escapeHtml(alb.location)}</span>
                      <span>${escapeHtml(alb.exif)}</span>
                    </div>
                  </figcaption>
                </figure>
              `
                )
                .join("")}
            </div>
          </section>
        </div>
      </div>
    `;

    this.appRoot.querySelectorAll("[data-like-moment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.likeMoment;
        if (this.likedMoments.has(id)) {
          this.likedMoments.delete(id);
        } else {
          this.likedMoments.add(id);
          this.showToast("感谢喜欢这条日常碎片 ♡");
        }
        localStorage.setItem(
          LIKED_MOMENTS_KEY,
          JSON.stringify([...this.likedMoments])
        );
        this.renderLifeView();
        this.setupScrollReveal();
      });
    });

    this.appRoot.querySelectorAll("[data-album-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeAlbumFilter = btn.dataset.albumCat;
        this.renderLifeView();
        this.setupScrollReveal();
      });
    });

    // 若本地 dev_server.py 在线，启用说说与日常相册的可视化增删
    this.checkIsLocalStudio().then((isLocalOk) => {
      if (!isLocalOk) return;
      const toggleMomentBtn = document.getElementById("toggle-moment-composer");
      const momentForm = document.getElementById("local-moment-form");
      const toggleAlbumBtn = document.getElementById("toggle-album-composer");
      const albumForm = document.getElementById("local-album-form");
      const momentsWrap = document.getElementById("moments-timeline-wrap");
      const albumWrap = document.getElementById("album-grid-wrap");

      if (toggleMomentBtn) toggleMomentBtn.style.display = "inline-flex";
      if (toggleAlbumBtn) toggleAlbumBtn.style.display = "inline-flex";
      momentsWrap?.classList.add("is-local-editable");
      albumWrap?.classList.add("is-local-editable");

      // 1) 说说展开/收起、配图上传、发布与删除
      toggleMomentBtn?.addEventListener("click", () => {
        momentForm?.classList.toggle("is-open");
      });
      document.getElementById("cancel-moment-btn")?.addEventListener("click", () => {
        momentForm?.classList.remove("is-open");
      });
      document
        .getElementById("moment-file-input")
        ?.addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            this.showToast("正在上传说说配图…");
            const url = await this.uploadLocalImageFile(file);
            const sel = document.getElementById("moment-img-select");
            if (sel && url) {
              const opt = document.createElement("option");
              opt.value = url;
              opt.textContent = `已上传：${file.name}`;
              opt.selected = true;
              sel.appendChild(opt);
            }
            this.showToast("✨ 配图已上传并选中！");
          } catch (err) {
            this.showToast(err.message || "图片上传失败");
          }
        });

      document
        .getElementById("submit-moment-btn")
        ?.addEventListener("click", async () => {
          const textVal = document.getElementById("moment-text-input")?.value.trim();
          const weatherVal = document.getElementById("moment-weather-input")?.value.trim();
          const imgVal = document.getElementById("moment-img-select")?.value || "";
          if (!textVal) {
            this.showToast("请先输入说说内容");
            return;
          }
          try {
            const resp = await fetch("/api/add-moment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: textVal, weather: weatherVal, image: imgVal })
            });
            const out = await resp.json();
            if (out?.ok) {
              LIFE_DATA.moments.unshift({
                id: out.id,
                time: out.time,
                weather: weatherVal || "☀️ 晴朗",
                text: textVal,
                ...(imgVal ? { image: imgVal, imageCaption: textVal.slice(0, 32) } : {}),
                likes: 1
              });
              this.showToast("✨ 已发布新说说并同步写入 pages.js！");
              this.renderLifeView();
              this.setupScrollReveal();
            } else {
              this.showToast(out?.error || "发布失败");
            }
          } catch {
            this.showToast("发布失败，请确认已启动本地预览服务");
          }
        });

      this.appRoot.querySelectorAll("[data-delete-moment]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const mid = btn.dataset.deleteMoment;
          if (!mid || !window.confirm("确定要删除这条日常说说吗？")) return;
          try {
            const resp = await fetch("/api/delete-moment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: mid })
            });
            const out = await resp.json();
            if (out?.ok) {
              const idx = LIFE_DATA.moments.findIndex((m) => m.id === mid);
              if (idx >= 0) LIFE_DATA.moments.splice(idx, 1);
              this.showToast("已删除该条说说");
              this.renderLifeView();
              this.setupScrollReveal();
            }
          } catch {
            this.showToast("删除失败，请检查本地预览服务");
          }
        });
      });

      // 2) 相册展开/收起、本地照片上传、保存与删除
      toggleAlbumBtn?.addEventListener("click", () => {
        albumForm?.classList.toggle("is-open");
      });
      document.getElementById("cancel-album-btn")?.addEventListener("click", () => {
        albumForm?.classList.remove("is-open");
      });
      document
        .getElementById("album-file-input")
        ?.addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            this.showToast("正在上传相册图片…");
            const url = await this.uploadLocalImageFile(file);
            const imgInput = document.getElementById("album-img-input");
            const previewEl = document.getElementById("album-upload-preview");
            const titleInput = document.getElementById("album-title-input");
            if (imgInput && url) imgInput.value = url;
            if (previewEl && url) {
              previewEl.src = url;
              previewEl.style.display = "block";
            }
            if (titleInput && !titleInput.value.trim()) {
              titleInput.value = file.name.replace(/\.[^.]+$/, "");
            }
            this.showToast("📷 照片已上传，填写标题后点击「保存到相册」即可！");
          } catch (err) {
            this.showToast(err.message || "照片上传失败");
          }
        });

      document
        .getElementById("submit-album-btn")
        ?.addEventListener("click", async () => {
          const image = document.getElementById("album-img-input")?.value.trim();
          const title = document.getElementById("album-title-input")?.value.trim();
          const category =
            document.getElementById("album-cat-input")?.value.trim() || "天空与海";
          const location =
            document.getElementById("album-loc-input")?.value.trim() || "日常随手拍";
          const exif =
            document.getElementById("album-exif-input")?.value.trim() ||
            new Date().toISOString().slice(0, 10);

          if (!image || !title) {
            this.showToast("请先上传或填入图片路径，并填写照片标题");
            return;
          }
          try {
            const resp = await fetch("/api/add-album", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title, image, category, location, exif })
            });
            const out = await resp.json();
            if (out?.ok && out.album) {
              LIFE_DATA.albums.unshift(out.album);
              if (
                this.activeAlbumFilter !== "全部" &&
                this.activeAlbumFilter !== out.album.category
              ) {
                this.activeAlbumFilter = "全部";
              }
              this.showToast("✨ 新照片已收入相册并同步写入 pages.js！");
              this.renderLifeView();
              this.setupScrollReveal();
            } else {
              this.showToast(out?.error || "保存失败");
            }
          } catch {
            this.showToast("保存失败，请确认本地预览服务正在运行");
          }
        });

      this.appRoot.querySelectorAll("[data-delete-album]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const aid = btn.dataset.deleteAlbum;
          const aTitle = btn.dataset.albumTitle || "这张照片";
          if (!aid || !window.confirm(`确定要从相册移除「${aTitle}」吗？`)) return;
          try {
            const resp = await fetch("/api/delete-album", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: aid })
            });
            const out = await resp.json();
            if (out?.ok) {
              const idx = LIFE_DATA.albums.findIndex((a) => a.id === aid);
              if (idx >= 0) LIFE_DATA.albums.splice(idx, 1);
              this.showToast(`已从相册移除「${aTitle}」`);
              this.renderLifeView();
              this.setupScrollReveal();
            } else {
              this.showToast(out?.error || "删除失败");
            }
          } catch {
            this.showToast("删除失败，请检查本地预览服务");
          }
        });
      });
    });
  }

  /* ------------------------------ 5. 归档视图 (Archives) ------------------------------ */

  renderArchivesView(params) {
    const catCounts = getCategoryCounts();
    const allTags = getAllTagsWithCount();

    const sorted = [...POSTS_DATA].sort((a, b) => b.date.localeCompare(a.date));
    const postsPerPage = 10;
    const totalPages = Math.max(1, Math.ceil(sorted.length / postsPerPage));
    const requestedPage = Number(params.get("page"));
    const currentPage = Number.isInteger(requestedPage)
      ? Math.min(totalPages, Math.max(1, requestedPage))
      : 1;
    const start = (currentPage - 1) * postsPerPage;
    const yearMap = new Map();

    sorted.slice(start, start + postsPerPage).forEach((post) => {
      const year = post.date.slice(0, 4);
      if (!yearMap.has(year)) yearMap.set(year, []);
      yearMap.get(year).push(post);
    });

    const timeline = [...yearMap].map(([year, posts]) => `
      <section class="archive-year">
        <h3 class="archive-year-heading">${escapeHtml(year)} 年</h3>
        <ol class="archive-entry-list">
          ${posts.map((post) => `
            <li class="archive-entry">
              <a href="#/post/${encodeURIComponent(post.slug)}" class="archive-entry-link">
                <span class="archive-entry-cover">
                  <img src="${escapeHtml(post.cover || SITE_CONFIG.brand.heroBannerAltImage)}"
                    alt="" width="84" height="58" loading="lazy" decoding="async">
                </span>
                <div class="archive-entry-info">
                  <span class="archive-entry-date">
                    ${ICONS.calendar}
                    <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
                  </span>
                  <span class="archive-entry-title">${escapeHtml(post.title)}</span>
                </div>
              </a>
            </li>
          `).join("")}
        </ol>
      </section>
    `).join("");

    const pagination = totalPages > 1 ? `
      <nav class="pagination-bar archive-pagination" aria-label="归档分页">
        ${Array.from({ length: totalPages }, (_, index) => {
          const page = index + 1;
          const href = page === 1 ? "#/archives" : `#/archives?page=${page}`;
          return `<a class="page-btn${page === currentPage ? " is-active" : ""}"
            href="${href}" aria-label="第 ${page} 页"
            ${page === currentPage ? 'aria-current="page"' : ""}>${page}</a>`;
        }).join("")}
      </nav>
    ` : "";

    const totalWords = POSTS_DATA.reduce((sum, p) => {
      const n = parseInt(String(p.wordCount).replace(/,/g, ""), 10) || 0;
      return sum + n;
    }, 0);
    const totalCount = Math.max(1, POSTS_DATA.length);
    const techPct = Math.round(((catCounts["技术实践"] || 0) / totalCount) * 100);
    const studyPct = Math.round(((catCounts["学习笔记"] || 0) / totalCount) * 100);
    const lifePct = Math.max(0, 100 - techPct - studyPct);

    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "时间归档",
        title: "文章归档",
        desc: "按发布日期回看每一篇笔记。"
      })}

      <div class="page-container">
        <div class="blog-two-col">
          <div class="main-column" style="gap: 20px;">
            <section class="side-card archive-timeline-card" aria-labelledby="archive-title">
              <h2 id="archive-title" class="archive-timeline-title">
                发布时间轴 <span>${POSTS_DATA.length} 篇</span>
              </h2>
              ${timeline
                ? `<div class="archive-timeline">${timeline}</div>`
                : '<p class="archive-empty">还没有发布的笔记。</p>'}
              ${pagination}
            </section>

            <!-- 长期写作构成与快速分类、标签跳转 -->
            <details class="side-card archive-stats-disclosure">
              <summary class="panel-summary">
                <span class="panel-summary-text">
                  <span class="panel-summary-title">长期写作构成与标签速览</span>
                  <span class="panel-summary-meta">累计 ${POSTS_DATA.length} 篇 · 约 ${totalWords.toLocaleString()} 字</span>
                </span>
                ${ICONS.chevronDown}
              </summary>
              <div class="archive-stats-body">
                <div class="archive-stats-bar" aria-hidden="true">
                  <span style="width:${techPct}%; background:var(--color-primary);" title="技术实践 ${techPct}%"></span>
                  <span style="width:${studyPct}%; background:#3cb38a;" title="学习笔记 ${studyPct}%"></span>
                  <span style="width:${lifePct}%; background:var(--color-pink);" title="生活随记 ${lifePct}%"></span>
                </div>
                <div class="filter-tabs">
                  ${SITE_CONFIG.categories.map((c) => `
                    <a href="#/posts?cat=${encodeURIComponent(c.name)}" class="filter-tab-btn">
                      ${escapeHtml(c.name)} <strong>${catCounts[c.name] || 0}</strong>
                    </a>
                  `).join("")}
                </div>
                <div class="filter-tags-row">
                  ${allTags.map(([tag, count]) => `
                    <a href="#/posts?tag=${encodeURIComponent(tag)}" class="tag-chip">
                      #${escapeHtml(tag)} (${count})
                    </a>
                  `).join("")}
                </div>
              </div>
            </details>

          </div>

          ${this.renderSidebarHtml()}
        </div>
      </div>
    `;
  }

  /* ------------------------------ 6. 友链视图 (Friends) ------------------------------ */

  renderFriendsView() {
    const infoSnippet = `名称：${FRIENDS_DATA.mySiteInfo.name}\n简介：${FRIENDS_DATA.mySiteInfo.desc}\n地址：${FRIENDS_DATA.mySiteInfo.url}\n头像：${FRIENDS_DATA.mySiteInfo.avatar}`;

    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "友人帐",
        title: "友人帐 · 互联网上的邻居们",
        desc: "在各自独立的小站里认真写字的人，总会隔着晴空遥遥相遇。"
      })}

      <div class="page-container">
        <div class="about-card reveal-item" style="padding: 16px 22px; background: var(--color-primary-soft); border-color: var(--color-primary-border);">
          <p style="margin:0; font-size:0.9rem; color:var(--text-primary);">
            <strong>📌 友人帐提示：</strong>${escapeHtml(FRIENDS_DATA.notice)}
          </p>
        </div>

        <section aria-labelledby="friends-list-heading" style="margin-bottom:28px;">
          <div class="section-header" style="flex-wrap:wrap; gap:10px;">
            <div class="section-title-group">
              <h2 class="section-title" id="friends-list-heading">友站卡片（${FRIENDS_DATA.list.length}）</h2>
            </div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
              <a
                href="https://github.com/03jsc/03jsc.github.io/issues/new?template=friend-link.yml"
                target="_blank"
                rel="noopener noreferrer"
                class="tag-chip local-action-chip"
                title="通过 GitHub Issue 表单自助提交友链，自动体检连通性，站主批准后自动上墙"
              >
                🤝 自助申请加入友人帐 ↗
              </a>
              <button type="button" class="tag-chip local-action-chip" id="toggle-friend-composer" style="display:none;">
                ＋ 添加新友链
              </button>
            </div>
          </div>

          <!-- 本地直连模式下可用的可视化添加友链面板 -->
          <form id="local-friend-form" class="local-crud-panel">
            <div style="font-size:0.86rem; font-weight:650; color:var(--text-heading);">
              🤝 添加新的友站卡片（保存后实时写入 js/data/pages.js）
            </div>
            <div class="local-crud-row">
              <input
                type="text"
                id="friend-name-input"
                class="local-crud-input"
                placeholder="友站名称 *（如：某某的手记）"
              />
              <input
                type="url"
                id="friend-url-input"
                class="local-crud-input"
                placeholder="友站网址 *（如：https://example.github.io）"
              />
              <input
                type="text"
                id="friend-tag-input"
                class="local-crud-input"
                placeholder="分类标签（如：技术与日常）"
                style="max-width:190px;"
              />
            </div>
            <div class="local-crud-row">
              <label class="local-upload-btn" title="可上传本地头像图片，也可直接粘贴对方 GitHub/站点头像链接">
                <span>🖼️ 上传头像</span>
                <input type="file" id="friend-avatar-file" accept="image/*" hidden />
              </label>
              <img id="friend-avatar-preview" class="local-upload-thumb" style="border-radius:50%;" alt="友站头像预览" />
              <input
                type="text"
                id="friend-avatar-input"
                class="local-crud-input"
                placeholder="头像图片 URL（选填，留空则自动生成晴空渐变首字头像）"
              />
            </div>
            <div class="local-crud-row">
              <input
                type="text"
                id="friend-desc-input"
                class="local-crud-input"
                placeholder="一句话站点简介（如：专注前后端实践与日常阅读手记的独立博客）"
              />
            </div>
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" class="tag-chip" id="cancel-friend-btn">收起</button>
              <button type="button" class="profile-btn-primary" id="submit-friend-btn" style="width:auto; padding:7px 18px;">添加到友人帐</button>
            </div>
          </form>

          <div class="friends-grid" id="friends-grid-wrap">
            ${FRIENDS_DATA.list
              .map(
                (f) => `
              <a
                href="${escapeHtml(f.url)}"
                target="_blank"
                rel="noopener noreferrer"
                class="friend-card reveal-item"
              >
                <button
                  type="button"
                  class="local-card-del-btn is-friend"
                  data-delete-friend="${escapeHtml(f.id || "")}"
                  data-friend-url="${escapeHtml(f.url)}"
                  data-friend-name="${escapeHtml(f.name)}"
                  title="从友人帐移除「${escapeHtml(f.name)}」"
                  aria-label="移除友链 ${escapeHtml(f.name)}"
                >✕</button>
                <div class="friend-avatar" style="background: ${f.bg || "linear-gradient(135deg, #49B1F5 0%, #6E8EF7 100%)"};" aria-hidden="true">
                  ${
                    f.avatarUrl
                      ? `<img src="${escapeHtml(f.avatarUrl)}" alt="" class="friend-avatar-img" loading="lazy" />`
                      : escapeHtml(f.initial || f.name.slice(0, 1))
                  }
                </div>
                <div class="friend-info">
                  <div class="friend-name-row">
                    <span class="friend-name">${escapeHtml(f.name)}</span>
                    <span class="friend-visit-tag" style="margin-right:18px;">访问 ↗</span>
                  </div>
                  <p class="friend-desc">${escapeHtml(f.desc)}</p>
                  <span style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">#${escapeHtml(f.tag)}</span>
                </div>
              </a>
            `
              )
              .join("")}
          </div>
        </section>

        <!-- 友链申请说明与本站信息复制 -->
        <section class="about-card reveal-item" aria-labelledby="apply-friend-heading">
          <h2 class="section-title" id="apply-friend-heading" style="margin-bottom:14px;">交换友链说明</h2>
          <ul style="margin:0 0 20px; padding-left:1.3em; color:var(--text-secondary); line-height:1.8;">
            ${FRIENDS_DATA.requirements
              .map((req) => `<li>${escapeHtml(req)}</li>`)
              .join("")}
          </ul>

          <div class="code-block-card" style="margin-bottom:16px;">
            <div class="code-block-toolbar">
              <span class="code-dots"><span></span><span></span><span></span></span>
              <span>本站友链信息（点击右侧一键复制）</span>
              <button type="button" class="code-copy-btn" id="copy-my-friend-info">复制本站信息</button>
            </div>
            <pre><code>${escapeHtml(infoSnippet)}</code></pre>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
            <a
              href="https://github.com/03jsc/03jsc.github.io/issues/new?template=friend-link.yml"
              target="_blank"
              rel="noopener noreferrer"
              class="profile-btn-primary"
              style="width:auto; padding:8px 18px; font-size:0.88rem;"
            >
              🚀 前往 GitHub 自助提交友链申请（自动审核上墙）↗
            </a>
            <button type="button" class="btn-outline-sky" id="jump-to-friend-apply-tab" style="padding:7px 16px; font-size:0.88rem;">
              📝 或直接在下方「友链申请专区」留言 ↓
            </button>
          </div>
        </section>

        <!-- 友人帐双分区哔哩哔哩风格留言板（访客闲聊打卡 / 友链申请与互换专区） -->
        <section id="friends-comments-slot" class="about-card reveal-item">
          <div class="bili-partition-bar" role="tablist" aria-label="留言板分区切换">
            <button
              type="button"
              class="bili-partition-tab is-active"
              data-friends-partition="chat"
              role="tab"
              aria-selected="true"
            >
              <span>💬 访客闲聊与打卡</span>
              <span class="bili-partition-badge" data-partition-count="page:friends">${getThreadMessageCount("page:friends")}</span>
            </button>
            <button
              type="button"
              class="bili-partition-tab"
              data-friends-partition="apply"
              role="tab"
              aria-selected="false"
            >
              <span>🤝 友链申请与互换专区</span>
              <span class="bili-partition-badge" data-partition-count="page:friends-apply">${getThreadMessageCount("page:friends-apply")}</span>
            </button>
          </div>
          <div id="friends-comments-body"></div>
        </section>
      </div>
    `;

    const FRIENDS_ISSUE_URL =
      "https://github.com/03jsc/03jsc.github.io/issues/new?template=friend-link.yml";
    const FRIEND_APPLY_TEMPLATE =
      "站点名称：\n站点网址：https://\n一句话简介：\n头像链接（选填）：\n给忆宸的留言：";

    const mountFriendsPartition = (mode = "chat") => {
      const bodyEl = document.getElementById("friends-comments-body");
      if (!bodyEl) return;

      document.querySelectorAll("[data-friends-partition]").forEach((tab) => {
        const active = tab.dataset.friendsPartition === mode;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });

      const isApply = mode === "apply";
      const threadId = isApply ? "page:friends-apply" : "page:friends";

      this.checkIsLocalStudio().then((isLocalOk) => {
        if (!document.body.contains(bodyEl)) return;
        mountBiliComments(bodyEl, {
          threadId,
          heading: isApply ? "友链申请与互换留言" : "访客闲聊与打卡",
          placeholder: isApply
            ? "先在此留下你的站点名称、网址与简介（点左下角可一键填入模板），发布后将自动识别并生成一键自动审核入口…"
            : "发一条友善的留言打个招呼吧…（支持 Ctrl + Enter 快捷发送）",
          templateLabel: isApply ? "📋 填入友链四要素模板" : "",
          templateText: isApply ? FRIEND_APPLY_TEMPLATE : "",
          noticeHtml: isApply
            ? `💡 <strong>自动解析申请提示：</strong>请直接按下方模板（或带 <code>https://</code> 网址的格式）在此发布留言。<strong>留言发布后，系统会自动解析你的站点名称、网址、简介与头像，并立即生成已自动填好全部信息的友链申请通道</strong>，一键即可提交自动审核，无需重复填写！`
            : "",
          friendApplyMode: isApply,
          onLocalApproveFriend: isApply
            ? async (parsed) => {
                try {
                  const resp = await fetch("/api/add-friend", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: parsed.siteName,
                      url: parsed.siteUrl,
                      desc: parsed.siteDesc,
                      tag: parsed.siteTag || "独立博客",
                      avatarUrl: parsed.siteAvatar || ""
                    })
                  });
                  const out = await resp.json();
                  if (out?.ok && out.friend) {
                    FRIENDS_DATA.list.push(out.friend);
                    this.showToast(`🎉 已从留言一键收录「${out.friend.name}」至友站卡片！`);
                    this.renderFriendsView();
                    this.setupScrollReveal();
                  } else {
                    this.showToast(out?.error || "收录失败");
                  }
                } catch {
                  this.showToast("收录失败，请检查本地预览服务");
                }
              }
            : null,
          extraHeaderHtml: isApply
            ? `<a href="${FRIENDS_ISSUE_URL}" target="_blank" rel="noopener noreferrer" class="tag-chip local-action-chip" style="font-size:0.78rem; padding:3px 10px;">🚀 直接打开 GitHub 表单 ↗</a>`
            : "",
          onCountChange: (cnt) => {
            const badge = document.querySelector(`[data-partition-count="${threadId}"]`);
            if (badge) badge.textContent = String(cnt);
          },
          isLocalStudio: isLocalOk,
          showToast: (msg) => this.showToast(msg)
        });
      });
    };

    mountFriendsPartition("chat");

    this.appRoot.querySelectorAll("[data-friends-partition]").forEach((tab) => {
      tab.addEventListener("click", () => {
        mountFriendsPartition(tab.dataset.friendsPartition);
      });
    });

    document
      .getElementById("jump-to-friend-apply-tab")
      ?.addEventListener("click", () => {
        mountFriendsPartition("apply");
        document
          .getElementById("friends-comments-slot")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });

    document
      .getElementById("copy-my-friend-info")
      ?.addEventListener("click", () => {
        this.copyText(infoSnippet, `已复制「${SITE_CONFIG.brand.title}」友链四要素信息`);
      });

    // 若本地 dev_server.py 在线，启用友链卡片可视化添加与删除
    this.checkIsLocalStudio().then((isLocalOk) => {
      if (!isLocalOk) return;
      const toggleBtn = document.getElementById("toggle-friend-composer");
      const friendForm = document.getElementById("local-friend-form");
      const gridWrap = document.getElementById("friends-grid-wrap");

      if (toggleBtn) toggleBtn.style.display = "inline-flex";
      gridWrap?.classList.add("is-local-editable");

      toggleBtn?.addEventListener("click", () => {
        friendForm?.classList.toggle("is-open");
      });
      document.getElementById("cancel-friend-btn")?.addEventListener("click", () => {
        friendForm?.classList.remove("is-open");
      });

      document
        .getElementById("friend-avatar-file")
        ?.addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            this.showToast("正在上传友站头像…");
            const url = await this.uploadLocalImageFile(file);
            const avatarInput = document.getElementById("friend-avatar-input");
            const previewEl = document.getElementById("friend-avatar-preview");
            if (avatarInput && url) avatarInput.value = url;
            if (previewEl && url) {
              previewEl.src = url;
              previewEl.style.display = "block";
            }
            this.showToast("✨ 头像已上传并填入！");
          } catch (err) {
            this.showToast(err.message || "头像上传失败");
          }
        });

      document
        .getElementById("submit-friend-btn")
        ?.addEventListener("click", async () => {
          const name = document.getElementById("friend-name-input")?.value.trim();
          const url = document.getElementById("friend-url-input")?.value.trim();
          const tag = document.getElementById("friend-tag-input")?.value.trim() || "独立博客";
          const avatarUrl = document.getElementById("friend-avatar-input")?.value.trim() || "";
          const desc =
            document.getElementById("friend-desc-input")?.value.trim() ||
            "认真记录技术与生活的独立小站。";

          if (!name || !url) {
            this.showToast("请填写友站名称与网址");
            return;
          }
          try {
            const resp = await fetch("/api/add-friend", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name, url, tag, avatarUrl, desc })
            });
            const out = await resp.json();
            if (out?.ok && out.friend) {
              FRIENDS_DATA.list.push(out.friend);
              this.showToast(`✨ 已将「${out.friend.name}」添加至友人帐并写入 pages.js！`);
              this.renderFriendsView();
              this.setupScrollReveal();
            } else {
              this.showToast(out?.error || "添加友链失败");
            }
          } catch {
            this.showToast("添加失败，请确认本地预览服务正在运行");
          }
        });

      this.appRoot.querySelectorAll("[data-delete-friend]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const fid = btn.dataset.deleteFriend;
          const furl = btn.dataset.friendUrl;
          const fname = btn.dataset.friendName || "该友链";
          if (!window.confirm(`确定要从友人帐移除「${fname}」吗？`)) return;
          try {
            const resp = await fetch("/api/delete-friend", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: fid, url: furl })
            });
            const out = await resp.json();
            if (out?.ok) {
              const idx = FRIENDS_DATA.list.findIndex((item) =>
                fid ? item.id === fid : item.url === furl
              );
              if (idx >= 0) FRIENDS_DATA.list.splice(idx, 1);
              this.showToast(`已从友人帐移除「${fname}」`);
              this.renderFriendsView();
              this.setupScrollReveal();
            } else {
              this.showToast(out?.error || "移除友链失败");
            }
          } catch {
            this.showToast("移除失败，请检查本地预览服务");
          }
        });
      });
    });
  }

  /* ------------------------------ 实战项目视图 (Projects) ------------------------------ */

  renderProjectsView() {
    const reposUrl = new URL(SITE_CONFIG.author.githubUrl);
    reposUrl.searchParams.set("tab", "repositories");

    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "实战项目",
        title: "实战项目",
        desc: "我的项目实践、开源状态与源码入口。"
      })}

      <div class="page-container">
        <div class="blog-two-col">
          <section class="main-column" aria-labelledby="open-source-heading">
            <div class="open-source-header">
              <h2 class="section-title" id="open-source-heading">项目列表</h2>
              <a href="${escapeHtml(reposUrl.href)}" class="btn-outline-sky"
                target="_blank" rel="noopener noreferrer">
                ${ICONS.github} 全部 GitHub 仓库
              </a>
            </div>
            ${PROJECTS.map((project) => {
              const repository = project.openSource ? project.repository : "";
              const statusLabel = project.openSource ? "已开源" : "未开源";
              const sourcePath = repository?.split("/").map(encodeURIComponent).join("/");
              return `
                <article class="project-item-card open-source-project">
                  <header class="open-source-project-header">
                    <span class="open-source-project-icon">${ICONS.github}</span>
                    <div class="project-title-block">
                      <div class="project-title-row">
                        <h3>${escapeHtml(project.name)}</h3>
                        <span class="project-status${project.openSource ? " is-open-source" : ""}">
                          ${statusLabel}${project.openSource && project.license ? ` · ${escapeHtml(project.license)}` : ""}
                        </span>
                      </div>
                      ${repository ? `<span class="open-source-repository">${escapeHtml(repository)}</span>` : ""}
                    </div>
                  </header>
                  <p class="open-source-description">${escapeHtml(project.description)}</p>
                  <div class="open-source-tags">
                    ${project.tags.map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("")}
                  </div>
                  ${sourcePath || project.homepage ? `
                    <div class="project-action-links" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
                      ${sourcePath ? `
                        <a href="https://github.com/${sourcePath}" class="btn-outline-sky open-source-link"
                          style="margin-top:0;"
                          target="_blank" rel="noopener noreferrer"
                          aria-label="在 GitHub 查看${escapeHtml(project.name)}的源码">
                          ${ICONS.github} 查看源码
                        </a>
                      ` : ""}
                      ${project.homepage ? `
                        <a href="${escapeHtml(project.homepage)}" class="btn-outline-sky open-source-link"
                          style="margin-top:0;"
                          target="_blank" rel="noopener noreferrer"
                          aria-label="在线访问${escapeHtml(project.name)}">
                          在线访问 ↗
                        </a>
                      ` : ""}
                    </div>
                  ` : ""}
                </article>
              `;
            }).join("")}
          </section>
          ${this.renderSidebarHtml()}
        </div>
      </div>
    `;
  }

  /* ------------------------------ 7. 关于站主视图 (About) ------------------------------ */

  renderAboutView() {
    const { name, avatar, githubUrl, handle, bilibili } = SITE_CONFIG.author;
    const animeStills = [
      { label: "罗小黑战记", title: "罗小黑战记 · 林间的小黑", file: "legend-of-hei-hd.webp" },
      { label: "狐妖小红娘", title: "狐妖小红娘 · 苦情树下", file: "fox-spirit-matchmaker-hd.webp" },
      { label: "葬送的芙莉莲", title: "葬送的芙莉莲 · 旅途场景", file: "frieren-hd.webp" },
      { label: "Fate", title: "Fate · 三人合照", file: "fate-user-image-hd.webp" }
    ];
    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "关于站主",
        title: `关于我与「${SITE_CONFIG.brand.title}」`,
        desc: "写代码、做笔记、拍晴天的云——保持好奇，慢一点也没关系。",
        cover: "./assets/images/cover-library-light.jpg"
      })}

      <div class="page-container" style="max-width: 1060px;">
        <!-- 全景窗个人名片（账号卡片、自述、交互画廊） -->
        <section class="ib-panoramic-profile reveal-item" aria-label="站主全景窗名片">
          <div class="ib-prof-avatar-col">
            <h2 class="ib-prof-name">${escapeHtml(name)}</h2>
            <div class="ib-prof-accounts" role="group" aria-label="站主账号">
              <a class="ib-prof-account-link" href="${escapeHtml(githubUrl)}"
                target="_blank" rel="noopener noreferrer">
                <img class="ib-prof-avatar-img" src="${escapeHtml(avatar)}" alt="" width="62" height="62">
                <span class="ib-prof-platform">${ICONS.github} GitHub</span>
                <span class="ib-prof-account-id">${escapeHtml(handle)}</span>
              </a>
              <a class="ib-prof-account-link" href="${escapeHtml(bilibili.webUrl)}"
                target="_blank" rel="noopener noreferrer">
                <img class="ib-prof-avatar-img" src="${escapeHtml(bilibili.avatar)}" alt="" width="62" height="62">
                <span class="ib-prof-platform">${ICONS.bilibili} B 站</span>
                <span class="ib-prof-account-id">UID ${escapeHtml(bilibili.uid)}</span>
              </a>
            </div>
          </div>

          <div class="ib-prof-bio-col">
            <p style="margin:0 0 10px; font-size:0.86rem; font-weight:650; color:var(--color-primary); letter-spacing:0.04em;">
              ${escapeHtml(SITE_CONFIG.author.role)}
            </p>
            <div style="color:var(--text-primary); line-height:1.82; font-size:0.96rem;">
              ${ABOUT_DATA.storyParagraphs
                .map((p) => `<p style="margin:0 0 0.85em;">${escapeHtml(p)}</p>`)
                .join("")}
            </div>
          </div>

          <div class="ib-prof-gallery-col" role="group" aria-label="动画画廊">
            ${animeStills.map(({ label, title, file }, index) => {
              const src = `./assets/images/anime/${file}`;
              return `
                <button type="button" class="ib-gallery-slot${index === 0 ? " is-expanded" : ""}"
                  data-about-slot data-lightbox="${src}" data-caption="${escapeHtml(title)}"
                  aria-label="放大 ${escapeHtml(label)} 图片">
                  <img src="${src}" alt="" loading="lazy" decoding="async">
                  <span class="ib-gallery-slot-caption">${escapeHtml(label)}</span>
                </button>
              `;
            }).join("")}
          </div>
        </section>

        <!-- 技能与工具栈 -->
        <section class="about-card reveal-item" aria-labelledby="skills-heading">
          <h2 class="section-title" id="skills-heading" style="margin-bottom:16px;">技能栈与日常关注</h2>
          <div class="skills-grid">
            ${ABOUT_DATA.skillGroups
              .map(
                (group) => `
              <div class="skill-group-box">
                <strong style="color:var(--text-heading); font-size:0.98rem;">${escapeHtml(group.title)}</strong>
                <ul style="margin:0; padding-left:1.2em; font-size:0.88rem; color:var(--text-secondary); line-height:1.75;">
                  ${group.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
                </ul>
              </div>
            `
              )
              .join("")}
          </div>
        </section>

        <!-- 近期学习方向 -->
        <section class="about-card reveal-item" aria-labelledby="learning-heading">
          <h2 class="section-title" id="learning-heading" style="margin-bottom:16px;">近期学习主线</h2>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${ABOUT_DATA.learningFocus
              .map(
                (item) => `
              <div class="skill-group-box">
                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                  <strong style="color:var(--text-heading);">${escapeHtml(item.topic)}</strong>
                  <span class="section-badge">${escapeHtml(item.period)}</span>
                </div>
                <p style="margin:0; font-size:0.9rem; color:var(--text-secondary); line-height:1.68;">${escapeHtml(item.detail)}</p>
              </div>
            `
              )
              .join("")}
          </div>
        </section>

        <!-- 代表项目 -->
        <section class="about-card reveal-item" aria-labelledby="projects-heading">
          <h2 class="section-title" id="projects-heading" style="margin-bottom:16px;">代表项目与实践</h2>
          <div class="projects-grid">
            ${ABOUT_DATA.projects
              .map(
                (proj) => `
              <div class="project-item-card">
                <div>
                  <strong style="font-size:1rem; color:var(--text-heading); display:block;">${escapeHtml(proj.name)}</strong>
                  <span style="font-size:0.78rem; color:var(--color-primary);">${escapeHtml(proj.role)}</span>
                </div>
                <p style="margin:0; font-size:0.87rem; color:var(--text-secondary); line-height:1.62; flex:1;">
                  ${escapeHtml(proj.desc)}
                </p>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                  ${proj.tech.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}
                </div>
                <a href="${proj.url}" class="post-read-link" style="margin-top:4px;">
                  ${escapeHtml(proj.linkText)} ${ICONS.arrowRight}
                </a>
              </div>
            `
              )
              .join("")}
          </div>
          <a href="#/projects" class="btn-outline-sky about-open-source-link">
            ${ICONS.github} 查看开源实战项目
          </a>
        </section>

        <!-- 联系方式与外部服务说明 -->
        <section class="about-card reveal-item" aria-labelledby="contact-heading">
          <h2 class="section-title" id="contact-heading" style="margin-bottom:12px;">联系方式与订阅接入</h2>
          <p style="margin:0 0 16px; color:var(--text-secondary); font-size:0.93rem; line-height:1.72;">
            无论是文章勘误、机器学习与粒计算论文交流，还是单纯想分享一张你今天拍到的晴空照片，都很欢迎随时来信。
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:12px;">
            <a href="${escapeHtml(SITE_CONFIG.author.githubUrl || "https://github.com/03jsc")}" target="_blank" rel="noopener noreferrer" class="btn-outline-sky">
              ${ICONS.github} 访问 GitHub · 03jsc (忆宸)
            </a>
            <button type="button" class="btn-outline-sky" data-social-action="open-bilibili">
              ${ICONS.bilibili} 访问哔哩哔哩 · 忆宸 (UID: ${escapeHtml(SITE_CONFIG.author.bilibili?.uid || "29051294")})
            </button>
            <button type="button" class="btn-outline-sky" data-social-action="copy-email">
              ${ICONS.email} 复制邮箱：${escapeHtml(SITE_CONFIG.author.email)}
            </button>
            <a href="./feed.xml" target="_blank" rel="noopener noreferrer" class="btn-outline-sky">
              ${ICONS.rss} 打开本站 RSS 订阅源 (feed.xml)
            </a>
          </div>
        </section>
      </div>
    `;

    const slots = this.appRoot.querySelectorAll("[data-about-slot]");
    slots.forEach((slot) => {
      const expand = () => {
        slots.forEach((item) => item.classList.toggle("is-expanded", item === slot));
      };
      slot.addEventListener("mouseenter", expand);
      slot.addEventListener("focus", expand);
    });

    document.getElementById("about-copy-rss")?.addEventListener("click", () => {
      this.copyText(
        `${window.location.origin}/feed.xml`,
        "已复制 RSS 路径（部署时可通过构建脚本由 posts.js 自动生成标准 Atom/RSS XML）"
      );
    });
  }

  /* ------------------------------ 8. 404 未找到页面 ------------------------------ */

  renderNotFoundView(missingPath) {
    this.appRoot.innerHTML = `
      ${this.renderSubpageBannerHtml({
        breadcrumb: "404 Not Found",
        title: "这片云层还没有写下内容",
        desc: `你访问的路径「${missingPath}」似乎随海风飘远了，不如回到首页或翻翻归档目录。`
      })}

      <div class="page-container" style="max-width: 680px;">
        <div class="empty-state-card">
          <div class="empty-state-icon" style="width:76px; height:76px; font-size:1.5rem; font-weight:800;">
            404
          </div>
          <h2 class="empty-state-title">页面走丢在晴空深处啦</h2>
          <p class="empty-state-desc">
            可能是旧书签链接已调整，或者地址栏拼写有误。你可以点击下方入口继续阅读，或按 <code>Ctrl + K</code> 直接检索全站文章。
          </p>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:12px; margin-top:8px;">
            <a href="#/" class="btn-outline-sky">返回博客首页</a>
            <a href="#/posts" class="btn-outline-sky">浏览文章列表</a>
            <a href="#/archives" class="btn-outline-sky">查看时间归档</a>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------ 滚动联动、目录高亮与辅助弹层 ------------------------------ */

  syncHeaderAndScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const isHome =
      this.currentRouteKey === "#/" || this.currentRouteKey === "";

    // 首页首屏顶部保持轻盈，向下滚动超过 56px 或处于任意内页时切换为清晰背景固定导航
    const useHeroTransparent = isHome && scrollY < 56;
    this.headerEl?.classList.toggle("is-hero-top", useHeroTransparent);
    this.headerEl?.classList.toggle("is-scrolled", !useHeroTransparent);

    // 回到顶部按钮显隐
    this.backToTopBtn?.classList.toggle("is-hidden", scrollY < 320);

    // 文章详情页：阅读进度条与目录激活态同步
    const prose = document.getElementById("article-prose-body");
    if (prose && this.progressBar) {
      const rect = prose.getBoundingClientRect();
      const total = Math.max(1, prose.offsetHeight - window.innerHeight * 0.55);
      const passed = Math.min(total, Math.max(0, -rect.top + 120));
      const pct = Math.round((passed / total) * 100);

      this.progressBar.style.width = `${pct}%`;
      document.querySelectorAll("[data-reading-percent]").forEach((el) => {
        el.textContent = `${pct}%`;
      });

      const headings = Array.from(prose.querySelectorAll("h2, h3"));
      if (headings.length > 0) {
        let activeId = headings[0].id;
        for (const h of headings) {
          if (h.getBoundingClientRect().top <= 115) {
            activeId = h.id;
          } else {
            break;
          }
        }
        document.querySelectorAll("[data-toc-target]").forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.dataset.tocTarget === activeId
          );
        });
      }
    }
  }

  setupScrollReveal() {
    if (this.revealObserver) {
      this.revealObserver.disconnect();
    }

    const items = Array.from(document.querySelectorAll(".reveal-item"));
    if (items.length === 0) return;

    const prefersReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.reducedMotion === "true";

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => {
        el.classList.remove("will-animate");
        el.classList.add("is-visible");
      });
      return;
    }

    this.revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -36px 0px", threshold: 0.06 }
    );

    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // 已经在当前视口内的卡片直接显示，不设置延迟遮挡
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add("is-visible");
      } else {
        el.classList.add("will-animate");
        this.revealObserver.observe(el);
      }
    });
  }

  openMobileDrawer() {
    document.getElementById("mobile-drawer")?.classList.add("is-open");
    document.getElementById("mobile-drawer-backdrop")?.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  closeMobileDrawer() {
    document.getElementById("mobile-drawer")?.classList.remove("is-open");
    document
      .getElementById("mobile-drawer-backdrop")
      ?.classList.remove("is-open");
    if (!this.searchModal?.isOpen) {
      document.body.style.overflow = "";
    }
  }

  closeMobileToc() {
    this.mobileTocSheet?.classList.remove("is-open");
  }

  openLightbox(src, caption) {
    const backdrop = document.getElementById("lightbox-backdrop");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    if (!backdrop || !img) return;

    img.src = src;
    img.alt = caption || "放大预览图";
    if (cap) cap.textContent = caption || "";
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
  }

  closeLightbox() {
    const backdrop = document.getElementById("lightbox-backdrop");
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  async copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      this.showToast(successMsg);
    }
  }

  showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.classList.add("is-visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove("is-visible");
    }, 2600);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new QingkongBlogApp();
  window.dispatchEvent(new Event("yk:app-ready"));
});
