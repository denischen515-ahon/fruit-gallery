/* ==========================================================================
   宏錦水果行 — 關於宏錦與購物須知腳本 (js/about.js)
   包含：
   1. 品牌沿革時間軸交錯進場
   2. 無障礙 FAQ 手風琴展開/收合
   3. 客服與企業採購留言表單驗證
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("about");

    /* 1. 時間軸卡片進場 */
    APP.Anim.staggerCards("#js-timeline-list .js-stagger-card");

    /* 2. 渲染 FAQ 手風琴 */
    const faqListEl = document.getElementById("js-faq-list");
    if (faqListEl) {
      faqListEl.innerHTML = DATA.FAQS.map((item, idx) => {
        const isFirst = idx === 0;
        return `
          <div class="faq-item">
            <button
              type="button"
              class="faq-trigger"
              aria-expanded="${isFirst ? "true" : "false"}"
              aria-controls="faq-panel-${idx}"
            >
              <span>Q${idx + 1}. ${item.q}</span>
              <span aria-hidden="true">${isFirst ? "−" : "+"}</span>
            </button>
            <div id="faq-panel-${idx}" class="faq-panel" ${isFirst ? "" : "hidden"}>
              <p style="margin: 0; padding-top: 0.75rem;">${item.a}</p>
            </div>
          </div>
        `;
      }).join("");

      faqListEl.addEventListener("click", (e) => {
        const trigger = e.target.closest(".faq-trigger");
        if (!trigger) return;
        const expanded = trigger.getAttribute("aria-expanded") === "true";
        const nextState = !expanded;
        trigger.setAttribute("aria-expanded", nextState ? "true" : "false");
        const symbol = trigger.querySelector("span[aria-hidden='true']");
        if (symbol) symbol.textContent = nextState ? "−" : "+";
        const panel = document.getElementById(trigger.getAttribute("aria-controls"));
        if (panel) panel.hidden = !nextState;
      });
    }

    /* 3. 客服留言表單驗證 */
    const ctForm = document.getElementById("js-contact-form");
    const ctName = document.getElementById("js-ct-name");
    const ctEmail = document.getElementById("js-ct-email");
    const ctTopic = document.getElementById("js-ct-topic");
    const ctMsg = document.getElementById("js-ct-msg");
    const ctFeedback = document.getElementById("js-ct-feedback");

    if (ctForm) {
      ctForm.addEventListener("submit", (e) => {
        e.preventDefault();
        [ctName, ctEmail, ctMsg].forEach((el) => el.removeAttribute("aria-invalid"));

        const nameVal = ctName.value.trim();
        const emailVal = ctEmail.value.trim();
        const msgVal = ctMsg.value.trim();

        if (nameVal.length < 2) {
          ctName.setAttribute("aria-invalid", "true");
          ctFeedback.className = "form-feedback form-feedback--error";
          ctFeedback.textContent = "請填寫您的稱呼（至少 2 個字）。";
          ctName.focus();
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          ctEmail.setAttribute("aria-invalid", "true");
          ctFeedback.className = "form-feedback form-feedback--error";
          ctFeedback.textContent = "請輸入正確的電子信箱格式（例如 name@example.com）。";
          ctEmail.focus();
          return;
        }

        if (msgVal.length < 10) {
          ctMsg.setAttribute("aria-invalid", "true");
          ctFeedback.className = "form-feedback form-feedback--error";
          ctFeedback.textContent = "留言內容請至少填寫 10 個字，以便客服為您處理。";
          ctMsg.focus();
          return;
        }

        ctFeedback.className = "form-feedback form-feedback--success";
        ctFeedback.textContent = `✓ 感謝 ${nameVal}！我們已收到您的「${ctTopic.value}」詢問，專員將於 1 個營業日內回覆至 ${emailVal}。`;
        APP.showToast("已成功送出客服留言", "success");
        ctForm.reset();
      });
    }
  });
})(window);
