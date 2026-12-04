/**
 * ============================================================================
 * 晴空手记 — 频谱可视化歌单音乐盒模块 (audio-player.js)
 * 融合 InternalBeyond 液态玻璃迷你胶囊 + 36 条实时频率声波可视化面板 + 本地歌单切换
 * 设计准则：
 * 1. 绝不自动播放，必须由访客主动点击播放按钮才启动音频；
 * 2. 支持点击展开频谱歌单浮窗，亦可一键收起为角落迷你图标胶囊；
 * 3. 同时支持内置零外链 Web Audio 晴空/星砂和弦合成器与写作台上传的本地 MP3/WAV 音频。
 * ============================================================================
 */

import { SITE_CONFIG } from "../config.js";
import { PLAYLIST_DATA } from "../data/playlist.js";

const COLLAPSE_KEY = "qk_music_collapsed";

const CHORDS_DAY = [
  [523.25, 659.25, 783.99, 987.77], // Cmaj7
  [440.0, 523.25, 659.25, 783.99],  // Am7
  [349.23, 440.0, 523.25, 659.25],  // Fmaj7
  [392.0, 493.88, 587.33, 783.99]   // G6
];

const CHORDS_NIGHT = [
  [293.66, 440.0, 523.25, 659.25],  // Dm9
  [392.0, 493.88, 587.33, 698.46],  // G7
  [261.63, 392.0, 493.88, 659.25],  // Cmaj7(low)
  [220.0, 329.63, 493.88, 523.25]   // Am9
];

function escapeHtml(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export class GentleMusicPlayer {
  constructor(rootEl, onToast) {
    this.root = rootEl;
    this.onToast = onToast;
    this.tracks =
      Array.isArray(PLAYLIST_DATA) && PLAYLIST_DATA.length > 0
        ? [...PLAYLIST_DATA]
        : [
            {
              id: "default",
              title: SITE_CONFIG.musicPlayer.trackTitle,
              artist: SITE_CONFIG.musicPlayer.trackArtist,
              mode: "synth-day",
              url: SITE_CONFIG.musicPlayer.audioUrl || ""
            }
          ];

    this.currentIndex = 0;
    this.isPlaying = false;
    this.isPanelOpen = false;

    this.audioCtx = null;
    this.analyser = null;
    this.freqData = null;
    this.audioEl = null;
    this.mediaSource = null;
    this.loopTimer = null;
    this.vizRaf = null;
    this.chordStep = 0;

    const savedCollapsed = localStorage.getItem(COLLAPSE_KEY);
    this.isCollapsed =
      savedCollapsed !== null
        ? savedCollapsed === "true"
        : window.innerWidth < 768 || Boolean(SITE_CONFIG.musicPlayer.defaultCollapsed);

    if (this.root && SITE_CONFIG.musicPlayer.enabled) {
      this.createPopupElement();
      this.render();
    } else if (this.root) {
      this.root.style.display = "none";
    }
  }

  get currentTrack() {
    return this.tracks[this.currentIndex] || this.tracks[0];
  }

  createPopupElement() {
    this.panelEl = document.createElement("section");
    this.panelEl.className = "music-panel-popup";
    this.panelEl.setAttribute("aria-label", "音乐频谱与播放列表面板");
    document.body.appendChild(this.panelEl);

    document.addEventListener("click", (e) => {
      if (
        this.isPanelOpen &&
        !this.panelEl.contains(e.target) &&
        !this.root.contains(e.target)
      ) {
        this.isPanelOpen = false;
        this.syncPanelVisibility();
      }
    });
  }

  ensureAudioGraph() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.analyser.connect(this.audioCtx.destination);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return true;
  }

  render() {
    const track = this.currentTrack;
    this.root.classList.toggle("is-collapsed", this.isCollapsed);
    this.root.classList.toggle("is-playing", this.isPlaying);

    this.root.innerHTML = `
      <button
        type="button"
        class="music-disc-toggle"
        data-music-collapse
        aria-label="${this.isCollapsed ? "展开晴空音乐盒" : "收起音乐胶囊"}"
        title="${this.isCollapsed ? "展开晴空音乐盒" : "点击收起为迷你图标"}"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 18V5l12-2v13"></path>
          <circle cx="6" cy="18" r="3"></circle>
          <circle cx="18" cy="16" r="3"></circle>
        </svg>
      </button>
      <div class="music-meta" data-music-open-panel style="cursor:pointer;" title="点击打开频谱可视化与歌单面板">
        <span class="music-track-name">${escapeHtml(track.title)}</span>
        <span class="music-track-sub">${this.isPlaying ? "频谱律动中 · 点击展开歌单" : "点击展开频谱与歌单"}</span>
      </div>
      <button
        type="button"
        class="music-play-btn"
        data-music-play
        aria-label="${this.isPlaying ? "暂停背景音乐" : "播放背景音乐"}"
      >
        ${
          this.isPlaying
            ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`
            : `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7 5 19 12 7 19 7 5"/></svg>`
        }
      </button>
    `;

    this.root.querySelector("[data-music-collapse]")?.addEventListener("click", () => {
      if (this.isCollapsed) {
        this.isCollapsed = false;
        localStorage.setItem(COLLAPSE_KEY, "false");
        this.render();
      } else {
        this.isPanelOpen = false;
        this.syncPanelVisibility();
        this.isCollapsed = true;
        localStorage.setItem(COLLAPSE_KEY, "true");
        this.render();
      }
    });

    this.root.querySelector("[data-music-open-panel]")?.addEventListener("click", () => {
      this.isPanelOpen = !this.isPanelOpen;
      this.renderPanel();
      this.syncPanelVisibility();
    });

    this.root.querySelector("[data-music-play]")?.addEventListener("click", () => {
      this.togglePlay();
    });

    this.renderPanel();
  }

  renderPanel() {
    if (!this.panelEl) return;
    const track = this.currentTrack;

    this.panelEl.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <div style="min-width:0;">
          <div style="font-size:0.88rem; font-weight:700; color:var(--text-heading); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            ${escapeHtml(track.title)}
          </div>
          <div style="font-size:0.74rem; color:var(--text-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            ${escapeHtml(track.artist || "晴空歌单")}
          </div>
        </div>
        <button type="button" class="tag-chip" data-panel-close aria-label="关闭歌单面板">收起</button>
      </div>

      <canvas class="music-visualizer-canvas" width="268" height="46" data-viz-canvas></canvas>

      <div class="music-ctrl-row">
        <button type="button" class="music-ctrl-btn" data-track-prev aria-label="上一首" title="上一首">⏮</button>
        <button type="button" class="music-ctrl-btn is-main-play" data-panel-play aria-label="${this.isPlaying ? "暂停" : "播放"}">
          ${this.isPlaying ? "⏸" : "▶"}
        </button>
        <button type="button" class="music-ctrl-btn" data-track-next aria-label="下一首" title="下一首">⏭</button>
      </div>

      <div class="music-playlist-list" role="listbox" aria-label="音乐播放列表">
        ${this.tracks
          .map(
            (item, idx) => `
          <button
            type="button"
            class="music-playlist-item ${idx === this.currentIndex ? "is-current" : ""}"
            data-select-track="${idx}"
          >
            <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${idx === this.currentIndex && this.isPlaying ? "♪ " : ""}${escapeHtml(item.title)}
            </span>
            <span style="font-size:0.7rem; opacity:0.72; flex-shrink:0;">${item.url ? "MP3" : "Synth"}</span>
          </button>
        `
          )
          .join("")}
      </div>
    `;

    this.panelEl.querySelector("[data-panel-close]")?.addEventListener("click", () => {
      this.isPanelOpen = false;
      this.syncPanelVisibility();
    });

    this.panelEl.querySelector("[data-panel-play]")?.addEventListener("click", () => {
      this.togglePlay();
    });

    this.panelEl.querySelector("[data-track-prev]")?.addEventListener("click", () => {
      this.switchTrack((this.currentIndex - 1 + this.tracks.length) % this.tracks.length);
    });

    this.panelEl.querySelector("[data-track-next]")?.addEventListener("click", () => {
      this.switchTrack((this.currentIndex + 1) % this.tracks.length);
    });

    this.panelEl.querySelectorAll("[data-select-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.selectTrack, 10);
        this.switchTrack(idx, true);
      });
    });

    this.drawStaticOrLiveVisualizer();
  }

  syncPanelVisibility() {
    if (!this.panelEl) return;
    this.panelEl.classList.toggle("is-open", this.isPanelOpen);
    if (this.isPanelOpen) {
      this.drawStaticOrLiveVisualizer();
    }
  }

  async switchTrack(nextIdx, autoStart = false) {
    const shouldPlay = autoStart || this.isPlaying;
    this.stopAudioOnly();
    this.currentIndex = nextIdx;
    this.chordStep = 0;
    if (shouldPlay) {
      await this.startCurrentTrack();
    } else {
      this.render();
    }
  }

  async togglePlay() {
    if (this.isPlaying) {
      this.stopAudioOnly();
      this.render();
      return;
    }
    await this.startCurrentTrack();
    this.onToast?.(`正在播放：${this.currentTrack.title}（点击曲名可查看实时声波频谱）`);
  }

  async startCurrentTrack() {
    this.ensureAudioGraph();
    const track = this.currentTrack;

    if (track.url) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio();
          this.audioEl.crossOrigin = "anonymous";
          this.audioEl.addEventListener("ended", () => {
            this.switchTrack((this.currentIndex + 1) % this.tracks.length, true);
          });
        }
        this.audioEl.src = track.url;
        this.audioEl.volume = 0.45;
        if (this.audioCtx && !this.mediaSource) {
          this.mediaSource = this.audioCtx.createMediaElementSource(this.audioEl);
          this.mediaSource.connect(this.analyser);
        }
        await this.audioEl.play();
        this.isPlaying = true;
        this.render();
        this.startVisualizerLoop();
        return;
      } catch {
        this.onToast?.("音频文件加载异常，已切换为内置晴空和弦合成");
      }
    }

    this.isPlaying = true;
    this.startWebAudioChimes(track.mode === "synth-night" ? CHORDS_NIGHT : CHORDS_DAY);
    this.render();
    this.startVisualizerLoop();
  }

  startWebAudioChimes(chordBank) {
    if (!this.audioCtx || !this.analyser) return;

    const playBar = () => {
      if (!this.isPlaying) return;
      const chord = chordBank[this.chordStep % chordBank.length];
      this.chordStep += 1;

      const now = this.audioCtx.currentTime;
      chord.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.42);

        const startAt = now + idx * 0.42;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.055 : 0.035, startAt + 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.65);

        osc.connect(gain);
        gain.connect(this.analyser);

        osc.start(startAt);
        osc.stop(startAt + 2.75);
      });
    };

    playBar();
    this.loopTimer = window.setInterval(playBar, 2900);
  }

  startVisualizerLoop() {
    cancelAnimationFrame(this.vizRaf);
    const draw = () => {
      if (!this.isPlaying) {
        this.drawStaticOrLiveVisualizer();
        return;
      }
      this.drawStaticOrLiveVisualizer();
      this.vizRaf = requestAnimationFrame(draw);
    };
    this.vizRaf = requestAnimationFrame(draw);
  }

  drawStaticOrLiveVisualizer() {
    const canvas = this.panelEl?.querySelector("[data-viz-canvas]");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bars = 36;
    const gap = 3;
    const barW = (w - gap * (bars + 1)) / bars;

    if (this.isPlaying && this.analyser && this.freqData) {
      this.analyser.getByteFrequencyData(this.freqData);
    }

    const isDark = document.documentElement.dataset.theme === "dark";
    const grad = ctx.createLinearGradient(0, h, 0, 4);
    grad.addColorStop(0, isDark ? "#4ea8f0" : "#49b1f5");
    grad.addColorStop(1, isDark ? "#f29cb9" : "#80cdfa");
    ctx.fillStyle = grad;

    for (let i = 0; i < bars; i++) {
      let ratio = 0.12;
      if (this.isPlaying && this.freqData) {
        const bin = Math.min(this.freqData.length - 1, Math.floor((i / bars) * 28));
        const raw = this.freqData[bin] / 255;
        const gentleWave =
          0.14 + 0.1 * Math.sin(performance.now() * 0.004 + i * 0.45);
        ratio = Math.max(gentleWave, raw * 0.92);
      }
      const barH = Math.max(4, Math.min(h - 8, ratio * (h - 8)));
      const x = gap + i * (barW + gap);
      const y = h - barH - 4;

      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, barW, barH, 2) : ctx.rect(x, y, barW, barH);
      ctx.fill();
    }
  }

  stopAudioOnly() {
    this.isPlaying = false;
    cancelAnimationFrame(this.vizRaf);
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }
}
