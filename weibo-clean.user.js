// ==UserScript==
// @name         微博精简布局
// @namespace    https://github.com/872575323/X-Twitter-
// @homepageURL  https://github.com/872575323/X-Twitter-
// @supportURL   https://github.com/872575323/X-Twitter-/issues
// @downloadURL  https://raw.githubusercontent.com/872575323/X-Twitter-/main/weibo-clean.user.js
// @updateURL    https://raw.githubusercontent.com/872575323/X-Twitter-/main/weibo-clean.user.js
// @version      1.0.0
// @description  微博网页版：去掉右侧热搜/推荐栏，顶部菜单变矮，左侧菜单贴到最左边，其余保持原样
// @author       Kiro
// @match        https://weibo.com/*
// @match        https://www.weibo.com/*
// @grant        GM_addStyle
// @run-at       document-start
// @noframes
// ==/UserScript==

// 微博的 class 带哈希（如 _side_1l406_17），这里只匹配固定前缀，版本更新后仍可命中
GM_addStyle(`
  /* ===== 1. 去掉右侧栏（热搜、可能感兴趣的人、页脚等） ===== */
  #app main > div[class*="_side_"] {
    display: none !important;
  }

  /* ===== 2. 顶部菜单：60px → 40px ===== */
  #app > div > [class*="_top_"] > div > div > div,
  #app > div > [class*="_top_"] [class*="_holder_"],
  #app > div > [class*="_top_"] .woo-panel-main {
    height: 40px !important;
    min-height: 40px !important;
  }
  #app > div > [class*="_top_"] .woo-panel-main > div,
  #app > div > [class*="_top_"] .woo-panel-main > div > div,
  #app > div > [class*="_top_"] [class*="_mid_"] a,
  #app > div > [class*="_top_"] [class*="_mid_"] [class*="_item_"] {
    height: 40px !important;
    max-height: 40px !important;
  }
  #app > div > [class*="_top_"] [class*="_logoWrap_"] {
    top: 0 !important;
    height: 40px !important;
    transform: scale(0.8);
    transform-origin: left center;
  }
  #app > div > [class*="_top_"] svg {
    transform: scale(0.85);
  }

  /* 正文页顶部的"返回"吸顶条原来停在 60px，跟着顶部菜单改成 40px */
  #app main div[class*="_main_"][class*="_card_"] {
    top: 40px !important;
  }

  /* ===== 3. 左侧菜单贴最左边，信息流铺满剩余宽度 ===== */
  #app > div > [class*="_content_"] {
    width: auto !important;
    max-width: none !important;
    margin: 0 !important;
    padding-top: 0 !important;
  }
  #app > div > [class*="_content_"] > [class*="_side_"] {
    margin-left: 0 !important;
  }
  #app > div > [class*="_content_"] > [class*="_side_"] > div {
    top: 48px !important;
  }
  #app > div > [class*="_content_"] > div:not([class*="_side_"]) {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    display: flex !important;
    justify-content: center !important;
  }
  /* 信息流铺满左侧菜单右边的全部宽度，右边留 8px 和滚动条隔开 */
  #app main {
    width: 100% !important;
    max-width: none !important;
    margin: 0 8px 0 0 !important;
  }
  #app main > div[class*="_full_"] {
    width: 100% !important;
    max-width: none !important;
    flex: 1 1 auto !important;
  }

  /* 微博作者头像：52px → 36px（微博用内联 style 写的尺寸，需要 !important 覆盖） */
  #app main article header .woo-avatar-main {
    width: 36px !important;
    height: 36px !important;
  }
  /* 头像外层占位保持原来的 62px，让昵称继续和正文左对齐 */
  #app main article header > a:has(.woo-avatar-main) {
    width: 62px !important;
    flex-shrink: 0 !important;
  }
  #app main article header .woo-avatar-icon {
    transform: scale(0.75);
    transform-origin: right bottom;
  }

  /* 信息流变宽后图片和视频跟着放大，这里限制回原版大小（约 540px 宽） */
  #app main article .picture > .woo-box-wrap,
  #app main article [class*="_videoBox_"] {
    max-width: 540px !important;
  }
`);
