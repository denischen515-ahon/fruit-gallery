/* ==========================================================================
   宏錦水果行 — 單品詳情頁互動腳本 (js/detail.js)
   包含：
   1. 網址參數載入指定水果（無效參數自動回復預設並提示）
   2. A 類：切換水果與頁籤轉場動畫
   3. 規格動態切換（價格、重量、甜度條即時更新）
   4. 數量加減與空值 / 非數字 / 超範圍錯誤驗證
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("detail");

    const params = new URLSearchParams(global.location.search);
    const requestedId = params.get("id");
    let currentFruit = requestedId ? APP.getFruitById(requestedId) : DATA.FRUITS_DATA[0];

    const noticeEl = document.getElementById("js-banner-notice");
    if (requestedId && !currentFruit) {
      currentFruit = DATA.FRUITS_DATA[0];
      if (noticeEl) {
        noticeEl.textContent = `找不到編號「${requestedId}」的水果，已為您切換至熱門商品「${currentFruit.name}」。`;
      }
    }

    let selectedSpecIdx = 0;

    const quickNavEl = document.getElementById("js-quick-fruit-nav");
    const detailStageEl = document.getElementById("js-detail-stage");
    const qtyInput = document.getElementById("js-qty-input");
    const qtyFeedback = document.getElementById("js-qty-feedback");
    const qtyMinusBtn = document.getElementById("js-qty-minus");
    const qtyPlusBtn = document.getElementById("js-qty-plus");
    const addToCartBtn = document.getElementById("js-add-to-cart");
    const buyNowBtn = document.getElementById("js-buy-now");
    const favBtn = document.getElementById("js-detail-fav");

    function renderQuickNav() {
      if (!quickNavEl) return;
      quickNavEl.innerHTML = DATA.FRUITS_DATA.map((fruit) => {
        const isCurrent = fruit.id === currentFruit.id;
        return `
          <button
            type="button"
            class="fruit-quick-chip"
            data-id="${fruit.id}"
            aria-current="${isCurrent ? "true" : "false"}"
          >
            <img src="${APP.encodeAssetPath(fruit.image)}" alt="" />
            <span>${fruit.name}</span>
          </button>
        `;
      }).join("");
    }

    function validateQty() {
      const raw = qtyInput.value.trim();
      if (raw === "") {
        qtyInput.setAttribute("aria-invalid", "true");
        qtyFeedback.className = "form-feedback form-feedback--error";
        qtyFeedback.textContent = "請輸入購買數量（不可為空白）。";
        return null;
      }

      const num = Number(raw);
      if (!Number.isInteger(num)) {
        qtyInput.setAttribute("aria-invalid", "true");
        qtyFeedback.className = "form-feedback form-feedback--error";
        qtyFeedback.textContent = "購買數量必須為整數。";
        return null;
      }

      if (num < 1) {
        qtyInput.setAttribute("aria-invalid", "true");
        qtyFeedback.className = "form-feedback form-feedback--error";
        qtyFeedback.textContent = "購買數量至少需為 1 份。";
        return null;
      }

      if (num > currentFruit.stock) {
        qtyInput.setAttribute("aria-invalid", "true");
        qtyFeedback.className = "form-feedback form-feedback--error";
        qtyFeedback.textContent = `超過今日可用庫存上限（最多 ${currentFruit.stock} 份）。`;
        return null;
      }

      qtyInput.removeAttribute("aria-invalid");
      qtyFeedback.className = "form-feedback";
      qtyFeedback.textContent = "";
      return num;
    }

    function updatePriceSummary() {
      const spec = currentFruit.specs[selectedSpecIdx] || currentFruit.specs[0];
      document.getElementById("js-detail-price").textContent = APP.formatNT(spec.price);
      document.getElementById("js-detail-spec-summary").textContent = spec.label;

      const validQty = parseInt(qtyInput.value, 10);
      const safeQty = Number.isInteger(validQty) && validQty >= 1 ? validQty : 1;
      document.getElementById("js-line-subtotal").innerHTML = `小計：<strong>${APP.formatNT(spec.price * safeQty)}</strong>`;
    }

    function syncFavButton() {
      const isFav = APP.Store.isFavorite(currentFruit.id);
      favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
      favBtn.textContent = isFav ? "♥ 已收藏商品" : "♡ 加入收藏";
    }

    function renderSpecs() {
      const specListEl = document.getElementById("js-spec-list");
      specListEl.innerHTML = currentFruit.specs
        .map((spec, idx) => {
          const pressed = idx === selectedSpecIdx ? "true" : "false";
          return `
            <button type="button" class="spec-option" data-spec-idx="${idx}" aria-pressed="${pressed}">
              <span>${spec.label}</span>
              <span class="spec-option__price">${APP.formatNT(spec.price)}</span>
            </button>
          `;
        })
        .join("");
    }

    function renderRelated() {
      const relatedGrid = document.getElementById("js-related-grid");
      if (!relatedGrid) return;
      const others = DATA.FRUITS_DATA.filter((f) => f.id !== currentFruit.id);
      const sameCategory = others.filter((f) => f.category === currentFruit.category);
      const remaining = others.filter((f) => f.category !== currentFruit.category);
      const picks = [...sameCategory, ...remaining].slice(0, 3);
      relatedGrid.innerHTML = picks.map((f) => APP.createProductCardHTML(f)).join("");
    }

    function renderFruitDetail(animateTransition) {
      selectedSpecIdx = 0;

      document.title = `${currentFruit.name}｜宏錦水果行`;
      document.getElementById("js-breadcrumb-name").textContent = currentFruit.name;
      document.getElementById("js-banner-title").textContent = currentFruit.name;
      document.getElementById("js-detail-badge").textContent = currentFruit.badge;
      document.getElementById("js-detail-sku").textContent = `貨號：${currentFruit.sku} ・ ${currentFruit.category}`;
      document.getElementById("js-detail-name").textContent = currentFruit.name;
      document.getElementById("js-detail-subtitle").textContent = currentFruit.subtitle;

      const imgEl = document.getElementById("js-detail-img");
      imgEl.src = APP.encodeAssetPath(currentFruit.image);
      imgEl.alt = `${currentFruit.name}商品照`;

      document.getElementById("js-fact-origin").textContent = currentFruit.origin;
      document.getElementById("js-fact-brix").textContent = `${currentFruit.sweetnessBrix}° Brix`;
      document.getElementById("js-fact-stock").textContent = `${currentFruit.stock} 份`;
      document.getElementById("js-max-stock").textContent = String(currentFruit.stock);

      document.getElementById("js-detail-stars").textContent = APP.renderStars(currentFruit.sweetnessStars);
      document.getElementById("js-brix-label").textContent = `${currentFruit.sweetnessBrix}° Brix（滿分 20°）`;
      const pct = Math.min(100, Math.round((currentFruit.sweetnessBrix / 20) * 100));
      document.getElementById("js-brix-fill").style.width = `${pct}%`;

      qtyInput.max = String(currentFruit.stock);
      qtyInput.value = "1";
      validateQty();

      renderSpecs();
      updatePriceSummary();
      syncFavButton();

      document.getElementById("js-tab-desc-text").textContent = currentFruit.description;
      document.getElementById("js-tab-storage-text").textContent = currentFruit.storageTip;

      const seasonBadgesEl = document.getElementById("js-season-badges");
      seasonBadgesEl.innerHTML = Array.from({ length: 12 }, (_, i) => {
        const m = i + 1;
        const isPeak = currentFruit.seasons.includes(m);
        return `<span class="season-month ${isPeak ? "is-peak" : ""}">${m} 月${isPeak ? " ★" : ""}</span>`;
      }).join("");

      renderQuickNav();
      renderRelated();

      if (animateTransition && detailStageEl && !APP.Anim.prefersReducedMotion() && APP.Anim.hasGSAP()) {
        APP.Anim.killTweens(detailStageEl);
        global.gsap.fromTo(
          detailStageEl,
          { opacity: 0.35, y: 14 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power2.out", clearProps: "transform,opacity" }
        );
      }
    }

    /* 快速切換不同水果 */
    if (quickNavEl) {
      quickNavEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".fruit-quick-chip");
        if (!btn) return;
        const found = APP.getFruitById(btn.dataset.id);
        if (!found || found.id === currentFruit.id) return;
        currentFruit = found;
        const nextUrl = `product-detail.html?id=${encodeURIComponent(currentFruit.id)}`;
        global.history.replaceState(null, "", nextUrl);
        renderFruitDetail(true);
      });
    }

    /* 規格選擇 */
    document.getElementById("js-spec-list").addEventListener("click", (e) => {
      const btn = e.target.closest(".spec-option");
      if (!btn) return;
      selectedSpecIdx = parseInt(btn.dataset.specIdx, 10) || 0;
      renderSpecs();
      updatePriceSummary();
    });

    /* 數量加減與輸入驗證 */
    qtyMinusBtn.addEventListener("click", () => {
      const currentVal = parseInt(qtyInput.value, 10) || 1;
      qtyInput.value = String(Math.max(1, currentVal - 1));
      validateQty();
      updatePriceSummary();
    });

    qtyPlusBtn.addEventListener("click", () => {
      const currentVal = parseInt(qtyInput.value, 10) || 0;
      qtyInput.value = String(Math.min(currentFruit.stock, currentVal + 1));
      validateQty();
      updatePriceSummary();
    });

    qtyInput.addEventListener("input", () => {
      validateQty();
      updatePriceSummary();
    });

    /* 加入購物車 / 立即購買 */
    function handlePurchase(redirectToCart) {
      const validQty = validateQty();
      if (validQty === null) {
        qtyInput.focus();
        APP.showToast("請先修正購買數量", "error");
        return;
      }

      const spec = currentFruit.specs[selectedSpecIdx] || currentFruit.specs[0];
      APP.Store.addToCart({
        id: currentFruit.id,
        name: currentFruit.name,
        spec: spec.label,
        price: spec.price,
        qty: validQty,
        image: currentFruit.image
      });

      if (redirectToCart) {
        global.location.href = "cart.html";
      } else {
        APP.showToast(`已加入 ${validQty} 份「${currentFruit.name}（${spec.label}）」`, "success");
      }
    }

    addToCartBtn.addEventListener("click", () => handlePurchase(false));
    buyNowBtn.addEventListener("click", () => handlePurchase(true));

    favBtn.addEventListener("click", () => {
      const added = APP.Store.toggleFavorite(currentFruit.id);
      syncFavButton();
      APP.showToast(added ? `已收藏「${currentFruit.name}」` : `已取消收藏「${currentFruit.name}」`, "info");
    });

    /* 詳情頁籤切換（支援滑鼠點擊與左右方向鍵） */
    const tabButtons = Array.from(document.querySelectorAll('.tab-btn[role="tab"]'));
    function activateTab(targetBtn) {
      tabButtons.forEach((btn) => {
        const selected = btn === targetBtn;
        btn.setAttribute("aria-selected", selected ? "true" : "false");
        const panel = document.getElementById(btn.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
    }

    tabButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => activateTab(btn));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          const next = tabButtons[(idx + 1) % tabButtons.length];
          next.focus();
          activateTab(next);
        } else if (e.key === "ArrowLeft") {
          const prev = tabButtons[(idx - 1 + tabButtons.length) % tabButtons.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });

    /* 初始渲染 */
    renderFruitDetail(false);
  });
})(window);
