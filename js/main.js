/**
 * 巷弄甜室 Alley Sweet Studio — 主互動與數據追蹤腳本
 * 1. WhatsApp 落單連結與 GA4 dataLayer 事件 (whatsapp_click)
 * 2. 手機版選單開關
 * 3. 產品頁面分類篩選及尺寸價錢切換
 * 4. 常見問題手風琴開合
 */

(function () {
  "use strict";

  // 請在此更新實際 WhatsApp 電話號碼（連區號 852，共 11 位數字，例如 85265421234）
  var WHATSAPP_PHONE = "85265420000";

  // 確保 dataLayer 已初始化（供 GTM 讀取並傳送至 GA4）
  window.dataLayer = window.dataLayer || [];

  /**
   * 推送 whatsapp_click 事件到 GTM dataLayer
   */
  function trackWhatsAppClick(source, productName, productPrice) {
    var payload = {
      event: "whatsapp_click",
      whatsapp_source: source || "general",
      product_name: productName || "",
      product_price: productPrice || "",
      page_path: window.location.pathname,
      page_title: document.title
    };

    window.dataLayer.push(payload);
  }

  /**
   * 綁定所有 WhatsApp 落單按鈕與連結
   */
  function initWhatsAppTracking() {
    var waLinks = document.querySelectorAll('[data-track="whatsapp"], a[href*="wa.me"]');

    waLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        var source = link.getAttribute("data-source") || "general";
        var productName = link.getAttribute("data-product") || "";
        var productPrice = link.getAttribute("data-price") || "";

        trackWhatsAppClick(source, productName, productPrice);
      });
    });
  }

  /**
   * 手機版導覽列開關
   */
  function initMobileNav() {
    var toggleBtn = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".site-nav");
    if (!toggleBtn || !nav) return;

    toggleBtn.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  /**
   * 產品頁：分類篩選
   */
  function initProductFilters() {
    var filterBtns = document.querySelectorAll(".filter-btn");
    var productCards = document.querySelectorAll(".product-card[data-category]");
    if (!filterBtns.length || !productCards.length) return;

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var selected = btn.getAttribute("data-filter");

        filterBtns.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");

        productCards.forEach(function (card) {
          var categories = (card.getAttribute("data-category") || "").split(" ");
          if (selected === "all" || categories.indexOf(selected) !== -1) {
            card.classList.remove("is-hidden");
          } else {
            card.classList.add("is-hidden");
          }
        });
      });
    });
  }

  /**
   * 產品頁：尺寸選擇器同步更新價錢同 WhatsApp 預填訊息
   */
  function initSizeSelectors() {
    var selectors = document.querySelectorAll(".size-select");
    if (!selectors.length) return;

    selectors.forEach(function (select) {
      select.addEventListener("change", function () {
        var card = select.closest(".product-card");
        if (!card) return;

        var selectedOption = select.options[select.selectedIndex];
        var sizeLabel = selectedOption.getAttribute("data-size") || selectedOption.textContent;
        var price = selectedOption.getAttribute("data-price") || "";
        var productName = card.getAttribute("data-name") || "手工蛋糕";

        var priceEl = card.querySelector(".product-price");
        if (priceEl && price) {
          priceEl.textContent = "HK$" + price;
        }

        var waBtn = card.querySelector('[data-track="whatsapp"]');
        if (waBtn) {
          var message =
            "你好！我想預訂「" +
            productName +
            "」（" +
            sizeLabel +
            "，HK$" +
            price +
            "），請問邊日可以取餅？";
          waBtn.setAttribute(
            "href",
            "https://wa.me/" + WHATSAPP_PHONE + "?text=" + encodeURIComponent(message)
          );
          waBtn.setAttribute("data-product", productName + " (" + sizeLabel + ")");
          waBtn.setAttribute("data-price", "HK$" + price);
        }
      });
    });
  }

  /**
   * 常見問題手風琴開合
   */
  function initFaqAccordion() {
    var questions = document.querySelectorAll(".faq-question");
    if (!questions.length) return;

    questions.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        if (!item) return;
        var isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initWhatsAppTracking();
    initMobileNav();
    initProductFilters();
    initSizeSelectors();
    initFaqAccordion();
  });
})();
