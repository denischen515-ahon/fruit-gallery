/* ==========================================================================
   宏錦水果行 — 會員專區與訂單查詢腳本 (js/member.js)
   包含：
   1. 會員資料讀取與表單驗證儲存
   2. 歷史訂單搜尋與四段式冷鏈物流狀態進度條
   3. 一鍵「再次購買」帶入購物車與我的收藏清單管理
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("member");

    const mbForm = document.getElementById("js-member-form");
    const mbName = document.getElementById("js-mb-name");
    const mbPhone = document.getElementById("js-mb-phone");
    const mbEmail = document.getElementById("js-mb-email");
    const mbAddr = document.getElementById("js-mb-addr");
    const mbFeedback = document.getElementById("js-mb-feedback");

    const orderSearchInput = document.getElementById("js-order-search");
    const orderSearchReset = document.getElementById("js-order-search-reset");
    const ordersListEl = document.getElementById("js-orders-list");
    const favGridEl = document.getElementById("js-favorites-grid");
    const favEmptyEl = document.getElementById("js-favorites-empty");

    /* 載入會員資料 */
    const member = APP.Store.getMember();
    document.getElementById("js-member-level").textContent = member.level || "金果 VIP 會員";
    mbName.value = member.name || "";
    mbPhone.value = member.phone || "";
    mbEmail.value = member.email || "";
    mbAddr.value = member.defaultAddress || "";

    mbForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = mbName.value.trim();
      const phoneVal = mbPhone.value.trim();
      const emailVal = mbEmail.value.trim();
      const addrVal = mbAddr.value.trim();

      if (nameVal.length < 2 || !emailVal.includes("@") || addrVal.length < 5) {
        mbFeedback.className = "form-feedback form-feedback--error";
        mbFeedback.textContent = "請填寫完整且格式正確的姓名、電子信箱與宅配地址。";
        return;
      }

      APP.Store.saveMember({
        name: nameVal,
        phone: phoneVal,
        email: emailVal,
        defaultAddress: addrVal,
        level: member.level || "金果 VIP 會員"
      });
      mbFeedback.className = "form-feedback form-feedback--success";
      mbFeedback.textContent = "✓ 會員資料已更新並儲存（將自動帶入下次結帳）。";
      APP.showToast("已儲存會員資料", "success");
    });

    /* 渲染訂單清單 */
    const stepLabels = ["已收單", "產地分級包裝", "低溫配送中", "已送達"];

    function renderOrders(keyword = "") {
      const kw = keyword.trim().toLowerCase();
      const orders = APP.Store.getOrders().filter((ord) => {
        if (!kw) return true;
        return (
          ord.orderId.toLowerCase().includes(kw) ||
          (ord.receiver && ord.receiver.toLowerCase().includes(kw))
        );
      });

      if (orders.length === 0) {
        ordersListEl.innerHTML = `
          <div class="empty-state">
            <h3>查無符合「${keyword}」的訂單</h3>
            <p>請確認訂單編號是否正確，或點擊「顯示全部」。</p>
          </div>
        `;
        return;
      }

      ordersListEl.innerHTML = orders
        .map((ord) => {
          const stepIdx = typeof ord.statusStep === "number" ? ord.statusStep : 1;
          const progressHTML = stepLabels
            .map((label, idx) => `<div class="order-step ${idx <= stepIdx ? "is-reached" : ""}">${label}</div>`)
            .join("");

          const itemsHTML = (ord.items || [])
            .map(
              (item) => `
            <div class="combo-item-row">
              <img src="${APP.encodeAssetPath(item.image || "image/01－蘋果.png")}" alt="${item.name}" />
              <div style="flex: 1;">
                <strong>${item.name}</strong> × ${item.qty}
                <div style="font-size: 0.78rem; color: var(--color-text-muted);">${item.spec}</div>
              </div>
              <span>${APP.formatNT(item.price * item.qty)}</span>
            </div>
          `
            )
            .join("");

          return `
            <article class="order-card">
              <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem;">
                <div>
                  <span class="badge">${ord.status}</span>
                  <h3 style="margin: 0.35rem 0 0; color: var(--color-primary);">訂單編號：${ord.orderId}</h3>
                </div>
                <span style="font-size: 0.85rem; color: var(--color-text-muted);">下單時間：${ord.createdAt}</span>
              </div>

              <div class="order-progress" aria-label="配送進度">${progressHTML}</div>

              <div class="combo-items-list">${itemsHTML}</div>

              <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; margin-top: 0.85rem;">
                <div style="font-size: 0.88rem; color: var(--color-text-muted);">
                  收件人：${ord.receiver}｜${ord.address}
                </div>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <strong style="font-size: 1.15rem; color: var(--color-accent);">總計 ${APP.formatNT(ord.total)}</strong>
                  <button type="button" class="btn btn-sm btn-outline js-reorder-btn" data-order-id="${ord.orderId}">
                    ↻ 再次購買
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    ordersListEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-reorder-btn");
      if (!btn) return;
      const ord = APP.Store.getOrders().find((o) => o.orderId === btn.dataset.orderId);
      if (!ord || !ord.items) return;

      ord.items.forEach((item) => {
        APP.Store.addToCart({
          id: item.id,
          name: item.name,
          spec: item.spec,
          price: item.price,
          qty: item.qty,
          image: item.image
        });
      });
      APP.showToast(`已將訂單 ${ord.orderId} 商品加入購物車`, "success");
    });

    orderSearchInput.addEventListener("input", () => renderOrders(orderSearchInput.value));
    orderSearchReset.addEventListener("click", () => {
      orderSearchInput.value = "";
      renderOrders("");
    });

    /* 渲染收藏清單 */
    function renderFavorites() {
      const favIds = APP.Store.getFavorites();
      const fruits = favIds.map((id) => APP.getFruitById(id)).filter(Boolean);

      if (fruits.length === 0) {
        favGridEl.innerHTML = "";
        favGridEl.hidden = true;
        favEmptyEl.hidden = false;
        return;
      }

      favGridEl.hidden = false;
      favEmptyEl.hidden = true;
      favGridEl.innerHTML = fruits.map((f) => APP.createProductCardHTML(f)).join("");
    }

    /* 若在收藏區取消愛心，即時更新清單 */
    favGridEl.addEventListener("click", (e) => {
      if (e.target.closest(".js-fav-btn")) {
        global.setTimeout(renderFavorites, 30);
      }
    });

    renderOrders();
    renderFavorites();
  });
})(window);
