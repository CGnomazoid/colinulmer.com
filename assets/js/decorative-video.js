/**
 * Load decorative background videos only when motion is allowed.
 * Handles prefers-reduced-motion, bfcache restores, and tab visibility.
 *
 * Markup:
 *   <video class="..." data-src="..." data-poster="..." muted loop playsinline preload="none"></video>
 */
(function initDecorativeVideos() {
  const SELECTOR = [
    ".bg-video",
    ".fc-bg-video",
    ".sc-bg-video",
    ".cc-bg-video",
    ".gm-bg-video",
    "[data-decorative-video]"
  ].join(", ");

  function setupVideo(video) {
    if (!video || video.dataset.decorativeBound === "true") {
      return;
    }
    video.dataset.decorativeBound = "true";

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function shouldPlay() {
      return !mediaQuery.matches && document.visibilityState !== "hidden";
    }

    function playSafely() {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }

    // Set the poster up front so reduced-motion visitors still get the still frame.
    if (video.dataset.poster && !video.poster) {
      video.poster = video.dataset.poster;
    }

    function loadAndPlay() {
      const src = video.dataset.src;

      if (!video.getAttribute("src") && src) {
        video.src = src;
        video.preload = "metadata";
      }

      if (video.getAttribute("src") || src) {
        playSafely();
      }
    }

    function tearDown() {
      video.pause();
      if (video.getAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    }

    function updateForMotion() {
      if (mediaQuery.matches) {
        tearDown();
      } else if (document.visibilityState === "hidden") {
        video.pause();
      } else {
        loadAndPlay();
      }
    }

    updateForMotion();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", updateForMotion);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(updateForMotion);
    }

    window.addEventListener("pageshow", (event) => {
      if (event.persisted && shouldPlay() && video.paused && video.getAttribute("src")) {
        playSafely();
      }
    });

    document.addEventListener("visibilitychange", updateForMotion);
  }

  function init() {
    document.querySelectorAll(SELECTOR).forEach(setupVideo);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
