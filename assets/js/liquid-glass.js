/**
 * Liquid glass: edge refraction + pointer-tracked specular highlight.
 *
 * Refraction uses an SVG displacement filter inside `backdrop-filter`, which
 * only Chromium renders. Other browsers keep the CSS-only glass (blur, rim
 * light, specular), so this script is purely progressive.
 *
 * Markup: any element with class "lg" (nav chips are picked up automatically).
 */
(function initLiquidGlass() {
  const SELECTOR = ".lg, .nav-chip";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const root = document.documentElement;

  // Pointer highlight works everywhere and is cheap: just two custom properties.
  document.addEventListener(
    "pointermove",
    (event) => {
      const el = event.target instanceof Element ? event.target.closest(SELECTOR) : null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--lg-x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--lg-y", `${event.clientY - rect.top}px`);
    },
    { passive: true }
  );

  // userAgentData only exists in Chromium, the one engine that honours url() in backdrop-filter.
  const canRefract =
    "userAgentData" in navigator &&
    typeof ResizeObserver === "function" &&
    CSS.supports("backdrop-filter", "url(#lg)");
  if (!canRefract) return;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  const defs = document.createElementNS(SVG_NS, "defs");
  svg.appendChild(defs);
  document.body.appendChild(svg);

  const filters = new Map(); // "w:h:r" -> filter id
  let nextId = 0;

  /**
   * Displacement map for a rounded rect: neutral (128,128) in the flat middle,
   * pushing samples inward across a bezel so the rim bends the backdrop like a
   * thick glass edge.
   */
  function buildMap(w, h, r) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const hw = w / 2;
    const hh = h / 2;
    const bezel = Math.max(4, Math.min(r * 0.9, hh * 0.9, 22));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - hw;
        const py = y + 0.5 - hh;
        const ax = Math.abs(px);
        const ay = Math.abs(py);
        const qx = ax - (hw - r);
        const qy = ay - (hh - r);
        let dist;
        let nx;
        let ny;

        if (qx > 0 && qy > 0) {
          const len = Math.hypot(qx, qy) || 1;
          dist = r - len;
          nx = qx / len;
          ny = qy / len;
        } else if (hw - ax < hh - ay) {
          dist = hw - ax;
          nx = 1;
          ny = 0;
        } else {
          dist = hh - ay;
          nx = 0;
          ny = 1;
        }

        let dx = 0;
        let dy = 0;
        if (dist >= 0 && dist < bezel) {
          // Smooth convex profile: strongest at the very edge, fading to flat.
          const t = 1 - dist / bezel;
          const mag = t * t * (3 - 2 * t);
          // Point inward (towards the centre).
          dx = -Math.sign(px) * nx * mag;
          dy = -Math.sign(py) * ny * mag;
        }

        const i = (y * w + x) * 4;
        data[i] = Math.round(128 + dx * 127);
        data[i + 1] = Math.round(128 + dy * 127);
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
  }

  function filterFor(w, h, r) {
    const key = `${w}:${h}:${r}`;
    if (filters.has(key)) return filters.get(key);

    const id = `lg-filter-${nextId++}`;
    const filter = document.createElementNS(SVG_NS, "filter");
    filter.setAttribute("id", id);
    filter.setAttribute("x", "0");
    filter.setAttribute("y", "0");
    filter.setAttribute("width", String(w));
    filter.setAttribute("height", String(h));
    filter.setAttribute("filterUnits", "userSpaceOnUse");
    filter.setAttribute("color-interpolation-filters", "sRGB");

    const image = document.createElementNS(SVG_NS, "feImage");
    image.setAttribute("href", buildMap(w, h, r));
    image.setAttribute("x", "0");
    image.setAttribute("y", "0");
    image.setAttribute("width", String(w));
    image.setAttribute("height", String(h));
    image.setAttribute("preserveAspectRatio", "none");
    image.setAttribute("result", "map");

    const displace = document.createElementNS(SVG_NS, "feDisplacementMap");
    displace.setAttribute("in", "SourceGraphic");
    displace.setAttribute("in2", "map");
    displace.setAttribute("scale", String(Math.min(36, Math.max(14, h * 0.6))));
    displace.setAttribute("xChannelSelector", "R");
    displace.setAttribute("yChannelSelector", "G");

    filter.append(image, displace);
    defs.appendChild(filter);
    filters.set(key, id);
    return id;
  }

  function update(el) {
    const w = Math.round(el.offsetWidth);
    const h = Math.round(el.offsetHeight);
    if (!w || !h || w * h > 400000) return; // skip hidden and very large surfaces
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const r = Math.round(Math.min(radius, w / 2, h / 2));
    el.style.setProperty("--lg-refract", `url(#${filterFor(w, h, r)})`);
  }

  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) update(entry.target);
  });

  function bind(el) {
    if (el.dataset.lgBound) return;
    el.dataset.lgBound = "true";
    observer.observe(el);
  }

  document.querySelectorAll(SELECTOR).forEach(bind);
  new MutationObserver(() => document.querySelectorAll(SELECTOR).forEach(bind)).observe(document.body, {
    childList: true,
    subtree: true,
  });

  root.classList.add("lg-refract");
})();
