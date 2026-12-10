/**
 * Liquid glass, in three progressive layers:
 *
 * 1. Specular + press spring (every browser): a highlight follows the pointer,
 *    and chips swell when pressed, follow a drag a little way, stretch along it
 *    and spring back on release.
 * 2. WebGL refraction (any browser with WebGL2): glass that sits straight on the
 *    background video (the home view) is drawn by a shader on a canvas just above
 *    the video, which bends and magnifies the footage at the rim.
 * 3. SVG refraction (Chromium only): every other chip bends its backdrop through
 *    an SVG displacement map in `backdrop-filter`.
 *
 * Without JS, or where a layer is unsupported, the CSS glass in style.css remains.
 */
(function initLiquidGlass() {
  const SELECTOR = ".lg, .nav-chip";
  // Glass whose backdrop is the background video itself, nothing in between.
  const GL_SELECTOR = "#view-home .lg, #view-home .nav-chip";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // --- 1a. Pointer specular -------------------------------------------------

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

  // --- 1b. Press spring -----------------------------------------------------

  const SPRING_K = 420; // stiffness
  const SPRING_C = 17; // damping: low enough to wobble once
  const SWELL = 0.08; // scale gained while held
  const PULL_MAX = 10; // px the chip follows a drag
  const STRETCH = 0.014; // stretch per px of pull

  const springs = new Set();
  let springFrame = 0;
  let springLast = 0;
  let pressed = null;

  function springOf(el) {
    if (!el._lgSpring) {
      el._lgSpring = { el, x: 0, y: 0, s: 0, vx: 0, vy: 0, vs: 0, tx: 0, ty: 0, ts: 0 };
    }
    return el._lgSpring;
  }

  function kick(state) {
    springs.add(state);
    if (!springFrame) {
      springLast = performance.now();
      springFrame = requestAnimationFrame(stepSprings);
    }
  }

  function stepSprings(now) {
    const dt = Math.min((now - springLast) / 1000, 1 / 30);
    springLast = now;

    for (const st of springs) {
      for (const [p, v, t] of [["x", "vx", "tx"], ["y", "vy", "ty"], ["s", "vs", "ts"]]) {
        st[v] += (SPRING_K * (st[t] - st[p]) - SPRING_C * st[v]) * dt;
        st[p] += st[v] * dt;
      }

      const atRest =
        Math.abs(st.x - st.tx) + Math.abs(st.y - st.ty) < 0.05 &&
        Math.abs(st.s - st.ts) < 0.0005 &&
        Math.abs(st.vx) + Math.abs(st.vy) + Math.abs(st.vs) < 0.05;

      if (atRest && st.tx === 0 && st.ty === 0 && st.ts === 0) {
        st.x = st.y = st.s = st.vx = st.vy = st.vs = 0;
        st.el.style.translate = "";
        st.el.style.scale = "";
        st.el._lgSwell = 0;
        springs.delete(st);
        continue;
      }

      // Stretch along the pull, and give a little back on the other axis.
      const ax = Math.abs(st.x) * STRETCH;
      const ay = Math.abs(st.y) * STRETCH;
      const sx = (1 + st.s) * (1 + ax - ay * 0.5);
      const sy = (1 + st.s) * (1 + ay - ax * 0.5);
      st.el.style.translate = `${st.x.toFixed(2)}px ${st.y.toFixed(2)}px`;
      st.el.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
      st.el._lgSwell = st.s;
    }

    springFrame = springs.size ? requestAnimationFrame(stepSprings) : 0;
    if (springs.size) requestGlFrame();
  }

  function release() {
    if (!pressed) return;
    const st = springOf(pressed.el);
    st.tx = st.ty = st.ts = 0;
    kick(st);
    pressed = null;
  }

  if (!reducedMotion.matches) {
    root.classList.add("lg-spring");

    document.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const el = event.target instanceof Element ? event.target.closest(".nav-chip") : null;
      if (!el) return;
      pressed = { el, x: event.clientX, y: event.clientY, drag: event.pointerType !== "touch" };
      const st = springOf(el);
      st.ts = SWELL;
      kick(st);
    });

    window.addEventListener(
      "pointermove",
      (event) => {
        if (!pressed || !pressed.drag) return;
        const dx = event.clientX - pressed.x;
        const dy = event.clientY - pressed.y;
        const len = Math.hypot(dx, dy);
        if (!len) return;
        // Rubber band: easy at first, then it resists.
        const pull = PULL_MAX * Math.tanh(len / 60);
        const st = springOf(pressed.el);
        st.tx = (dx / len) * pull;
        st.ty = (dy / len) * pull;
        kick(st);
      },
      { passive: true }
    );

    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
  }

  // --- 2. WebGL refraction over the background video ------------------------

  let requestGlFrame = () => {};
  const glElements = new Set();

  (function initWebGL() {
    const wrap = document.querySelector(".bg-video-wrap");
    const video = wrap && wrap.querySelector(".bg-video");
    if (!wrap || !video) return;

    const canvas = document.createElement("canvas");
    canvas.className = "lg-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return;

    const VERT = `#version 300 es
      uniform vec2 uView;   // viewport, CSS px
      uniform vec4 uRect;   // x, y, w, h, CSS px
      out vec2 vPos;
      void main() {
        vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
        vPos = uRect.xy - 1.0 + corner * (uRect.zw + 2.0);
        vec2 clip = vPos / uView * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      }`;

    const FRAG = `#version 300 es
      precision highp float;
      uniform sampler2D uTex;
      uniform vec4 uRect;
      uniform vec4 uCover;     // texture offset (xy) and displayed size (zw), CSS px
      uniform float uRadius;
      uniform float uBezel;
      uniform float uStrength;
      uniform float uMagnify;
      uniform float uAlpha;
      in vec2 vPos;
      out vec4 outColor;

      float sdBox(vec2 p, vec2 hs, float r) {
        vec2 q = abs(p) - hs + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      vec3 sampleAt(vec2 p) {
        vec2 uv = (p - uCover.xy) / uCover.zw;
        return texture(uTex, clamp(uv, 0.0, 1.0)).rgb;
      }

      void main() {
        vec2 hs = uRect.zw * 0.5;
        vec2 local = vPos - uRect.xy - hs;
        float d = sdBox(local, hs, uRadius);
        float coverage = clamp(0.5 - d, 0.0, 1.0);
        if (coverage <= 0.0) discard;

        // Surface normal from the distance field.
        vec2 e = vec2(0.5, 0.0);
        vec2 n = normalize(vec2(
          sdBox(local + e.xy, hs, uRadius) - sdBox(local - e.xy, hs, uRadius),
          sdBox(local + e.yx, hs, uRadius) - sdBox(local - e.yx, hs, uRadius)
        ) + 1e-5);

        // Convex rim: flat in the middle, bending hard towards the edge.
        float t = clamp(-d / uBezel, 0.0, 1.0);
        float bend = pow(1.0 - t, 2.2) * uStrength;
        vec2 offset = -n * bend - local * uMagnify;

        // Split channels a touch for a glassy fringe, and soften with a small blur.
        vec3 col = vec3(0.0);
        const int TAPS = 5;
        vec2 taps[TAPS] = vec2[](vec2(0.0), vec2(1.2, 0.0), vec2(-1.2, 0.0), vec2(0.0, 1.2), vec2(0.0, -1.2));
        for (int i = 0; i < TAPS; i++) {
          vec2 p = vPos + taps[i];
          col.r += sampleAt(p + offset * 1.06).r;
          col.g += sampleAt(p + offset).g;
          col.b += sampleAt(p + offset * 0.94).b;
        }
        col /= float(TAPS);

        // Same grade the CSS glass gets: richer colour, a little darker.
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(luma), col, 1.7) * 0.86;

        float a = coverage * uAlpha;
        outColor = vec4(clamp(col, 0.0, 1.0) * a, a);
      }`;

    function compile(type, src) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("liquid-glass:", gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const u = {};
    ["uView", "uRect", "uTex", "uCover", "uRadius", "uBezel", "uStrength", "uMagnify", "uAlpha"].forEach((name) => {
      u[name] = gl.getUniformLocation(program, name);
    });

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // The still frame stands in until (or instead of) the video.
    const poster = new Image();
    poster.src = video.dataset.poster || "assets/videos/StillFrame.webp";
    let posterUploaded = false;

    // Overlay, grid and the rest of the scene stay on top of the canvas, so the
    // refracted footage is graded exactly like the footage around it.
    wrap.insertBefore(canvas, video.nextSibling);

    let frame = 0;
    let started = false;

    function sourceSize(src) {
      return src === video ? [video.videoWidth, video.videoHeight] : [poster.naturalWidth, poster.naturalHeight];
    }

    function render() {
      frame = 0;
      const view = document.getElementById("view-home");
      const viewOpacity = view ? parseFloat(getComputedStyle(view).opacity) : 1;
      if (document.visibilityState === "hidden" || viewOpacity <= 0.001) {
        canvas.style.visibility = "hidden";
        return; // resumes on the next view change, visibility change or resize
      }

      const usingVideo = video.readyState >= 2 && !video.paused && getComputedStyle(video).display !== "none";
      const source = usingVideo ? video : poster.complete && poster.naturalWidth ? poster : null;
      if (!source) {
        poster.addEventListener("load", requestGlFrame, { once: true });
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
      }

      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (usingVideo) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        posterUploaded = false;
      } else if (!posterUploaded) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
        posterUploaded = true;
      }

      // object-fit: cover, centred: the same crop the page shows.
      const [sw, sh] = sourceSize(source);
      const scale = Math.max(vw / sw, vh / sh);
      const dw = sw * scale;
      const dh = sh * scale;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.uniform2f(u.uView, vw, vh);
      gl.uniform1i(u.uTex, 0);
      gl.uniform4f(u.uCover, (vw - dw) / 2, (vh - dh) / 2, dw, dh);

      for (const el of glElements) {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const alpha = parseFloat(getComputedStyle(el).opacity) * viewOpacity;
        if (alpha <= 0.001) continue;
        const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, rect.width / 2, rect.height / 2);
        gl.uniform4f(u.uRect, rect.left, rect.top, rect.width, rect.height);
        gl.uniform1f(u.uRadius, radius);
        gl.uniform1f(u.uBezel, Math.max(4, Math.min(radius * 0.9, rect.height * 0.45, 22)));
        gl.uniform1f(u.uStrength, Math.min(18, Math.max(7, rect.height * 0.32)));
        gl.uniform1f(u.uMagnify, (el._lgSwell || 0) * 0.9);
        gl.uniform1f(u.uAlpha, alpha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      canvas.style.visibility = "";
      if (!started) {
        started = true;
        glElements.forEach((el) => el.classList.add("lg-gl"));
        root.classList.add("lg-webgl");
      }

      // Keep drawing while the footage moves; otherwise only on demand.
      const moving = document.getAnimations().some((a) => a.playState === "running");
      if (usingVideo || springs.size || moving) requestGlFrame();
    }

    requestGlFrame = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      frame = 0;
      glElements.forEach((el) => el.classList.remove("lg-gl"));
      root.classList.remove("lg-webgl");
      canvas.remove();
      requestGlFrame = () => {};
    });

    document.querySelectorAll(GL_SELECTOR).forEach((el) => {
      glElements.add(el);
      if (started) el.classList.add("lg-gl");
    });

    ["resize", "scroll", "hashchange", "popstate", "pageshow"].forEach((type) =>
      window.addEventListener(type, () => requestGlFrame(), { passive: true, capture: true })
    );
    document.addEventListener("visibilitychange", () => requestGlFrame());
    document.addEventListener("transitionrun", () => requestGlFrame());
    document.addEventListener("pointermove", () => requestGlFrame(), { passive: true });
    video.addEventListener("playing", () => requestGlFrame());
    // Views switch by toggling .active; redraw whenever that happens.
    new MutationObserver(() => requestGlFrame()).observe(document.getElementById("app") || document.body, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true,
    });

    requestGlFrame();
  })();

  // --- 3. SVG refraction (Chromium) -----------------------------------------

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
