/**
 * ============================================================================
 * 忆宸手记 — 哔哩哔哩风格评论区与留言板持久化数据 (comments.js)
 * 本地预览模式下的留言、楼中楼回复与点赞会自动实时写入此文件
 * ============================================================================
 */

export const COMMENTS_DATA = {
  "page:friends": [
    {
      "id": "cmt-welcome-friends-1",
      "author": "忆宸",
      "isOwner": true,
      "avatar": "./assets/images/github-avatar.jpg",
      "website": "https://github.com/03jsc",
      "content": "欢迎来到友人帐留言板！想互换友链的话可以直接在下方留下你的站点名称、网址和一句话简介，也可以随手打个招呼～ ✨",
      "createdAt": "2026-12-05 12:30",
      "likes": 6,
      "replies": [
        {
          "id": "rep-welcome-friends-1",
          "author": "晴空访客",
          "isOwner": false,
          "avatar": "",
          "website": "",
          "replyTo": "忆宸",
          "content": "晴空海岸配色好舒服，开屏旋转光环也很丝滑！前排打卡留念 👍",
          "createdAt": "2026-12-05 12:45",
          "likes": 2
        }
      ]
    }
  ],
  "post:hello-yichen-notes-and-study-journey": [
    {
      "id": "cmt-welcome-hello-1",
      "author": "忆宸",
      "isOwner": true,
      "avatar": "./assets/images/github-avatar.jpg",
      "website": "https://github.com/03jsc",
      "content": "第一篇建站手记纪念！如果对机器学习、粒计算 / FCA 笔记有任何讨论或勘误，欢迎直接在下方评论区交流～",
      "createdAt": "2026-12-05 12:20",
      "likes": 5,
      "replies": []
    }
  ]
};
