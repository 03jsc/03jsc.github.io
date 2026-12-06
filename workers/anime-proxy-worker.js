/**
 * Cloudflare Worker Template — Anime & Drama API Proxy for 忆宸手记
 *
 * Compatible with the blog's `#/life/anime` Custom Source ("REST / Worker" protocol):
 *   - POST /api/anime/search              { "keyword": "..." }
 *   - GET  /api/anime/detail/:id
 *   - GET  /api/anime/play_url?anime_id=...&episode_id=...
 *
 * Deployment (Cloudflare Dashboard or Wrangler):
 *   1. Create a new Worker and paste this file.
 *   2. Add Environment Variable `UPSTREAM_MACCMS_API` pointing to your own legal
 *      MacCMS v10 JSON endpoint (e.g. `https://your-media-server.example/api.php/provide/vod/`),
 *      OR customize the handlers below to connect to your own self-hosted media library (Jellyfin/Emby/AList).
 *   3. Copy your Worker URL (e.g. `https://anime-api.yourname.workers.dev`) into the blog's
 *      `#/life/anime` -> `⚙ 播放源` -> `添加并启用该源`.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json; charset=utf-8"
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

function parseVodRoutes(playFromRaw = "", playUrlRaw = "") {
  const fromList = String(playFromRaw || "默认线路").split("$$$");
  const groups = String(playUrlRaw || "").split("$$$");
  return groups
    .map((group, rIdx) => {
      const episodes = group
        .split("#")
        .map((pair, eIdx) => {
          const [name, url] = pair.includes("$") ? pair.split("$") : [`第 ${eIdx + 1} 集`, pair];
          if (!url || !url.trim()) return null;
          return {
            id: `${rIdx}-${eIdx + 1}`,
            sort: eIdx + 1,
            title: String(name || `第 ${eIdx + 1} 集`).trim(),
            play_url: url.trim()
          };
        })
        .filter(Boolean);
      return { name: String(fromList[rIdx] || `线路 ${rIdx + 1}`).trim(), episodes };
    })
    .filter((r) => r.episodes.length > 0);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const upstream = (env.UPSTREAM_MACCMS_API || "").trim();

    if (url.pathname === "/api/health") {
      return jsonResponse({ ok: true, configured: Boolean(upstream) });
    }

    if (!upstream) {
      return jsonResponse(
        {
          ok: false,
          error: "Worker 尚未配置 UPSTREAM_MACCMS_API 环境变量，请在 Cloudflare 后台配置你自己的合法媒体源接口。"
        },
        503
      );
    }

    const sep = upstream.includes("?") ? "&" : "?";

    try {
      // 1. Search
      if (url.pathname === "/api/anime/search" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const keyword = String(body.keyword || body.q || "").trim();
        if (!keyword) return jsonResponse([]);

        const resp = await fetch(`${upstream}${sep}ac=detail&wd=${encodeURIComponent(keyword)}`);
        const data = await resp.json();
        const list = Array.isArray(data?.list) ? data.list : [];
        return jsonResponse(
          list.map((item) => ({
            id: String(item.vod_id),
            title: item.vod_name || "",
            title_original: item.vod_sub || "",
            cover_url: item.vod_pic || "",
            description: String(item.vod_content || item.vod_blurb || "").replace(/<[^>]+>/g, "").trim(),
            release_year: item.vod_year || "",
            bangumi_score: Number(item.vod_douban_score || item.vod_score || 0) || null,
            anime_type: item.type_name || "影视",
            meta_tags: [item.vod_area, item.vod_class].filter(Boolean)
          }))
        );
      }

      // 2. Detail & Episodes
      const detailMatch = url.pathname.match(/^\/api\/anime\/detail\/([^/]+)$/);
      if (detailMatch && request.method === "GET") {
        const vodId = decodeURIComponent(detailMatch[1]);
        const resp = await fetch(`${upstream}${sep}ac=detail&ids=${encodeURIComponent(vodId)}`);
        const data = await resp.json();
        const item = Array.isArray(data?.list) ? data.list[0] : null;
        if (!item) return jsonResponse({ ok: false, error: "not_found" }, 404);
        const routes = parseVodRoutes(item.vod_play_from, item.vod_play_url);
        return jsonResponse({
          ok: true,
          anime: {
            id: String(item.vod_id),
            title: item.vod_name || "",
            title_original: item.vod_sub || "",
            cover_url: item.vod_pic || "",
            description: String(item.vod_content || item.vod_blurb || "").replace(/<[^>]+>/g, "").trim()
          },
          routes
        });
      }

      // 3. Play URL (fallback if client requests lazy resolution)
      if (url.pathname === "/api/anime/play_url" && request.method === "GET") {
        const animeId = url.searchParams.get("anime_id") || "";
        const episodeId = url.searchParams.get("episode_id") || "";
        const resp = await fetch(`${upstream}${sep}ac=detail&ids=${encodeURIComponent(animeId)}`);
        const data = await resp.json();
        const item = Array.isArray(data?.list) ? data.list[0] : null;
        if (!item) return jsonResponse({ ok: false, error: "not_found" }, 404);
        const routes = parseVodRoutes(item.vod_play_from, item.vod_play_url);
        for (const r of routes) {
          const found = r.episodes.find((ep) => ep.id === episodeId);
          if (found) return jsonResponse({ ok: true, anime_id: animeId, episode_id: episodeId, play_url: found.play_url });
        }
        return jsonResponse({ ok: false, error: "episode_not_found" }, 404);
      }

      return jsonResponse({ ok: false, error: "route_not_found" }, 404);
    } catch (err) {
      return jsonResponse({ ok: false, error: err?.message || "upstream_error" }, 502);
    }
  }
};
