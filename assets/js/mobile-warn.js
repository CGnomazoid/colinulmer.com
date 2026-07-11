/**
 * Mobile / tablet warning modal for game pages.
 * Expects a #mobileWarn dialog in the document. Page-specific copy stays in HTML.
 */
(function initMobileWarn() {
  function isMobileOrTablet() {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      return true;
    }

    const hasTouch = "ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0;
    if (hasTouch && window.innerWidth < 1024) {
      return true;
    }

    const ua = (navigator.userAgent || navigator.vendor || "").toLowerCase();
    if (/iphone|ipod|android.*mobile|windows phone|blackberry|iemobile|opera mini/i.test(ua)) {
      return true;
    }
    if (/ipad|tablet/i.test(ua)) {
      return true;
    }
    if (hasTouch && window.innerWidth >= 768 && window.innerWidth < 1200) {
      return true;
    }

    return false;
  }

  function showMobileWarning(modal) {
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";

    const closeBtn = modal.querySelector(".mobile-warn-close");
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function hideMobileWarning(modal) {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
  }

  function bind(modal) {
    const close = modal.querySelector(".mobile-warn-close");
    const dismiss = modal.querySelector("#mobileWarnDismiss");
    const backdrop = modal.querySelector(".mobile-warn-backdrop");
    const hide = () => hideMobileWarning(modal);

    if (close) close.addEventListener("click", hide);
    if (dismiss) dismiss.addEventListener("click", hide);
    if (backdrop) backdrop.addEventListener("click", hide);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.getAttribute("aria-hidden") === "false") {
        hide();
      }
    });
  }

  function init() {
    const modal = document.getElementById("mobileWarn");
    if (!modal || !isMobileOrTablet()) {
      return;
    }

    bind(modal);
    window.setTimeout(() => showMobileWarning(modal), 420);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
