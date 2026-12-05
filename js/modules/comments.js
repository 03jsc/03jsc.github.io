/**
 * ============================================================================
 * 忆宸手记 — 哔哩哔哩风格直接留言与互动评论区组件 (js/modules/comments.js)
 * 支持：
 *   - 免登录直接输入昵称与内容发布留言（支持 Ctrl+Enter 快捷发送与常用表情）
 *   - 最热 / 最新 排序切换
 *   - 评论与楼中楼（二级回复）双向点赞、@Ta 回复、展开/收起长楼层
 *   - 本地预览模式直连 /api/comments/* 实时持久化写入 js/data/comments.js
 *   - 纯静态部署模式下无缝回退 localStorage 合并展示，零报错
 * ============================================================================
 */

import { COMMENTS_DATA } from "../data/comments.js";

const VISITOR_PROFILE_KEY = "yk_comment_visitor_profile";
const LIKED_COMMENTS_KEY = "yk_liked_comments_v1";
const LOCAL_FALLBACK_KEY = "yk_static_comments_overlay_v1";

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #49B1F5 0%, #6E8EF7 100%)",
  "linear-gradient(135deg, #FB7299 0%, #F5A97F 100%)",
  "linear-gradient(135deg, #56C596 0%, #379B86 100%)",
  "linear-gradient(135deg, #8B7CF6 0%, #5CA8F8 100%)",
  "linear-gradient(135deg, #F6A05B 0%, #EC7B9B 100%)"
];

const QUICK_EMOJIS = ["😊", "👍", "✨", "🎉", "❤️", "😂", "🔥", "👏", "🤔", "☁️"];

const THUMB_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>`;

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getGradientForName(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function loadVisitorProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(VISITOR_PROFILE_KEY) || "{}");
    return {
      author: String(raw.author || "").trim(),
      website: String(raw.website || "").trim()
    };
  } catch {
    return { author: "", website: "" };
  }
}

function saveVisitorProfile(author, website) {
  try {
    localStorage.setItem(
      VISITOR_PROFILE_KEY,
      JSON.stringify({ author: author.trim(), website: website.trim() })
    );
  } catch {}
}

function loadLikedSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKED_COMMENTS_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveLikedSet(setObj) {
  try {
    localStorage.setItem(LIKED_COMMENTS_KEY, JSON.stringify([...setObj]));
  } catch {}
}

function loadStaticOverlay() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_FALLBACK_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveStaticOverlay(obj) {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(obj));
  } catch {}
}

function nowFormatted() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function normalizeSpaceUrl(raw = "") {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^@[A-Za-z0-9-]+$/.test(s)) {
    return `https://github.com/${s.slice(1)}`;
  }
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

function extractGithubUsername(website = "") {
  const url = normalizeSpaceUrl(website);
  const m = url.match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]+)\/?$/i);
  return m ? m[1] : "";
}

function renderAvatarHtml(author, avatarUrl, sizeClass = "", website = "") {
  const isOwner = author === "忆宸" || author === "03jsc";
  const linkUrl = normalizeSpaceUrl(website);
  const ghUser = extractGithubUsername(linkUrl);
  const src =
    avatarUrl ||
    (isOwner
      ? "./assets/images/github-avatar.jpg"
      : ghUser
        ? `https://github.com/${encodeURIComponent(ghUser)}.png?size=96`
        : "");
  const initial = (author || "访").trim().slice(0, 1).toUpperCase();
  const inner = src
    ? `<div class="bili-avatar ${sizeClass}" style="background:${getGradientForName(author || "访客")};"><img src="${escapeHtml(src)}" alt="${escapeHtml(author)}" loading="lazy" onerror="this.remove()" /></div>`
    : `<div class="bili-avatar ${sizeClass}" style="background:${getGradientForName(author || "访客")};">${escapeHtml(initial)}</div>`;

  if (linkUrl) {
    return `<a href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener noreferrer" class="bili-avatar-link" title="访问 ${escapeHtml(author)} 的主页空间">${inner}</a>`;
  }
  return inner;
}

const FRIEND_ISSUE_BASE =
  "https://github.com/03jsc/03jsc.github.io/issues/new";

export function parseFriendApplication(content = "", author = "", website = "") {
  const text = String(content || "").trim();
  const pickLine = (labels) => {
    for (const lb of labels) {
      const m = text.match(
        new RegExp(`(?:^|\\n)\\s*(?:[-*]\\s*)?${lb}(?:（[^）]*）)?\\s*[：:]\\s*([^\\n]+)`, "i")
      );
      if (m && m[1].trim()) return m[1].trim();
    }
    return "";
  };

  let siteUrl = pickLine(["站点网址", "博客地址", "网址", "地址", "链接", "url"]);
  if (!siteUrl) {
    const urlMatch = text.match(/https?:\/\/[^\s"'<>）)]+/i);
    if (urlMatch) siteUrl = urlMatch[0];
  }
  if (!siteUrl && website) {
    siteUrl = normalizeSpaceUrl(website);
  }
  siteUrl = normalizeSpaceUrl(siteUrl);

  if (!siteUrl || !/^https?:\/\/.+\..+/i.test(siteUrl)) {
    return null;
  }

  const siteName =
    pickLine(["站点名称", "博客名称", "网站名称", "名称", "name"]) ||
    (author && author !== "晴空访客" ? author : new URL(siteUrl).hostname);
  const siteDesc =
    pickLine(["一句话简介", "站点简介", "简介", "描述", "desc"]) ||
    "认真记录技术与生活的独立小站。";
  const siteTag = (pickLine(["分类标签", "标签", "tag"]) || "独立博客").replace(/^#/, "");
  const siteAvatar = pickLine(["头像链接", "头像地址", "头像", "avatar"]);
  const applyNote = pickLine(["给忆宸的留言", "补充留言", "申请留言", "留言"]) || text;

  return {
    siteName,
    siteUrl,
    siteDesc,
    siteTag,
    siteAvatar,
    applyNote
  };
}

export function buildPrefilledAutoReviewUrl(parsed) {
  const qs = new URLSearchParams();
  qs.set("template", "friend-link.yml");
  qs.set("title", `[友链申请] ${parsed.siteName}`);
  qs.set("site_name", parsed.siteName);
  qs.set("site_url", parsed.siteUrl);
  qs.set("site_desc", parsed.siteDesc);
  qs.set("site_tag", parsed.siteTag || "独立博客");
  if (parsed.siteAvatar) qs.set("site_avatar", parsed.siteAvatar);
  if (parsed.applyNote) qs.set("apply_note", parsed.applyNote);
  return `${FRIEND_ISSUE_BASE}?${qs.toString()}`;
}

export function getThreadMessageCount(threadId) {
  const list = Array.isArray(COMMENTS_DATA[threadId]) ? COMMENTS_DATA[threadId] : [];
  return list.reduce(
    (sum, c) => sum + 1 + (Array.isArray(c.replies) ? c.replies.length : 0),
    0
  );
}

export function mountBiliComments(containerEl, options = {}) {
  if (!containerEl) return;
  const {
    threadId = "page:friends",
    heading = "评论",
    placeholder = "发一条友善的评论见证当下…（支持 Ctrl + Enter 快捷发送）",
    templateLabel = "",
    templateText = "",
    extraHeaderHtml = "",
    noticeHtml = "",
    friendApplyMode = false,
    onLocalApproveFriend = null,
    onCountChange = null,
    isLocalStudio = false,
    showToast = () => {}
  } = options;

  let sortMode = "hot"; // "hot" | "new"
  let activeReplyTarget = null; // { parentId, replyTo }
  let pendingParsedApply = null; // 刚刚发布且成功解析出友链信息的对象
  const expandedThreads = new Set();
  const likedSet = loadLikedSet();

  // 初始化当前线程列表（静态模式下自动合并访客本机 localStorage 留言）
  function getThreadList() {
    if (!Array.isArray(COMMENTS_DATA[threadId])) {
      COMMENTS_DATA[threadId] = [];
    }
    if (!isLocalStudio) {
      const overlay = loadStaticOverlay();
      const extra = Array.isArray(overlay[threadId]) ? overlay[threadId] : [];
      const existingIds = new Set(COMMENTS_DATA[threadId].map((c) => c.id));
      extra.forEach((item) => {
        if (!existingIds.has(item.id)) {
          COMMENTS_DATA[threadId].unshift(item);
        }
      });
    }
    return COMMENTS_DATA[threadId];
  }

  function countAllMessages(list) {
    return list.reduce((sum, c) => sum + 1 + (Array.isArray(c.replies) ? c.replies.length : 0), 0);
  }

  function getSortedList(list) {
    const copy = [...list];
    if (sortMode === "hot") {
      copy.sort((a, b) => {
        const scoreDiff = (b.likes || 0) - (a.likes || 0);
        if (scoreDiff !== 0) return scoreDiff;
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      });
    } else {
      copy.sort((a, b) =>
        String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      );
    }
    return copy;
  }

  function render() {
    const profile = loadVisitorProfile();
    const list = getThreadList();
    const sorted = getSortedList(list);
    const totalCount = countAllMessages(list);
    if (typeof onCountChange === "function") {
      onCountChange(totalCount);
    }
    const previewAuthor = profile.author || "晴空访客";

    containerEl.innerHTML = `
      <div class="bili-comments-box">
        <!-- 顶部：评论数 + 最热/最新切换 + 可选扩展操作 -->
        <div class="bili-header">
          <div class="bili-title-group">
            <h3 class="bili-title">${escapeHtml(heading)}</h3>
            <span class="bili-total-count">${totalCount}</span>
          </div>
          <div class="bili-sort-tabs" role="tablist" aria-label="评论排序方式">
            <button type="button" class="bili-sort-btn ${sortMode === "hot" ? "is-active" : ""}" data-bili-sort="hot">最热</button>
            <span class="bili-sort-sep" aria-hidden="true">|</span>
            <button type="button" class="bili-sort-btn ${sortMode === "new" ? "is-active" : ""}" data-bili-sort="new">最新</button>
          </div>
          ${extraHeaderHtml ? `<div class="bili-header-extra">${extraHeaderHtml}</div>` : ""}
        </div>

        ${noticeHtml ? `<div class="bili-notice-tip">${noticeHtml}</div>` : ""}

        <!-- 顶部直接输入栏（免登录，支持昵称记忆与表情快捷插入） -->
        <div class="bili-composer">
          <div class="bili-composer-avatar-col" id="bili-composer-avatar-slot">
            ${renderAvatarHtml(previewAuthor, "", "is-md")}
          </div>
          <div class="bili-composer-main">
            <div class="bili-composer-meta">
              <input
                type="text"
                class="bili-meta-input"
                id="bili-author-input"
                value="${escapeHtml(profile.author)}"
                placeholder="你的昵称（留空为晴空访客）"
                maxlength="32"
              />
              <input
                type="text"
                class="bili-meta-input"
                id="bili-website-input"
                value="${escapeHtml(profile.website)}"
                placeholder="GitHub @用户名 / 空间链接（选填，点头像可直达）"
                maxlength="200"
              />
            </div>
            <div class="bili-input-row">
              <textarea
                class="bili-textarea"
                id="bili-main-textarea"
                rows="3"
                maxlength="1200"
                placeholder="${escapeHtml(placeholder)}"
              ></textarea>
              <button type="button" class="bili-submit-btn" id="bili-main-submit">发布</button>
            </div>
            <div class="bili-composer-footer">
              <div class="bili-emoji-bar" aria-label="快捷表情">
                ${QUICK_EMOJIS.map(
                  (em) =>
                    `<button type="button" class="bili-emoji-btn" data-insert-emoji="${em}" title="插入表情 ${em}">${em}</button>`
                ).join("")}
                ${
                  templateText
                    ? `<button type="button" class="tag-chip local-action-chip" id="bili-fill-template-btn" style="margin-left:6px; font-size:0.78rem; padding:3px 10px;">${escapeHtml(templateLabel || "📋 填入申请模板")}</button>`
                    : ""
                }
              </div>
              <span class="bili-mode-hint">
                ${isLocalStudio ? "● 本地已持久化至 comments.js" : "支持直接留言 · 点赞与楼中楼回复"}
              </span>
            </div>
          </div>
        </div>

        ${
          friendApplyMode && pendingParsedApply
            ? `<div class="bili-auto-apply-banner" id="bili-auto-apply-banner">
                <div class="bili-auto-apply-info">
                  <strong>✨ 已从你的留言自动识别友链信息：</strong>
                  <span>「${escapeHtml(pendingParsedApply.siteName)}」(${escapeHtml(pendingParsedApply.siteUrl)})</span>
                </div>
                <div class="bili-auto-apply-actions">
                  <a
                    href="${escapeHtml(buildPrefilledAutoReviewUrl(pendingParsedApply))}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="profile-btn-primary"
                    style="width:auto; padding:6px 14px; font-size:0.82rem;"
                  >
                    🚀 一键发起自动审核（已填好全部表单）↗
                  </a>
                  ${
                    isLocalStudio && typeof onLocalApproveFriend === "function"
                      ? `<button type="button" class="tag-chip local-action-chip" id="bili-banner-local-approve">✅ 本机直接收录为友站</button>`
                      : ""
                  }
                  <button type="button" class="tag-chip" id="bili-banner-dismiss">收起</button>
                </div>
              </div>`
            : ""
        }

        <!-- 评论与楼中楼列表 -->
        <div class="bili-list">
          ${
            sorted.length === 0
              ? `<div class="bili-empty">还没有人留言呢，来做第一个发评论的伙伴吧～ ☁️</div>`
              : sorted.map((item) => renderTopComment(item)).join("")
          }
        </div>
      </div>
    `;

    bindEvents();
  }

  function renderTopComment(c) {
    const isLiked = likedSet.has(c.id);
    const replies = Array.isArray(c.replies) ? c.replies : [];
    const isExpanded = expandedThreads.has(c.id);
    const visibleReplies = isExpanded ? replies : replies.slice(0, 3);
    const hiddenCount = Math.max(0, replies.length - visibleReplies.length);
    const isReplyingHere = activeReplyTarget && activeReplyTarget.parentId === c.id;

    return `
      <article class="bili-item" data-comment-id="${escapeHtml(c.id)}">
        ${renderAvatarHtml(c.author, c.avatar, "is-md", c.website)}
        <div class="bili-item-body">
          <div class="bili-author-line">
            ${
              c.website
                ? `<a href="${escapeHtml(c.website)}" target="_blank" rel="noopener noreferrer" class="bili-author-name ${c.isOwner ? "is-owner" : ""}">${escapeHtml(c.author)}</a>`
                : `<span class="bili-author-name ${c.isOwner ? "is-owner" : ""}">${escapeHtml(c.author)}</span>`
            }
            ${c.isOwner ? `<span class="bili-up-badge">UP</span>` : ""}
          </div>
          <p class="bili-content">${escapeHtml(c.content).replace(/\n/g, "<br />")}</p>
          ${
            friendApplyMode && !c.isOwner
              ? (() => {
                  const parsed = parseFriendApplication(c.content, c.author, c.website);
                  if (!parsed) return "";
                  const reviewUrl = buildPrefilledAutoReviewUrl(parsed);
                  return `
                    <div class="bili-parsed-friend-bar">
                      <span>🔗 识别到友站：<strong>${escapeHtml(parsed.siteName)}</strong></span>
                      <a href="${escapeHtml(reviewUrl)}" target="_blank" rel="noopener noreferrer" class="bili-parsed-link">
                        🚀 一键发起自动审核 ↗
                      </a>
                      ${
                        isLocalStudio && typeof onLocalApproveFriend === "function"
                          ? `<button type="button" class="bili-parsed-approve-btn" data-approve-friend-comment="${escapeHtml(c.id)}">✅ 收录为友站卡片</button>`
                          : ""
                      }
                    </div>
                  `;
                })()
              : ""
          }
          <div class="bili-actions">
            <span class="bili-time">${escapeHtml(c.createdAt)}</span>
            <button
              type="button"
              class="bili-act-btn ${isLiked ? "is-liked" : ""}"
              data-bili-like="${escapeHtml(c.id)}"
              aria-pressed="${isLiked}"
            >
              ${THUMB_ICON}
              <span>${c.likes > 0 ? c.likes : "点赞"}</span>
            </button>
            <button
              type="button"
              class="bili-act-btn"
              data-bili-reply-parent="${escapeHtml(c.id)}"
              data-bili-reply-to="${escapeHtml(c.author)}"
            >
              回复
            </button>
            ${
              isLocalStudio
                ? `<button type="button" class="bili-act-btn is-danger" data-bili-delete="${escapeHtml(c.id)}">删除</button>`
                : ""
            }
          </div>

          <!-- 二级楼中楼回复 -->
          ${
            replies.length > 0
              ? `<div class="bili-sub-list">
                  ${visibleReplies.map((r) => renderSubReply(c.id, r)).join("")}
                  ${
                    hiddenCount > 0
                      ? `<button type="button" class="bili-expand-btn" data-bili-expand="${escapeHtml(c.id)}">共 ${replies.length} 条回复，点击查看其余 ${hiddenCount} 条 ▾</button>`
                      : ""
                  }
                </div>`
              : ""
          }

          <!-- 内联回复输入框（仅在当前评论点击「回复」时展开） -->
          ${
            isReplyingHere
              ? `<div class="bili-reply-composer">
                  <textarea
                    class="bili-textarea is-compact"
                    id="bili-reply-textarea"
                    rows="2"
                    maxlength="800"
                    placeholder="回复 @${escapeHtml(activeReplyTarget.replyTo)} ："
                  ></textarea>
                  <div class="bili-reply-btns">
                    <button type="button" class="tag-chip" id="bili-reply-cancel">取消</button>
                    <button type="button" class="bili-submit-btn is-sm" id="bili-reply-submit">发布回复</button>
                  </div>
                </div>`
              : ""
          }
        </div>
      </article>
    `;
  }

  function renderSubReply(parentId, r) {
    const isLiked = likedSet.has(r.id);
    return `
      <div class="bili-sub-item" data-comment-id="${escapeHtml(r.id)}">
        ${renderAvatarHtml(r.author, r.avatar, "is-sm", r.website)}
        <div class="bili-sub-body">
          <div class="bili-sub-text">
            ${
              r.website
                ? `<a href="${escapeHtml(r.website)}" target="_blank" rel="noopener noreferrer" class="bili-author-name ${r.isOwner ? "is-owner" : ""}">${escapeHtml(r.author)}</a>`
                : `<span class="bili-author-name ${r.isOwner ? "is-owner" : ""}">${escapeHtml(r.author)}</span>`
            }
            ${r.isOwner ? `<span class="bili-up-badge">UP</span>` : ""}
            ${
              r.replyTo
                ? `<span class="bili-reply-at">回复 <span class="bili-at-name">@${escapeHtml(r.replyTo)}</span> :</span>`
                : `<span class="bili-reply-at">:</span>`
            }
            <span class="bili-sub-content">${escapeHtml(r.content).replace(/\n/g, "<br />")}</span>
          </div>
          <div class="bili-actions is-sub">
            <span class="bili-time">${escapeHtml(r.createdAt)}</span>
            <button
              type="button"
              class="bili-act-btn ${isLiked ? "is-liked" : ""}"
              data-bili-like="${escapeHtml(r.id)}"
              aria-pressed="${isLiked}"
            >
              ${THUMB_ICON}
              <span>${r.likes > 0 ? r.likes : "点赞"}</span>
            </button>
            <button
              type="button"
              class="bili-act-btn"
              data-bili-reply-parent="${escapeHtml(parentId)}"
              data-bili-reply-to="${escapeHtml(r.author)}"
            >
              回复
            </button>
            ${
              isLocalStudio
                ? `<button type="button" class="bili-act-btn is-danger" data-bili-delete="${escapeHtml(r.id)}">删除</button>`
                : ""
            }
          </div>
        </div>
      </div>
    `;
  }

  async function submitComment({ content, parentId = "", replyTo = "" }) {
    const cleanContent = content.trim();
    if (!cleanContent) {
      showToast("先写点什么再发布吧～");
      return false;
    }

    const authorInput = containerEl.querySelector("#bili-author-input");
    const websiteInput = containerEl.querySelector("#bili-website-input");
    const author = (authorInput?.value || "").trim() || "晴空访客";
    const website = normalizeSpaceUrl(websiteInput?.value || "");
    saveVisitorProfile(authorInput?.value || "", websiteInput?.value || "");

    const list = getThreadList();

    if (isLocalStudio) {
      try {
        const resp = await fetch("/api/comments/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            threadId,
            author,
            website,
            content: cleanContent,
            parentId,
            replyTo
          })
        });
        const out = await resp.json();
        if (!out?.ok || !out.item) {
          showToast(out?.error || "留言发布失败");
          return false;
        }
        if (parentId) {
          const parent = list.find((c) => c.id === parentId);
          if (parent) {
            parent.replies = Array.isArray(parent.replies) ? parent.replies : [];
            parent.replies.push(out.item);
            expandedThreads.add(parentId);
          }
        } else {
          list.unshift(out.item);
          sortMode = "new";
          if (friendApplyMode) {
            pendingParsedApply = parseFriendApplication(cleanContent, author, website);
          }
        }
        activeReplyTarget = null;
        showToast(
          !parentId && friendApplyMode && pendingParsedApply
            ? "✨ 留言已发布并自动识别友链信息！点击下方按钮即可一键发起自动审核"
            : parentId
              ? "✨ 回复已发布并同步写入 comments.js！"
              : "✨ 留言已发布并同步写入 comments.js！"
        );
        render();
        return true;
      } catch {
        showToast("本地服务连接异常，请稍后重试");
        return false;
      }
    }

    // 纯静态环境回退（无后端时即时展示并保存在本机浏览器）
    const isOwner = author === "忆宸" || author === "03jsc";
    const stamp = `${Date.now()}`;
    if (parentId) {
      const parent = list.find((c) => c.id === parentId);
      if (parent) {
        parent.replies = Array.isArray(parent.replies) ? parent.replies : [];
        parent.replies.push({
          id: `rep-local-${stamp}`,
          author,
          isOwner,
          avatar: isOwner ? "./assets/images/github-avatar.jpg" : "",
          website,
          replyTo: replyTo || parent.author,
          content: cleanContent,
          createdAt: nowFormatted(),
          likes: 0
        });
        expandedThreads.add(parentId);
      }
    } else {
      const newObj = {
        id: `cmt-local-${stamp}`,
        author,
        isOwner,
        avatar: isOwner ? "./assets/images/github-avatar.jpg" : "",
        website,
        content: cleanContent,
        createdAt: nowFormatted(),
        likes: 0,
        replies: []
      };
      list.unshift(newObj);
      const overlay = loadStaticOverlay();
      overlay[threadId] = Array.isArray(overlay[threadId]) ? overlay[threadId] : [];
      overlay[threadId].unshift(newObj);
      saveStaticOverlay(overlay);
      sortMode = "new";
      if (friendApplyMode) {
        pendingParsedApply = parseFriendApplication(cleanContent, author, website);
      }
    }
    activeReplyTarget = null;
    showToast(
      !parentId && friendApplyMode && pendingParsedApply
        ? "✨ 留言已发布并自动识别友链信息！点击下方按钮即可一键发起自动审核"
        : parentId
          ? "✨ 回复已发布！"
          : "✨ 留言已发布！"
    );
    render();
    return true;
  }

  async function toggleLike(commentId) {
    const list = getThreadList();
    let targetObj = null;
    for (const c of list) {
      if (c.id === commentId) {
        targetObj = c;
        break;
      }
      const sub = (c.replies || []).find((r) => r.id === commentId);
      if (sub) {
        targetObj = sub;
        break;
      }
    }
    if (!targetObj) return;

    const alreadyLiked = likedSet.has(commentId);
    const delta = alreadyLiked ? -1 : 1;
    if (alreadyLiked) {
      likedSet.delete(commentId);
    } else {
      likedSet.add(commentId);
    }
    saveLikedSet(likedSet);
    targetObj.likes = Math.max(0, (targetObj.likes || 0) + delta);
    render();

    if (isLocalStudio) {
      try {
        await fetch("/api/comments/like", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ threadId, commentId, delta })
        });
      } catch {}
    }
  }

  async function deleteComment(commentId) {
    if (!window.confirm("确定要删除这条评论吗？")) return;
    const list = getThreadList();
    if (isLocalStudio) {
      try {
        const resp = await fetch("/api/comments/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ threadId, commentId })
        });
        const out = await resp.json();
        if (!out?.ok) {
          showToast(out?.error || "删除失败");
          return;
        }
      } catch {
        showToast("删除失败，请检查本地预览服务");
        return;
      }
    }
    const topIdx = list.findIndex((c) => c.id === commentId);
    if (topIdx >= 0) {
      list.splice(topIdx, 1);
    } else {
      for (const c of list) {
        if (Array.isArray(c.replies)) {
          const rIdx = c.replies.findIndex((r) => r.id === commentId);
          if (rIdx >= 0) {
            c.replies.splice(rIdx, 1);
            break;
          }
        }
      }
    }
    pendingParsedApply = null;
    showToast("已删除该条评论");
    render();
  }

  function bindEvents() {
    // 友链自动识别横幅与本机一键收录按钮
    containerEl.querySelector("#bili-banner-dismiss")?.addEventListener("click", () => {
      pendingParsedApply = null;
      render();
    });
    containerEl.querySelector("#bili-banner-local-approve")?.addEventListener("click", () => {
      if (pendingParsedApply && typeof onLocalApproveFriend === "function") {
        onLocalApproveFriend(pendingParsedApply);
        pendingParsedApply = null;
      }
    });
    containerEl.querySelectorAll("[data-approve-friend-comment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.approveFriendComment;
        const target = getThreadList().find((c) => c.id === cid);
        if (!target || typeof onLocalApproveFriend !== "function") return;
        const parsed = parseFriendApplication(target.content, target.author, target.website);
        if (parsed) onLocalApproveFriend(parsed);
      });
    });

    // 排序切换
    containerEl.querySelectorAll("[data-bili-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sortMode = btn.dataset.biliSort;
        render();
      });
    });

    // 实时同步左侧头像预览
    const authorInput = containerEl.querySelector("#bili-author-input");
    const avatarSlot = containerEl.querySelector("#bili-composer-avatar-slot");
    authorInput?.addEventListener("input", () => {
      if (avatarSlot) {
        avatarSlot.innerHTML = renderAvatarHtml(
          authorInput.value.trim() || "晴空访客",
          "",
          "is-md"
        );
      }
    });

    // 表情快捷插入与友链申请模板一键填充
    const mainTextarea = containerEl.querySelector("#bili-main-textarea");
    containerEl.querySelector("#bili-fill-template-btn")?.addEventListener("click", () => {
      if (!mainTextarea || !templateText) return;
      mainTextarea.value = mainTextarea.value.trim()
        ? `${mainTextarea.value.trim()}\n\n${templateText}`
        : templateText;
      mainTextarea.focus();
      showToast("✨ 已填入友链申请四要素模板，补全信息即可发布！");
    });
    containerEl.querySelectorAll("[data-insert-emoji]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!mainTextarea) return;
        const em = btn.dataset.insertEmoji;
        const start = mainTextarea.selectionStart ?? mainTextarea.value.length;
        const end = mainTextarea.selectionEnd ?? start;
        mainTextarea.value =
          mainTextarea.value.slice(0, start) + em + mainTextarea.value.slice(end);
        mainTextarea.focus();
        mainTextarea.selectionStart = mainTextarea.selectionEnd = start + em.length;
      });
    });

    // 主评论框提交与 Ctrl+Enter
    containerEl.querySelector("#bili-main-submit")?.addEventListener("click", () => {
      submitComment({ content: mainTextarea?.value || "" });
    });
    mainTextarea?.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        submitComment({ content: mainTextarea.value });
      }
    });

    // 点赞
    containerEl.querySelectorAll("[data-bili-like]").forEach((btn) => {
      btn.addEventListener("click", () => toggleLike(btn.dataset.biliLike));
    });

    // 打开楼中楼回复框
    containerEl.querySelectorAll("[data-bili-reply-parent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeReplyTarget = {
          parentId: btn.dataset.biliReplyParent,
          replyTo: btn.dataset.biliReplyTo || ""
        };
        render();
        setTimeout(() => {
          containerEl.querySelector("#bili-reply-textarea")?.focus();
        }, 30);
      });
    });

    // 提交或取消楼中楼回复
    const replyTextarea = containerEl.querySelector("#bili-reply-textarea");
    containerEl.querySelector("#bili-reply-submit")?.addEventListener("click", () => {
      if (!activeReplyTarget) return;
      submitComment({
        content: replyTextarea?.value || "",
        parentId: activeReplyTarget.parentId,
        replyTo: activeReplyTarget.replyTo
      });
    });
    replyTextarea?.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && activeReplyTarget) {
        e.preventDefault();
        submitComment({
          content: replyTextarea.value,
          parentId: activeReplyTarget.parentId,
          replyTo: activeReplyTarget.replyTo
        });
      }
    });
    containerEl.querySelector("#bili-reply-cancel")?.addEventListener("click", () => {
      activeReplyTarget = null;
      render();
    });

    // 展开更多楼中楼
    containerEl.querySelectorAll("[data-bili-expand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        expandedThreads.add(btn.dataset.biliExpand);
        render();
      });
    });

    // 删除评论（本地站主模式）
    containerEl.querySelectorAll("[data-bili-delete]").forEach((btn) => {
      btn.addEventListener("click", () => deleteComment(btn.dataset.biliDelete));
    });
  }

  render();
}
