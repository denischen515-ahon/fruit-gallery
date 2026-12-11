/* ==========================================================================
   宏錦水果行 — 客製禮盒組裝腳本 (js/gift-box.js)
   包含：
   1. C 類：三步驟精靈組裝（選盒型 → 挑水果 → 寫賀卡與加入購物車）
   2. D 類：Pointer 拖曳水果入盒 ＋ 盒外釋放彈簧回位動畫
   3. 完整鍵盤與手機點擊替代加入/移除操作＋賀詞字數檢核
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("giftbox");

    const state = {
      step: 1,
      selectedBox: DATA.GIFT_BOXES[1], // 預設 9 入禮盒
      slots: [] // Array of fruit objects
    };

    /* DOM 參照 */
    const boxChoicesEl = document.getElementById("js-box-choices");
    const dragPoolEl = document.getElementById("js-drag-pool");
    const dropzoneEl = document.getElementById("js-box-dropzone");
    const slotsGridEl = document.getElementById("js-slots-grid");
    const slotStatusEl = document.getElementById("js-slot-status");
    const boxTitleEl = document.getElementById("js-box-title");
    const boxTotalEl = document.getElementById("js-box-total");
    const step2FeedbackEl = document.getElementById("js-step2-feedback");
    const cardMsgEl = document.getElementById("js-card-message");
    const cardSenderEl = document.getElementById("js-card-sender");
    const cardCountEl = document.getElementById("js-card-count");
    const cardFeedbackEl = document.getElementById("js-card-feedback");

    function setStep(nextStep) {
      state.step = nextStep;
      [1, 2, 3].forEach((n) => {
        const panel = document.getElementById(`js-step-panel-${n}`);
        const pill = document.getElementById(`js-step-pill-${n}`);
        if (panel) panel.hidden = n !== nextStep;
        if (pill) {
          pill.classList.toggle("is-active", n === nextStep);
          pill.classList.toggle("is-done", n < nextStep);
        }
      });

      if (nextStep === 2) {
        renderSlots();
      } else if (nextStep === 3) {
        renderStep3Summary();
      }
    }

    /* 步驟 1：渲染盒型選擇 */
    function renderBoxChoices() {
      boxChoicesEl.innerHTML = DATA.GIFT_BOXES.map((box) => {
        const pressed = box.id === state.selectedBox.id ? "true" : "false";
        return `
          <button type="button" class="box-choice-card" data-box-id="${box.id}" aria-pressed="${pressed}">
            <span class="badge badge--gold">容量：${box.capacity} 格</span>
            <h3 style="margin: 0.25rem 0 0; color: var(--color-primary);">${box.name}</h3>
            <p style="margin: 0; font-size: 0.9rem; color: var(--color-text-muted);">${box.desc}</p>
            <strong style="margin-top: auto; color: var(--color-accent);">禮盒包裝費 ${APP.formatNT(box.boxFee)}</strong>
          </button>
        `;
      }).join("");
    }

    boxChoicesEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".box-choice-card");
      if (!btn) return;
      const found = DATA.GIFT_BOXES.find((b) => b.id === btn.dataset.boxId);
      if (!found) return;
      state.selectedBox = found;
      if (state.slots.length > found.capacity) {
        state.slots = state.slots.slice(0, found.capacity);
        APP.showToast(`已切換為 ${found.capacity} 格盒型，多出水果已自動調整`, "info");
      }
      renderBoxChoices();
    });

    /* 計算禮盒價格（單份水果價格以單品價 55% 四捨五入估算單顆/小份禮盒格單價，確保禮盒價格合理） */
    function getFruitSlotUnitPrice(fruit) {
      return Math.max(45, Math.round((fruit.price * 0.45) / 5) * 5);
    }

    function calculateBoxTotal() {
      const fruitSum = state.slots.reduce((sum, f) => sum + getFruitSlotUnitPrice(f), 0);
      return state.selectedBox.boxFee + fruitSum;
    }

    function addFruitToSlot(fruitId) {
      const fruit = APP.getFruitById(fruitId);
      if (!fruit) return false;
      if (state.slots.length >= state.selectedBox.capacity) {
        step2FeedbackEl.className = "form-feedback form-feedback--error";
        step2FeedbackEl.textContent = `禮盒 ${state.selectedBox.capacity} 個槽位已滿，請先移除部分水果或更換更大盒型。`;
        APP.showToast("禮盒槽位已滿！", "error");
        return false;
      }
      step2FeedbackEl.textContent = "";
      state.slots.push(fruit);
      renderSlots();
      return true;
    }

    function renderSlots() {
      boxTitleEl.textContent = state.selectedBox.name;
      slotStatusEl.textContent = `已放入 ${state.slots.length} / ${state.selectedBox.capacity} 格（包裝費 ${APP.formatNT(state.selectedBox.boxFee)}）`;
      boxTotalEl.textContent = APP.formatNT(calculateBoxTotal());

      const cells = [];
      for (let i = 0; i < state.selectedBox.capacity; i += 1) {
        const fruit = state.slots[i];
        if (fruit) {
          cells.push(`
            <div class="gift-slot is-filled">
              <button type="button" class="gift-slot__remove" data-slot-idx="${i}" aria-label="從第 ${i + 1} 格移除${fruit.name}">✕</button>
              <img src="${APP.encodeAssetPath(fruit.image)}" alt="${fruit.name}" />
              <span>${fruit.name}</span>
              <strong style="color: var(--color-accent);">${APP.formatNT(getFruitSlotUnitPrice(fruit))}</strong>
            </div>
          `);
        } else {
          cells.push(`
            <div class="gift-slot">
              <span style="color: var(--color-text-muted);">空槽位 ${i + 1}</span>
            </div>
          `);
        }
      }
      slotsGridEl.innerHTML = cells.join("");
    }

    slotsGridEl.addEventListener("click", (e) => {
      const removeBtn = e.target.closest(".gift-slot__remove");
      if (!removeBtn) return;
      const idx = parseInt(removeBtn.dataset.slotIdx, 10);
      if (!Number.isNaN(idx)) {
        state.slots.splice(idx, 1);
        step2FeedbackEl.textContent = "";
        renderSlots();
      }
    });

    /* 渲染可拖曳/點選水果池 */
    function renderDragPool() {
      dragPoolEl.innerHTML = DATA.FRUITS_DATA.map((fruit) => {
        const slotPrice = getFruitSlotUnitPrice(fruit);
        return `
          <div class="drag-fruit-card" data-fruit-id="${fruit.id}">
            <img src="${APP.encodeAssetPath(fruit.image)}" alt="${fruit.name}" />
            <strong style="font-size: 0.9rem; color: var(--color-primary);">${fruit.name}</strong>
            <span style="font-size: 0.8rem; color: var(--color-accent); font-weight: 700;">+${APP.formatNT(slotPrice)} / 格</span>
            <button type="button" class="btn btn-sm btn-outline js-add-slot-btn" data-id="${fruit.id}">+ 放入禮盒</button>
          </div>
        `;
      }).join("");
    }

    /* 鍵盤與手機點擊放入按鈕 */
    dragPoolEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-add-slot-btn");
      if (!btn) return;
      if (addFruitToSlot(btn.dataset.id)) {
        const fruit = APP.getFruitById(btn.dataset.id);
        APP.showToast(`已將「${fruit.name}」放入禮盒`, "success");
      }
    });

    /* Pointer 拖曳與彈簧回位邏輯 */
    let activeDrag = null;

    function isInsideDropzone(clientX, clientY) {
      const rect = dropzoneEl.getBoundingClientRect();
      return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    }

    function springBackAndRemoveGhost(ghostEl, originRect) {
      if (APP.Anim.prefersReducedMotion()) {
        ghostEl.remove();
        return;
      }

      if (APP.Anim.hasGSAP()) {
        global.gsap.to(ghostEl, {
          left: originRect.left + originRect.width / 2 - 56,
          top: originRect.top + originRect.height / 2 - 56,
          scale: 0.8,
          opacity: 0,
          duration: 0.55,
          ease: "elastic.out(1, 0.55)",
          onComplete: () => ghostEl.remove()
        });
      } else {
        ghostEl.animate(
          [
            { opacity: 1, transform: "scale(1)" },
            {
              opacity: 0,
              transform: `translate(${originRect.left - ghostEl.offsetLeft}px, ${originRect.top - ghostEl.offsetTop}px) scale(0.8)`
            }
          ],
          { duration: 380, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
        ).onfinish = () => ghostEl.remove();
      }
    }

    dragPoolEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const card = e.target.closest(".drag-fruit-card");
      if (!card) return;
      const fruit = APP.getFruitById(card.dataset.fruitId);
      if (!fruit) return;

      const originRect = card.getBoundingClientRect();
      activeDrag = {
        fruit,
        originRect,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        ghost: null
      };
    });

    global.addEventListener("pointermove", (e) => {
      if (!activeDrag) return;
      const dist = Math.hypot(e.clientX - activeDrag.startX, e.clientY - activeDrag.startY);
      if (!activeDrag.moved && dist < 8) return;

      if (!activeDrag.moved) {
        activeDrag.moved = true;
        const ghost = document.createElement("div");
        ghost.className = "drag-ghost";
        ghost.innerHTML = `<img src="${APP.encodeAssetPath(activeDrag.fruit.image)}" alt="" /><div style="font-size:0.78rem;font-weight:700;">${activeDrag.fruit.name}</div>`;
        document.body.appendChild(ghost);
        activeDrag.ghost = ghost;
      }

      activeDrag.ghost.style.left = `${e.clientX - 56}px`;
      activeDrag.ghost.style.top = `${e.clientY - 56}px`;

      dropzoneEl.classList.toggle("is-drag-over", isInsideDropzone(e.clientX, e.clientY));
    });

    function finishDrag(e) {
      if (!activeDrag) return;
      const dragSession = activeDrag;
      activeDrag = null;
      dropzoneEl.classList.remove("is-drag-over");

      if (!dragSession.moved || !dragSession.ghost) return;

      if (isInsideDropzone(e.clientX, e.clientY)) {
        dragSession.ghost.remove();
        if (addFruitToSlot(dragSession.fruit.id)) {
          APP.showToast(`已拖曳放入「${dragSession.fruit.name}」`, "success");
        }
      } else {
        springBackAndRemoveGhost(dragSession.ghost, dragSession.originRect);
        APP.showToast("未拖曳至禮盒區域內，水果已自動彈簧回位", "info");
      }
    }

    global.addEventListener("pointerup", finishDrag);
    global.addEventListener("pointercancel", finishDrag);

    /* 步驟按鈕與驗證 */
    document.getElementById("js-to-step-2").addEventListener("click", () => setStep(2));
    document.getElementById("js-back-step-1").addEventListener("click", () => setStep(1));

    document.getElementById("js-clear-slots").addEventListener("click", () => {
      state.slots = [];
      step2FeedbackEl.textContent = "";
      renderSlots();
      APP.showToast("已清空禮盒槽位", "info");
    });

    document.getElementById("js-to-step-3").addEventListener("click", () => {
      if (state.slots.length === 0) {
        step2FeedbackEl.className = "form-feedback form-feedback--error";
        step2FeedbackEl.textContent = "請至少放入 1 項水果再前往填寫賀卡。";
        APP.showToast("請至少選擇 1 項水果入盒", "error");
        return;
      }
      step2FeedbackEl.textContent = "";
      setStep(3);
    });

    document.getElementById("js-back-step-2").addEventListener("click", () => setStep(2));

    function renderStep3Summary() {
      document.getElementById("js-summary-box-name").textContent = `${state.selectedBox.name}（${state.slots.length} / ${state.selectedBox.capacity} 格）`;
      const counts = new Map();
      state.slots.forEach((f) => {
        counts.set(f.id, (counts.get(f.id) || 0) + 1);
      });
      const lines = [`<li>外盒包裝費：<strong>${APP.formatNT(state.selectedBox.boxFee)}</strong></li>`];
      counts.forEach((qty, id) => {
        const f = APP.getFruitById(id);
        lines.push(`<li>${f.name} × ${qty} 格：<strong>${APP.formatNT(getFruitSlotUnitPrice(f) * qty)}</strong></li>`);
      });
      document.getElementById("js-summary-fruits").innerHTML = lines.join("");
      document.getElementById("js-summary-total").textContent = APP.formatNT(calculateBoxTotal());
    }

    function validateCardMessage() {
      const len = cardMsgEl.value.length;
      cardCountEl.textContent = `${len} / 80 字`;
      if (len > 80) {
        cardMsgEl.setAttribute("aria-invalid", "true");
        cardFeedbackEl.className = "form-feedback form-feedback--error";
        cardFeedbackEl.textContent = "賀卡祝福內容不可超過 80 字，請適度精簡。";
        return false;
      }
      cardMsgEl.removeAttribute("aria-invalid");
      cardFeedbackEl.textContent = "";
      return true;
    }

    cardMsgEl.addEventListener("input", validateCardMessage);

    document.getElementById("js-add-giftbox-cart").addEventListener("click", () => {
      if (!validateCardMessage()) {
        cardMsgEl.focus();
        return;
      }

      const fruitNames = [...new Set(state.slots.map((f) => f.name))].join("、");
      const sender = cardSenderEl.value.trim();
      const msg = cardMsgEl.value.trim();
      const noteParts = [`內容物：${fruitNames}`];
      if (sender) noteParts.push(`署名：${sender}`);
      if (msg) noteParts.push(`賀詞：${msg}`);

      APP.Store.addToCart({
        key: `giftbox__${state.selectedBox.id}__${Date.now()}`,
        id: state.selectedBox.id,
        name: `客製禮盒｜${state.selectedBox.name}`,
        spec: `${state.slots.length} 入客製搭配`,
        price: calculateBoxTotal(),
        qty: 1,
        image: state.slots[0] ? state.slots[0].image : "image/01－蘋果.png",
        note: noteParts.join("｜")
      });

      APP.showToast("已將專屬客製禮盒加入購物車！", "success");
      state.slots = [];
      cardMsgEl.value = "";
      cardSenderEl.value = "";
      validateCardMessage();
      setStep(1);
    });

    /* 初始化 */
    renderBoxChoices();
    renderDragPool();
    setStep(1);
  });
})(window);
