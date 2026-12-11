/* ==========================================================================
   宏錦水果行 — 購物車與模擬結帳腳本 (js/cart.js)
   包含：
   1. D 類：購物車復原 (Undo) 與重做 (Redo) 按鈕及鍵盤快捷鍵
   2. 商品數量即時更新、刪除、清空與滿額免運計算
   3. 優惠碼驗證 (HONGJIN100 / FRUIT88) 與收件表單完整中文驗證
   4. 送出模擬訂單並寫入會員歷史訂單紀錄
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("cart");

    let activeCoupon = null;

    const listEl = document.getElementById("js-cart-items-list");
    const emptyEl = document.getElementById("js-cart-empty");
    const undoBtn = document.getElementById("js-cart-undo");
    const redoBtn = document.getElementById("js-cart-redo");
    const clearBtn = document.getElementById("js-cart-clear");
    const historyStatusEl = document.getElementById("js-cart-history-status");

    const couponInput = document.getElementById("js-coupon-input");
    const couponBtn = document.getElementById("js-apply-coupon");
    const couponFeedback = document.getElementById("js-coupon-feedback");

    const ckForm = document.getElementById("js-checkout-form");
    const ckName = document.getElementById("js-ck-name");
    const ckPhone = document.getElementById("js-ck-phone");
    const ckAddress = document.getElementById("js-ck-address");
    const ckSlot = document.getElementById("js-ck-slot");
    const ckFeedback = document.getElementById("js-ck-feedback");
    const submitOrderBtn = document.getElementById("js-submit-order");

    /* 預填會員預設收件資料方便操作 */
    const member = APP.Store.getMember();
    if (member) {
      ckName.value = member.name || "";
      ckPhone.value = member.phone || "";
      ckAddress.value = member.defaultAddress || "";
    }

    function computeTotals(subtotal) {
      const shipping =
        subtotal === 0 || subtotal >= DATA.SITE_CONFIG.freeShippingThreshold
          ? 0
          : DATA.SITE_CONFIG.shippingFee;

      let discount = 0;
      if (activeCoupon && subtotal >= activeCoupon.minSpend) {
        if (activeCoupon.type === "fixed") {
          discount = Math.min(subtotal, activeCoupon.value);
        } else if (activeCoupon.type === "percent") {
          discount = Math.round(subtotal * (1 - activeCoupon.value));
        }
      }

      const total = Math.max(0, subtotal + shipping - discount);
      return { subtotal, shipping, discount, total };
    }

    function renderCart() {
      const items = APP.Store.getCart();
      const canUndo = APP.Store.canUndo();
      const canRedo = APP.Store.canRedo();

      undoBtn.disabled = !canUndo;
      redoBtn.disabled = !canRedo;
      clearBtn.disabled = items.length === 0;
      submitOrderBtn.disabled = items.length === 0;

      if (items.length === 0) {
        listEl.innerHTML = "";
        emptyEl.hidden = false;
      } else {
        emptyEl.hidden = true;
        listEl.innerHTML = items
          .map(
            (item) => `
          <article class="cart-item-card" data-key="${item.key}">
            <img class="cart-item-card__img" src="${APP.encodeAssetPath(item.image)}" alt="${item.name}" />
            <div style="display: flex; flex-direction: column; gap: 0.4rem;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem;">
                <div>
                  <h3 style="margin: 0; font-size: 1.05rem; color: var(--color-primary);">${item.name}</h3>
                  <span style="font-size: 0.84rem; color: var(--color-text-muted);">${item.spec}</span>
                  ${item.note ? `<div style="font-size: 0.8rem; color: var(--color-accent); margin-top: 0.2rem;">${item.note}</div>` : ""}
                </div>
                <button type="button" class="btn btn-sm btn-ghost js-remove-item" data-key="${item.key}" aria-label="刪除 ${item.name}">
                  ✕ 刪除
                </button>
              </div>
              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: 0.25rem;">
                <div class="qty-stepper">
                  <button type="button" class="js-qty-dec" data-key="${item.key}" aria-label="減少 ${item.name} 數量">−</button>
                  <input
                    type="number"
                    class="js-qty-box"
                    data-key="${item.key}"
                    value="${item.qty}"
                    min="1"
                    max="99"
                    aria-label="${item.name} 數量"
                  />
                  <button type="button" class="js-qty-inc" data-key="${item.key}" aria-label="增加 ${item.name} 數量">+</button>
                </div>
                <strong style="font-size: 1.1rem; color: var(--color-accent);">${APP.formatNT(item.price * item.qty)}</strong>
              </div>
            </div>
          </article>
        `
          )
          .join("");
      }

      /* 更新免運進度與金額摘要 */
      const subtotal = APP.Store.getCartSubtotal();
      const threshold = DATA.SITE_CONFIG.freeShippingThreshold;
      const shippingPct = Math.min(100, Math.round((subtotal / threshold) * 100));
      document.getElementById("js-shipping-bar").style.width = `${shippingPct}%`;

      if (subtotal === 0) {
        document.getElementById("js-shipping-hint").textContent = `全館滿 ${APP.formatNT(threshold)} 享免費低溫宅配`;
      } else if (subtotal >= threshold) {
        document.getElementById("js-shipping-hint").textContent = "✓ 恭喜！本筆訂單已享免低溫運費優惠";
      } else {
        document.getElementById("js-shipping-hint").textContent = `再選購 ${APP.formatNT(threshold - subtotal)} 即可享免運優惠`;
      }

      if (activeCoupon && subtotal < activeCoupon.minSpend) {
        couponFeedback.className = "form-feedback form-feedback--error";
        couponFeedback.textContent = `優惠碼 ${activeCoupon.code} 需滿 ${APP.formatNT(activeCoupon.minSpend)} 方可折抵。`;
      }

      const totals = computeTotals(subtotal);
      document.getElementById("js-sum-subtotal").textContent = APP.formatNT(totals.subtotal);
      document.getElementById("js-sum-shipping").textContent = totals.shipping === 0 ? "免運費" : APP.formatNT(totals.shipping);
      document.getElementById("js-sum-discount").textContent = `-${APP.formatNT(totals.discount)}`;
      document.getElementById("js-sum-total").textContent = APP.formatNT(totals.total);
    }

    /* 購物車項目事件委派 */
    listEl.addEventListener("click", (e) => {
      const removeBtn = e.target.closest(".js-remove-item");
      if (removeBtn) {
        APP.Store.removeFromCart(removeBtn.dataset.key);
        renderCart();
        historyStatusEl.textContent = "已移除項目，可點擊「復原上一步」還原。";
        APP.showToast("已移除商品（可按復原救回）", "info");
        return;
      }

      const decBtn = e.target.closest(".js-qty-dec");
      if (decBtn) {
        const item = APP.Store.getCart().find((i) => i.key === decBtn.dataset.key);
        if (!item) return;
        APP.Store.updateCartQty(item.key, item.qty - 1);
        renderCart();
        return;
      }

      const incBtn = e.target.closest(".js-qty-inc");
      if (incBtn) {
        const item = APP.Store.getCart().find((i) => i.key === incBtn.dataset.key);
        if (!item) return;
        APP.Store.updateCartQty(item.key, item.qty + 1);
        renderCart();
      }
    });

    listEl.addEventListener("change", (e) => {
      const qtyBox = e.target.closest(".js-qty-box");
      if (!qtyBox) return;
      const val = parseInt(qtyBox.value, 10);
      if (Number.isNaN(val) || val < 1 || val > 99) {
        APP.showToast("數量請輸入 1 至 99 之間的整數", "error");
        renderCart();
        return;
      }
      APP.Store.updateCartQty(qtyBox.dataset.key, val);
      renderCart();
    });

    /* Undo / Redo 與清空 */
    function handleUndo() {
      if (APP.Store.undoCart()) {
        renderCart();
        historyStatusEl.textContent = "已復原上一筆購物車狀態。";
        APP.showToast("已復原購物車變更", "success");
      }
    }

    function handleRedo() {
      if (APP.Store.redoCart()) {
        renderCart();
        historyStatusEl.textContent = "已重做下一步購物車狀態。";
        APP.showToast("已重做購物車變更", "info");
      }
    }

    undoBtn.addEventListener("click", handleUndo);
    redoBtn.addEventListener("click", handleRedo);

    clearBtn.addEventListener("click", () => {
      APP.Store.clearCart();
      renderCart();
      historyStatusEl.textContent = "已清空購物車，若誤按可點擊「復原上一步」。";
      APP.showToast("已清空購物車（支援復原）", "info");
    });

    document.addEventListener("keydown", (e) => {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    });

    /* 優惠碼套用 */
    couponBtn.addEventListener("click", () => {
      const code = couponInput.value.trim().toUpperCase();
      if (!code) {
        activeCoupon = null;
        couponFeedback.className = "form-feedback form-feedback--error";
        couponFeedback.textContent = "請先輸入優惠碼（例如 HONGJIN100 或 FRUIT88）。";
        renderCart();
        return;
      }

      const found = DATA.COUPONS[code];
      if (!found) {
        activeCoupon = null;
        couponFeedback.className = "form-feedback form-feedback--error";
        couponFeedback.textContent = `無效的優惠碼「${code}」，請確認拼字是否正確。`;
        renderCart();
        return;
      }

      activeCoupon = found;
      const subtotal = APP.Store.getCartSubtotal();
      if (subtotal < found.minSpend) {
        couponFeedback.className = "form-feedback form-feedback--error";
        couponFeedback.textContent = `已記錄優惠碼 ${found.code}，消費滿 ${APP.formatNT(found.minSpend)} 即自動折抵。`;
      } else {
        couponFeedback.className = "form-feedback form-feedback--success";
        couponFeedback.textContent = `✓ 已套用優惠：${found.label}`;
      }
      renderCart();
    });

    /* 模擬結帳表單驗證 */
    ckForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const items = APP.Store.getCart();
      if (items.length === 0) {
        ckFeedback.className = "form-feedback form-feedback--error";
        ckFeedback.textContent = "購物車內沒有商品，請先挑選水果後再結帳。";
        return;
      }

      const nameVal = ckName.value.trim();
      const phoneRaw = ckPhone.value.trim().replace(/[-\s]/g, "");
      const addrVal = ckAddress.value.trim();

      [ckName, ckPhone, ckAddress].forEach((el) => el.removeAttribute("aria-invalid"));

      if (nameVal.length < 2) {
        ckName.setAttribute("aria-invalid", "true");
        ckFeedback.className = "form-feedback form-feedback--error";
        ckFeedback.textContent = "請輸入正確的收件人姓名（至少 2 個字）。";
        ckName.focus();
        return;
      }

      if (!/^09\d{8}$/.test(phoneRaw)) {
        ckPhone.setAttribute("aria-invalid", "true");
        ckFeedback.className = "form-feedback form-feedback--error";
        ckFeedback.textContent = "手機格式不正確，請輸入 09 開頭的 10 碼數字。";
        ckPhone.focus();
        return;
      }

      if (addrVal.length < 6) {
        ckAddress.setAttribute("aria-invalid", "true");
        ckFeedback.className = "form-feedback form-feedback--error";
        ckFeedback.textContent = "請輸入完整的低溫宅配收件地址（至少 6 個字）。";
        ckAddress.focus();
        return;
      }

      ckFeedback.textContent = "";
      const totals = computeTotals(APP.Store.getCartSubtotal());
      const now = new Date();
      const orderId = `HJ${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(Math.floor(10 + Math.random() * 89))}`;

      const newOrder = {
        orderId,
        createdAt: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
        status: "產地分級包裝中",
        statusStep: 1,
        receiver: nameVal,
        address: addrVal,
        deliverySlot: ckSlot.value,
        total: totals.total,
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          spec: i.spec,
          price: i.price,
          qty: i.qty,
          image: i.image
        }))
      };

      APP.Store.addOrder(newOrder);
      APP.Store.resetCartAfterCheckout();
      activeCoupon = null;
      couponInput.value = "";
      couponFeedback.textContent = "";

      const successBox = document.getElementById("js-order-success-box");
      document.getElementById("js-new-order-summary").textContent =
        `訂單編號：${orderId}｜收件人：${nameVal}（${ckSlot.value}）｜實付金額：${APP.formatNT(totals.total)}`;
      successBox.hidden = false;
      successBox.scrollIntoView({ behavior: "smooth", block: "center" });

      renderCart();
      APP.showToast(`訂單 ${orderId} 已成立！`, "success");
    });

    renderCart();
  });
})(window);
