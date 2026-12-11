/* ==========================================================================
   宏錦水果行 — 產季日曆與季節主題切換腳本 (js/seasonal.js)
   包含：
   1. C 類：月份切換聯動春夏秋冬 CSS 季節主題變數 (--season-*)
   2. A 類：當月盛產水果卡片交錯入場
   3. 支援鍵盤左右方向鍵切換月份與「回到本月」重設
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("seasonal");

    const currentSystemMonth = new Date().getMonth() + 1;
    let selectedMonth = currentSystemMonth;

    const monthTabsEl = document.getElementById("js-month-tabs");
    const seasonBadgeEl = document.getElementById("js-season-badge");
    const seasonTitleEl = document.getElementById("js-season-title");
    const seasonNoteEl = document.getElementById("js-season-note");
    const monthCountEl = document.getElementById("js-month-count");
    const seasonalGridEl = document.getElementById("js-seasonal-grid");
    const resetMonthBtn = document.getElementById("js-reset-month");

    function getSeasonKey(month) {
      if (month >= 3 && month <= 5) return "spring";
      if (month >= 6 && month <= 8) return "summer";
      if (month >= 9 && month <= 11) return "autumn";
      return "winter";
    }

    function applySeasonTheme(month) {
      const key = getSeasonKey(month);
      const theme = DATA.SEASON_THEMES[key];
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--season-bg", theme.bg);
      rootStyle.setProperty("--season-accent", theme.accent);
      rootStyle.setProperty("--season-tint", theme.tint);

      seasonBadgeEl.textContent = theme.label;
      seasonTitleEl.textContent = `${month} 月當季盛產鮮果`;
      seasonNoteEl.textContent = theme.note;
    }

    function renderMonthTabs() {
      monthTabsEl.innerHTML = Array.from({ length: 12 }, (_, idx) => {
        const m = idx + 1;
        const pressed = m === selectedMonth ? "true" : "false";
        return `
          <button
            type="button"
            class="month-btn"
            data-month="${m}"
            aria-pressed="${pressed}"
          >
            ${m} 月
          </button>
        `;
      }).join("");
    }

    function renderSeasonalFruits(month) {
      applySeasonTheme(month);
      const matches = DATA.FRUITS_DATA.filter((f) => f.seasons.includes(month));
      monthCountEl.textContent = `當月共 ${matches.length} 項盛產`;
      seasonalGridEl.innerHTML = matches.map((fruit) => APP.createProductCardHTML(fruit)).join("");
      APP.Anim.staggerCards("#js-seasonal-grid .js-stagger-card");
    }

    function selectMonth(month, shouldFocus) {
      selectedMonth = month;
      renderMonthTabs();
      renderSeasonalFruits(month);
      if (shouldFocus) {
        const activeBtn = monthTabsEl.querySelector(`.month-btn[data-month="${month}"]`);
        if (activeBtn) activeBtn.focus();
      }
    }

    monthTabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".month-btn");
      if (!btn) return;
      const m = parseInt(btn.dataset.month, 10);
      if (!Number.isNaN(m)) {
        selectMonth(m, false);
      }
    });

    monthTabsEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectMonth((selectedMonth % 12) + 1, true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectMonth(selectedMonth === 1 ? 12 : selectedMonth - 1, true);
      }
    });

    resetMonthBtn.addEventListener("click", () => {
      selectMonth(currentSystemMonth, false);
      APP.showToast(`已回到本月（${currentSystemMonth} 月）`, "info");
    });

    /* 初始渲染 */
    selectMonth(selectedMonth, false);
  });
})(window);
