// ==UserScript==
// @name         X/Twitter 浏览增强器
// @namespace    https://github.com/872575323/X-Twitter-
// @homepageURL  https://github.com/872575323/X-Twitter-
// @supportURL   https://github.com/872575323/X-Twitter-/issues
// @downloadURL  https://raw.githubusercontent.com/872575323/X-Twitter-/main/x-enhancer.user.js
// @updateURL    https://raw.githubusercontent.com/872575323/X-Twitter-/main/x-enhancer.user.js
// @version      2.5.0
// @description  优化 X/Twitter 浏览体验：可折叠左侧菜单、隐藏右侧广告、双列布局、清爽阅读模式
// @author       Kiro
// @match        https://x.com/*
// @match        https://twitter.com/*
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ==================== 配置项 ====================
  const CONFIG = {
    // 左侧菜单是否默认折叠
    sidebarCollapsed: GM_getValue('sidebarCollapsed', false),
    // 右侧边栏是否隐藏
    rightSidebarHidden: GM_getValue('rightSidebarHidden', true),
    // 是否启用双列布局
    dualColumn: GM_getValue('dualColumn', true),
    // 是否隐藏推广推文
    hidePromotedTweets: GM_getValue('hidePromotedTweets', true),
    // 是否隐藏 Grok 相关元素
    hideGrok: GM_getValue('hideGrok', true),
    // 是否隐藏浮动的发帖按钮
    hideFloatingCompose: GM_getValue('hideFloatingCompose', false),
    // 是否启用紧凑模式（减少间距）
    compactMode: GM_getValue('compactMode', false),
    // 图片和视频相对原来 516px 的百分比，100 为原大
    mediaScale: GM_getValue('mediaScale', 100),
    // 隐藏右栏后每条帖子的宽度（px），双列时每一列都是这个宽度
    feedWidth: GM_getValue('feedWidth', 700),
  };

  // ==================== 样式注入 ====================

  // 基础样式 - 始终生效
  GM_addStyle(`
    /* ===== 控制面板样式 ===== */
    #x-enhancer-panel {
      position: fixed;
      top: 60px;
      right: 20px;
      z-index: 99999;
      background: var(--xe-bg, #15202b);
      border: 1px solid var(--xe-border, #38444d);
      border-radius: 16px;
      padding: 16px;
      min-width: 260px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.4);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: none;
      color: var(--xe-text, #e7e9ea);
    }
    #x-enhancer-panel.visible {
      display: block;
    }
    #x-enhancer-panel h3 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 700;
      color: var(--xe-text, #e7e9ea);
    }
    .xe-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
      color: var(--xe-text, #e7e9ea);
    }
    .xe-option label {
      cursor: pointer;
      flex: 1;
    }
    /* 开关样式 */
    .xe-toggle {
      position: relative;
      width: 40px;
      height: 22px;
      flex-shrink: 0;
      margin-left: 10px;
      cursor: pointer;
    }
    .xe-toggle input {
      opacity: 0;
      width: 0;
      height: 0;
      position: absolute;
    }
    .xe-toggle .slider {
      position: absolute;
      cursor: pointer;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: #536471;
      border-radius: 22px;
      transition: 0.3s;
    }
    .xe-toggle .slider:before {
      position: absolute;
      content: "";
      height: 16px;
      width: 16px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      border-radius: 50%;
      transition: 0.3s;
    }
    .xe-toggle input:checked + .slider {
      background-color: #1d9bf0;
    }
    .xe-toggle input:checked + .slider:before {
      transform: translateX(18px);
    }

    /* ===== 折叠/展开按钮 ===== */
    #xe-sidebar-toggle {
      position: fixed;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      z-index: 99998;
      background: var(--xe-bg, #15202b);
      border: 1px solid var(--xe-border, #38444d);
      border-left: none;
      border-radius: 0 8px 8px 0;
      padding: 8px 4px;
      cursor: pointer;
      color: var(--xe-text, #e7e9ea);
      font-size: 14px;
      line-height: 1;
      transition: all 0.3s ease;
      opacity: 0.6;
    }
    #xe-sidebar-toggle:hover {
      opacity: 1;
      background: #1d9bf0;
    }

    /* ===== 设置按钮（齿轮图标） ===== */
    #xe-settings-btn {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 99998;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #1d9bf0;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 12px rgba(29,155,240,0.4);
      transition: transform 0.3s, box-shadow 0.3s;
      color: white;
      font-size: 20px;
    }
    #xe-settings-btn:hover {
      transform: scale(1.1);
      box-shadow: 0 4px 20px rgba(29,155,240,0.6);
    }

    /* ===== 分隔线 ===== */
    .xe-divider {
      height: 1px;
      background: var(--xe-border, #38444d);
      margin: 8px 0;
    }

    /* ===== 快捷键提示 ===== */
    .xe-shortcuts {
      font-size: 11px;
      color: #8899a6;
      margin-top: 8px;
      line-height: 1.6;
    }
    .xe-shortcuts kbd {
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 4px;
      padding: 1px 5px;
      font-size: 11px;
      font-family: monospace;
    }
    .xe-range {
      flex-wrap: wrap;
    }
    .xe-range input[type="range"] {
      width: 100%;
      margin: 4px 0 0;
      accent-color: #1d9bf0;
    }
    .xe-range-value {
      color: #8899a6;
      font-size: 12px;
      margin-left: 8px;
    }
  `);

  // ==================== 动态样式管理 ====================

  // 创建动态样式元素
  function createStyleElement(id) {
    const style = document.createElement('style');
    style.id = id;
    document.head.appendChild(style);
    return style;
  }

  const dynamicStyles = {
    sidebar: createStyleElement('xe-sidebar-style'),
    rightSidebar: createStyleElement('xe-right-sidebar-style'),
    dualColumn: createStyleElement('xe-dual-column-style'),
    promoted: createStyleElement('xe-promoted-style'),
    grok: createStyleElement('xe-grok-style'),
    floatingCompose: createStyleElement('xe-floating-compose-style'),
    compact: createStyleElement('xe-compact-style'),
    media: createStyleElement('xe-media-style'),
  };

  // ==================== 左侧菜单折叠样式 ====================
  // 新版左栏宽度、文字、发帖按钮都看 --x-sidebar-expanded。
  // 窗口不到 1280px 时 X 自己算出来是 0，只清样式等于没展开，所以两个方向都要强制写。
  function updateSidebarStyle() {
    const expanded = CONFIG.sidebarCollapsed ? '0' : '1';
    const oldCollapsed = CONFIG.sidebarCollapsed ? `
      header[role="banner"] {
        flex-grow: 0 !important;
        flex-shrink: 0 !important;
        width: 88px !important;
        min-width: 88px !important;
        max-width: 88px !important;
      }
      header[role="banner"] > div,
      header[role="banner"] > div > div,
      header[role="banner"] > div > div > div {
        width: 88px !important;
        min-width: 88px !important;
      }
      header[role="banner"] nav[role="navigation"] a > div > div[dir="ltr"],
      header[role="banner"] nav[role="navigation"] button > div > div[dir="ltr"] {
        display: none !important;
      }
      header[role="banner"] nav[role="navigation"] a > div,
      header[role="banner"] nav[role="navigation"] button > div {
        justify-content: center !important;
        padding-left: 12px !important;
        padding-right: 12px !important;
      }
      a[data-testid="SideNav_NewTweet_Button"] {
        width: 50px !important;
        height: 50px !important;
        min-width: 50px !important;
        padding: 0 !important;
        border-radius: 50% !important;
        justify-content: center !important;
      }
      a[data-testid="SideNav_NewTweet_Button"] > div { display: none !important; }
      a[data-testid="SideNav_NewTweet_Button"]::before {
        content: "+";
        color: #fff;
        font-size: 30px;
        line-height: 1;
      }
      button[data-testid="SideNav_AccountSwitcher_Button"] {
        width: 50px !important;
        min-width: 50px !important;
        padding: 0 !important;
        justify-content: center !important;
      }
      button[data-testid="SideNav_AccountSwitcher_Button"] > div:not(:first-child) {
        display: none !important;
      }
    ` : '';
    const collapsedWidth = CONFIG.sidebarCollapsed ? `
      [class*="72px+184px"] {
        width: 72px !important;
        min-width: 72px !important;
        max-width: 72px !important;
      }
    ` : '';
    dynamicStyles.sidebar.textContent = oldCollapsed + collapsedWidth + `
      [class*="72px+184px"] {
        --x-sidebar-expanded: ${expanded} !important;
      }
    `;
    requestAnimationFrame(updateToggleButton);
  }

  // ==================== 右侧边栏隐藏样式 ====================
  function updateRightSidebarStyle() {
    if (CONFIG.rightSidebarHidden) {
      dynamicStyles.rightSidebar.textContent = `
        /* 右侧推荐栏是 main 旁边的 aside */
        aside[class*="outline-focus"],
        div[data-testid="sidebarColumn"] {
          display: none !important;
        }
        [class*="x-main-column-width)_minmax"] {
          grid-template-columns: minmax(0, 1fr) !important;
        }
        div[data-testid="primaryColumn"] {
          max-width: var(--xe-feed-max, none) !important;
          width: 100% !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
        }
        /* 旧版帖子外面还有一层 max-width:600px，不拆掉的话右边会空一截 */
        div[data-testid="primaryColumn"] [style*="max-width: 600px"],
        div[data-testid="primaryColumn"] [style*="max-width:600px"] {
          max-width: 100% !important;
        }
        /* 新版 main 用 mx-auto 居中，左边会空出一大条，改成贴着左栏 */
        [class*="--x-main-column-width:600px"] {
          --x-main-column-width: 100% !important;
          max-width: none !important;
          padding-left: 0 !important;
          padding-inline-start: 0 !important;
        }
        /* 贴着左栏，宽度按设置里的「帖子宽度」封顶 */
        main {
          margin-left: 0 !important;
          margin-right: 0 !important;
          margin-inline: 0 !important;
          max-width: var(--xe-feed-max, none) !important;
          width: 100% !important;
        }
        main [class*="x-timeline-max-width"] {
          max-width: 100% !important;
        }
      `;
    } else {
      dynamicStyles.rightSidebar.textContent = '';
    }
    syncDualModeClass();
  }

  // ==================== 双列布局（JS 方案） ====================
  // X 使用虚拟滚动（position: absolute + translateY），纯 CSS flex/grid 无法生效
  // 方案：用 JS 实时修改每个推文的 position/width/left/translateY 实现双列


  // 给 main 加上双列标记，单列样式靠 :not(.xe-dual-mode) 让开
  function syncDualModeClass() {
    document.querySelectorAll('main, [data-testid="primaryColumn"]').forEach(col => {
      col.classList.toggle('xe-dual-mode', !!CONFIG.dualColumn);
    });
  }

  // 单列：主栏 = 帖子宽度；双列：两列帖子宽度 + 中间 16px 间距
  function updateFeedWidth() {
    const w = Math.min(1200, Math.max(500, Number(CONFIG.feedWidth) || 700));
    const max = CONFIG.dualColumn ? w * 2 + 16 : w;
    document.documentElement.style.setProperty('--xe-feed-max', max + 'px');
    scheduleLayout();
  }

  function updateDualColumnStyle() {
    syncDualModeClass();
    updateFeedWidth();

    if (CONFIG.dualColumn) {
      dynamicStyles.dualColumn.textContent = `
        main.xe-dual-mode [class*="x-timeline-max-width"],
        div[data-testid="primaryColumn"].xe-dual-mode [style*="max-width: 600px"],
        div[data-testid="primaryColumn"].xe-dual-mode [style*="max-width:600px"] {
          max-width: none !important;
          width: 100% !important;
        }
        main ul > li.xe-dual-col,
        div[data-testid="cellInnerDiv"].xe-dual-col {
          box-sizing: border-box !important;
        }
        div[data-testid="cellInnerDiv"].xe-dual-full {
          width: 100% !important;
        }
        main ul > li.xe-dual-col img,
        main ul > li.xe-dual-col video {
          max-width: 100% !important;
        }
      `;
      updateHeaderWidthVar();
      scheduleLayout();
    } else {
      dynamicStyles.dualColumn.textContent = '';
      resetCells();
    }
  }

  function sidebarEl() {
    return document.querySelector('header[role="banner"]') || document.querySelector('[class*="72px+184px"]');
  }

  function updateHeaderWidthVar() {
    const header = sidebarEl();
    const headerWidth = header ? header.offsetWidth : 72;
    document.documentElement.style.setProperty('--xe-header-w', headerWidth + 'px');
  }

  // ==================== 统一 DOM 监听（双列布局 + 推广检测） ====================
  // 思路：X 的虚拟列表会测量每个 cell 的高度来计算 translateY。
  // 把推文 cell 的高度压成 (真实高度 + 间距) / 2，X 自己算出的坐标就和双列瀑布流的平均高度一致，
  // X 渲染的范围始终覆盖视口：滚动不会空白，X 的无限加载也照常触发。
  const ROW_GAP = 8;
  const AD_LABEL = /^(Ad|Promoted|推广|广告|廣告|プロモーション)$/;
  const cellPos = new WeakMap();       // cell -> { col: 0 左 / 1 右 / -1 通栏, y }
  const observedContent = new WeakSet();
  const contentRO = new ResizeObserver(() => scheduleLayout());
  let layoutRAF = 0;

  function scheduleLayout() {
    if (!layoutRAF) layoutRAF = requestAnimationFrame(() => { layoutRAF = 0; runLayout(); });
  }

  // 读取 X 写入的原始 translateY（脚本自己写的值记在 dataset.xeTf，不算）
  function getOrigY(cell) {
    const tf = cell.style.transform;
    if (tf !== cell.dataset.xeTf) {
      const m = tf.match(/translateY\(([-\d.]+)px\)/);
      cell.dataset.xeY = m ? m[1] : '0';
    }
    return parseFloat(cell.dataset.xeY) || 0;
  }

  function timelineCells() {
    const oldCells = document.querySelectorAll('div[data-testid="cellInnerDiv"]');
    if (oldCells.length) return [...oldCells];
    const lists = [...document.querySelectorAll('main ul')].filter(ul => ul.style.position === 'relative');
    const ul = lists[lists.length - 1] || null;
    return ul ? [...ul.children].filter(el => el.tagName === 'LI') : [];
  }

  // 推广：关于此广告的链接，或整段文字就是 Ad/推广
  function markPromoted(cell) {
    const about = cell.querySelector('a[href*="about-this-ad"], a[href*="whythisad"]');
    const labeled = [...cell.querySelectorAll('span')].some(s => AD_LABEL.test(s.textContent.trim()));
    cell.classList.toggle('xe-promoted', !!about || labeled);
  }

  function setStyle(el, prop, value) {
    if (el.style[prop] !== value) el.style[prop] = value;
  }

  // 恢复单个 cell 的原始样式，X 会重新测量高度并修正位置
  function restoreCell(cell) {
    if (!cell.classList.contains('xe-dual-col') && !cell.classList.contains('xe-dual-full')) return;
    cell.classList.remove('xe-dual-col', 'xe-dual-full');
    cell.style.height = '';
    if (cell.dataset.testid === 'cellInnerDiv') {
      cell.style.left = '';
      cell.style.width = '';
    } else {
      cell.style.left = '0px';
      cell.style.width = '100%';
    }
    if (cell.style.transform === cell.dataset.xeTf) cell.style.transform = `translateY(${cell.dataset.xeY || 0}px)`;
    delete cell.dataset.xeTf;
    cellPos.delete(cell);
  }

  function resetCells() {
    timelineCells().forEach(restoreCell);
  }

  function place(it, col, y) {
    const { cell, h, half } = it;
    cellPos.set(cell, { col, y });
    setStyle(cell, 'height', (half ? (h + ROW_GAP) / 2 : h + ROW_GAP) + 'px');
    setStyle(cell, 'width', half && col !== -1 ? 'calc(50% - 8px)' : '100%');
    setStyle(cell, 'left', col === 1 ? 'calc(50% + 8px)' : '0px');
    const tf = `translateY(${Math.round(y)}px)`;
    if (cell.style.transform !== tf) {
      cell.dataset.xeTf = tf;
      cell.style.transform = tf;
    }
  }

  function runLayout() {
    applyMediaBoxes();
    const cells = timelineCells();
    cells.forEach(markPromoted);
    if (!CONFIG.dualColumn || cells.length === 0) return;
    syncDualModeClass();

    const header = sidebarEl();
    const available = document.documentElement.clientWidth - (header ? header.offsetWidth : 72) - 32;
    if (available < 700) { resetCells(); return; } // 窗口太窄，回退单列

    // 收集参与布局的 cell：推文占半列，其他可见内容（如"推荐关注"标题）通栏，过矮的哨兵保持 X 原位
    const items = [];
    cells.forEach(cell => {
      const content = cell.firstElementChild;
      const half = !!cell.querySelector('article');
      if (content) {
        // 先套上宽度 class 再测高度，避免按全宽测量
        cell.classList.toggle('xe-dual-col', half);
        cell.classList.toggle('xe-dual-full', !half);
      }
      const h = content ? content.offsetHeight : 0;
      if (h < 20) { restoreCell(cell); return; }
      if (!observedContent.has(content)) { observedContent.add(content); contentRO.observe(content); }
      items.push({ cell, h, half, origY: getOrigY(cell) });
    });
    if (items.length === 0) return;
    items.sort((a, b) => a.origY - b.origY);

    // 以第一个已排过的 cell 为锚点，已排过的 cell 保持原列，避免滚动时内容跳动
    let anchor = items.findIndex(it => cellPos.has(it.cell));
    let fresh = anchor < 0 ||
      Math.abs(cellPos.get(items[anchor].cell).y - items[anchor].origY) > window.innerHeight * 1.5;
    const base = [null, null];
    if (fresh) {
      anchor = 0;
      base[0] = base[1] = items[0].origY;
    } else {
      for (let i = anchor; i < items.length && (base[0] === null || base[1] === null); i++) {
        const p = cellPos.get(items[i].cell);
        if (!p) continue;
        if (p.col === -1) { base[0] ??= p.y; base[1] ??= p.y; } else base[p.col] ??= p.y;
      }
      base[0] ??= base[1];
      base[1] ??= base[0];
    }

    // 锚点及以下：向下排
    const bottom = [...base];
    for (let i = anchor; i < items.length; i++) {
      const it = items[i];
      const p = fresh ? null : cellPos.get(it.cell);
      if (!it.half) {
        const y = Math.max(bottom[0], bottom[1]);
        bottom[0] = bottom[1] = y + it.h + ROW_GAP;
        place(it, -1, y);
      } else {
        const col = p && p.col !== -1 ? p.col : (bottom[0] <= bottom[1] ? 0 : 1);
        place(it, col, bottom[col]);
        bottom[col] += it.h + ROW_GAP;
      }
    }
    // 锚点以上（往回滚时 X 新渲染的 cell）：向上排
    const top = [...base];
    for (let i = anchor - 1; i >= 0; i--) {
      const it = items[i];
      if (!it.half) {
        const y = Math.min(top[0], top[1]) - it.h - ROW_GAP;
        top[0] = top[1] = y;
        place(it, -1, y);
      } else {
        const col = top[0] >= top[1] ? 0 : 1;
        top[col] -= it.h + ROW_GAP;
        place(it, col, top[col]);
      }
    }
  }

  // 全局只用一个 MutationObserver：时间线有增删，或 X 改写了 cell 的 transform 时重排
  function setupDomObserver() {
    new MutationObserver(muts => {
      for (const m of muts) {
        const t = m.target;
        if (m.type === 'attributes') {
          if ((t.tagName === 'LI' || (t.dataset && t.dataset.testid === 'cellInnerDiv')) && t.style.transform !== t.dataset.xeTf) return scheduleLayout();
        } else if (t.closest && t.closest('main')) {
          return scheduleLayout();
        }
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  }

  // ==================== 隐藏推广推文 ====================
  function updatePromotedStyle() {
    if (CONFIG.hidePromotedTweets) {
      dynamicStyles.promoted.textContent = `
        /* 隐藏推广/广告推文 */
        /* xe-promoted 由 markPromoted() 标记 */
        div[data-testid="cellInnerDiv"].xe-promoted,
        main ul > li.xe-promoted {
          display: none !important;
        }
      `;
    } else {
      dynamicStyles.promoted.textContent = '';
    }
  }

  // ==================== 隐藏 Grok 相关元素 ====================
  function updateGrokStyle() {
    if (CONFIG.hideGrok) {
      dynamicStyles.grok.textContent = `
        /* 隐藏 Grok 按钮和入口 */
        a[href="/i/grok"],
        a[href*="grok.com"],
        button[aria-label*="Grok"],
        a[aria-label*="Grok"] {
          display: none !important;
        }
      `;
    } else {
      dynamicStyles.grok.textContent = '';
    }
  }

  // ==================== 隐藏浮动发帖按钮 ====================
  function updateFloatingComposeStyle() {
    if (CONFIG.hideFloatingCompose) {
      dynamicStyles.floatingCompose.textContent = `
        a[data-testid="SideNav_NewTweet_Button"],
        a[href="/compose/post"],
        a[href^="/compose/post?"] {
          display: none !important;
        }
      `;
    } else {
      dynamicStyles.floatingCompose.textContent = '';
    }
  }

  // 单图缩外框；多图缩整组格子，不逐张写死宽度，否则宫格还是撑满一行
  const MEDIA_LINK = 'a[href*="/photo/"], a[href*="/video/"]';

  function mediaWidthPx() {
    const scale = Math.min(100, Math.max(30, Number(CONFIG.mediaScale) || 100));
    return Math.round(516 * scale / 100);
  }

  function hasForeignChild(el) {
    for (const child of el.children) {
      if (child.matches(MEDIA_LINK) || child.querySelector(MEDIA_LINK)) continue;
      if ((child.innerText || '').trim().length > 4) return true;
    }
    return false;
  }

  function tightMediaBox(link) {
    let best = link;
    let node = link;
    while (node.parentElement && node.parentElement.tagName !== 'ARTICLE' && node.parentElement.tagName !== 'MAIN') {
      const parent = node.parentElement;
      if (hasForeignChild(parent)) break;
      best = parent;
      node = parent;
    }
    return best;
  }

  function isPreviewCard(a) {
    const href = a.getAttribute('href') || '';
    if (href.indexOf('http') !== 0) return false;
    if (href.indexOf('/photo/') >= 0 || href.indexOf('/video/') >= 0) return false;
    if (href.indexOf('https://x.com') === 0 || href.indexOf('https://twitter.com') === 0) return false;
    return !!a.querySelector('img');
  }

  // 新版视频没有 /video/ 链接：从播放器往上找，取和播放器一样大的最外层框
  function videoBox(player) {
    const cached = player.closest('[data-xe-video]');
    if (cached) return cached;
    let best = null;
    let node = player;
    while (node.parentElement && node.parentElement.tagName !== 'ARTICLE') {
      const a = node.getBoundingClientRect();
      const b = node.parentElement.getBoundingClientRect();
      if (a.width < 50 || Math.abs(a.width - b.width) > 1 || Math.abs(a.height - b.height) > 1) break;
      node = node.parentElement;
      best = node;
    }
    return best;
  }

  function applyMediaBoxes() {
    const width = mediaWidthPx() + 'px';
    const boxes = new Set();
    document.querySelectorAll('main article [class*="aspect-video"]').forEach(player => {
      const box = videoBox(player);
      if (!box) return;
      box.dataset.xeVideo = '1';
      if (box.dataset.xeMedia === width) return;
      box.dataset.xeMedia = width;
      // 只写宽度；竖屏视频 X 自带的 max-width 要保留，否则会被放大
      box.style.width = width;
      box.style.minWidth = '0';
    });
    document.querySelectorAll('main article').forEach(article => {
      article.querySelectorAll(MEDIA_LINK).forEach(link => {
        const box = tightMediaBox(link);
        if (box) boxes.add(box);
      });
      article.querySelectorAll('a').forEach(link => {
        if (!isPreviewCard(link)) return;
        link.dataset.xeCard = '1';
        boxes.add(link);
      });
      article.querySelectorAll('[data-testid="card.wrapper"]').forEach(box => boxes.add(box));
    });
    boxes.forEach(box => {
      if (box.dataset.xeMedia === width) return;
      box.dataset.xeMedia = width;
      box.style.width = width;
      box.style.maxWidth = '100%';
      box.style.minWidth = '0';
    });
  }

  function updateMediaStyle() {
    document.querySelectorAll('[data-xe-media]').forEach(el => {
      delete el.dataset.xeMedia;
    });
    dynamicStyles.media.textContent = `
      main a[href*="/photo/"],
      main a[href*="/video/"] {
        min-width: 0 !important;
        max-width: 100% !important;
      }
      main a[href*="/photo/"] img,
      main a[href*="/video/"] img,
      main a[href*="/video/"] video {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        object-fit: cover !important;
      }
      a[data-xe-card] img,
      [data-testid="card.wrapper"] img {
        max-width: 100% !important;
        height: auto !important;
      }
    `;
    applyMediaBoxes();
    scheduleLayout();
  }
  function updateCompactStyle() {
    if (CONFIG.compactMode) {
      dynamicStyles.compact.textContent = `
        main ul > li article {
          padding-top: 4px !important;
          padding-bottom: 4px !important;
        }
      `;
    } else {
      dynamicStyles.compact.textContent = '';
    }
  }

  // 应用所有样式
  function applyAllStyles() {
    updateSidebarStyle();
    updateRightSidebarStyle();
    updateDualColumnStyle();
    updatePromotedStyle();
    updateGrokStyle();
    updateFloatingComposeStyle();
    updateCompactStyle();
    updateMediaStyle();
  }

  // ==================== UI 组件 ====================

  // 创建开关组件（修复点击问题：点击 slider 也能触发）
  function createToggle(label, key, onChange) {
    const wrapper = document.createElement('div');
    wrapper.className = 'xe-option';

    const labelEl = document.createElement('label');
    labelEl.textContent = label;

    const toggle = document.createElement('div');
    toggle.className = 'xe-toggle';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = CONFIG[key];
    input.dataset.key = key;

    const slider = document.createElement('span');
    slider.className = 'slider';

    // 点击 slider 时手动切换 input 状态
    slider.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      input.checked = !input.checked;
      input.dispatchEvent(new Event('change'));
    });

    input.addEventListener('change', () => {
      CONFIG[key] = input.checked;
      GM_setValue(key, input.checked);
      if (onChange) onChange(input.checked);
    });

    toggle.appendChild(input);
    toggle.appendChild(slider);
    wrapper.appendChild(labelEl);
    wrapper.appendChild(toggle);

    return wrapper;
  }

  function createRange(label, key, onChange, opts = {}) {
    const { min = 30, max = 100, step = 10, unit = '%' } = opts;
    const wrapper = document.createElement('div');
    wrapper.className = 'xe-option xe-range';

    const labelEl = document.createElement('label');
    labelEl.textContent = label;

    const valueEl = document.createElement('span');
    valueEl.className = 'xe-range-value';
    valueEl.textContent = CONFIG[key] + unit;

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = CONFIG[key];
    input.addEventListener('input', () => {
      CONFIG[key] = Number(input.value);
      valueEl.textContent = CONFIG[key] + unit;
      GM_setValue(key, CONFIG[key]);
      if (onChange) onChange(CONFIG[key]);
    });

    wrapper.appendChild(labelEl);
    wrapper.appendChild(valueEl);
    wrapper.appendChild(input);
    return wrapper;
  }

  // 创建分隔线
  function createDivider() {
    const div = document.createElement('div');
    div.className = 'xe-divider';
    return div;
  }

  // 创建设置面板
  function createSettingsPanel() {
    const panel = document.createElement('div');
    panel.id = 'x-enhancer-panel';

    const title = document.createElement('h3');
    title.textContent = '⚡ X 浏览增强器';
    panel.appendChild(title);

    // 布局类设置
    const layoutLabel = document.createElement('div');
    layoutLabel.style.cssText = 'font-size:12px;color:#8899a6;margin-bottom:4px;font-weight:600;';
    layoutLabel.textContent = '📐 布局';
    panel.appendChild(layoutLabel);

    panel.appendChild(createToggle('折叠左侧菜单', 'sidebarCollapsed', () => {
      updateSidebarStyle();
      updateToggleButton();
    }));
    panel.appendChild(createToggle('隐藏右侧边栏', 'rightSidebarHidden', updateRightSidebarStyle));
    panel.appendChild(createToggle('双列布局', 'dualColumn', updateDualColumnStyle));
    panel.appendChild(createToggle('紧凑模式', 'compactMode', updateCompactStyle));
    panel.appendChild(createRange('帖子宽度（隐藏右栏时）', 'feedWidth', updateFeedWidth, { min: 500, max: 1200, step: 50, unit: 'px' }));
    panel.appendChild(createRange('图片、视频和链接卡片', 'mediaScale', updateMediaStyle));

    panel.appendChild(createDivider());

    // 清理类设置
    const cleanLabel = document.createElement('div');
    cleanLabel.style.cssText = 'font-size:12px;color:#8899a6;margin-bottom:4px;font-weight:600;';
    cleanLabel.textContent = '🧹 清理';
    panel.appendChild(cleanLabel);

    panel.appendChild(createToggle('隐藏推广推文', 'hidePromotedTweets', updatePromotedStyle));
    panel.appendChild(createToggle('隐藏 Grok', 'hideGrok', updateGrokStyle));
    panel.appendChild(createToggle('隐藏浮动发帖按钮', 'hideFloatingCompose', updateFloatingComposeStyle));

    panel.appendChild(createDivider());

    // 快捷键提示
    const shortcuts = document.createElement('div');
    shortcuts.className = 'xe-shortcuts';
    shortcuts.innerHTML = `
      <kbd>Alt</kbd>+<kbd>S</kbd> 折叠/展开菜单<br>
      <kbd>Alt</kbd>+<kbd>R</kbd> 切换右侧栏<br>
      <kbd>Alt</kbd>+<kbd>D</kbd> 切换双列布局<br>
      <kbd>Alt</kbd>+<kbd>X</kbd> 打开/关闭设置
    `;
    panel.appendChild(shortcuts);

    document.body.appendChild(panel);
    return panel;
  }

  // 创建设置按钮
  function createSettingsButton() {
    const btn = document.createElement('button');
    btn.id = 'xe-settings-btn';
    btn.innerHTML = '⚙';
    btn.title = 'X 浏览增强器设置 (Alt+X)';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('x-enhancer-panel');
      panel.classList.toggle('visible');
    });
    document.body.appendChild(btn);
  }

  // 创建左侧菜单折叠/展开按钮
  function createSidebarToggle() {
    const btn = document.createElement('button');
    btn.id = 'xe-sidebar-toggle';
    btn.addEventListener('click', () => {
      CONFIG.sidebarCollapsed = !CONFIG.sidebarCollapsed;
      GM_setValue('sidebarCollapsed', CONFIG.sidebarCollapsed);
      updateSidebarStyle();
      updateToggleButton();
      syncPanelToggle('sidebarCollapsed');
    });
    document.body.appendChild(btn);
    updateToggleButton();
  }

  function updateToggleButton() {
    const btn = document.getElementById('xe-sidebar-toggle');
    if (!btn) return;
    btn.textContent = CONFIG.sidebarCollapsed ? '▶' : '◀';
    btn.title = CONFIG.sidebarCollapsed ? '展开菜单 (Alt+S)' : '折叠菜单 (Alt+S)';
    requestAnimationFrame(() => {
      const side = sidebarEl();
      const width = side ? side.getBoundingClientRect().width : 72;
      btn.style.left = Math.round(width) + 'px';
    });
  }

  // ==================== 点击外部关闭面板 ====================
  function setupClickOutside() {
    document.addEventListener('click', (e) => {
      const panel = document.getElementById('x-enhancer-panel');
      const btn = document.getElementById('xe-settings-btn');
      if (panel && panel.classList.contains('visible') &&
          !panel.contains(e.target) && !btn.contains(e.target)) {
        panel.classList.remove('visible');
      }
    });
  }

  // ==================== 键盘快捷键 ====================
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' ||
          e.target.getAttribute('contenteditable') === 'true' ||
          e.target.getAttribute('role') === 'textbox') {
        return;
      }

      if (e.altKey && e.code === 'KeyS') {
        e.preventDefault();
        CONFIG.sidebarCollapsed = !CONFIG.sidebarCollapsed;
        GM_setValue('sidebarCollapsed', CONFIG.sidebarCollapsed);
        updateSidebarStyle();
        updateToggleButton();
        syncPanelToggle('sidebarCollapsed');
      }

      if (e.altKey && e.code === 'KeyR') {
        e.preventDefault();
        CONFIG.rightSidebarHidden = !CONFIG.rightSidebarHidden;
        GM_setValue('rightSidebarHidden', CONFIG.rightSidebarHidden);
        updateRightSidebarStyle();
        syncPanelToggle('rightSidebarHidden');
      }

      if (e.altKey && e.code === 'KeyD') {
        e.preventDefault();
        CONFIG.dualColumn = !CONFIG.dualColumn;
        GM_setValue('dualColumn', CONFIG.dualColumn);
        updateDualColumnStyle();
        syncPanelToggle('dualColumn');
      }

      if (e.altKey && e.code === 'KeyX') {
        e.preventDefault();
        const panel = document.getElementById('x-enhancer-panel');
        panel.classList.toggle('visible');
      }
    });
  }

  // 同步面板中的开关状态
  function syncPanelToggle(key) {
    const panel = document.getElementById('x-enhancer-panel');
    if (panel) {
      const input = panel.querySelector(`input[data-key="${key}"]`);
      if (input) input.checked = CONFIG[key];
    }
  }

  // ==================== 自适应主题色 ====================
  function detectAndApplyTheme() {
    function applyTheme() {
      const bg = getComputedStyle(document.body).backgroundColor;
      const root = document.documentElement;

      if (bg === 'rgb(0, 0, 0)') {
        root.style.setProperty('--xe-bg', '#000000');
        root.style.setProperty('--xe-border', '#2f3336');
        root.style.setProperty('--xe-text', '#e7e9ea');
      } else if (bg === 'rgb(21, 32, 43)') {
        root.style.setProperty('--xe-bg', '#15202b');
        root.style.setProperty('--xe-border', '#38444d');
        root.style.setProperty('--xe-text', '#e7e9ea');
      } else {
        root.style.setProperty('--xe-bg', '#ffffff');
        root.style.setProperty('--xe-border', '#eff3f4');
        root.style.setProperty('--xe-text', '#0f1419');
      }
    }

    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  // ==================== 初始化 ====================
  function init() {
    const waitForBody = setInterval(() => {
      if (document.body) {
        clearInterval(waitForBody);

        detectAndApplyTheme();
        applyAllStyles();

        createSettingsPanel();
        createSettingsButton();
        createSidebarToggle();

        setupClickOutside();
        setupKeyboardShortcuts();
        setupDomObserver();

        // 窗口大小变化：更新菜单宽度变量并重排
        window.addEventListener('resize', () => {
          updateHeaderWidthVar();
          updateToggleButton();
          scheduleLayout();
        });
        scheduleLayout();

        console.log('[X 浏览增强器] v2.5.0 已加载 ✓');
      }
    }, 100);
  }

  init();
})();
