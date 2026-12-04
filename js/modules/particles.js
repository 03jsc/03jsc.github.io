/**
 * ============================================================================
 * 晴空手记 — 稀疏低速光点与樱瓣装饰模块 (particles.js)
 * 特性：
 * 1. 仅在首页等非正文阅读区域轻柔漂浮，进入文章详情自动暂停并隐藏，保证阅读稳定；
 * 2. 提供一键开关（持久化至 localStorage）；
 * 3. 严格响应系统 prefers-reduced-motion: reduce 及页面不可见状态。
 * ============================================================================
 */

import { SITE_CONFIG } from "../config.js";

const STORAGE_KEY = "qk_particles_enabled";

export class SkyParticlesController {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl ? canvasEl.getContext("2d") : null;
    this.particles = [];
    this.rafId = null;
    this.isReadingPage = false;

    const saved = localStorage.getItem(STORAGE_KEY);
    this.userEnabled =
      saved !== null
        ? saved === "true"
        : Boolean(SITE_CONFIG.appearance.enableParticlesByDefault);

    this.motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.handleResize = this.resize.bind(this);
    this.animate = this.animate.bind(this);

    if (this.canvas && this.ctx) {
      this.init();
    }
  }

  isReducedMotion() {
    return (
      this.motionQuery.matches ||
      document.documentElement.dataset.reducedMotion === "true"
    );
  }

  shouldRun() {
    return (
      this.userEnabled &&
      !this.isReadingPage &&
      !this.isReducedMotion() &&
      !document.hidden
    );
  }

  init() {
    this.resize();
    window.addEventListener("resize", this.handleResize, { passive: true });
    document.addEventListener("visibilitychange", () => this.syncLoopState());
    this.motionQuery.addEventListener("change", () => this.syncLoopState());
    this.syncBodyClass();
    this.syncLoopState();
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount =
      this.width < 768
        ? SITE_CONFIG.appearance.particleMaxCountMobile
        : SITE_CONFIG.appearance.particleMaxCountDesktop;

    this.particles = Array.from({ length: targetCount }, () =>
      this.createParticle(true)
    );
  }

  createParticle(randomY = false) {
    const isPetal = Math.random() < 0.34;
    return {
      x: Math.random() * (this.width || window.innerWidth),
      y: randomY ? Math.random() * (this.height || window.innerHeight) : -16,
      size: isPetal ? 3.5 + Math.random() * 2.8 : 1.6 + Math.random() * 2.2,
      speedY: 0.22 + Math.random() * 0.36,
      speedX: -0.18 + Math.random() * 0.36,
      swingAmp: 0.25 + Math.random() * 0.45,
      swingPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (-0.008 + Math.random() * 0.016),
      alpha: 0.26 + Math.random() * 0.36,
      isPetal
    };
  }

  setReadingMode(isReading) {
    this.isReadingPage = Boolean(isReading);
    document.body.classList.toggle("is-reading-article", this.isReadingPage);
    this.syncLoopState();
  }

  toggle() {
    this.userEnabled = !this.userEnabled;
    localStorage.setItem(STORAGE_KEY, String(this.userEnabled));
    this.syncBodyClass();
    this.syncLoopState();
    return this.userEnabled;
  }

  syncBodyClass() {
    document.body.classList.toggle("particles-disabled", !this.userEnabled);
  }

  syncLoopState() {
    if (this.shouldRun()) {
      if (!this.rafId) {
        this.rafId = requestAnimationFrame(this.animate);
      }
    } else if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
    }
  }

  animate() {
    if (!this.shouldRun()) {
      this.rafId = null;
      return;
    }

    const ctx = this.ctx;
    const isDark = document.documentElement.dataset.theme === "dark";
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.swingPhase += 0.012;
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.swingPhase) * p.swingAmp * 0.35;
      p.rotation += p.rotationSpeed;

      if (p.y > this.height + 20 || p.x < -24 || p.x > this.width + 24) {
        this.particles[i] = this.createParticle(false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;

      if (p.isPetal) {
        ctx.fillStyle = isDark ? "#f2a7c3" : "#f497b6";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isDark ? "#9bd4ff" : "#67bef9";
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    this.rafId = requestAnimationFrame(this.animate);
  }
}
