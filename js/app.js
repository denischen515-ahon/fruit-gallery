/* ==========================================================================
   宏錦水果行 — 全站共用互動與狀態核心 (js/app.js)
   包含：
   1. 安全 localStorage 儲存與購物車 Undo/Redo 堆疊
   2. 10 頁共用頁首、手機抽屜選單與頁尾渲染
   3. GSAP CDN 偵測與原生降級動畫包裝 (HONGJIN_ANIM)
   4. 使用者主動開啟的 Web Audio API 果園環境音
   5. Toast 提示通知與全域工具函數
   ========================================================================== */

(function (global) {
  "use strict";

  const DATA = global.HONGJIN_DATA;
  if (!DATA) {
    console.error("HONGJIN_DATA 未載入，請確認 js/data.js 位於 js/app.js 之前。");
    return;
  }

  const STORAGE_KEYS = {
    CART_STATE: "hongjin_cart_v1",
    FAVORITES: "hongjin_favorites_v1",
    ORDERS: "hongjin_orders_v1",
    MEMBER: "hongjin_member_v1"
  };

  /* 記憶體備援，避免無痕或特殊環境下 localStorage 存取失敗 */
  const memoryStorage = {};

  function safeGetItem(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (e) {
      return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
    }
  }

  function safeSetItem(key, value) {
    try {
      global.localStorage.setItem(key, value);
    } catch (e) {
      memoryStorage[key] = value;
    }
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* ========================================================================
     1. 狀態管理引擎（購物車＋復原/重做、收藏、會員訂單）
     ======================================================================== */
  function loadCartEnvelope() {
    const raw = safeGetItem(STORAGE_KEYS.CART_STATE);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
          return {
            items: parsed.items,
            undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack : [],
            redoStack: Array.isArray(parsed.redoStack) ? parsed.redoStack : []
          };
        }
      } catch (e) {
        /* 毀損資料自動重設 */
      }
    }
    return { items: [], undoStack: [], redoStack: [] };
  }

  function saveCartEnvelope(envelope) {
    safeSetItem(STORAGE_KEYS.CART_STATE, JSON.stringify(envelope));
    updateHeaderCartBadges();
  }

  const Store = {
    getCart() {
      return loadCartEnvelope().items;
    },

    getCartCount() {
      return this.getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
    },

    getCartSubtotal() {
      return this.getCart().reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
    },

    canUndo() {
      return loadCartEnvelope().undoStack.length > 0;
    },

    canRedo() {
      return loadCartEnvelope().redoStack.length > 0;
    },

    _commitCartMutation(mutatorFn) {
      const env = loadCartEnvelope();
      const snapshot = cloneData(env.items);
      const nextItems = mutatorFn(cloneData(env.items));
      env.undoStack.push(snapshot);
      if (env.undoStack.length > 30) {
        env.undoStack.shift();
      }
      env.redoStack = [];
      env.items = nextItems;
      saveCartEnvelope(env);
      return env.items;
    },

    addToCart(payload) {
      const qty = Math.max(1, Math.min(99, parseInt(payload.qty, 10) || 1));
      const spec = String(payload.spec || "標準規格");
      const key = payload.key || `${payload.id}__${spec}`;

      this._commitCartMutation((items) => {
        const existing = items.find((item) => item.key === key);
        if (existing) {
          existing.qty = Math.min(99, existing.qty + qty);
        } else {
          items.push({
            key,
            id: payload.id,
            name: payload.name,
            spec,
            price: Number(payload.price),
            qty,
            image: payload.image || "image/01－蘋果.png",
            note: payload.note || ""
          });
        }
        return items;
      });
    },

    updateCartQty(key, nextQty) {
      const parsedQty = parseInt(nextQty, 10);
      if (Number.isNaN(parsedQty) || parsedQty < 1) {
        this.removeFromCart(key);
        return;
      }
      const clampedQty = Math.min(99, parsedQty);
      this._commitCartMutation((items) => {
        return items.map((item) => (item.key === key ? { ...item, qty: clampedQty } : item));
      });
    },

    removeFromCart(key) {
      this._commitCartMutation((items) => items.filter((item) => item.key !== key));
    },

    clearCart() {
      const current = this.getCart();
      if (current.length === 0) return;
      this._commitCartMutation(() => []);
    },

    undoCart() {
      const env = loadCartEnvelope();
      if (env.undoStack.length === 0) return false;
      env.redoStack.push(cloneData(env.items));
      env.items = env.undoStack.pop();
      saveCartEnvelope(env);
      return true;
    },

    redoCart() {
      const env = loadCartEnvelope();
      if (env.redoStack.length === 0) return false;
      env.undoStack.push(cloneData(env.items));
      env.items = env.redoStack.pop();
      saveCartEnvelope(env);
      return true;
    },

    /* 清空購物車並重置歷史（結帳完成後使用） */
    resetCartAfterCheckout() {
      saveCartEnvelope({ items: [], undoStack: [], redoStack: [] });
    },

    /* 收藏功能 */
    getFavorites() {
      const raw = safeGetItem(STORAGE_KEYS.FAVORITES);
      if (!raw) return ["fruit-03", "fruit-07"];
      try {
        const list = JSON.parse(raw);
        return Array.isArray(list) ? list : [];
      } catch (e) {
        return [];
      }
    },

    isFavorite(fruitId) {
      return this.getFavorites().includes(fruitId);
    },

    toggleFavorite(fruitId) {
      const favs = this.getFavorites();
      const idx = favs.indexOf(fruitId);
      let added = false;
      if (idx >= 0) {
        favs.splice(idx, 1);
      } else {
        favs.push(fruitId);
        added = true;
      }
      safeSetItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
      return added;
    },

    /* 訂單與會員 */
    getOrders() {
      const raw = safeGetItem(STORAGE_KEYS.ORDERS);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {
          /* 使用預設訂單 */
        }
      }
      return cloneData(DATA.DEFAULT_ORDERS);
    },

    addOrder(orderData) {
      const orders = this.getOrders();
      orders.unshift(orderData);
      safeSetItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      return orderData;
    },

    getMember() {
      const raw = safeGetItem(STORAGE_KEYS.MEMBER);
      if (raw) {
        try {
          return JSON.parse(raw);
        } catch (e) {
          /* 使用預設 */
        }
      }
      return {
        name: "王小明",
        phone: "0912-345-678",
        email: "ming.wang@example.com",
        defaultAddress: "台北市大安區信義路四段 120 號",
        level: "金果 VIP 會員"
      };
    },

    saveMember(memberObj) {
      safeSetItem(STORAGE_KEYS.MEMBER, JSON.stringify(memberObj));
    }
  };

  /* ========================================================================
     2. 工具函數與商品卡片共用渲染
     ======================================================================== */
  function formatNT(amount) {
    return `NT$${Number(amount || 0).toLocaleString("zh-TW")}`;
  }

  function getFruitById(id) {
    return DATA.FRUITS_DATA.find((f) => f.id === id) || null;
  }

  function encodeAssetPath(path) {
    return encodeURI(path);
  }

  function renderStars(count) {
    const filled = "★".repeat(Math.max(0, Math.min(5, count)));
    const empty = "☆".repeat(Math.max(0, 5 - count));
    return `${filled}${empty}`;
  }

  function createProductCardHTML(fruit) {
    const isFav = Store.isFavorite(fruit.id);
    const detailUrl = `product-detail.html?id=${encodeURIComponent(fruit.id)}`;
    return `
      <article class="product-card js-stagger-card" data-fruit-id="${fruit.id}">
        <div class="product-card__media">
          <span class="badge badge--accent product-card__badge">${fruit.badge}</span>
          <button
            type="button"
            class="product-card__fav js-fav-btn"
            data-id="${fruit.id}"
            aria-pressed="${isFav ? "true" : "false"}"
            aria-label="${isFav ? "取消收藏" : "收藏"}${fruit.name}"
            title="${isFav ? "取消收藏" : "加入收藏"}"
          >
            ${isFav ? "♥" : "♡"}
          </button>
          <a href="${detailUrl}" aria-label="查看${fruit.name}詳情">
            <img src="${encodeAssetPath(fruit.image)}" alt="${fruit.name}商品照" loading="lazy" />
          </a>
        </div>
        <div class="product-card__body">
          <div class="product-card__meta">
            <span>產地：${fruit.origin}</span>
            <span class="badge badge--gold" title="甜度指標 ${fruit.sweetnessBrix} Brix">甜度 ${fruit.sweetnessBrix}°</span>
          </div>
          <h3 class="product-card__title">
            <a href="${detailUrl}">${fruit.name}</a>
          </h3>
          <p class="product-card__subtitle">${fruit.subtitle}</p>
          <div class="product-card__footer">
            <div class="price-block">
              <span class="price-current">${formatNT(fruit.price)}</span>
              <span class="price-unit">${fruit.unit}</span>
            </div>
            <button
              type="button"
              class="btn btn-primary btn-sm js-quick-add"
              data-id="${fruit.id}"
            >
              加入購物車
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* ========================================================================
     3. Toast 通知系統
     ======================================================================== */
  function ensureToastRegion() {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      document.body.appendChild(region);
    }
    return region;
  }

  function showToast(message, type = "info") {
    const region = ensureToastRegion();
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.setAttribute("role", "status");

    const textSpan = document.createElement("span");
    textSpan.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "btn btn-sm btn-ghost";
    closeBtn.style.padding = "0.2rem 0.5rem";
    closeBtn.style.fontSize = "0.75rem";
    closeBtn.textContent = "關閉";
    closeBtn.addEventListener("click", () => toast.remove());

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    region.appendChild(toast);

    global.setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 3400);
  }

  /* ========================================================================
     4. 果園環境音合成器（Web Audio API，預設關閉，無外部音效檔依賴）
     ======================================================================== */
  const AmbientAudio = (function () {
    let ctx = null;
    let isPlaying = false;
    let masterGain = null;
    let chimeTimer = null;
    let noiseNode = null;

    function playSoftChime() {
      if (!ctx || !isPlaying || !masterGain) return;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5 五聲音階自然和諧音
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      noteGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      noteGain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.12);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);

      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 2.5);
    }

    function start() {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) {
        showToast("目前瀏覽器不支援網頁音效合成", "error");
        return false;
      }

      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.6);
      masterGain.connect(ctx.destination);

      /* 柔和微風聲（低通濾波白噪音） */
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 0.25;
      }

      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.18, ctx.currentTime);

      noiseNode.connect(filter);
      filter.connect(windGain);
      windGain.connect(masterGain);
      noiseNode.start();

      isPlaying = true;
      playSoftChime();
      chimeTimer = global.setInterval(playSoftChime, 3200);
      return true;
    }

    function stop() {
      isPlaying = false;
      if (chimeTimer) {
        global.clearInterval(chimeTimer);
        chimeTimer = null;
      }
      if (noiseNode) {
        try {
          noiseNode.stop();
        } catch (e) {
          /* 已停止 */
        }
        noiseNode = null;
      }
      if (masterGain && ctx) {
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
      }
    }

    return {
      toggle() {
        if (isPlaying) {
          stop();
          return false;
        }
        return start();
      },
      getState() {
        return isPlaying;
      }
    };
  })();

  /* ========================================================================
     5. GSAP CDN 與降級動畫包裝 (HONGJIN_ANIM)
     ======================================================================== */
  const Anim = {
    prefersReducedMotion() {
      return global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },

    hasGSAP() {
      return typeof global.gsap !== "undefined";
    },

    initScrollTrigger() {
      if (this.hasGSAP() && typeof global.ScrollTrigger !== "undefined") {
        global.gsap.registerPlugin(global.ScrollTrigger);
        return true;
      }
      return false;
    },

    /* 確保快速重播前先清除既有動畫 */
    killTweens(targets) {
      if (this.hasGSAP()) {
        global.gsap.killTweensOf(targets);
      }
    },

    /* 卡片交錯入場（GSAP 不可用或低動態設定下保持完整可見） */
    staggerCards(selector) {
      const cards = document.querySelectorAll(selector);
      if (cards.length === 0) return;
      if (this.prefersReducedMotion() || !this.hasGSAP()) return;

      this.killTweens(cards);
      global.gsap.fromTo(
        cards,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity"
        }
      );
    },

    /* 頁尾變色觀察（原生 IntersectionObserver，雙向切換） */
    observeFooterColorShift(selector = ".js-footer-cta") {
      const target = document.querySelector(selector);
      if (!target || typeof global.IntersectionObserver === "undefined") return;

      const observer = new global.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              target.classList.add("is-warm-active");
            } else {
              target.classList.remove("is-warm-active");
            }
          });
        },
        { threshold: 0.38 }
      );

      observer.observe(target);
    }
  };

  /* ========================================================================
     6. 共用 Header / Mobile Drawer / Footer 渲染
     ======================================================================== */
  function updateHeaderCartBadges() {
    const count = Store.getCartCount();
    document.querySelectorAll(".js-cart-count").forEach((el) => {
      el.textContent = String(count);
    });
  }

  function renderTopBar() {
    const mount = document.getElementById("site-topbar");
    if (!mount) return;
    mount.className = "top-bar";
    mount.innerHTML = `
      <div class="container top-bar__inner">
        <div class="top-bar__promo">
          <span aria-hidden="true">🍊</span>
          <span>${DATA.SITE_CONFIG.promoText}</span>
        </div>
        <div class="top-bar__tools">
          <button
            type="button"
            id="js-ambient-sound-btn"
            class="sound-toggle"
            aria-pressed="false"
            aria-label="開啟或關閉果園環境音"
          >
            <span class="sound-bars" aria-hidden="true"><span></span><span></span><span></span></span>
            <span class="js-sound-label">果園環境音：關</span>
          </button>
        </div>
      </div>
    `;

    const soundBtn = document.getElementById("js-ambient-sound-btn");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        const playing = AmbientAudio.toggle();
        soundBtn.setAttribute("aria-pressed", playing ? "true" : "false");
        const label = soundBtn.querySelector(".js-sound-label");
        if (label) {
          label.textContent = playing ? "果園環境音：開" : "果園環境音：關";
        }
        showToast(playing ? "已開啟果園微風環境音" : "已關閉環境音", "info");
      });
    }
  }

  function renderHeader(activePageId) {
    const header = document.getElementById("site-header");
    if (!header) return;
    header.className = "site-header";

    const primaryLinksHTML = DATA.SITE_PAGES.filter((p) => p.inPrimaryNav)
      .map((page) => {
        const isCurrent = page.id === activePageId ? ' aria-current="page"' : "";
        return `<a class="nav-link" href="${page.href}"${isCurrent}>${page.title}</a>`;
      })
      .join("");

    const allMobileLinksHTML = DATA.SITE_PAGES.map((page) => {
      const isCurrent = page.id === activePageId ? ' aria-current="page"' : "";
      return `<a class="nav-link" href="${page.href}"${isCurrent}><span>${page.title}</span><span aria-hidden="true">›</span></a>`;
    }).join("");

    header.innerHTML = `
      <div class="container site-header__inner">
        <a href="index.html" class="brand-logo" aria-label="宏錦水果行回首頁">
          <span class="brand-logo__mark" aria-hidden="true">果</span>
          <span>
            <span>${DATA.SITE_CONFIG.brandName}</span>
            <span class="brand-logo__sub">${DATA.SITE_CONFIG.brandEn}</span>
          </span>
        </a>

        <nav class="primary-nav" aria-label="主要網站導覽">
          ${primaryLinksHTML}
        </nav>

        <div class="header-actions">
          <a href="member-orders.html" class="icon-pill" aria-label="會員專區與訂單查詢">
            <span aria-hidden="true">👤</span>
            <span class="header-member-label">會員訂單</span>
          </a>
          <a href="cart.html" class="icon-pill icon-pill--cart" aria-label="前往購物車">
            <span aria-hidden="true">🛒</span>
            <span>購物車</span>
            <span class="cart-badge js-cart-count">0</span>
          </a>
          <button
            type="button"
            id="js-mobile-menu-open"
            class="menu-toggle"
            aria-label="開啟導覽選單"
            aria-expanded="false"
            aria-controls="js-mobile-drawer"
          >
            ☰
          </button>
        </div>
      </div>
    `;

    /* 建立手機抽屜選單（涵蓋全 10 頁） */
    let drawer = document.getElementById("js-mobile-drawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "js-mobile-drawer";
      drawer.className = "mobile-drawer";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.setAttribute("aria-label", "全站 10 頁導覽選單");
      document.body.appendChild(drawer);
    }

    drawer.innerHTML = `
      <div class="mobile-drawer__panel">
        <div class="mobile-drawer__head">
          <strong>${DATA.SITE_CONFIG.brandName} — 全站選單</strong>
          <button type="button" id="js-mobile-menu-close" class="btn btn-sm btn-ghost" aria-label="關閉導覽選單">✕ 關閉</button>
        </div>
        <nav aria-label="手機版全站導覽">
          <div class="mobile-nav-list">
            ${allMobileLinksHTML}
          </div>
        </nav>
      </div>
    `;

    const openBtn = document.getElementById("js-mobile-menu-open");
    const closeBtn = document.getElementById("js-mobile-menu-close");

    function closeDrawer() {
      drawer.classList.remove("is-open");
      if (openBtn) {
        openBtn.setAttribute("aria-expanded", "false");
        openBtn.focus();
      }
    }

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        drawer.classList.add("is-open");
        openBtn.setAttribute("aria-expanded", "true");
        if (closeBtn) closeBtn.focus();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeDrawer);
    }

    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });

    updateHeaderCartBadges();
  }

  function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.className = "site-footer";

    const shopPages = DATA.SITE_PAGES.filter((p) => p.group === "shop");
    const servicePages = DATA.SITE_PAGES.filter((p) => p.group === "service");
    const brandPages = DATA.SITE_PAGES.filter((p) => p.group === "brand");

    const mapLinks = (list) =>
      list.map((p) => `<li><a href="${p.href}">${p.title}</a></li>`).join("");

    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <h2 class="footer-heading">${DATA.SITE_CONFIG.brandName}</h2>
            <p>嚴選台灣在地果農與高品質進口鮮果，堅持每日現採分級、全程 4°C 低溫保鮮配送，把果園最甜美的一刻直接送到您家餐桌。</p>
            <p>
              門市地址：${DATA.SITE_CONFIG.address}<br />
              客服專線：${DATA.SITE_CONFIG.phone}<br />
              營業時間：${DATA.SITE_CONFIG.businessHours}
            </p>
          </div>
          <div>
            <h2 class="footer-heading">鮮果選購</h2>
            <ul class="footer-links">${mapLinks(shopPages)}</ul>
          </div>
          <div>
            <h2 class="footer-heading">互動專區</h2>
            <ul class="footer-links">${mapLinks(servicePages)}</ul>
          </div>
          <div>
            <h2 class="footer-heading">品牌與會員</h2>
            <ul class="footer-links">${mapLinks(brandPages)}</ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 ${DATA.SITE_CONFIG.brandName}（教學與電子商務展示專題）</span>
          <span>10 頁全站互動架構｜HTML5＋CSS＋Vanilla JS＋GSAP</span>
        </div>
      </div>
    `;
  }

  /* 全域委派：所有頁面商品卡的「快速加入購物車」與「收藏切換」 */
  function bindGlobalCardDelegation() {
    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest(".js-quick-add");
      if (addBtn) {
        const fruit = getFruitById(addBtn.dataset.id);
        if (!fruit) return;
        Store.addToCart({
          id: fruit.id,
          name: fruit.name,
          spec: fruit.unit,
          price: fruit.price,
          qty: 1,
          image: fruit.image
        });
        showToast(`已將「${fruit.name}」加入購物車`, "success");
        return;
      }

      const favBtn = e.target.closest(".js-fav-btn");
      if (favBtn) {
        const fruit = getFruitById(favBtn.dataset.id);
        if (!fruit) return;
        const added = Store.toggleFavorite(fruit.id);
        favBtn.setAttribute("aria-pressed", added ? "true" : "false");
        favBtn.setAttribute("aria-label", `${added ? "取消收藏" : "收藏"}${fruit.name}`);
        favBtn.textContent = added ? "♥" : "♡";
        showToast(added ? `已收藏「${fruit.name}」` : `已從收藏移除「${fruit.name}」`, "info");
      }
    });
  }

  function initSite(activePageId) {
    Anim.initScrollTrigger();
    renderTopBar();
    renderHeader(activePageId);
    renderFooter();
    bindGlobalCardDelegation();
    Anim.observeFooterColorShift();
  }

  global.HONGJIN_APP = {
    Store,
    Anim,
    AmbientAudio,
    formatNT,
    getFruitById,
    encodeAssetPath,
    renderStars,
    createProductCardHTML,
    showToast,
    updateHeaderCartBadges,
    initSite
  };
})(window);
