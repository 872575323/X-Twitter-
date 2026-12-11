// ==UserScript==
// @name         微博精简布局
// @namespace    https://github.com/872575323/X-Twitter-
// @homepageURL  https://github.com/872575323/X-Twitter-
// @supportURL   https://github.com/872575323/X-Twitter-/issues
// @downloadURL  https://raw.githubusercontent.com/872575323/X-Twitter-/main/weibo-clean.user.js
// @updateURL    https://raw.githubusercontent.com/872575323/X-Twitter-/main/weibo-clean.user.js
// @version      1.1.0
// @description  微博网页版：去掉右侧热搜/推荐栏，顶部菜单变矮，左侧菜单贴到最左边，信息流和图片宽度可在设置里调
// @author       Kiro
// @match        https://weibo.com/*
// @match        https://www.weibo.com/*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-start
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  // ==================== 配置项（设置面板里改，自动保存） ====================
  const CONFIG = {
    hideSide: GM_getValue('hideSide', true),       // 去掉右侧热搜/推荐栏
    shortTop: GM_getValue('shortTop', true),       // 顶部菜单 60px → 40px
    smallAvatar: GM_getValue('smallAvatar', true), // 作者头像 52px → 36px
    feedWidth: GM_getValue('feedWidth', 900),      // 信息流最大宽度，右边多出来的留白
    mediaWidth: GM_getValue('mediaWidth', 540),    // 图片和视频最大宽度，540 是微博原版大小
  };

  // document-start 时还没有 head，先挂到 html 上
  function createStyle(id) {
    const el = document.createElement('style');
    el.id = id;
    (document.head || document.documentElement).appendChild(el);
    return el;
  }

  const styles = {
    side: createStyle('wb-side-style'),
    top: createStyle('wb-top-style'),
    avatar: createStyle('wb-avatar-style'),
  };

  // 微博的 class 带哈希（如 _side_1l406_17），这里只匹配固定前缀，版本更新后仍可命中
  // ===== 1. 去掉右侧栏（热搜、可能感兴趣的人、页脚等） =====
  function updateSide() {
    styles.side.textContent = CONFIG.hideSide ? `
      #app main > div[class*="_side_"] {
        display: none !important;
      }
    ` : '';
  }

  // ===== 2. 顶部菜单：60px → 40px =====
  function updateTop() {
    styles.top.textContent = CONFIG.shortTop ? TOP_CSS : '';
  }

  const TOP_CSS = `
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
  #app > div > [class*="_content_"] > [class*="_side_"] > div {
    top: 48px !important;
  }
  `;

  // ===== 4. 作者头像：52px → 36px（微博用内联 style 写的尺寸，需要 !important 覆盖） =====
  function updateAvatar() {
    styles.avatar.textContent = CONFIG.smallAvatar ? `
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
    ` : '';
  }

  // 宽度类设置走 CSS 变量，拖滑块时不用重写样式
  function updateWidths() {
    const root = document.documentElement.style;
    root.setProperty('--wb-feed-w', CONFIG.feedWidth + 'px');
    root.setProperty('--wb-media-w', CONFIG.mediaWidth + 'px');
  }

  // ===== 3. 左侧菜单贴最左边，信息流靠左、按设置封顶，右边留白 =====
  GM_addStyle(`
  #app > div > [class*="_content_"] {
    width: auto !important;
    max-width: none !important;
    margin: 0 !important;
    padding-top: 0 !important;
  }
  #app > div > [class*="_content_"] > [class*="_side_"] {
    margin-left: 0 !important;
  }
  #app > div > [class*="_content_"] > div:not([class*="_side_"]) {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    display: flex !important;
    justify-content: flex-start !important;
  }
  #app main {
    width: 100% !important;
    max-width: none !important;
    margin: 0 8px 0 0 !important;
  }
  /* 信息流那一列按「信息流宽度」封顶，多出来的宽度留在右边 */
  #app main > div[class*="_full_"] {
    width: 100% !important;
    max-width: var(--wb-feed-w, 900px) !important;
    flex: 1 1 auto !important;
  }

  /* 信息流变宽后图片和视频跟着放大，这里按「图片和视频宽度」限制 */
  #app main article .picture > .woo-box-wrap,
  #app main article [class*="_videoBox_"] {
    max-width: var(--wb-media-w, 540px) !important;
  }

  /* ===== 设置按钮和面板 ===== */
  #wb-settings-btn {
    position: fixed;
    right: 20px;
    bottom: 90px;
    z-index: 99998;
    width: 40px;
    height: 40px;
    border: none;
    border-radius: 50%;
    background: #ff8200;
    color: #fff;
    font-size: 20px;
    cursor: pointer;
    box-shadow: 0 2px 10px rgba(255,130,0,0.4);
  }
  #wb-settings-btn:hover { transform: scale(1.08); }
  #wb-panel {
    position: fixed;
    right: 20px;
    bottom: 140px;
    z-index: 99999;
    display: none;
    width: 260px;
    padding: 14px 16px;
    border-radius: 12px;
    background: var(--wb-panel-bg, #fff);
    color: var(--wb-panel-fg, #333);
    border: 1px solid var(--wb-panel-border, #eee);
    box-shadow: 0 4px 20px rgba(0,0,0,0.18);
    font-size: 13px;
  }
  #wb-panel.visible { display: block; }
  #wb-panel h3 { margin: 0 0 8px; font-size: 15px; }
  #wb-panel .wb-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    padding: 6px 0;
  }
  #wb-panel .wb-row input[type="checkbox"] { accent-color: #ff8200; cursor: pointer; }
  #wb-panel .wb-row input[type="range"] { width: 100%; margin-top: 4px; accent-color: #ff8200; }
  #wb-panel .wb-value { color: #999; font-size: 12px; }
  `);

  // ==================== 设置面板 ====================
  function save(key, value) {
    CONFIG[key] = value;
    GM_setValue(key, value);
  }

  function addToggle(panel, label, key, onChange) {
    const row = document.createElement('label');
    row.className = 'wb-row';
    const text = document.createElement('span');
    text.textContent = label;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = CONFIG[key];
    input.addEventListener('change', () => {
      save(key, input.checked);
      onChange();
    });
    row.append(text, input);
    panel.appendChild(row);
  }

  function addRange(panel, label, key, min, max, step, onChange) {
    const row = document.createElement('div');
    row.className = 'wb-row';
    const text = document.createElement('span');
    text.textContent = label;
    const value = document.createElement('span');
    value.className = 'wb-value';
    value.textContent = CONFIG[key] + 'px';
    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = CONFIG[key];
    input.addEventListener('input', () => {
      save(key, Number(input.value));
      value.textContent = CONFIG[key] + 'px';
      onChange();
    });
    row.append(text, value, input);
    panel.appendChild(row);
  }

  // 按页面底色切换面板配色，跟随微博的夜间模式
  function applyPanelTheme() {
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255];
    const dark = (Number(m[0]) + Number(m[1]) + Number(m[2])) / 3 < 100;
    const root = document.documentElement.style;
    root.setProperty('--wb-panel-bg', dark ? '#1f1f1f' : '#fff');
    root.setProperty('--wb-panel-fg', dark ? '#ddd' : '#333');
    root.setProperty('--wb-panel-border', dark ? '#333' : '#eee');
  }

  function createPanel() {
    const panel = document.createElement('div');
    panel.id = 'wb-panel';
    const title = document.createElement('h3');
    title.textContent = '微博精简布局';
    panel.appendChild(title);

    addToggle(panel, '隐藏右侧栏', 'hideSide', updateSide);
    addToggle(panel, '顶部菜单变矮', 'shortTop', updateTop);
    addToggle(panel, '缩小作者头像', 'smallAvatar', updateAvatar);
    addRange(panel, '信息流宽度', 'feedWidth', 600, 1400, 50, updateWidths);
    addRange(panel, '图片和视频宽度', 'mediaWidth', 240, 800, 20, updateWidths);

    const btn = document.createElement('button');
    btn.id = 'wb-settings-btn';
    btn.textContent = '⚙';
    btn.title = '微博精简布局设置';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      applyPanelTheme();
      panel.classList.toggle('visible');
    });

    // 点面板外面关闭
    document.addEventListener('click', (e) => {
      if (panel.classList.contains('visible') && !panel.contains(e.target)) {
        panel.classList.remove('visible');
      }
    });

    document.body.append(panel, btn);
  }

  // ==================== 初始化 ====================
  // 样式在 document-start 就挂上，避免页面先闪一下原版布局
  updateSide();
  updateTop();
  updateAvatar();
  updateWidths();

  if (document.body) {
    createPanel();
  } else {
    document.addEventListener('DOMContentLoaded', createPanel, { once: true });
  }
})();
