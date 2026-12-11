/* ==========================================================================
   宏錦水果行 — 產地溯源頁互動腳本 (js/farm-story.js)
   包含：
   1. B 類：頂部閱讀進度條 (0% ~ 100%)
   2. B 類：章節導覽雙向捲動高亮 (IntersectionObserver)
   3. B 類：合作果園數據計數器（達門檻播放並保持完成狀態）
   4. A 類：產地路線 SVG 描線動畫與產區節點切換
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const APP = global.HONGJIN_APP;
    const DATA = global.HONGJIN_DATA;
    if (!APP || !DATA) return;

    APP.initSite("story");

    /* 1. B 類：閱讀進度條 */
    const progressBar = document.getElementById("js-reading-progress");
    function updateReadingProgress() {
      if (!progressBar) return;
      const doc = document.documentElement;
      const scrollTop = global.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - global.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
    global.addEventListener("scroll", updateReadingProgress, { passive: true });
    updateReadingProgress();

    /* 2. B 類：章節高亮導覽（向上與向下捲動皆正確切換） */
    const chapterLinks = Array.from(document.querySelectorAll(".chapter-link"));
    const chapters = Array.from(document.querySelectorAll(".story-chapter"));

    function setActiveChapter(chapterId) {
      chapterLinks.forEach((link) => {
        link.classList.toggle("is-current", link.dataset.chapter === chapterId);
      });
    }

    if (chapters.length > 0 && typeof global.IntersectionObserver !== "undefined") {
      const chapterObserver = new global.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveChapter(entry.target.id);
            }
          });
        },
        { rootMargin: "-25% 0px -55% 0px", threshold: 0.1 }
      );
      chapters.forEach((ch) => chapterObserver.observe(ch));
    }

    /* 3. B 類：數字計數動畫（完成後保持狀態） */
    const counterSection = document.getElementById("js-counter-section");
    const counters = Array.from(document.querySelectorAll(".js-counter"));
    let countersPlayed = false;

    function runCounters() {
      if (countersPlayed) return;
      countersPlayed = true;

      if (APP.Anim.prefersReducedMotion()) {
        counters.forEach((el) => {
          const target = parseFloat(el.dataset.target || "0");
          const decimals = parseInt(el.dataset.decimals || "0", 10);
          const suffix = el.dataset.suffix || "";
          el.textContent = `${target.toLocaleString("zh-TW", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
        });
        return;
      }

      const duration = 1100;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);

        counters.forEach((el) => {
          const target = parseFloat(el.dataset.target || "0");
          const decimals = parseInt(el.dataset.decimals || "0", 10);
          const suffix = el.dataset.suffix || "";
          const value = target * eased;
          el.textContent = `${value.toLocaleString("zh-TW", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
          })}${suffix}`;
        });

        if (progress < 1) {
          global.requestAnimationFrame(tick);
        }
      }

      global.requestAnimationFrame(tick);
    }

    if (counterSection && typeof global.IntersectionObserver !== "undefined") {
      const counterObserver = new global.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runCounters();
              counterObserver.disconnect();
            }
          });
        },
        { threshold: 0.3 }
      );
      counterObserver.observe(counterSection);
    } else {
      runCounters();
    }

    /* 4. A 類：產地路線 SVG 描線與互動節點 */
    const svgPaths = Array.from(document.querySelectorAll(".js-svg-route"));
    const mapSection = document.getElementById("js-svg-map-section");
    let svgDrawnOnce = false;

    function drawSvgRoutes(isReplay) {
      if (svgPaths.length === 0) return;

      svgPaths.forEach((path) => {
        const len = typeof path.getTotalLength === "function" ? path.getTotalLength() : 160;
        APP.Anim.killTweens(path);

        if (APP.Anim.prefersReducedMotion()) {
          path.style.strokeDasharray = "none";
          path.style.strokeDashoffset = "0";
          return;
        }

        path.style.strokeDasharray = String(len);
        path.style.strokeDashoffset = String(len);

        if (APP.Anim.hasGSAP()) {
          global.gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.0,
            ease: "power2.out"
          });
        } else {
          path.style.transition = "stroke-dashoffset 0.9s ease-out";
          global.requestAnimationFrame(() => {
            path.style.strokeDashoffset = "0";
          });
        }
      });

      svgDrawnOnce = true;
      if (isReplay) {
        APP.showToast("已重新繪製台灣產地直送路線", "info");
      }
    }

    if (mapSection && typeof global.IntersectionObserver !== "undefined") {
      const svgObserver = new global.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !svgDrawnOnce) {
              drawSvgRoutes(false);
              svgObserver.disconnect();
            }
          });
        },
        { threshold: 0.35 }
      );
      svgObserver.observe(mapSection);
    } else {
      drawSvgRoutes(false);
    }

    const replaySvgBtn = document.getElementById("js-replay-svg");
    if (replaySvgBtn) {
      replaySvgBtn.addEventListener("click", () => drawSvgRoutes(true));
    }

    function showFarmStory(farmId) {
      const farm = DATA.FARM_STORIES.find((f) => f.id === farmId);
      if (!farm) return;
      document.querySelectorAll(".js-map-node").forEach((n) => {
        n.classList.toggle("is-active", n.dataset.farmId === farmId);
      });
      document.getElementById("js-map-farm-title").textContent = `${farm.region}｜${farm.farmer}`;
      document.getElementById("js-map-farm-meta").textContent = `代表果品：${farm.crop}・合作資歷 ${farm.years} 年`;
      document.getElementById("js-map-farm-story").textContent = farm.story;
    }

    document.querySelectorAll(".js-map-node").forEach((node) => {
      node.addEventListener("click", () => showFarmStory(node.dataset.farmId));
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showFarmStory(node.dataset.farmId);
        }
      });
    });
  });
})(window);
