/* ==========================================================================
   宏錦水果行 — 首頁專屬互動腳本 (js/home.js)
   包含：
   1. A 類：GSAP 開場時間軸與重播控制（含清除舊動畫與降動態保護）
   2. C 類：主視覺分層視差（滑鼠移動、微捲動與置中重設）
   3. 渲染本週熱銷 Top 4 與全館 15 項水果快覽帶
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    /* 初始化共用 header / topbar / footer / toast / 頁尾變色 */
    APP.initSite("home");

    /* 1. 渲染本週人氣 Top 4 */
    const featuredGrid = document.getElementById("js-featured-grid");
    if (featuredGrid) {
      const featuredFruits = DATA.FRUITS_DATA.filter((item) => item.isFeatured).slice(0, 4);
      featuredGrid.innerHTML = featuredFruits.map((fruit) => APP.createProductCardHTML(fruit)).join("");
      APP.Anim.staggerCards("#js-featured-grid .js-stagger-card");
    }

    /* 2. 渲染全館 15 種水果快覽帶 */
    const fruitStrip = document.getElementById("js-fruit-strip");
    if (fruitStrip) {
      fruitStrip.innerHTML = DATA.FRUITS_DATA.map(
        (fruit) => `
          <a href="product-detail.html?id=${encodeURIComponent(fruit.id)}" class="fruit-chip">
            <img src="${APP.encodeAssetPath(fruit.image)}" alt="${fruit.name}" loading="lazy" />
            <span class="fruit-chip__name">${fruit.name}</span>
            <span class="fruit-chip__price">${APP.formatNT(fruit.price)}</span>
          </a>
        `
      ).join("");
    }

    /* 3. 開場時間軸（GSAP Timeline + 安全重播） */
    let heroTimeline = null;

    function playHeroTimeline() {
      const heroTargets = document.querySelectorAll(".js-hero-anim");
      if (heroTargets.length === 0) return;

      if (APP.Anim.prefersReducedMotion() || !APP.Anim.hasGSAP()) {
        return;
      }

      if (heroTimeline) {
        heroTimeline.kill();
      }
      APP.Anim.killTweens(heroTargets);

      heroTimeline = global.gsap.timeline();
      heroTimeline.fromTo(
        heroTargets,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity"
        }
      );
    }

    playHeroTimeline();

    const replayBtn = document.getElementById("js-replay-hero");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (APP.Anim.prefersReducedMotion()) {
          APP.showToast("已偵測系統偏好低動態模式，畫面維持穩定顯示", "info");
          return;
        }
        if (!APP.Anim.hasGSAP()) {
          APP.showToast("目前為離線降級模式，主視覺維持即時呈現", "info");
          return;
        }
        playHeroTimeline();
        APP.showToast("已重播首頁開場動畫", "success");
      });
    }

    /* 4. 主視覺多層視差互動 */
    const stage = document.getElementById("js-parallax-stage");
    const layers = stage ? stage.querySelectorAll(".parallax-layer") : [];
    const resetParallaxBtn = document.getElementById("js-reset-parallax");
    let rafId = null;

    function resetLayers() {
      layers.forEach((layer) => {
        layer.style.transform = "translate3d(0px, 0px, 0)";
      });
    }

    if (stage && layers.length > 0 && !APP.Anim.prefersReducedMotion()) {
      const hasFinePointer = global.matchMedia && global.matchMedia("(pointer: fine)").matches;

      if (hasFinePointer) {
        stage.addEventListener("mousemove", (e) => {
          const rect = stage.getBoundingClientRect();
          const normX = (e.clientX - rect.left) / rect.width - 0.5;
          const normY = (e.clientY - rect.top) / rect.height - 0.5;

          if (rafId) global.cancelAnimationFrame(rafId);
          rafId = global.requestAnimationFrame(() => {
            layers.forEach((layer) => {
              const depth = parseFloat(layer.dataset.depth || "0.2");
              const moveX = (normX * depth * 56).toFixed(1);
              const moveY = (normY * depth * 56).toFixed(1);
              layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
            });
          });
        });

        stage.addEventListener("mouseleave", resetLayers);
      }

      /* 行動裝置與桌面捲動微視差 */
      global.addEventListener(
        "scroll",
        () => {
          const scrollY = global.scrollY || 0;
          if (scrollY > 700) return;
          layers.forEach((layer) => {
            const depth = parseFloat(layer.dataset.depth || "0.2");
            const offsetY = Math.min(24, scrollY * depth * 0.14);
            layer.style.transform = `translate3d(0px, ${offsetY.toFixed(1)}px, 0)`;
          });
        },
        { passive: true }
      );
    }

    if (resetParallaxBtn) {
      resetParallaxBtn.addEventListener("click", () => {
        resetLayers();
        APP.showToast("已將視差水果展示層重設置中", "info");
      });
    }
  });
})(window);
