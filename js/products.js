/* ==========================================================================
   宏錦水果行 — 鮮果選購頁互動腳本 (js/products.js)
   包含：
   1. 分類篩選與關鍵字搜尋（支援網址 ?category= 參數）
   2. A 類動畫：排序後 FLIP 滑動換位（GSAP ＋ 原生 Web Animations API 雙軌）
   3. A 類動畫：篩選切換商品卡片交錯入場
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("products");

    const gridEl = document.getElementById("js-products-grid");
    const emptyEl = document.getElementById("js-empty-state");
    const statusEl = document.getElementById("js-results-status");
    const searchInput = document.getElementById("js-search-input");
    const sortSelect = document.getElementById("js-sort-select");
    const categoryGroup = document.getElementById("js-category-pills");
    const resetBtn = document.getElementById("js-reset-filters");
    const emptyResetBtn = document.getElementById("js-empty-reset");

    const state = {
      category: "全部",
      keyword: "",
      sort: "default"
    };

    /* 讀取網址初始分類參數 */
    const params = new URLSearchParams(global.location.search);
    const urlCat = params.get("category");
    if (urlCat && ["全部", "當季鮮果", "經典日常", "精品禮盒", "進口精選"].includes(urlCat)) {
      state.category = urlCat;
    }

    function syncCategoryButtons() {
      if (!categoryGroup) return;
      categoryGroup.querySelectorAll(".filter-pill").forEach((btn) => {
        const isSelected = btn.dataset.category === state.category;
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      });
    }

    function getFilteredAndSorted() {
      const kw = state.keyword.trim().toLowerCase();
      let list = DATA.FRUITS_DATA.filter((fruit) => {
        const matchCat = state.category === "全部" || fruit.category === state.category;
        if (!matchCat) return false;
        if (!kw) return true;
        return (
          fruit.name.toLowerCase().includes(kw) ||
          fruit.origin.toLowerCase().includes(kw) ||
          fruit.subtitle.toLowerCase().includes(kw) ||
          fruit.category.toLowerCase().includes(kw)
        );
      });

      list = list.slice();
      if (state.sort === "price-asc") {
        list.sort((a, b) => a.price - b.price);
      } else if (state.sort === "price-desc") {
        list.sort((a, b) => b.price - a.price);
      } else if (state.sort === "sweet-desc") {
        list.sort((a, b) => b.sweetnessBrix - a.sweetnessBrix);
      }
      return list;
    }

    /* 重新渲染清單（篩選或搜尋時使用交錯入場） */
    function renderFilteredList() {
      const list = getFilteredAndSorted();
      if (statusEl) {
        statusEl.textContent = `目前顯示 ${list.length} 項商品（共 ${DATA.FRUITS_DATA.length} 項）`;
      }

      if (list.length === 0) {
        gridEl.innerHTML = "";
        gridEl.hidden = true;
        emptyEl.hidden = false;
        return;
      }

      gridEl.hidden = false;
      emptyEl.hidden = true;
      gridEl.innerHTML = list.map((fruit) => APP.createProductCardHTML(fruit)).join("");
      APP.Anim.staggerCards("#js-products-grid .js-stagger-card");
    }

    /* FLIP 座標滑動換位（排序切換時不重建卡片，直接移動既有節點） */
    function animateSortReorder() {
      const sortedList = getFilteredAndSorted();
      if (sortedList.length <= 1) {
        renderFilteredList();
        return;
      }

      const existingCards = new Map();
      gridEl.querySelectorAll(".product-card").forEach((card) => {
        existingCards.set(card.dataset.fruitId, card);
      });

      /* 若 DOM 節點數量與目標不一致則降級直接渲染 */
      if (existingCards.size !== sortedList.length) {
        renderFilteredList();
        return;
      }

      const reduced = APP.Anim.prefersReducedMotion();

      /* 1. First：記錄排序前每張卡片位置，並清理未完成動畫 */
      const firstRects = new Map();
      existingCards.forEach((card, id) => {
        APP.Anim.killTweens(card);
        if (typeof card.getAnimations === "function") {
          card.getAnimations().forEach((anim) => anim.cancel());
        }
        firstRects.set(id, card.getBoundingClientRect());
      });

      /* 2. 重新排列 DOM 順序 */
      const frag = document.createDocumentFragment();
      sortedList.forEach((fruit) => {
        const card = existingCards.get(fruit.id);
        if (card) frag.appendChild(card);
      });
      gridEl.appendChild(frag);

      if (statusEl) {
        statusEl.textContent = `已重新排序：目前顯示 ${sortedList.length} 項商品`;
      }

      if (reduced) return;

      /* 3. Last & Invert & Play：計算位移並平滑滑動至新位置 */
      sortedList.forEach((fruit, index) => {
        const card = existingCards.get(fruit.id);
        const first = firstRects.get(fruit.id);
        if (!card || !first) return;
        const last = card.getBoundingClientRect();
        const deltaX = first.left - last.left;
        const deltaY = first.top - last.top;

        if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;

        if (APP.Anim.hasGSAP()) {
          global.gsap.fromTo(
            card,
            { x: deltaX, y: deltaY },
            {
              x: 0,
              y: 0,
              duration: 0.48,
              delay: Math.min(index * 0.025, 0.2),
              ease: "power2.out",
              clearProps: "transform"
            }
          );
        } else if (typeof card.animate === "function") {
          card.animate(
            [
              { transform: `translate3d(${deltaX}px, ${deltaY}px, 0)` },
              { transform: "translate3d(0, 0, 0)" }
            ],
            {
              duration: 450,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)"
            }
          );
        }
      });
    }

    function resetAllFilters() {
      state.category = "全部";
      state.keyword = "";
      state.sort = "default";
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "default";
      syncCategoryButtons();
      renderFilteredList();
      APP.showToast("已重設所有篩選與排序條件", "info");
    }

    /* 事件綁定 */
    if (categoryGroup) {
      categoryGroup.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-pill");
        if (!btn) return;
        const nextCat = btn.dataset.category;
        if (nextCat === state.category) return;
        state.category = nextCat;
        syncCategoryButtons();
        renderFilteredList();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.keyword = searchInput.value;
        renderFilteredList();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        animateSortReorder();
      });
    }

    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    /* 初始渲染 */
    syncCategoryButtons();
    renderFilteredList();
  });
})(window);
