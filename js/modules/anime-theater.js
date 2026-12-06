/**
 * Anime & Drama Search + Theater Module (inspired by sanduanhuang.dpdns.org/share/anime & Kazumi)
 *
 * Features:
 * - Zero-backend public search via Bangumi API v0 (Anime & Live-Action Drama)
 * - Optional Kazumi-style Custom Source APIs (Cloudflare Worker / REST API or MacCMS JSON API)
 * - Synced local Kazumi watch history (`assets/data/kazumi-history.json` + local `POST /api/sync-kazumi`)
 * - Local visitor watch history & favorites (`localStorage`)
 * - ANIME ARCHIVE detail modal with real episode list
 * - Built-in Theater Player supporting MP4, HLS (.m3u8), Bilibili BV embed, and iframe streams
 */

import { renderAnimeShelf, mountAnimeShelf } from "./life-media.js";

const KAZUMI_HISTORY_URL = new URL("../../assets/data/kazumi-history.json", import.meta.url);
const BGM_API_BASE = "https://api.bgm.tv";

const STORAGE_KEYS = {
  sources: "yc_anime_custom_sources_v1",
  activeSource: "yc_anime_active_source_v1",
  history: "yc_anime_watch_history_v1",
  favorites: "yc_anime_favorites_v1",
  epBindings: "yc_anime_ep_bindings_v1"
};

const HOT_WORDS = [
  "葬送的芙莉莲",
  "咒术回战",
  "命运石之门",
  "赛博朋克",
  "孤独摇滚",
  "无职转生",
  "进击的巨人",
  "攻壳机动队",
  "鬼灭之刃",
  "三体"
];

const FEATURED_FALLBACK = [
  {
    id: "bgm-400602",
    sourceId: "bangumi",
    bangumiId: 400602,
    title: "葬送的芙莉莲",
    originalTitle: "葬送のフリーレン",
    cover: "https://lain.bgm.tv/r/400/pic/cover/l/13/c5/400602_ZI8Y9.jpg",
    score: 8.6,
    year: "2023",
    eps: 28,
    mediaType: "动画",
    tags: ["奇幻", "MADHouse", "治愈"],
    summary: "打倒魔王之后的勇者一行人，寿命漫长的精灵魔法使芙莉莲踏上了重新认识人类与回忆的旅程。"
  },
  {
    id: "bgm-10380",
    sourceId: "bangumi",
    bangumiId: 10380,
    title: "命运石之门",
    originalTitle: "STEINS;GATE",
    cover: "https://lain.bgm.tv/r/400/pic/cover/l/a9/79/10380_YwP4R.jpg",
    score: 8.8,
    year: "2011",
    eps: 24,
    mediaType: "动画",
    tags: ["科幻", "悬疑", "时间旅行"],
    summary: "秋叶原的未来道具研究所意外发明了能向过去发送邮件的电话微波炉，一场跨越世界线的抉择就此展开。"
  },
  {
    id: "bgm-328609",
    sourceId: "bangumi",
    bangumiId: 328609,
    title: "孤独摇滚！",
    originalTitle: "ぼっち・ざ・ろっく！",
    cover: "https://lain.bgm.tv/r/400/pic/cover/l/e2/e7/328609_2EHLJ.jpg",
    score: 8.4,
    year: "2022",
    eps: 12,
    mediaType: "动画",
    tags: ["音乐", "日常", "CloverWorks"],
    summary: "极度怕生的吉他少女后藤一里加入“结束乐队”，在排练室与 Livehouse 中慢慢找到自己的声音。"
  },
  {
    id: "bgm-309311",
    sourceId: "bangumi",
    bangumiId: 309311,
    title: "赛博朋克：边缘行者",
    originalTitle: "Cyberpunk: Edgerunners",
    cover: "https://lain.bgm.tv/r/400/pic/cover/l/39/83/309311_dJU58.jpg",
    score: 8.3,
    year: "2022",
    eps: 10,
    mediaType: "动画",
    tags: ["科幻", "TRIGGER", "赛博朋克"],
    summary: "在科技高度发达却道德崩坏的夜之城，街头少年大卫装上斯安威斯坦，成为一名游走边缘的佣兵。"
  }
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function readStorage(key, fallback) {
  try {
    return safeJsonParse(localStorage.getItem(key), fallback);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function isLocalhost() {
  return ["127.0.0.1", "localhost"].includes(window.location.hostname);
}

function isSafeHttpUrl(url) {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function normalizeBaseUrl(url) {
  return String(url || "").trim().replace(/\/+$/, "");
}

function parseQuickPlayInput(rawInput) {
  const value = String(rawInput || "").trim();
  if (!value) return null;

  // 1. Bilibili BV ID or URL
  const bvMatch = value.match(/(BV[0-9A-Za-z]{10})/);
  if (bvMatch) {
    const bvid = bvMatch[1];
    const pMatch = value.match(/[?&]p=(\d+)/i);
    const p = pMatch ? pMatch[1] : "1";
    return {
      kind: "iframe",
      label: `Bilibili ${bvid}`,
      url: `https://player.bilibili.com/player.html?isOutside=true&bvid=${encodeURIComponent(bvid)}&p=${encodeURIComponent(p)}&autoplay=1&danmaku=1`
    };
  }

  // 2. Direct stream URL
  if (isSafeHttpUrl(value)) {
    const lower = value.toLowerCase().split("?")[0];
    if (lower.endsWith(".m3u8")) {
      return { kind: "hls", label: "HLS 流媒体", url: value };
    }
    if (/\.(mp4|webm|ogg|mov)$/.test(lower)) {
      return { kind: "video", label: "直链视频", url: value };
    }
    return { kind: "iframe", label: "网页嵌入", url: value };
  }

  return null;
}

let hlsScriptPromise = null;
function loadHlsLibrary() {
  if (window.Hls) return Promise.resolve(window.Hls);
  if (hlsScriptPromise) return hlsScriptPromise;
  hlsScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js";
    script.async = true;
    script.onload = () => (window.Hls ? resolve(window.Hls) : reject(new Error("HLS.js 未能初始化")));
    script.onerror = () => reject(new Error("无法加载 HLS.js 播放引擎"));
    document.head.append(script);
  });
  return hlsScriptPromise;
}

/**
 * Parse MacCMS v10 `vod_play_from` & `vod_play_url` format:
 * routes separated by `$$$`, episodes separated by `#`, title & url separated by `$`
 */
function parseMacCmsRoutes(playFromRaw, playUrlRaw) {
  const fromList = String(playFromRaw || "默认线路").split("$$$");
  const urlGroups = String(playUrlRaw || "").split("$$$");
  return urlGroups
    .map((group, idx) => {
      const episodes = group
        .split("#")
        .map((pair, epIdx) => {
          const [rawName, rawUrl] = pair.includes("$") ? pair.split("$") : [`第 ${epIdx + 1} 集`, pair];
          const url = String(rawUrl || "").trim();
          if (!url) return null;
          return {
            id: `ep-${idx}-${epIdx + 1}`,
            sort: epIdx + 1,
            name: String(rawName || `第 ${epIdx + 1} 集`).trim(),
            playUrl: url
          };
        })
        .filter(Boolean);
      return {
        name: String(fromList[idx] || `线路 ${idx + 1}`).trim(),
        episodes
      };
    })
    .filter((route) => route.episodes.length > 0);
}

/**
 * Bangumi API v0 Search (CORS enabled, works on GitHub Pages)
 */
async function searchBangumi(keyword, category = "all") {
  const filterTypes = category === "anime" ? [2] : category === "drama" ? [6] : [2, 6];
  const resp = await fetch(`${BGM_API_BASE}/v0/search/subjects?limit=24&offset=0`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      keyword,
      sort: "match",
      filter: { type: filterTypes }
    })
  });
  if (!resp.ok) throw new Error(`Bangumi 检索接口返回 HTTP ${resp.status}`);
  const payload = await resp.json();
  const list = Array.isArray(payload?.data) ? payload.data : [];
  return list.map((item) => ({
    id: `bgm-${item.id}`,
    sourceId: "bangumi",
    bangumiId: item.id,
    title: item.name_cn || item.name || "未命名作品",
    originalTitle: item.name && item.name !== item.name_cn ? item.name : "",
    cover: item.images?.common || item.images?.medium || item.images?.large || "",
    score: typeof item.rating?.score === "number" && item.rating.score > 0 ? Number(item.rating.score.toFixed(1)) : null,
    year: item.date ? String(item.date).slice(0, 4) : "",
    eps: Number(item.eps || item.total_episodes || 0),
    mediaType: item.type === 6 ? "影视剧" : "动画",
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 4).map((t) => t.name).filter(Boolean) : [],
    summary: item.summary || "",
    bangumiUrl: `https://bgm.tv/subject/${item.id}`
  }));
}

async function fetchBangumiDetail(bangumiId) {
  const [subjectResp, epResp] = await Promise.all([
    fetch(`${BGM_API_BASE}/v0/subjects/${bangumiId}`, { headers: { Accept: "application/json" } }),
    fetch(`${BGM_API_BASE}/v0/episodes?subject_id=${bangumiId}&type=0&limit=100&offset=0`, {
      headers: { Accept: "application/json" }
    })
  ]);
  if (!subjectResp.ok) throw new Error(`无法读取作品详情 (HTTP ${subjectResp.status})`);
  const subject = await subjectResp.json();
  const epData = epResp.ok ? await epResp.json() : { data: [] };
  const episodes = (Array.isArray(epData?.data) ? epData.data : []).map((ep, idx) => ({
    id: `bgm-ep-${ep.id}`,
    sort: ep.sort || idx + 1,
    name: ep.name_cn || ep.name || `第 ${String(ep.sort || idx + 1).padStart(2, "0")} 集`,
    airdate: ep.airdate || "",
    duration: ep.duration || "",
    playUrl: ""
  }));

  return {
    id: `bgm-${subject.id}`,
    sourceId: "bangumi",
    bangumiId: subject.id,
    title: subject.name_cn || subject.name || "未命名作品",
    originalTitle: subject.name && subject.name !== subject.name_cn ? subject.name : "",
    cover: subject.images?.common || subject.images?.large || "",
    score: typeof subject.rating?.score === "number" && subject.rating.score > 0 ? Number(subject.rating.score.toFixed(1)) : null,
    year: subject.date ? String(subject.date).slice(0, 4) : "",
    eps: episodes.length || Number(subject.eps || subject.total_episodes || 0),
    mediaType: subject.type === 6 ? "影视剧" : "动画",
    tags: Array.isArray(subject.tags) ? subject.tags.slice(0, 6).map((t) => t.name).filter(Boolean) : [],
    summary: subject.summary || "暂无简介。",
    bangumiUrl: `https://bgm.tv/subject/${subject.id}`,
    routes: [
      {
        name: "Bangumi 分集索引",
        episodes: episodes.length
          ? episodes
          : Array.from({ length: Math.min(Math.max(Number(subject.eps || 1), 1), 24) }, (_, i) => ({
              id: `bgm-ep-fallback-${i + 1}`,
              sort: i + 1,
              name: `第 ${String(i + 1).padStart(2, "0")} 集`,
              playUrl: ""
            }))
      }
    ]
  };
}

/**
 * Custom Source Adapter:
 * - type === "rest": Cloudflare Worker / Sanduanhuang-style REST API
 *   POST {baseUrl}/api/anime/search  { keyword }
 *   GET  {baseUrl}/api/anime/detail/{id}
 *   GET  {baseUrl}/api/anime/play_url?anime_id={id}&episode_id={epId}
 * - type === "maccms": MacCMS v10 JSON API
 *   GET  {baseUrl}?ac=detail&wd={keyword}
 */
async function searchCustomSource(source, keyword) {
  const base = normalizeBaseUrl(source.url);
  if (source.type === "maccms") {
    const sep = base.includes("?") ? "&" : "?";
    const resp = await fetch(`${base}${sep}ac=detail&wd=${encodeURIComponent(keyword)}`);
    if (!resp.ok) throw new Error(`自定义源返回 HTTP ${resp.status}`);
    const data = await resp.json();
    const list = Array.isArray(data?.list) ? data.list : [];
    return list.map((item) => {
      const routes = parseMacCmsRoutes(item.vod_play_from, item.vod_play_url);
      return {
        id: `custom-${source.id}-${item.vod_id}`,
        rawId: String(item.vod_id),
        sourceId: source.id,
        title: item.vod_name || "未命名作品",
        originalTitle: item.vod_sub || "",
        cover: item.vod_pic || "",
        score: Number(item.vod_douban_score || item.vod_score || 0) || null,
        year: String(item.vod_year || ""),
        eps: routes[0]?.episodes?.length || 0,
        mediaType: item.type_name || "影视",
        tags: [item.vod_area, item.vod_class].filter(Boolean).slice(0, 4),
        summary: String(item.vod_content || item.vod_blurb || "").replace(/<[^>]+>/g, "").trim(),
        routes
      };
    });
  }

  // Default: REST Worker API
  const resp = await fetch(`${base}/api/anime/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword, q: keyword })
  });
  if (!resp.ok) throw new Error(`自定义接口返回 HTTP ${resp.status}`);
  const payload = await resp.json();
  const list = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.list) ? payload.list : [];
  return list.map((item) => ({
    id: `custom-${source.id}-${item.id}`,
    rawId: String(item.id),
    sourceId: source.id,
    title: item.title || item.name || "未命名作品",
    originalTitle: item.title_original || "",
    cover: item.cover_url || item.cover || "",
    score: Number(item.bangumi_score || item.score || 0) || null,
    year: String(item.release_year || item.year || ""),
    eps: Number(item.total_episodes || item.current_episodes || 0),
    mediaType: item.anime_type || "番剧",
    tags: Array.isArray(item.meta_tags) ? item.meta_tags.slice(0, 4) : [],
    summary: item.description || item.summary || ""
  }));
}

async function fetchCustomDetail(source, item) {
  if (source.type === "maccms" && Array.isArray(item.routes)) {
    return item;
  }
  const base = normalizeBaseUrl(source.url);
  const resp = await fetch(`${base}/api/anime/detail/${encodeURIComponent(item.rawId)}`);
  if (!resp.ok) throw new Error(`无法加载自定义源详情 (HTTP ${resp.status})`);
  const data = await resp.json();
  const anime = data?.anime || data?.data || data || {};
  const rawRoutes = Array.isArray(data?.routes) ? data.routes : null;
  let routes = [];
  if (rawRoutes) {
    routes = rawRoutes.map((r, rIdx) => ({
      name: r.name || `线路 ${rIdx + 1}`,
      episodes: (r.episodes || []).map((ep, idx) => ({
        id: String(ep.id ?? ep.episode_id ?? idx + 1),
        sort: ep.sort ?? idx + 1,
        name: ep.title || ep.name || `第 ${String(idx + 1).padStart(2, "0")} 集`,
        playUrl: ep.play_url || ep.url || ""
      }))
    }));
  } else {
    const eps = Array.isArray(data?.episodes) ? data.episodes : Array.isArray(anime?.episodes) ? anime.episodes : [];
    routes = [
      {
        name: source.name || "默认线路",
        episodes: eps.map((ep, idx) => ({
          id: String(ep.id ?? ep.episode_id ?? idx + 1),
          sort: ep.sort ?? idx + 1,
          name: ep.title || ep.name || `第 ${String(idx + 1).padStart(2, "0")} 集`,
          playUrl: ep.play_url || ep.url || ""
        }))
      }
    ];
  }
  return {
    ...item,
    title: anime.title || item.title,
    originalTitle: anime.title_original || item.originalTitle,
    cover: anime.cover_url || item.cover,
    summary: anime.description || item.summary || "暂无简介。",
    eps: routes[0]?.episodes?.length || item.eps,
    routes
  };
}

async function resolveCustomPlayUrl(source, item, episode) {
  if (episode.playUrl) return episode.playUrl;
  if (source.type !== "rest") return "";
  const base = normalizeBaseUrl(source.url);
  const resp = await fetch(
    `${base}/api/anime/play_url?anime_id=${encodeURIComponent(item.rawId)}&episode_id=${encodeURIComponent(episode.id)}`
  );
  if (!resp.ok) throw new Error(`播放接口返回 HTTP ${resp.status}`);
  const data = await resp.json();
  return data?.play_url || data?.url || "";
}

export function renderAnimeTheater(profileUrl) {
  return `
  <section class="anime-theater-shell" data-anime-theater aria-label="番剧与影视放映厅">
    <header class="life-media-card theater-hub-header">
      <div class="theater-hub-top">
        <div class="theater-hub-heading">
          <span class="theater-eyebrow">SCREENING INDEX · 番剧与影视检索</span>
          <h2>放映厅与追番书架</h2>
        </div>
        <div class="life-media-tabs theater-main-tabs" role="tablist" aria-label="动漫栏目视图">
          <button type="button" role="tab" data-theater-tab="search" aria-selected="true" aria-pressed="true">🔍 番剧检索</button>
          <button type="button" role="tab" data-theater-tab="kazumi" aria-selected="false" aria-pressed="false">📺 Kazumi 追番 <span class="watch-list-count" data-kazumi-count></span></button>
          <button type="button" role="tab" data-theater-tab="history" aria-selected="false" aria-pressed="false">🕒 观影与收藏 <span class="watch-list-count" data-local-count></span></button>
          <button type="button" role="tab" data-theater-tab="bilibili" aria-selected="false" aria-pressed="false">📦 B 站书架</button>
        </div>
      </div>

      <!-- Tab 1: Search & Discovery -->
      <div class="theater-pane" data-theater-pane="search">
        <form class="theater-search-bar" data-search-form>
          <div class="theater-search-input-wrap">
            <span class="theater-search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              data-search-input
              placeholder="输入番剧、动画电影或影视剧名称，按 / 聚焦、回车检索…"
              autocomplete="off"
              aria-label="搜索番剧或影视剧"
            />
            <kbd class="theater-kbd" aria-hidden="true">/</kbd>
          </div>
          <select class="theater-source-select" data-source-select aria-label="选择检索源"></select>
          <button type="submit" class="btn btn-primary theater-search-btn">搜索</button>
          <button type="button" class="btn btn-secondary theater-config-btn" data-open-sources title="配置自定义播放源接口">⚙ 播放源</button>
        </form>

        <div class="theater-filter-row">
          <div class="theater-cat-pills" role="group" aria-label="作品类型筛选">
            <button type="button" data-search-cat="all" aria-pressed="true">全部影视</button>
            <button type="button" data-search-cat="anime" aria-pressed="false">动画番剧</button>
            <button type="button" data-search-cat="drama" aria-pressed="false">三次元剧集</button>
          </div>
          <div class="theater-hot-words" aria-label="热门检索词">
            <span class="theater-hot-label">热词</span>
            ${HOT_WORDS.map((word) => `<button type="button" class="theater-hot-chip" data-hot-word="${escapeHtml(word)}"># ${escapeHtml(word)}</button>`).join("")}
          </div>
        </div>

        <div class="theater-result-meta">
          <span data-search-status role="status">精选推荐 · 可直接输入关键词全站检索</span>
          <span class="theater-source-badge" data-active-source-badge>当前检索源：Bangumi 公开资料库</span>
        </div>

        <ul class="anime-card-grid theater-card-grid" data-search-grid></ul>
      </div>

      <!-- Tab 2: Synced Kazumi History -->
      <div class="theater-pane" data-theater-pane="kazumi" hidden>
        <div class="theater-subbar">
          <div>
            <strong>Kazumi 本地追番同步</strong>
            <p class="theater-subdesc" data-kazumi-meta>来自博主电脑上的 Kazumi 追番记录，点击卡片可直接查看分集并在放映厅观看。</p>
          </div>
          <button type="button" class="btn btn-secondary theater-sync-btn" data-sync-kazumi hidden>↻ 同步本地 Kazumi</button>
        </div>
        <p class="life-media-empty" data-kazumi-empty hidden>暂无同步的 Kazumi 记录。</p>
        <ul class="anime-card-grid theater-card-grid" data-kazumi-grid></ul>
      </div>

      <!-- Tab 3: Visitor Watch History & Favorites -->
      <div class="theater-pane" data-theater-pane="history" hidden>
        <div class="theater-subbar">
          <div class="life-media-tabs" role="group" aria-label="本地记录分类">
            <button type="button" data-local-subtab="history" aria-pressed="true">最近观看</button>
            <button type="button" data-local-subtab="favorites" aria-pressed="false">我的收藏</button>
          </div>
          <button type="button" class="btn btn-secondary" data-clear-local>清空当前列表</button>
        </div>
        <p class="life-media-empty" data-local-empty hidden>你还没有浏览或收藏过作品，去「番剧检索」挑一部看看吧。</p>
        <ul class="anime-card-grid theater-card-grid" data-local-grid></ul>
      </div>

      <!-- Tab 4: Original Bilibili Shelf -->
      <div class="theater-pane" data-theater-pane="bilibili" hidden>
        ${renderAnimeShelf(profileUrl)}
      </div>
    </header>

    <!-- Credits & External References -->
    <footer class="life-media-card theater-credits-card" aria-label="引用致谢与外部观影入口">
      <div class="theater-credits-head">
        <div>
          <span class="theater-eyebrow">CREDITS &amp; REFERENCES · 引用声明与致谢</span>
          <h3>灵感来源、开源项目与外部入口</h3>
        </div>
        <div class="theater-credits-links">
          <a class="btn btn-secondary" href="https://github.com/Predidit/Kazumi" target="_blank" rel="noopener noreferrer">Kazumi 客户端 ↗</a>
          <a class="btn btn-secondary" href="https://next.xifanacg.com/" target="_blank" rel="noopener noreferrer">稀饭动漫 (XifanACG) ↗</a>
          <a class="btn btn-secondary" href="https://sanduanhuang.dpdns.org/share/anime" target="_blank" rel="noopener noreferrer">三段荒的窝 ↗</a>
          <a class="btn btn-secondary" href="https://bgm.tv/" target="_blank" rel="noopener noreferrer">Bangumi 番组计划 ↗</a>
        </div>
      </div>
      <p class="theater-credits-note">
        本页番剧与影视资料检索由公开的 <a href="https://bgm.tv/" target="_blank" rel="noopener noreferrer">Bangumi API</a> 提供；交互设计与多源追番思路参考并致谢
        <a href="https://sanduanhuang.dpdns.org/share/anime" target="_blank" rel="noopener noreferrer">三段荒的窝</a>、开源项目
        <a href="https://github.com/Predidit/Kazumi" target="_blank" rel="noopener noreferrer">Predidit/Kazumi</a>
        以及 <a href="https://next.xifanacg.com/" target="_blank" rel="noopener noreferrer">稀饭动漫 (next.xifanacg.com)</a>。本站仅提供静态资料检索与外部导航跳转，不存储或分发任何第三方视频资源，外部站点内容与版权归原站所有。
      </p>
    </footer>

    <!-- ANIME ARCHIVE Detail Modal -->
    <div class="theater-modal-backdrop" data-detail-modal hidden role="dialog" aria-modal="true" aria-labelledby="theater-detail-title">
      <div class="theater-modal-panel">
        <button type="button" class="theater-modal-close" data-close-detail aria-label="关闭详情">✕</button>
        <div class="theater-detail-body" data-detail-content></div>
      </div>
    </div>

    <!-- Cinema Video Player Modal -->
    <div class="theater-player-backdrop" data-player-modal hidden role="dialog" aria-modal="true" aria-labelledby="theater-player-title">
      <div class="theater-player-shell">
        <div class="theater-player-topbar">
          <div class="theater-player-title-wrap">
            <button type="button" class="btn btn-secondary theater-back-btn" data-close-player>← 返回选集</button>
            <div class="theater-player-titles">
              <h3 id="theater-player-title" data-player-title>正在播放</h3>
              <span data-player-ep-label>第 01 集</span>
            </div>
          </div>
          <div class="theater-player-actions">
            <button type="button" class="btn btn-secondary" data-ep-prev>上一集</button>
            <button type="button" class="btn btn-secondary" data-ep-next>下一集</button>
            <button type="button" class="btn btn-secondary" data-toggle-ep-drawer aria-pressed="true">选集面板</button>
          </div>
        </div>

        <div class="theater-player-workspace" data-player-workspace>
          <div class="theater-stage-column">
            <div class="theater-video-stage" data-video-stage></div>
            <div class="theater-quick-bar">
              <form class="theater-quick-form" data-quick-play-form>
                <input
                  type="text"
                  data-quick-play-input
                  placeholder="粘贴 B 站 BV 号 / .mp4 / .m3u8 / 嵌入播放链接，立即在本集播放…"
                  aria-label="自定义当前集播放地址"
                />
                <button type="submit" class="btn btn-primary">加载播放</button>
              </form>
              <div class="theater-player-controls-extra" data-video-controls-extra hidden>
                <label>倍速
                  <select data-playback-rate aria-label="播放倍速">
                    <option value="0.75">0.75x</option>
                    <option value="1" selected>1.0x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                    <option value="2">2.0x</option>
                  </select>
                </label>
              </div>
            </div>
            <div class="theater-external-links" data-player-external-links></div>
          </div>

          <aside class="theater-ep-drawer" data-ep-drawer aria-label="选集与线路">
            <div class="theater-route-tabs" data-player-routes></div>
            <div class="theater-ep-drawer-head">
              <strong>选集 EPISODES</strong>
              <span data-player-ep-count>0 集</span>
            </div>
            <div class="theater-ep-list" data-player-ep-list></div>
          </aside>
        </div>
      </div>
    </div>

    <!-- Custom Source Configuration Modal (Kazumi-inspired) -->
    <div class="theater-modal-backdrop" data-source-modal hidden role="dialog" aria-modal="true" aria-labelledby="theater-source-title">
      <div class="theater-modal-panel theater-source-panel">
        <button type="button" class="theater-modal-close" data-close-sources aria-label="关闭源配置">✕</button>
        <div class="theater-source-header">
          <span class="theater-eyebrow">CUSTOM SOURCES · 类似 Kazumi 规则源</span>
          <h3 id="theater-source-title">自定义播放源接口配置</h3>
          <p>纯静态博客默认使用 <strong>Bangumi 公开 API</strong> 检索番剧与影视剧。若你已部署自己的 Cloudflare Worker（仓库内置 <code>workers/anime-proxy-worker.js</code> 模板）或拥有兼容 JSON 影视接口，可在此添加并一键切换。</p>
        </div>

        <form class="theater-source-form" data-add-source-form>
          <div class="theater-form-grid">
            <label>源名称
              <input type="text" name="name" required placeholder="例如：我的动漫 Worker" maxlength="32" />
            </label>
            <label>接口协议
              <select name="type">
                <option value="rest">自建 Worker / REST 接口 (/api/anime/*)</option>
                <option value="maccms">标准影视 JSON 接口 (MacCMS v10)</option>
              </select>
            </label>
          </div>
          <label class="theater-form-full">接口基础地址 (HTTPS)
            <input type="url" name="url" required placeholder="https://your-anime-worker.workers.dev" />
          </label>
          <div class="theater-source-form-actions">
            <button type="submit" class="btn btn-primary">添加并启用该源</button>
            <span class="theater-form-hint" data-source-form-status role="status"></span>
          </div>
        </form>

        <div class="theater-source-list-wrap">
          <h4>已配置的检索与播放源</h4>
          <ul class="theater-source-list" data-source-list></ul>
        </div>
      </div>
    </div>
  </section>`;
}

export function mountAnimeTheater(root) {
  if (!root) return () => {};

  const mainTabs = [...root.querySelectorAll("[data-theater-tab]")];
  const panes = [...root.querySelectorAll("[data-theater-pane]")];
  const searchForm = root.querySelector("[data-search-form]");
  const searchInput = root.querySelector("[data-search-input]");
  const sourceSelect = root.querySelector("[data-source-select]");
  const catButtons = [...root.querySelectorAll("[data-search-cat]")];
  const hotChips = [...root.querySelectorAll("[data-hot-word]")];
  const searchStatus = root.querySelector("[data-search-status]");
  const activeSourceBadge = root.querySelector("[data-active-source-badge]");
  const searchGrid = root.querySelector("[data-search-grid]");

  const kazumiGrid = root.querySelector("[data-kazumi-grid]");
  const kazumiCount = root.querySelector("[data-kazumi-count]");
  const kazumiMeta = root.querySelector("[data-kazumi-meta]");
  const kazumiEmpty = root.querySelector("[data-kazumi-empty]");
  const syncKazumiBtn = root.querySelector("[data-sync-kazumi]");

  const localCount = root.querySelector("[data-local-count]");
  const localSubtabs = [...root.querySelectorAll("[data-local-subtab]")];
  const localGrid = root.querySelector("[data-local-grid]");
  const localEmpty = root.querySelector("[data-local-empty]");
  const clearLocalBtn = root.querySelector("[data-clear-local]");

  const detailModal = root.querySelector("[data-detail-modal]");
  const detailContent = root.querySelector("[data-detail-content]");
  const closeDetailBtn = root.querySelector("[data-close-detail]");

  const playerModal = root.querySelector("[data-player-modal]");
  const closePlayerBtn = root.querySelector("[data-close-player]");
  const playerTitle = root.querySelector("[data-player-title]");
  const playerEpLabel = root.querySelector("[data-player-ep-label]");
  const epPrevBtn = root.querySelector("[data-ep-prev]");
  const epNextBtn = root.querySelector("[data-ep-next]");
  const toggleDrawerBtn = root.querySelector("[data-toggle-ep-drawer]");
  const playerWorkspace = root.querySelector("[data-player-workspace]");
  const videoStage = root.querySelector("[data-video-stage]");
  const quickPlayForm = root.querySelector("[data-quick-play-form]");
  const quickPlayInput = root.querySelector("[data-quick-play-input]");
  const extraControls = root.querySelector("[data-video-controls-extra]");
  const playbackRateSelect = root.querySelector("[data-playback-rate]");
  const externalLinksEl = root.querySelector("[data-player-external-links]");
  const playerRoutesEl = root.querySelector("[data-player-routes]");
  const playerEpCount = root.querySelector("[data-player-ep-count]");
  const playerEpList = root.querySelector("[data-player-ep-list]");

  const openSourcesBtn = root.querySelector("[data-open-sources]");
  const sourceModal = root.querySelector("[data-source-modal]");
  const closeSourcesBtn = root.querySelector("[data-close-sources]");
  const addSourceForm = root.querySelector("[data-add-source-form]");
  const sourceFormStatus = root.querySelector("[data-source-form-status]");
  const sourceListEl = root.querySelector("[data-source-list]");

  // Mount original Bilibili shelf inside Tab 4
  const biliShelf = root.querySelector("[data-anime-shelf]");
  if (biliShelf) mountAnimeShelf(biliShelf);

  // State
  let customSources = readStorage(STORAGE_KEYS.sources, []);
  let activeSourceId = readStorage(STORAGE_KEYS.activeSource, "bangumi");
  let watchHistory = readStorage(STORAGE_KEYS.history, []);
  let favorites = readStorage(STORAGE_KEYS.favorites, []);
  let epBindings = readStorage(STORAGE_KEYS.epBindings, {});
  let kazumiItems = [];
  let searchCategory = "all";
  let localSubtab = "history";
  let currentDetail = null;
  let currentRouteIdx = 0;
  let currentEpIdx = 0;
  let activeHls = null;
  let activeVideoEl = null;

  function getAllSources() {
    return [
      { id: "bangumi", name: "Bangumi 公开资料库", type: "bangumi", url: BGM_API_BASE, builtin: true },
      ...customSources.filter((s) => s && s.id && isSafeHttpUrl(s.url))
    ];
  }

  function getActiveSource() {
    const all = getAllSources();
    return all.find((s) => s.id === activeSourceId) || all[0];
  }

  function refreshSourceSelector() {
    const all = getAllSources();
    if (!all.some((s) => s.id === activeSourceId)) activeSourceId = "bangumi";
    sourceSelect.replaceChildren(
      ...all.map((src) => {
        const opt = new Option(src.name, src.id);
        opt.selected = src.id === activeSourceId;
        return opt;
      })
    );
    const current = getActiveSource();
    activeSourceBadge.textContent = `当前检索源：${current.name}`;
    renderSourceListModal();
  }

  function renderSourceListModal() {
    const all = getAllSources();
    sourceListEl.innerHTML = all
      .map((src) => {
        const isActive = src.id === activeSourceId;
        const typeLabel = src.type === "bangumi" ? "内置公开 API" : src.type === "maccms" ? "MacCMS JSON" : "REST / Worker";
        return `<li class="theater-source-item${isActive ? " is-active" : ""}">
          <div class="theater-source-info">
            <strong>${escapeHtml(src.name)}</strong>
            <span class="theater-source-tag">${typeLabel}</span>
            <small>${escapeHtml(src.url)}</small>
          </div>
          <div class="theater-source-actions">
            <button type="button" class="btn btn-secondary" data-use-source="${escapeHtml(src.id)}" ${isActive ? "disabled" : ""}>${isActive ? "使用中" : "切换"}</button>
            ${src.builtin ? "" : `<button type="button" class="btn btn-secondary" data-del-source="${escapeHtml(src.id)}">删除</button>`}
          </div>
        </li>`;
      })
      .join("");
  }

  function updateLocalCounts() {
    const total = watchHistory.length + favorites.length;
    localCount.textContent = total ? String(total) : "";
  }

  function isFavorite(itemId) {
    return favorites.some((f) => f.id === itemId);
  }

  function toggleFavorite(item) {
    if (isFavorite(item.id)) {
      favorites = favorites.filter((f) => f.id !== item.id);
    } else {
      favorites = [
        {
          id: item.id,
          sourceId: item.sourceId || "bangumi",
          bangumiId: item.bangumiId || null,
          rawId: item.rawId || null,
          title: item.title,
          originalTitle: item.originalTitle || "",
          cover: item.cover || "",
          score: item.score ?? null,
          year: item.year || "",
          eps: item.eps || 0,
          mediaType: item.mediaType || "动画",
          tags: item.tags || [],
          summary: item.summary || "",
          savedAt: Date.now()
        },
        ...favorites.filter((f) => f.id !== item.id)
      ].slice(0, 60);
    }
    writeStorage(STORAGE_KEYS.favorites, favorites);
    updateLocalCounts();
    renderLocalGrid();
  }

  function recordWatchHistory(item, epLabel = "") {
    const entry = {
      id: item.id,
      sourceId: item.sourceId || "bangumi",
      bangumiId: item.bangumiId || null,
      rawId: item.rawId || null,
      title: item.title,
      originalTitle: item.originalTitle || "",
      cover: item.cover || "",
      score: item.score ?? null,
      year: item.year || "",
      eps: item.eps || 0,
      mediaType: item.mediaType || "动画",
      tags: item.tags || [],
      summary: item.summary || "",
      progress: epLabel ? `看到 ${epLabel}` : "刚看过详情",
      watchedAt: Date.now()
    };
    watchHistory = [entry, ...watchHistory.filter((h) => h.id !== item.id)].slice(0, 48);
    writeStorage(STORAGE_KEYS.history, watchHistory);
    updateLocalCounts();
    renderLocalGrid();
  }

  function createAnimeCard(item) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theater-card";
    btn.addEventListener("click", () => openDetailModal(item));

    const scoreBadge = item.score ? `<span class="theater-card-score">★ ${escapeHtml(item.score)}</span>` : "";
    const typeBadge = item.mediaType ? `<span class="theater-card-type">${escapeHtml(item.mediaType)}</span>` : "";
    const metaLine = [item.progress, item.year, item.eps ? `${item.eps} 集` : ""].filter(Boolean).join(" · ");

    btn.innerHTML = `
      <div class="anime-card-poster theater-card-poster">
        ${item.cover ? `<img src="${escapeHtml(item.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : ""}
        ${typeBadge}
        ${scoreBadge}
      </div>
      <h3>${escapeHtml(item.title)}</h3>
      ${metaLine ? `<p>${escapeHtml(metaLine)}</p>` : ""}
    `;
    const img = btn.querySelector("img");
    if (img) img.addEventListener("error", () => img.remove(), { once: true });
    li.append(btn);
    return li;
  }

  function renderGrid(container, items) {
    container.replaceChildren(...items.map((item) => createAnimeCard(item)));
  }

  function renderLocalGrid() {
    const list = localSubtab === "history" ? watchHistory : favorites;
    localEmpty.hidden = list.length > 0;
    localGrid.hidden = list.length === 0;
    renderGrid(localGrid, list);
  }

  function renderFeaturedInitial() {
    const combined = [
      ...kazumiItems.map((k) => ({
        id: `bgm-${k.bangumiId}`,
        sourceId: "bangumi",
        bangumiId: k.bangumiId,
        title: k.title,
        originalTitle: k.originalTitle || "",
        cover: k.cover,
        year: k.airDate ? k.airDate.slice(0, 4) : "",
        mediaType: "Kazumi 在看",
        progress: k.progress || "",
        tags: k.tags || []
      })),
      ...FEATURED_FALLBACK.filter((f) => !kazumiItems.some((k) => k.bangumiId === f.bangumiId))
    ];
    searchStatus.textContent = `编辑精选与追番 · 共 ${combined.length} 部作品，支持全站搜索动画与影视剧`;
    renderGrid(searchGrid, combined);
  }

  async function runSearch(rawKeyword) {
    const keyword = String(rawKeyword || "").trim();
    if (!keyword) {
      renderFeaturedInitial();
      return;
    }
    const source = getActiveSource();
    searchStatus.textContent = `正在通过「${source.name}」检索 “${keyword}”…`;
    searchGrid.replaceChildren();
    try {
      const results =
        source.type === "bangumi"
          ? await searchBangumi(keyword, searchCategory)
          : await searchCustomSource(source, keyword);
      if (!results.length) {
        searchStatus.textContent = `未在「${source.name}」找到与 “${keyword}” 相关的作品，可换个关键词或切换检索源。`;
        return;
      }
      searchStatus.textContent = `“${keyword}” 检索完成 · 共 ${results.length} 部作品`;
      renderGrid(searchGrid, results);
    } catch (err) {
      searchStatus.textContent = `检索失败：${err.message || "网络或跨域限制"}`;
    }
  }

  async function openDetailModal(item) {
    detailModal.hidden = false;
    document.body.classList.add("theater-modal-open");
    detailContent.innerHTML = `<div class="theater-detail-loading">正在加载《${escapeHtml(item.title)}》的资料与分集列表…</div>`;

    try {
      let detail = item;
      const source = getAllSources().find((s) => s.id === item.sourceId) || getActiveSource();
      if (item.bangumiId && (!item.routes || source.type === "bangumi")) {
        detail = await fetchBangumiDetail(item.bangumiId);
      } else if (source.type !== "bangumi") {
        detail = await fetchCustomDetail(source, item);
      }
      currentDetail = detail;
      currentRouteIdx = 0;
      renderDetailContent(detail);
    } catch (err) {
      detailContent.innerHTML = `<div class="theater-detail-loading">加载详情失败：${escapeHtml(err.message || "请稍后重试")}</div>`;
    }
  }

  function renderDetailContent(detail) {
    const routes = Array.isArray(detail.routes) && detail.routes.length ? detail.routes : [{ name: "默认分集", episodes: [] }];
    const activeRoute = routes[currentRouteIdx] || routes[0];
    const fav = isFavorite(detail.id);
    const encodedTitle = encodeURIComponent(detail.title);

    detailContent.innerHTML = `
      <div class="theater-detail-top">
        <div class="theater-detail-poster">
          ${detail.cover ? `<img src="${escapeHtml(detail.cover)}" alt="" referrerpolicy="no-referrer" />` : ""}
        </div>
        <div class="theater-detail-meta">
          <span class="theater-eyebrow">ANIME ARCHIVE</span>
          <h3 id="theater-detail-title">${escapeHtml(detail.title)}</h3>
          ${detail.originalTitle ? `<p class="theater-detail-orig">${escapeHtml(detail.originalTitle)}</p>` : ""}
          <div class="theater-stat-grid">
            <div class="theater-stat"><span>SCORE</span><strong>${detail.score ? `★ ${detail.score}` : "--"}</strong></div>
            <div class="theater-stat"><span>EPS</span><strong>${detail.eps || activeRoute.episodes.length || "--"}</strong></div>
            <div class="theater-stat"><span>YEAR</span><strong>${escapeHtml(detail.year || "--")}</strong></div>
            <div class="theater-stat"><span>TYPE</span><strong>${escapeHtml(detail.mediaType || "动画")}</strong></div>
          </div>
          ${detail.tags?.length ? `<div class="theater-detail-tags">${detail.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>` : ""}
          <div class="theater-detail-actions">
            <button type="button" class="btn btn-primary" data-play-first ${activeRoute.episodes.length ? "" : "disabled"}>▶ 立即放映第 1 集</button>
            <button type="button" class="btn btn-secondary" data-toggle-fav aria-pressed="${fav}">${fav ? "★ 已收藏" : "☆ 收藏作品"}</button>
            <a class="btn btn-secondary" href="https://search.bilibili.com/all?keyword=${encodedTitle}" target="_blank" rel="noopener noreferrer">B 站搜索 ↗</a>
            ${detail.bangumiUrl ? `<a class="btn btn-secondary" href="${escapeHtml(detail.bangumiUrl)}" target="_blank" rel="noopener noreferrer">Bangumi ↗</a>` : ""}
          </div>
        </div>
      </div>
      <div class="theater-detail-synopsis">
        <h4>简介 SYNOPSIS</h4>
        <p>${escapeHtml(detail.summary || "暂无简介。")}</p>
      </div>
      <div class="theater-detail-episodes">
        <div class="theater-ep-header">
          <h4>选集 EPISODES · ${activeRoute.episodes.length} 集</h4>
          ${
            routes.length > 1
              ? `<div class="theater-route-pills">${routes
                  .map(
                    (r, idx) =>
                      `<button type="button" data-detail-route="${idx}" aria-pressed="${idx === currentRouteIdx}">${escapeHtml(r.name)}</button>`
                  )
                  .join("")}</div>`
              : ""
          }
        </div>
        <div class="theater-ep-grid">
          ${activeRoute.episodes
            .map(
              (ep, idx) =>
                `<button type="button" class="theater-ep-btn" data-open-ep="${idx}" title="${escapeHtml(ep.name)}">
                  <span class="ep-num">${String(ep.sort ?? idx + 1).padStart(2, "0")}</span>
                  <span class="ep-title">${escapeHtml(ep.name)}</span>
                </button>`
            )
            .join("")}
        </div>
      </div>
    `;

    detailContent.querySelector("[data-play-first]")?.addEventListener("click", () => openPlayer(detail, currentRouteIdx, 0));
    detailContent.querySelector("[data-toggle-fav]")?.addEventListener("click", (e) => {
      toggleFavorite(detail);
      const nextFav = isFavorite(detail.id);
      e.currentTarget.setAttribute("aria-pressed", String(nextFav));
      e.currentTarget.textContent = nextFav ? "★ 已收藏" : "☆ 收藏作品";
    });
    detailContent.querySelectorAll("[data-detail-route]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentRouteIdx = Number(btn.dataset.detailRoute);
        renderDetailContent(detail);
      });
    });
    detailContent.querySelectorAll("[data-open-ep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openPlayer(detail, currentRouteIdx, Number(btn.dataset.openEp));
      });
    });
  }

  function destroyActiveMedia() {
    if (activeHls) {
      activeHls.destroy();
      activeHls = null;
    }
    if (activeVideoEl) {
      activeVideoEl.pause();
      activeVideoEl.removeAttribute("src");
      activeVideoEl.load();
      activeVideoEl = null;
    }
    videoStage.replaceChildren();
    extraControls.hidden = true;
  }

  async function mountPlayStream(rawInput) {
    destroyActiveMedia();
    const parsed = parseQuickPlayInput(rawInput);
    if (!parsed) {
      renderEmptyStage();
      return;
    }

    if (parsed.kind === "iframe") {
      const iframe = document.createElement("iframe");
      iframe.className = "theater-iframe";
      iframe.src = parsed.url;
      iframe.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "no-referrer";
      videoStage.append(iframe);
      return;
    }

    const video = document.createElement("video");
    video.className = "theater-video";
    video.controls = true;
    video.playsInline = true;
    video.preload = "auto";
    video.playbackRate = Number(playbackRateSelect.value || 1);
    activeVideoEl = video;
    extraControls.hidden = false;
    videoStage.append(video);

    if (parsed.kind === "hls") {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = parsed.url;
        video.play().catch(() => {});
      } else {
        try {
          const Hls = await loadHlsLibrary();
          if (Hls.isSupported()) {
            activeHls = new Hls({ enableWorker: true });
            activeHls.loadSource(parsed.url);
            activeHls.attachMedia(video);
            activeHls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
          } else {
            video.src = parsed.url;
          }
        } catch (err) {
          videoStage.innerHTML = `<div class="theater-stage-notice"><p>HLS 播放引擎加载失败：${escapeHtml(err.message)}</p></div>`;
        }
      }
    } else {
      video.src = parsed.url;
      video.play().catch(() => {});
    }
  }

  function renderEmptyStage(errorMsg = "") {
    destroyActiveMedia();
    const title = currentDetail?.title || "";
    const encoded = encodeURIComponent(title);
    videoStage.innerHTML = `
      <div class="theater-stage-launchpad">
        <span class="theater-eyebrow">THEATER READY · 放映厅就绪</span>
        <h4>${escapeHtml(title)} · ${escapeHtml(playerEpLabel.textContent)}</h4>
        <p>${
          errorMsg
            ? escapeHtml(errorMsg)
            : "当前使用 Bangumi 公开资料库（纯静态模式，不含第三方盗版片源）。你可以直接在下方粘贴 B 站 BV 号 / .mp4 / .m3u8 链接在本放映厅播放，或配置自定义片源接口实现一键解析。"
        }</p>
        <div class="theater-launchpad-actions">
          <a class="btn btn-primary" href="https://search.bilibili.com/all?keyword=${encoded}" target="_blank" rel="noopener noreferrer">去 B 站搜索正片 ↗</a>
          <a class="btn btn-secondary" href="https://next.xifanacg.com/" target="_blank" rel="noopener noreferrer">稀饭动漫 ↗</a>
          <a class="btn btn-secondary" href="https://github.com/Predidit/Kazumi" target="_blank" rel="noopener noreferrer">使用 Kazumi 客户端 ↗</a>
          <button type="button" class="btn btn-secondary" data-stage-open-sources>⚙ 配置自定义播放源</button>
        </div>
      </div>
    `;
    videoStage.querySelector("[data-stage-open-sources]")?.addEventListener("click", () => {
      sourceModal.hidden = false;
    });
  }

  async function openPlayer(detail, routeIdx, epIdx) {
    currentDetail = detail;
    const routes = detail.routes || [];
    currentRouteIdx = Math.max(0, Math.min(routeIdx, routes.length - 1));
    const route = routes[currentRouteIdx] || { name: "默认线路", episodes: [] };
    currentEpIdx = Math.max(0, Math.min(epIdx, Math.max(0, route.episodes.length - 1)));
    const ep = route.episodes[currentEpIdx];
    if (!ep) return;

    playerModal.hidden = false;
    document.body.classList.add("theater-modal-open");
    playerTitle.textContent = detail.title;
    playerEpLabel.textContent = `第 ${String(ep.sort ?? currentEpIdx + 1).padStart(2, "0")} 集 · ${ep.name}`;
    epPrevBtn.disabled = currentEpIdx <= 0;
    epNextBtn.disabled = currentEpIdx >= route.episodes.length - 1;

    recordWatchHistory(detail, `第 ${String(ep.sort ?? currentEpIdx + 1).padStart(2, "0")} 集`);

    // Render route tabs & episode drawer
    playerRoutesEl.innerHTML = routes
      .map(
        (r, idx) =>
          `<button type="button" data-player-route="${idx}" aria-pressed="${idx === currentRouteIdx}">${escapeHtml(r.name)}</button>`
      )
      .join("");
    playerRoutesEl.querySelectorAll("[data-player-route]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayer(detail, Number(btn.dataset.playerRoute), 0));
    });

    playerEpCount.textContent = `${route.episodes.length} 集`;
    playerEpList.innerHTML = route.episodes
      .map(
        (item, idx) =>
          `<button type="button" class="theater-drawer-ep${idx === currentEpIdx ? " is-active" : ""}" data-drawer-ep="${idx}">
            <span>${String(item.sort ?? idx + 1).padStart(2, "0")}</span>
            <strong>${escapeHtml(item.name)}</strong>
          </button>`
      )
      .join("");
    playerEpList.querySelectorAll("[data-drawer-ep]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayer(detail, currentRouteIdx, Number(btn.dataset.drawerEp)));
    });

    const encodedTitle = encodeURIComponent(detail.title);
    externalLinksEl.innerHTML = `
      <span>观影与资料直达：</span>
      <a href="https://search.bilibili.com/all?keyword=${encodedTitle}" target="_blank" rel="noopener noreferrer">哔哩哔哩 ↗</a>
      <a href="https://www.iqiyi.com/search/${encodedTitle}.html" target="_blank" rel="noopener noreferrer">爱奇艺 ↗</a>
      <a href="https://v.qq.com/x/search/?q=${encodedTitle}" target="_blank" rel="noopener noreferrer">腾讯视频 ↗</a>
      <a href="https://next.xifanacg.com/" target="_blank" rel="noopener noreferrer">稀饭动漫 ↗</a>
      <a href="https://github.com/Predidit/Kazumi" target="_blank" rel="noopener noreferrer">Kazumi ↗</a>
      ${detail.bangumiUrl ? `<a href="${escapeHtml(detail.bangumiUrl)}" target="_blank" rel="noopener noreferrer">Bangumi 讨论 ↗</a>` : ""}
    `;

    // Check saved episode binding first, then custom source resolution
    const bindingKey = `${detail.id}::${ep.id}`;
    const savedBinding = epBindings[bindingKey] || "";
    quickPlayInput.value = savedBinding;

    if (savedBinding) {
      await mountPlayStream(savedBinding);
      return;
    }

    const source = getAllSources().find((s) => s.id === detail.sourceId);
    if (source && source.type !== "bangumi") {
      videoStage.innerHTML = `<div class="theater-stage-launchpad"><p>正在解析「${escapeHtml(source.name)}」播放地址…</p></div>`;
      try {
        const playUrl = await resolveCustomPlayUrl(source, detail, ep);
        if (playUrl) {
          quickPlayInput.value = playUrl;
          await mountPlayStream(playUrl);
        } else {
          renderEmptyStage("该自定义源未返回此集的有效播放地址，你可以手动粘贴地址或切换线路。");
        }
      } catch (err) {
        renderEmptyStage(`解析播放地址失败：${err.message}`);
      }
      return;
    }

    renderEmptyStage();
  }

  function closeDetail() {
    detailModal.hidden = true;
    if (playerModal.hidden && sourceModal.hidden) document.body.classList.remove("theater-modal-open");
  }

  function closePlayer() {
    destroyActiveMedia();
    playerModal.hidden = true;
    if (detailModal.hidden && sourceModal.hidden) document.body.classList.remove("theater-modal-open");
  }

  function closeSources() {
    sourceModal.hidden = true;
    if (detailModal.hidden && playerModal.hidden) document.body.classList.remove("theater-modal-open");
  }

  async function loadKazumiHistory() {
    try {
      const resp = await fetch(KAZUMI_HISTORY_URL, { cache: "no-cache" });
      if (!resp.ok) throw new Error("not found");
      const data = await resp.json();
      kazumiItems = Array.isArray(data?.items) ? data.items : [];
      kazumiCount.textContent = kazumiItems.length ? String(kazumiItems.length) : "";
      if (data?.updatedAt) {
        kazumiMeta.textContent = `已同步 ${kazumiItems.length} 部 Kazumi 追番记录（更新于 ${data.updatedAt.replace("T", " ").slice(0, 16)}），点击卡片即可打开分集与放映厅。`;
      }
      kazumiEmpty.hidden = kazumiItems.length > 0;
      kazumiGrid.hidden = kazumiItems.length === 0;
      renderGrid(
        kazumiGrid,
        kazumiItems.map((k) => ({
          id: `bgm-${k.bangumiId}`,
          sourceId: "bangumi",
          bangumiId: k.bangumiId,
          title: k.title,
          originalTitle: k.originalTitle || "",
          cover: k.cover,
          year: k.airDate ? k.airDate.slice(0, 4) : "",
          mediaType: "Kazumi",
          progress: k.progress || "",
          tags: k.tags || [],
          bangumiUrl: k.bangumiUrl
        }))
      );
    } catch {
      kazumiItems = [];
      kazumiEmpty.hidden = false;
      kazumiGrid.hidden = true;
    }
    if (!searchInput.value.trim()) renderFeaturedInitial();
  }

  // Event bindings
  mainTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.theaterTab;
      mainTabs.forEach((b) => {
        const active = b === tab;
        b.setAttribute("aria-selected", String(active));
        b.setAttribute("aria-pressed", String(active));
      });
      panes.forEach((p) => {
        p.hidden = p.dataset.theaterPane !== target;
      });
    });
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(searchInput.value);
  });

  sourceSelect.addEventListener("change", () => {
    activeSourceId = sourceSelect.value;
    writeStorage(STORAGE_KEYS.activeSource, activeSourceId);
    refreshSourceSelector();
    if (searchInput.value.trim()) runSearch(searchInput.value);
  });

  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      searchCategory = btn.dataset.searchCat;
      catButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (searchInput.value.trim()) runSearch(searchInput.value);
    });
  });

  hotChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      searchInput.value = chip.dataset.hotWord;
      runSearch(chip.dataset.hotWord);
    });
  });

  localSubtabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      localSubtab = btn.dataset.localSubtab;
      localSubtabs.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderLocalGrid();
    });
  });

  clearLocalBtn.addEventListener("click", () => {
    if (localSubtab === "history") {
      watchHistory = [];
      writeStorage(STORAGE_KEYS.history, watchHistory);
    } else {
      favorites = [];
      writeStorage(STORAGE_KEYS.favorites, favorites);
    }
    updateLocalCounts();
    renderLocalGrid();
  });

  if (isLocalhost() && syncKazumiBtn) {
    syncKazumiBtn.hidden = false;
    syncKazumiBtn.addEventListener("click", async () => {
      syncKazumiBtn.disabled = true;
      syncKazumiBtn.textContent = "正在同步…";
      try {
        const resp = await fetch("/api/sync-kazumi", { method: "POST" });
        const data = await resp.json();
        if (!resp.ok || !data.ok) throw new Error(data.error || "同步失败");
        await loadKazumiHistory();
        syncKazumiBtn.textContent = `✓ 已同步 ${data.count} 部`;
        setTimeout(() => {
          syncKazumiBtn.textContent = "↻ 同步本地 Kazumi";
          syncKazumiBtn.disabled = false;
        }, 1800);
      } catch (err) {
        syncKazumiBtn.textContent = `同步失败：${err.message}`;
        syncKazumiBtn.disabled = false;
      }
    });
  }

  closeDetailBtn.addEventListener("click", closeDetail);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetail();
  });

  closePlayerBtn.addEventListener("click", closePlayer);
  epPrevBtn.addEventListener("click", () => {
    if (currentDetail && currentEpIdx > 0) openPlayer(currentDetail, currentRouteIdx, currentEpIdx - 1);
  });
  epNextBtn.addEventListener("click", () => {
    const eps = currentDetail?.routes?.[currentRouteIdx]?.episodes || [];
    if (currentDetail && currentEpIdx < eps.length - 1) openPlayer(currentDetail, currentRouteIdx, currentEpIdx + 1);
  });
  toggleDrawerBtn.addEventListener("click", () => {
    const collapsed = playerWorkspace.classList.toggle("is-drawer-hidden");
    toggleDrawerBtn.setAttribute("aria-pressed", String(!collapsed));
  });

  playbackRateSelect.addEventListener("change", () => {
    if (activeVideoEl) activeVideoEl.playbackRate = Number(playbackRateSelect.value || 1);
  });

  quickPlayForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = quickPlayInput.value.trim();
    if (!raw) return;
    const ep = currentDetail?.routes?.[currentRouteIdx]?.episodes?.[currentEpIdx];
    if (currentDetail && ep) {
      epBindings[`${currentDetail.id}::${ep.id}`] = raw;
      writeStorage(STORAGE_KEYS.epBindings, epBindings);
    }
    await mountPlayStream(raw);
  });

  openSourcesBtn.addEventListener("click", () => {
    sourceModal.hidden = false;
    document.body.classList.add("theater-modal-open");
  });
  closeSourcesBtn.addEventListener("click", closeSources);
  sourceModal.addEventListener("click", (e) => {
    if (e.target === sourceModal) closeSources();
  });

  addSourceForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(addSourceForm);
    const name = String(fd.get("name") || "").trim();
    const type = String(fd.get("type") || "rest");
    const url = normalizeBaseUrl(fd.get("url"));
    if (!name || !isSafeHttpUrl(url)) {
      sourceFormStatus.textContent = "请输入有效的名称和 HTTPS 接口地址。";
      return;
    }
    const newSource = { id: `src-${Date.now().toString(36)}`, name, type, url };
    customSources = [...customSources, newSource];
    activeSourceId = newSource.id;
    writeStorage(STORAGE_KEYS.sources, customSources);
    writeStorage(STORAGE_KEYS.activeSource, activeSourceId);
    addSourceForm.reset();
    sourceFormStatus.textContent = `已添加并切换到「${name}」`;
    refreshSourceSelector();
  });

  sourceListEl.addEventListener("click", (e) => {
    const useBtn = e.target.closest("[data-use-source]");
    if (useBtn) {
      activeSourceId = useBtn.dataset.useSource;
      writeStorage(STORAGE_KEYS.activeSource, activeSourceId);
      refreshSourceSelector();
      return;
    }
    const delBtn = e.target.closest("[data-del-source]");
    if (delBtn) {
      const targetId = delBtn.dataset.delSource;
      customSources = customSources.filter((s) => s.id !== targetId);
      if (activeSourceId === targetId) activeSourceId = "bangumi";
      writeStorage(STORAGE_KEYS.sources, customSources);
      writeStorage(STORAGE_KEYS.activeSource, activeSourceId);
      refreshSourceSelector();
    }
  });

  // Keyboard shortcuts: `/` focus search, `Esc` close modals
  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      if (!sourceModal.hidden) closeSources();
      else if (!playerModal.hidden) closePlayer();
      else if (!detailModal.hidden) closeDetail();
      return;
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      if (detailModal.hidden && playerModal.hidden && sourceModal.hidden) {
        e.preventDefault();
        mainTabs[0]?.click();
        searchInput.focus();
      }
    }
  };
  window.addEventListener("keydown", onKeyDown);

  // Initial render
  refreshSourceSelector();
  updateLocalCounts();
  renderLocalGrid();
  loadKazumiHistory();

  return () => {
    destroyActiveMedia();
    window.removeEventListener("keydown", onKeyDown);
    document.body.classList.remove("theater-modal-open");
  };
}
