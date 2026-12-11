/* ==========================================================================
   宏錦水果行 — 智能預算配對與 Canvas 粒子特效 (js/budget-match.js)
   包含：
   1. D 類：嚴格預算輸入驗證（空值、非數字、低於 200、超過 50,000）
   2. D 類：貪婪＋多樣化組合配對演算法，產出 3 套總價 <= 預算的推薦方案
   3. D 類：配對成功 Canvas 粒子慶祝特效（requestAnimationFrame，可中斷重播）
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("budget");

    const formEl = document.getElementById("js-budget-form");
    const budgetInput = document.getElementById("js-budget-input");
    const peopleSelect = document.getElementById("js-people-select");
    const purposeSelect = document.getElementById("js-purpose-select");
    const feedbackEl = document.getElementById("js-budget-feedback");
    const statusEl = document.getElementById("js-match-status");
    const comboGridEl = document.getElementById("js-combo-grid");
    const resetBtn = document.getElementById("js-budget-reset");
    const canvas = document.getElementById("js-confetti-canvas");

    /* Canvas 粒子引擎 */
    const Confetti = (function () {
      let rafId = null;
      let particles = [];

      function stop() {
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
        particles = [];
        if (canvas) {
          const ctx = canvas.getContext("2d");
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      function burst() {
        if (!canvas || APP.Anim.prefersReducedMotion()) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        stop();
        canvas.width = global.innerWidth;
        canvas.height = global.innerHeight;

        const colors = ["#e66b28", "#e8a825", "#1f4e3d", "#4dd18c", "#f39c6b"];
        const originX = canvas.width / 2;
        const originY = Math.min(260, canvas.height * 0.35);

        for (let i = 0; i < 65; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 8;
          particles.push({
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3.5,
            size: 5 + Math.random() * 6,
            color: colors[i % colors.length],
            alpha: 1,
            rotation: Math.random() * Math.PI
          });
        }

        function tick() {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          let alive = 0;

          particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.22; // 重力
            p.vx *= 0.99;
            p.alpha -= 0.013;
            p.rotation += 0.08;

            if (p.alpha > 0 && p.y < canvas.height + 20) {
              alive += 1;
              ctx.save();
              ctx.globalAlpha = Math.max(0, p.alpha);
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);
              ctx.fillStyle = p.color;
              ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
              ctx.restore();
            }
          });

          if (alive > 0) {
            rafId = global.requestAnimationFrame(tick);
          } else {
            stop();
          }
        }

        rafId = global.requestAnimationFrame(tick);
      }

      return { burst, stop };
    })();

    /* 驗證預算欄位 */
    function validateBudget() {
      const raw = budgetInput.value.trim();
      if (raw === "") {
        budgetInput.setAttribute("aria-invalid", "true");
        feedbackEl.className = "form-feedback form-feedback--error";
        feedbackEl.textContent = "請輸入預算金額（不可為空白）。";
        return null;
      }

      const amount = Number(raw);
      if (Number.isNaN(amount) || !Number.isFinite(amount)) {
        budgetInput.setAttribute("aria-invalid", "true");
        feedbackEl.className = "form-feedback form-feedback--error";
        feedbackEl.textContent = "請輸入有效的純數字預算金額。";
        return null;
      }

      if (amount <= 0) {
        budgetInput.setAttribute("aria-invalid", "true");
        feedbackEl.className = "form-feedback form-feedback--error";
        feedbackEl.textContent = "預算金額必須大於 0。";
        return null;
      }

      if (amount < 200) {
        budgetInput.setAttribute("aria-invalid", "true");
        feedbackEl.className = "form-feedback form-feedback--error";
        feedbackEl.textContent = "最低配對預算為 NT$200，請提高預算再試算。";
        return null;
      }

      if (amount > 50000) {
        budgetInput.setAttribute("aria-invalid", "true");
        feedbackEl.className = "form-feedback form-feedback--error";
        feedbackEl.textContent = "單筆線上智能配對上限為 NT$50,000，大宗採購歡迎使用關於頁留言洽詢。";
        return null;
      }

      budgetInput.removeAttribute("aria-invalid");
      feedbackEl.className = "form-feedback form-feedback--success";
      feedbackEl.textContent = `已驗證預算：${APP.formatNT(Math.floor(amount))}`;
      return Math.floor(amount);
    }

    /* 依策略挑選水果組合（保證總價 <= budget） */
    function buildCombo(budget, sortedCandidates, maxDistinct, allowRepeat) {
      let remaining = budget;
      const pickedMap = new Map();

      /* 第一輪：盡量挑選多樣性 */
      for (const fruit of sortedCandidates) {
        if (pickedMap.size >= maxDistinct) break;
        if (fruit.price <= remaining) {
          pickedMap.set(fruit.id, { fruit, qty: 1 });
          remaining -= fruit.price;
        }
      }

      /* 第二輪：若仍有餘額且允許加量（家庭/聚會或高預算），補入合適項目 */
      if (allowRepeat && remaining >= 120) {
        for (const fruit of sortedCandidates) {
          if (fruit.price <= remaining) {
            const existing = pickedMap.get(fruit.id);
            if (existing) {
              if (existing.qty < 3) {
                existing.qty += 1;
                remaining -= fruit.price;
              }
            } else {
              pickedMap.set(fruit.id, { fruit, qty: 1 });
              remaining -= fruit.price;
            }
          }
        }
      }

      const items = Array.from(pickedMap.values());
      const total = items.reduce((sum, entry) => sum + entry.fruit.price * entry.qty, 0);
      const avgBrix = items.length
        ? (items.reduce((s, e) => s + e.fruit.sweetnessBrix, 0) / items.length).toFixed(1)
        : "0";

      return {
        items,
        total,
        leftover: budget - total,
        avgBrix
      };
    }

    let latestCombos = [];

    function generateMatches(budget) {
      const people = peopleSelect.value;
      const purpose = purposeSelect.value;
      const maxDistinct = people === "small" ? 4 : people === "family" ? 6 : 8;
      const allowRepeat = people !== "small" || budget >= 1500;

      const all = DATA.FRUITS_DATA.slice();

      /* 方案 1：最佳預算貼合 / 人氣均衡 */
      const balancedPool = all.slice().sort((a, b) => {
        if (purpose === "gift") {
          return (b.category === "精品禮盒" ? 1 : 0) - (a.category === "精品禮盒" ? 1 : 0) || b.price - a.price;
        }
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.price - a.price;
      });

      /* 方案 2：高甜度精選組 */
      const sweetPool = all.slice().sort((a, b) => b.sweetnessBrix - a.sweetnessBrix);

      /* 方案 3：超值多件日常組（單價低到高，件數最多） */
      const dailyPool = all.slice().sort((a, b) => a.price - b.price);

      const candidates = [
        {
          id: "combo-balanced",
          title: purpose === "gift" ? "體面贈禮主推組" : "均衡人氣推薦組",
          badge: "最貼近預算",
          highlight: true,
          result: buildCombo(budget, balancedPool, maxDistinct, allowRepeat)
        },
        {
          id: "combo-sweet",
          title: "高甜度蜜香嚴選組",
          badge: "甜度最高",
          highlight: false,
          result: buildCombo(budget, sweetPool, maxDistinct, allowRepeat)
        },
        {
          id: "combo-daily",
          title: "高 CP 值多件滿足組",
          badge: "件數最豐富",
          highlight: false,
          result: buildCombo(budget, dailyPool, maxDistinct + 2, true)
        }
      ].filter((c) => c.result.items.length > 0);

      latestCombos = candidates;
      renderCombos(budget, candidates);
      Confetti.burst();
    }

    function renderCombos(budget, combos) {
      statusEl.textContent = `已為您依 ${APP.formatNT(budget)} 預算配對出 ${combos.length} 套組合（總價皆保證不超過預算）`;

      comboGridEl.innerHTML = combos
        .map((combo, idx) => {
          const r = combo.result;
          const freeShipTag =
            r.total >= DATA.SITE_CONFIG.freeShippingThreshold
              ? `<span class="badge">✓ 已達 NT$1,200 免運</span>`
              : `<span class="badge badge--gold">再加 ${APP.formatNT(DATA.SITE_CONFIG.freeShippingThreshold - r.total)} 免運</span>`;

          const rowsHTML = r.items
            .map(
              (entry) => `
              <div class="combo-item-row">
                <img src="${APP.encodeAssetPath(entry.fruit.image)}" alt="${entry.fruit.name}" />
                <div style="flex: 1;">
                  <strong>${entry.fruit.name}</strong> × ${entry.qty}
                  <div style="font-size: 0.78rem; color: var(--color-text-muted);">${entry.fruit.unit}</div>
                </div>
                <span style="font-weight: 700; color: var(--color-primary);">${APP.formatNT(entry.fruit.price * entry.qty)}</span>
              </div>
            `
            )
            .join("");

          return `
            <article class="combo-card ${combo.highlight ? "combo-card--highlight" : ""}">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;">
                <span class="badge badge--accent">${combo.badge}</span>
                ${freeShipTag}
              </div>
              <h2 style="margin: 0; font-size: 1.25rem; color: var(--color-primary);">${combo.title}</h2>
              <div style="font-size: 0.85rem; color: var(--color-text-muted);">
                平均甜度：<strong>${r.avgBrix}° Brix</strong>・預算剩餘 <strong>${APP.formatNT(r.leftover)}</strong>
              </div>
              <div class="combo-items-list">${rowsHTML}</div>
              <div class="summary-line summary-line--total" style="border-top: none; padding-top: 0;">
                <span>組合總價</span>
                <span style="color: var(--color-accent);">${APP.formatNT(r.total)}</span>
              </div>
              <button type="button" class="btn btn-primary js-add-combo" data-combo-idx="${idx}">
                🛒 整組加入購物車
              </button>
            </article>
          `;
        })
        .join("");

      APP.Anim.staggerCards("#js-combo-grid .combo-card");
    }

    /* 事件綁定 */
    document.querySelectorAll(".js-preset-budget").forEach((btn) => {
      btn.addEventListener("click", () => {
        budgetInput.value = btn.dataset.val;
        const valid = validateBudget();
        if (valid !== null) generateMatches(valid);
      });
    });

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const valid = validateBudget();
      if (valid === null) {
        comboGridEl.innerHTML = "";
        statusEl.textContent = "請先修正上方預算欄位錯誤後再試算。";
        budgetInput.focus();
        APP.showToast("預算輸入無效，請查看錯誤提示", "error");
        return;
      }
      generateMatches(valid);
    });

    resetBtn.addEventListener("click", () => {
      Confetti.stop();
      budgetInput.value = "1200";
      peopleSelect.value = "family";
      purposeSelect.value = "balanced";
      budgetInput.removeAttribute("aria-invalid");
      feedbackEl.textContent = "";
      generateMatches(1200);
      APP.showToast("已重設並重新試算 NT$1,200 推薦組合", "info");
    });

    comboGridEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-add-combo");
      if (!btn) return;
      const idx = parseInt(btn.dataset.comboIdx, 10);
      const combo = latestCombos[idx];
      if (!combo) return;

      combo.result.items.forEach((entry) => {
        APP.Store.addToCart({
          id: entry.fruit.id,
          name: entry.fruit.name,
          spec: entry.fruit.unit,
          price: entry.fruit.price,
          qty: entry.qty,
          image: entry.fruit.image
        });
      });
      APP.showToast(`已將「${combo.title}」共 ${combo.result.items.length} 款鮮果加入購物車`, "success");
    });

    /* 首次進入自動示範 NT$1,200 配對（不噴發粒子以免干擾） */
    const initialBudget = validateBudget();
    if (initialBudget !== null) {
      const balancedPool = DATA.FRUITS_DATA.slice().sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
      const sweetPool = DATA.FRUITS_DATA.slice().sort((a, b) => b.sweetnessBrix - a.sweetnessBrix);
      const dailyPool = DATA.FRUITS_DATA.slice().sort((a, b) => a.price - b.price);
      latestCombos = [
        { id: "combo-balanced", title: "均衡人氣推薦組", badge: "最貼近預算", highlight: true, result: buildCombo(initialBudget, balancedPool, 6, true) },
        { id: "combo-sweet", title: "高甜度蜜香嚴選組", badge: "甜度最高", highlight: false, result: buildCombo(initialBudget, sweetPool, 6, true) },
        { id: "combo-daily", title: "高 CP 值多件滿足組", badge: "件數最豐富", highlight: false, result: buildCombo(initialBudget, dailyPool, 8, true) }
      ];
      renderCombos(initialBudget, latestCombos);
    }
  });
})(window);
