import { MUSIC_LIBRARY } from "../data/music-library.js";

const ANIME_LIST_URL = new URL("../../assets/data/bilibili-follows.json", import.meta.url);
const WATCH_LISTS = { bangumi: "我的追番", drama: "我的追剧", manga: "我的追漫" };
const WATCH_PAGE_SIZE = 24;
const WATCH_COVER_URL = /^https:\/\/[\w.-]+\.(?:hdslb|biliimg)\.com\//;
const LOCAL_MANGA_COVER_PATH = /^\.\/assets\/images\/manga\/[\w-]+\.(?:jpg|png|webp)$/;
const NOTE = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/></svg>`;
const PLAY = `<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;

export function renderAnimeShelf(profileUrl) {
  return `<section class="life-media-card anime-shelf" data-anime-shelf aria-label="哔哩哔哩收藏">
    <div class="life-media-toolbar">
      <div class="life-media-tabs" role="group" aria-label="收藏分类">
        ${Object.entries(WATCH_LISTS).map(([key, label]) => `<button type="button" data-watch-list="${key}"
          aria-pressed="${key === "bangumi"}">${label} <span class="watch-list-count"></span></button>`).join("")}
      </div>
      <a class="life-media-source" href="${profileUrl}" target="_blank" rel="noopener noreferrer">B 站个人空间 ↗</a>
    </div>
    <p class="life-media-empty" data-watch-status role="status">正在读取收藏…</p>
    <ul class="anime-card-grid" data-watch-items tabindex="-1" hidden></ul>
    <nav class="pagination-bar anime-pagination" data-watch-pagination aria-label="动漫列表分页" hidden>
      <button type="button" class="page-btn" data-watch-prev>上一页</button>
      <select class="page-btn anime-page-select" data-watch-page aria-label="跳转到指定页"></select>
      <button type="button" class="page-btn" data-watch-next>下一页</button>
    </nav>
  </section>`;
}

function getWatchLink(item, category) {
  if (category === "manga") {
    if (typeof item.detailUrl === "string" && /^https:\/\/(?:ac\.qq\.com|yenpress\.com)\//.test(item.detailUrl)) {
      return item.detailUrl;
    }
    return Number.isSafeInteger(item.comicId) && item.comicId > 0
      ? `https://manga.bilibili.com/detail/mc${item.comicId}`
      : "";
  }
  return Number.isSafeInteger(item.mediaId) && item.mediaId > 0
    ? `https://www.bilibili.com/bangumi/media/md${item.mediaId}`
    : `https://www.bilibili.com/bangumi/play/ss${item.seasonId}`;
}

function makeWatchCard(item, category) {
  const href = getWatchLink(item, category);
  const entry = document.createElement("li");
  const card = document.createElement(href ? "a" : "article");
  const poster = document.createElement("div");
  const title = document.createElement("h3");
  const info = document.createElement("p");
  if (href) {
    card.href = href;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
  }
  poster.className = "anime-card-poster";
  if (typeof item.cover === "string" && (WATCH_COVER_URL.test(item.cover) || LOCAL_MANGA_COVER_PATH.test(item.cover))) {
    const image = document.createElement("img");
    image.src = item.cover;
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.alt = "";
    image.addEventListener("error", () => image.remove(), { once: true });
    poster.append(image);
  }
  title.textContent = item.title;
  info.textContent = [item.progress, item.latestEpisode].filter(Boolean).join(" · ");
  card.append(poster, title);
  if (info.textContent) card.append(info);
  entry.append(card);
  return entry;
}

export async function mountAnimeShelf(root) {
  const buttons = [...root.querySelectorAll("[data-watch-list]")];
  const status = root.querySelector("[data-watch-status]");
  const cards = root.querySelector("[data-watch-items]");
  const pagination = root.querySelector("[data-watch-pagination]");
  const previous = root.querySelector("[data-watch-prev]");
  const next = root.querySelector("[data-watch-next]");
  const pageSelect = root.querySelector("[data-watch-page]");
  const pageByList = Object.fromEntries(Object.keys(WATCH_LISTS).map((key) => [key, 1]));
  let selected = "bangumi";
  let lists;

  function update() {
    buttons.forEach((button) => {
      const list = lists?.[button.dataset.watchList];
      button.setAttribute("aria-pressed", String(button.dataset.watchList === selected));
      button.querySelector(".watch-list-count").textContent = list?.status === "ready" && Array.isArray(list.items)
        ? list.items.length.toLocaleString("zh-CN")
        : "";
    });
    const list = lists?.[selected];
    const items = Array.isArray(list?.items)
      ? list.items.filter((item) => typeof item?.title === "string" && item.title.trim() &&
          (selected === "manga" || (Number.isSafeInteger(item.seasonId) && item.seasonId > 0)))
      : [];
    const pageCount = Math.ceil(items.length / WATCH_PAGE_SIZE);
    const page = Math.max(1, Math.min(pageByList[selected], pageCount));
    pageByList[selected] = page;
    const offset = (page - 1) * WATCH_PAGE_SIZE;
    cards.replaceChildren(...items.slice(offset, offset + WATCH_PAGE_SIZE).map((item) => makeWatchCard(item, selected)));
    cards.setAttribute("aria-label", `${WATCH_LISTS[selected]}第 ${page} 页`);
    cards.hidden = items.length === 0;
    pagination.hidden = pageCount <= 1;
    if (pageSelect.options.length !== pageCount) {
      pageSelect.replaceChildren(...Array.from({ length: pageCount }, (_, index) => {
        const number = index + 1;
        return new Option(`第 ${number} / ${pageCount} 页`, String(number));
      }));
    }
    pageSelect.value = String(page);
    previous.disabled = page === 1;
    next.disabled = page >= pageCount;
    status.hidden = items.length > 0;
    if (list?.status === "private") status.textContent = `${WATCH_LISTS[selected]}列表暂未公开。`;
    else if (list?.status === "pending" || (lists && selected === "manga" && !list)) {
      status.textContent = `${WATCH_LISTS[selected]}列表等待导入。`;
    } else if (list?.status === "ready") status.textContent = `${WATCH_LISTS[selected]}列表暂无条目。`;
    else status.textContent = lists ? "暂时无法读取 B 站列表。" : "正在读取收藏…";
  }

  buttons.forEach((button) => button.addEventListener("click", () => {
    selected = button.dataset.watchList;
    update();
  }));
  function showPage(page) {
    pageByList[selected] = page;
    update();
    cards.focus({ preventScroll: true });
    root.scrollIntoView({ block: "start", behavior: "instant" });
  }

  previous.addEventListener("click", () => showPage(pageByList[selected] - 1));
  next.addEventListener("click", () => showPage(pageByList[selected] + 1));
  pageSelect.addEventListener("change", () => showPage(Number(pageSelect.value)));

  try {
    const response = await fetch(ANIME_LIST_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error("Could not load watch lists");
    lists = await response.json();
  } catch {
    lists = {};
  }
  if (root.isConnected) update();
}

export function renderMusicRoom() {
  return `<section class="life-music-room" data-music-room aria-label="音乐播放台">
    <div class="life-media-card music-console">
      <div class="music-record" aria-hidden="true"><div class="music-record-label">${NOTE}<img data-music-cover alt="" hidden></div></div>
      <div class="music-track-meta">
        <h2 data-track-title>暂无歌曲</h2>
        <p data-track-artist hidden></p>
      </div>
      <div class="life-media-tabs music-play-modes" role="group" aria-label="播放方式" data-music-modes hidden>
        <button type="button" data-music-mode="audio" aria-pressed="false">听音频</button>
        <button type="button" data-music-mode="video" aria-pressed="false">看 MV</button>
      </div>
      <audio data-music-audio controls preload="none" hidden aria-label="音乐播放控制"></audio>
      <div class="music-video" data-music-embed hidden></div>
      <div class="music-progress-preview" data-music-preview aria-hidden="true">
        <span></span><small>0:00</small><small>0:00</small>
      </div>
      <div class="music-transport">
        <button type="button" data-track-step="-1" aria-label="上一首" title="上一首" disabled>⏮</button>
        <button type="button" class="music-play-preview" data-music-play aria-label="播放" disabled>${PLAY}</button>
        <button type="button" data-track-step="1" aria-label="下一首" title="下一首" disabled>⏭</button>
      </div>
      <a class="life-media-source music-source" data-music-source target="_blank" rel="noopener noreferrer" hidden>在哔哩哔哩播放 ↗</a>
      <p class="music-play-status" data-music-error role="status" hidden></p>
    </div>
    <div class="life-media-card music-library">
      <div class="life-media-tabs music-room-tabs" role="group" aria-label="音乐资料">
        <button type="button" data-music-tab="lyrics" aria-controls="life-music-lyrics" aria-pressed="true">歌词</button>
        <button type="button" data-music-tab="playlist" aria-controls="life-music-playlist" aria-pressed="false">歌单</button>
      </div>
      <div class="music-room-pane" id="life-music-lyrics" data-music-pane="lyrics">
        <p class="life-media-empty" data-music-lyrics>添加歌曲后可查看歌词。</p>
        <ol class="music-synced-lyrics" data-music-synced-lyrics hidden></ol>
        <a class="life-media-source music-lyrics-source" data-music-lyrics-source target="_blank" rel="noopener noreferrer" hidden>查看歌词原文 ↗</a>
      </div>
      <div class="music-room-pane" id="life-music-playlist" data-music-pane="playlist" hidden>
        <p class="life-media-empty" data-music-empty>歌单暂为空。</p>
        <ol class="music-song-list" data-music-list></ol>
      </div>
    </div>
  </section>`;
}

function getMusicVideo(track) {
  if (/^BV[\da-z]{10}$/i.test(track.bvid)) {
    const params = new URLSearchParams({ isOutside: "true", bvid: track.bvid, p: "1", autoplay: "1", danmaku: "0" });
    if (Number.isSafeInteger(track.aid)) params.set("aid", String(track.aid));
    if (Number.isSafeInteger(track.cid)) params.set("cid", String(track.cid));
    return {
      label: "哔哩哔哩",
      page: `https://www.bilibili.com/video/${track.bvid}/`,
      embed: `https://player.bilibili.com/player.html?${params}`
    };
  }
  if (/^[\w-]{11}$/.test(track.youtubeId || "")) {
    return {
      label: "YouTube",
      page: `https://www.youtube.com/watch?v=${track.youtubeId}`,
      embed: `https://www.youtube.com/embed/${track.youtubeId}?autoplay=1`
    };
  }
  return null;
}

function getMusicPreview({ appleAlbumId, appleSongId }) {
  if (!Number.isSafeInteger(appleAlbumId) || !Number.isSafeInteger(appleSongId)) return null;
  const path = `cn/album/${appleAlbumId}?i=${appleSongId}`;
  return {
    label: "Apple Music",
    page: `https://music.apple.com/${path}`,
    embed: `https://embed.music.apple.com/${path}`
  };
}

function parseTimedLyrics(lrc) {
  if (!lrc) return [];
  const offset = Number(lrc.match(/\[offset:([+-]?\d+)\]/i)?.[1] || 0) / 1000;
  return lrc.split(/\r?\n/).flatMap((line) => {
    const stamps = [...line.matchAll(/\[(\d+):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    const text = line.replace(/\[\d+:\d{2}(?:[.:]\d{1,3})?\]/g, "").trim();
    const fractionSeconds = (digits) => Number(digits || 0) / 10 ** (digits?.length || 0);
    return text ? stamps.map(([, min, sec, fraction]) => ({
      time: Math.max(0, Number(min) * 60 + Number(sec) + fractionSeconds(fraction) - offset),
      text
    })) : [];
  }).sort((a, b) => a.time - b.time);
}

export function mountMusicRoom(root) {
  const tabs = [...root.querySelectorAll("[data-music-tab]")];
  const panes = [...root.querySelectorAll("[data-music-pane]")];
  const audio = root.querySelector("[data-music-audio]");
  const lyrics = root.querySelector("[data-music-lyrics]");
  const timedLyrics = root.querySelector("[data-music-synced-lyrics]");
  const lyricsSource = root.querySelector("[data-music-lyrics-source]");
  const title = root.querySelector("[data-track-title]");
  const artist = root.querySelector("[data-track-artist]");
  const cover = root.querySelector("[data-music-cover]");
  const error = root.querySelector("[data-music-error]");
  const playPreview = root.querySelector("[data-music-play]");
  const record = root.querySelector(".music-record");
  const embed = root.querySelector("[data-music-embed]");
  const modes = root.querySelector("[data-music-modes]");
  const audioMode = modes.querySelector('[data-music-mode="audio"]');
  const videoMode = modes.querySelector('[data-music-mode="video"]');
  const sourceLink = root.querySelector("[data-music-source]");
  const playlist = root.querySelector("[data-music-list]");
  const tracks = MUSIC_LIBRARY.map((track) => ({
    ...track,
    preview: getMusicPreview(track),
    video: getMusicVideo(track)
  })).filter(({ src, preview, video }) => src || preview || video);

  let current = 0;
  let mode = "audio";
  let lyricLines = [];
  let activeLyric = -1;

  function syncLyrics(force = false) {
    if (timedLyrics.hidden) return;
    const index = lyricLines.findLastIndex(({ time }) => time <= audio.currentTime);
    if (!force && index === activeLyric) return;
    timedLyrics.children[activeLyric]?.removeAttribute("aria-current");
    activeLyric = index;
    const line = timedLyrics.children[index];
    if (line) line.setAttribute("aria-current", "true");
    if (timedLyrics.clientHeight) {
      timedLyrics.scrollTop = line ? line.offsetTop - (timedLyrics.clientHeight - line.offsetHeight) / 2 : 0;
    }
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => {
    const active = tab.dataset.musicTab;
    tabs.forEach((button) => button.setAttribute("aria-pressed", String(button === tab)));
    panes.forEach((pane) => { pane.hidden = pane.dataset.musicPane !== active; });
    if (active === "lyrics") syncLyrics(true);
  }));
  if (!tracks.length) return;
  tabs.find((tab) => tab.dataset.musicTab === "playlist").click();

  function showPlayback(nextMode, start = false) {
    const track = tracks[current];
    mode = nextMode;
    const isVideo = mode === "video";
    const nativeAudio = !isVideo && Boolean(track.src);
    const source = isVideo ? track.video : nativeAudio ? null : track.preview;

    audioMode.setAttribute("aria-pressed", String(!isVideo));
    videoMode.setAttribute("aria-pressed", String(isVideo));
    if (!nativeAudio) audio.pause();
    audio.hidden = !nativeAudio;
    if (!start || embed.firstElementChild?.src !== source?.embed) embed.replaceChildren();
    if (source && start && !embed.firstChild) {
      const player = document.createElement("iframe");
      player.title = track.title + " · " + source.label + (isVideo ? " 播放器" : " 试听");
      player.allow = isVideo ? "autoplay; fullscreen; picture-in-picture" : "autoplay; encrypted-media";
      player.allowFullscreen = isVideo;
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.src = source.embed;
      embed.append(player);
    }
    embed.hidden = !embed.firstChild;
    embed.classList.toggle("is-audio-preview", !isVideo);
    record.hidden = !embed.hidden;
    if (document.activeElement === playPreview && !embed.hidden) embed.firstElementChild.focus();
    playPreview.hidden = !source || !modes.hidden || !embed.hidden;
    playPreview.disabled = playPreview.hidden;
    if (source) {
      sourceLink.href = source.page;
      sourceLink.textContent = "在 " + source.label + " 打开 ↗";
    } else {
      sourceLink.removeAttribute("href");
    }
    sourceLink.hidden = !source;

    timedLyrics.hidden = !nativeAudio || !lyricLines.length;
    lyrics.hidden = !timedLyrics.hidden;
    syncLyrics(true);
    if (nativeAudio && start) {
      const index = current;
      audio.play().catch((failure) => {
        if (failure.name !== "AbortError" && current === index && mode === "audio") error.hidden = false;
      });
    }
  }

  function loadTrack(index, play = false) {
    current = index;
    const track = tracks[current];
    const hasAudio = Boolean(track.src || track.preview);
    embed.replaceChildren();
    if (track.src) audio.src = track.src;
    else if (audio.hasAttribute("src")) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    modes.hidden = !(hasAudio && track.video);
    audioMode.textContent = track.src ? "听音频" : "免费试听";
    title.textContent = track.title;
    artist.textContent = track.artist || "";
    artist.hidden = !track.artist;
    cover.hidden = !track.cover;
    if (track.cover) cover.src = track.cover;
    else cover.removeAttribute("src");

    lyricLines = parseTimedLyrics(track.lrc);
    activeLyric = -1;
    timedLyrics.replaceChildren(...lyricLines.map(({ text }) => {
      const line = document.createElement("li");
      line.textContent = text;
      return line;
    }));
    const hasLyricsLink = /^https:\/\/www\.uta-net\.com\/song\/\d+\/$/.test(track.lyricsUrl || "");
    lyricsSource.hidden = !hasLyricsLink;
    if (hasLyricsLink) lyricsSource.href = track.lyricsUrl;
    else lyricsSource.removeAttribute("href");
    lyrics.textContent = track.lyrics || (hasLyricsLink
      ? "Apple Music 试听暂不支持同步歌词。"
      : "这首歌暂无歌词。");
    lyrics.classList.toggle("life-media-empty", !track.lyrics);
    playlist.querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-current", String(i === current)));
    error.hidden = true;
    showPlayback(hasAudio ? "audio" : "video", play);
  }

  playPreview.addEventListener("click", () => showPlayback(mode, true));
  audioMode.addEventListener("click", () => showPlayback("audio", true));
  videoMode.addEventListener("click", () => showPlayback("video", true));
  error.textContent = "这首歌暂时无法播放。";
  root.querySelector("[data-music-preview]").hidden = true;
  root.querySelector("[data-music-empty]").hidden = true;
  tracks.forEach((track, index) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = [track.title, track.artist].filter(Boolean).join(" · ");
    button.addEventListener("click", () => loadTrack(index, true));
    row.append(button);
    playlist.append(row);
  });
  root.querySelectorAll("[data-track-step]").forEach((button) => {
    button.disabled = tracks.length < 2;
    button.addEventListener("click", () => {
      const next = (current + Number(button.dataset.trackStep) + tracks.length) % tracks.length;
      loadTrack(next, !audio.paused || !embed.hidden);
    });
  });
  audio.addEventListener("error", () => { if (audio.hasAttribute("src")) error.hidden = false; });
  audio.addEventListener("playing", () => root.classList.add("is-playing"));
  audio.addEventListener("pause", () => root.classList.remove("is-playing"));
  audio.addEventListener("ended", () => root.classList.remove("is-playing"));
  audio.addEventListener("timeupdate", () => syncLyrics());
  audio.addEventListener("seeked", () => syncLyrics());
  loadTrack(0);
  return () => {
    audio.pause();
    embed.replaceChildren();
  };
}
