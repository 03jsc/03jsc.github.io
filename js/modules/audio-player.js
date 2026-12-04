/**
 * ============================================================================
 * 晴空手记 — 可收起轻音乐盒模块 (audio-player.js)
 * 设计准则：
 * 1. 绝不自动播放，必须由访客主动点击播放按钮才启动音频上下文；
 * 2. 支持收起为角落迷你胶囊，绝不遮挡手机端与桌面端正文；
 * 3. 若 SITE_CONFIG 配置了外链 MP3 则播放音频文件；默认内置 Web Audio 柔和晴空风铃钢琴合成，零断链风险。
 * ============================================================================
 */

import { SITE_CONFIG } from "../config.js";

const COLLAPSE_KEY = "qk_music_collapsed";

// 大七和弦五声柔和音阶频率（C5, D5, E5, G5, A5, B5, D6, E6）
const CHIME_NOTES = [
  [523.25, 659.25, 783.99, 987.77], // Cmaj7
  [440.0, 523.25, 659.25, 783.99],  // Am7
  [349.23, 440.0, 523.25, 659.25],  // Fmaj7
  [392.0, 493.88, 587.33, 783.99]   // G6
];

export class GentleMusicPlayer {
  constructor(rootEl, onToast) {
    this.root = rootEl;
    this.onToast = onToast;
    this.isPlaying = false;
    this.audioCtx = null;
    this.audioEl = null;
    this.loopTimer = null;
    this.chordStep = 0;

    const savedCollapsed = localStorage.getItem(COLLAPSE_KEY);
    this.isCollapsed =
      savedCollapsed !== null
        ? savedCollapsed === "true"
        : window.innerWidth < 768 || Boolean(SITE_CONFIG.musicPlayer.defaultCollapsed);

    if (this.root && SITE_CONFIG.musicPlayer.enabled) {
      this.render();
    } else if (this.root) {
      this.root.style.display = "none";
    }
  }

  render() {
    this.root.classList.toggle("is-collapsed", this.isCollapsed);
    this.root.classList.toggle("is-playing", this.isPlaying);

    this.root.innerHTML = `
      <button
        type="button"
        class="music-disc-toggle"
        data-music-collapse
        aria-label="${this.isCollapsed ? "展开晴空音乐盒" : "收起音乐盒"}"
        title="${this.isCollapsed ? "展开晴空音乐盒" : "点击图标收起面板"}"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 18V5l12-2v13"></path>
          <circle cx="6" cy="18" r="3"></circle>
          <circle cx="18" cy="16" r="3"></circle>
        </svg>
      </button>
      <div class="music-meta">
        <span class="music-track-name">${SITE_CONFIG.musicPlayer.trackTitle}</span>
        <span class="music-track-sub">${this.isPlaying ? "正在轻柔播放 · 点击暂停" : "点击右侧播放轻音乐"}</span>
      </div>
      <button
        type="button"
        class="music-play-btn"
        data-music-play
        aria-label="${this.isPlaying ? "暂停背景音乐" : "播放背景音乐"}"
      >
        ${
          this.isPlaying
            ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`
            : `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7 5 19 12 7 19 7 5"/></svg>`
        }
      </button>
    `;

    this.root
      .querySelector("[data-music-collapse]")
      ?.addEventListener("click", () => {
        this.isCollapsed = !this.isCollapsed;
        localStorage.setItem(COLLAPSE_KEY, String(this.isCollapsed));
        this.render();
      });

    this.root
      .querySelector("[data-music-play]")
      ?.addEventListener("click", () => {
        this.togglePlay();
      });
  }

  async togglePlay() {
    if (this.isPlaying) {
      this.stop();
      this.render();
      return;
    }

    const customUrl = SITE_CONFIG.musicPlayer.audioUrl?.trim();
    if (customUrl) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(customUrl);
          this.audioEl.loop = true;
          this.audioEl.volume = 0.35;
        }
        await this.audioEl.play();
        this.isPlaying = true;
        this.render();
        return;
      } catch {
        this.onToast?.("外部音频未能加载，已切换为内置晴空风铃轻音乐");
      }
    }

    this.startWebAudioChimes();
    this.isPlaying = true;
    this.render();
    this.onToast?.("已开启晴空轻音乐，可随时点击左侧音符收起面板");
  }

  startWebAudioChimes() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    const playBar = () => {
      if (!this.isPlaying && this.loopTimer) return;
      const chord = CHIME_NOTES[this.chordStep % CHIME_NOTES.length];
      this.chordStep += 1;

      const now = this.audioCtx.currentTime;
      chord.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.42);

        const startAt = now + idx * 0.42;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.045 : 0.028, startAt + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.6);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(startAt);
        osc.stop(startAt + 2.7);
      });
    };

    playBar();
    this.loopTimer = window.setInterval(playBar, 2900);
  }

  stop() {
    this.isPlaying = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }
}
