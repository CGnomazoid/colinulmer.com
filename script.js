const PROJECTS = {
  elementa: {
    eyebrow: "The Gallery · Los Angeles, CA",
    title: "Elementa",
    summary: "Immersive dining theater at The Gallery in downtown Los Angeles.",
    tag: "Themed Entertainment · Projection Mapping",
    body: [
      "<strong>Elementa</strong> is an immersive dining theater experience at <strong>The Gallery</strong> in downtown Los Angeles. Guests are taken on a 5-course culinary journey through the five classical elements &mdash; Earth, Water, Air, Fire, and the Aether &mdash; with each course preceded by a live show moment from our narrator character, <strong>The Curator</strong>.",
      "The 80-seat theater features 20 interactive projection mapped tables that respond to hand gestures, four massive projection mapped windows, and two large sculptural surfaces used as projection canvases. Every surface in the room becomes part of the story.",
      "<strong>Elementa</strong> opened in <strong>January 2025</strong> to rave reviews for the food, the live performance, and the overall theater experience."
    ],
    body2: [
      "Before opening, I created four photoreal 360-degree <strong>Unreal Engine</strong> environments, totaling 24K resolution, for the theater's projection mapped walls.",
      "As <strong>Technical Director</strong>, I was the sole owner of every AV system in the building &mdash; 27 projectors, 36 networked video servers, and Q-SYS &mdash; and was responsible for everything from hardware maintenance and software upkeep to overseeing new media content production and seasonal updates."
    ],
    gallery: [
      {
        src: "assets/images/elementa/elementa-1.webp",
        alt: "Elementa dining theater interior at The Gallery",
        caption: "The Gallery theater interior"
      },
      {
        src: "assets/images/elementa/elementa-2.webp",
        alt: "Projection-mapped sculptural element",
        caption: "Projection-mapped sculptural element"
      },
      {
        src: "assets/images/elementa/elementa-3.webp",
        alt: "The Gallery theater during Elementa's 'The Aether' course",
        caption: "The Gallery theater during Elementa's 'The Aether' course."
      },
      {
        src: "assets/images/elementa/IMG_3321.webp",
        alt: "Mockup bay with a rainforest environment projected on a test wall above a prototype table",
        caption: "Our mockup bay for the projection mapped tables, where we designed and tested the interactive table system as well as one wall."
      },
      {
        src: "assets/images/elementa/IMG_3437.webp",
        alt: "Unreal Engine 5 jungle environment with a low sun behind the trees, rendered for the 'Earth' course wall projection",
        caption: "Unreal Engine 5 environment for the 'Earth' course wall projection. (Designed and rendered by me)"
      },
      {
        src: "assets/images/elementa/NorthWest_Render04.1062.webp",
        alt: "Unreal Engine 5 jungle environment in daylight, rendered for the 'Earth' course wall projection",
        caption: "A daylight look for the same 'Earth' course environment. (Designed and rendered by me)"
      },
      {
        src: "assets/images/elementa/IMG_1825.webp",
        alt: "Tall 3D printed tabletop sculpture prototype",
        caption: "Testing the 3D printed tabletop sculpture to see how tall we could make it. (3D printed and assembled by me)"
      },
      {
        src: "assets/images/elementa/IMG_2322.webp",
        alt: "Projection mapping content tested on the tabletop sculpture",
        caption: "Testing projection mapping content on the tabletop sculpture."
      },
      {
        type: "video",
        src: "assets/images/elementa/IMG_0214.mp4",
        caption: "Testing various potential looks for the tabletop projection mapped sculpture."
      }
    ],
    meta: [
      { label: "Role", value: "Technical Director" },
      { label: "Opened", value: "January 2025" },
      { label: "Venue", value: "The Gallery, Downtown LA" }
    ]
  },
  "horizon-lounge": {
    eyebrow: "The Gallery · Los Angeles, CA",
    title: "Horizon Lounge",
    summary: "Projection mapped miniature LA skyline bar at The Gallery.",
    tag: "3D Printing · Projection Mapping",
    body: [
      "The <strong>Horizon Lounge</strong> is the bar and restaurant space within <strong>The Gallery</strong> in downtown Los Angeles. The concept: a living, breathing miniature version of the Downtown LA skyline with projection mapping and miniature screens in the windows to make it come alive.",
      "I led a team of five to design and model <strong>52 unique miniature building facades</strong>, with integrated LED lighting and more than 80 synced 3\" to 12\" screens, all 3D printed in-house at our shop in Burbank, California. The assembly structure was engineered to allow individual facades to be removed easily for repairs and seasonal updates.",
      "The cityscape is updated seasonally. For <strong>Valentine's Day 2025</strong>, the city was mapped to show hearts and candy with a warm sunset filling the skyline behind it. On the night of the Super Bowl, shown below, the miniature city came alive with football fever, with team colors and logos on the buildings and in the windows."
    ],
    body2: [
      "As <strong>Technical Director</strong>, I oversaw the production and installation of all immersive elements in the space, as well as ongoing maintenance of the projection systems and the creation of new seasonal content."
    ],
    gallery: [
      {
        src: "assets/images/horizon-lounge/horizon-superbowl.webp",
        alt: "Horizon Lounge miniature skyline showing football team colors and logos",
        caption: "Super Bowl week look for the Horizon Lounge miniature skyline at The Gallery."
      },
      {
        src: "assets/images/horizon-lounge/horizon-night.webp",
        alt: "The Horizon Lounge miniature skyline lit up at night",
        caption: "The skyline bar comes alive at night."
      },
      {
        type: "video",
        src: "assets/images/horizon-lounge/horizon-shadowbox-vid.mp4",
        caption: "Secondary 'mini-city' installation. 3D printed facade over an 86-inch TV with matching content."
      },
      {
        src: "assets/images/horizon-lounge/IMG_0667.webp",
        alt: "3D printed mini-city for Horizon Lounge",
        caption: "3D printed mini-city for Horizon Lounge."
      },
      {
        src: "assets/images/horizon-lounge/IMG_1421.webp",
        alt: "One fully painted corner of the Horizon Lounge miniature city standing in the shop",
        caption: "First test stand-up of one corner of the Horizon Lounge miniature city, fully painted."
      },
      {
        src: "assets/images/horizon-lounge/horizon-maya-render.webp",
        alt: "3D render of one corner of the miniature city model in Autodesk Maya ",
        caption: "3D render of one corner of the miniature city model in Autodesk Maya. (Designed and modeled by me)"
      }
    ],
    meta: [
      { label: "Role", value: "Technical Director" },
      { label: "Opened", value: "January 2025" },
      { label: "Venue", value: "The Gallery, Downtown LA" }
    ]
  }
};

// Set true to show the protected-projects unlock UI again.
const NDA_FEATURE_ENABLED = false;

// Encrypted payload for NDA projects. Content is decrypted client-side only after
// a correct password is entered and is not shipped as plain text in page markup.
const NDA_ENCRYPTED_PAYLOAD = {
  kdf: "PBKDF2",
  hash: "SHA-256",
  iterations: 600000,
  salt: "uWOYn2ZfcGb9JPF+FHOi3w==",
  iv: "LhRxxJMBMW3RlRcz",
  ciphertext: "5bUNI4gFBPKV7WxwfHL/LhNCzZ38IhPLKdcXWC8g9atIXABXmtNDdXQVmmJApcYQD3qF96/jPPpQ9q4fvnxjYxXY9xyrpnVi0hbgG626Dl+9pDWrYEc9XYWVIFGzPFgk5evGnH3YWXQsQKLaO7d6HLlqWuIi50lmENMIiN4HtUZ/Hql//gXLM6QObN46E9uo7RF8Dv/yIzoLndf9YKfxbYJLXlNEw9sHgih5b0HyhcucFSaQtmiUl11oCE188BErsZLEipV8p8u2CJF7foqST2Hp/3cbQ018qeCylQ2AtbllIEMqNx5i3eOgNt3b2PAXxZ4xGvZZQr8mb3d3iEiCSxFCDZzp3pdVF0T4lle8xmBJ3fQq7gHcS68UGHUII6767isS+i0YRfPjn+GilXd2HclMuiZ6Sz0/2R3UBe1uFPSQvj5u+blcyXQCHIUquUEsge/HnN4u+h9m20r7dOG8xzTrEwKjVRGqr+E+fhSCmS4xfAMLb/qz0io2ign+xtCeTvgWRiUzlDDtR4YgFaHHvqaD+uxpae3sqtD+3enC1KvX1hXG/18RFiuHaRf2qGz/X+fuRV9yiK/DIzcAf3I6aGJYwgGef49VanT2imnSH8CivtZsiZltPrZMvwoQjUin71IdoadV8Abk2NDVyzX6na9CK9wi5Idz1n4x9zQKJvg56fg7LM4elQX0GjqhU8UuLPPKilzfWlA7yXllLjMCDtnMDTAnuWA8+gRq9d7ZBekIk2+qGL6+yBiHl3ySlrY/zoH4FsoJ6mTqtp3wRDgQ2tI6zlED5LgauGPOjdj8PtpIxH6yHpC9yksKu/AvqYrQzbz630BtE6TBXW5MI1+oUuY78ReOvKgxwyoONu92xJ1svJW0ImO4dK6r5aQHwXQ5/ZCsMIJOzPFQJtXoUscT0vHHpltGa9RV6Mr/UiOMjaUSf428I7UXSzpuphK4bCujtLfP9omQJpLITgELTBEOS2EzRwffFE2coSt/QNMVoikHoMyOQY1Eg3QBTaYiO+kOFIGQSLXTTVSgxJopcs4XS1bkLHJ481TN40ihXnuism+CmxIjv5oHZMuEvGQHYS4FaLrON3mFXi7JjbTJWET5OXGZQVZUDWRwCZCLW8Ti/bVCD3nhre52hSzTFkcMBwUc7MFQLfQI128d3kIdQgWwJrZUf02g6ZiMGZtMPaDGvaJA8xm4Z3T9zcnLrLv7A+csAiTJMOe0aPxye2aKXtD0k5AJNa5U5gS1OKvj8qe27O54ms8yNcDOWk+6BT6Tv+b/Vh6Kphij8wEz0YR7YwuEYO9YoS8v5K7ZoonaR451J5Hj2LIkGlWCECiomyxFxVjTDJiWoWgSqWtBifwIGlzOFcLE8BPLOXezF9YGdGAphSQyO7Cpm3tVcw92wWTQiPdTYMKIXzpZIVYibuRVsX/Dqm57GpeHVnc4VTHWQp/TKVkYgkDGpA5HIO6H07m+FlRL7jA6YJGVYmZf6aPwvxDqy83RPFtF6vr5m2RCBbdkjbw3nLyNSp4CDnXWmfU0FcKlqMfLyxiz0ta0vZCY3Fn5gT7/KUTv1FQ/7QzGZ87UlF6+6Ty2MCgZsKMMdo024QZrWHpuipU4pRRvjStsCxD4aOWDb4jHNGmgHKpfB3yYXYcAnI0LKsPEgmtPoNJiR1muWOSqs36R/PeUl0Wos7pqUxCIX74pIuodvgbKgwEReVXxkTI26xmK/YcIp74uKcAUcf/gUeWnFPXUA3exSkV0yxWrLjPTAYKcyHoxH0MipigTdkzYuy6MmvQ/cPidTZc+6HX8hkiCnNkq4/nLNz3NYMGMdv8FB+AhSwtjg2xsbbmnEMEqa7J7a6H96LSNQSRWQrfnzL0de1rBZXofzgGMWaA+QicT8pUGvGOiPyTXNyIEHp7DLDzz0XN9AMMUD1blGAFRAWekoT5Rw4HuDXrR5iT+Veek8glmxqEhbtyzcF2VYLSBdAmqXQh/1GypL1zf7Z7+l74=",
  tag: "w0RRNUHPO/Xva/p9Yp22pw=="
};

// Allowlist-based sanitizer for NDA content: permits only <strong> and <em>
// and strips any attributes from surviving elements.
const ALLOWED_INLINE_TAGS = new Set(["strong", "em"]);

function sanitizeHtml(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  div.querySelectorAll("*").forEach((el) => {
    if (!ALLOWED_INLINE_TAGS.has(el.tagName.toLowerCase())) {
      el.replaceWith(...el.childNodes);
      return;
    }
    [...el.attributes].forEach((attr) => el.removeAttribute(attr.name));
  });
  return div.innerHTML;
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value == null ? "" : String(value);
  return div.innerHTML;
}

let backDestination = "home";
let ndaProjects = {};
let ndaUnlocked = false;
let ndaAttempts = 0;
let ndaLockedUntil = 0;

const KNOWN_VIEWS = new Set(["home", "about", "projects", "contact", "project"]);

const SITE_TITLE = document.title;
const VIEW_TITLES = { about: "About", projects: "Projects", contact: "Contact" };

function updateDocumentTitle(view, slug) {
  const label = view === "project" ? getProject(slug).project?.title : VIEW_TITLES[view];
  document.title = label ? `${label} \u2014 Colin Ulmer` : SITE_TITLE;
}

function normalizeRoute(view, slug) {
  if (!KNOWN_VIEWS.has(view)) {
    return { view: "home", slug: null };
  }

  if (view === "project") {
    const hasPublicProject = Boolean(PROJECTS[slug]);
    const hasNdaProject = Boolean(NDA_FEATURE_ENABLED && ndaUnlocked && ndaProjects[slug]);
    if (!hasPublicProject && !hasNdaProject) {
      return { view: "projects", slug: null };
    }
  }

  return { view, slug: slug || null };
}

function parseHashRoute() {
  const hash = window.location.hash.replace(/^#/, "");

  if (!hash) {
    return { view: "home", slug: null };
  }

  if (KNOWN_VIEWS.has(hash) && hash !== "project") {
    return { view: hash, slug: null };
  }

  if (hash.startsWith("project/")) {
    let slug = null;
    try {
      slug = decodeURIComponent(hash.slice("project/".length));
    } catch {
      // Malformed percent-escape (e.g. "#project/%"); fall through to the project list.
    }
    return normalizeRoute("project", slug);
  }

  return { view: "home", slug: null };
}

function makeHash(view, slug) {
  if (view === "home") {
    return location.pathname;
  }

  if (view === "project") {
    return `#project/${encodeURIComponent(slug)}`;
  }

  return `#${view}`;
}

function navigate(view, slug) {
  const route = normalizeRoute(view, slug);
  history.pushState(route, "", makeHash(route.view, route.slug));
  activateView(route.view, route.slug);
}

function getProject(slug) {
  if (PROJECTS[slug]) {
    return { project: PROJECTS[slug], isNda: false };
  }

  if (NDA_FEATURE_ENABLED && ndaUnlocked && ndaProjects[slug]) {
    return { project: ndaProjects[slug], isNda: true };
  }

  return { project: null, isNda: false };
}

function activateView(view, slug) {
  const targetViewId = `view-${view}`;
  document.querySelectorAll(".view").forEach((section) => {
    const isActive = section.id === targetViewId;
    section.classList.toggle("active", isActive);
    section.setAttribute("aria-hidden", isActive ? "false" : "true");
    section.inert = !isActive;
  });

  const siteNav = document.getElementById("siteNav");
  const topNav = document.getElementById("topNav");
  const navBack = document.getElementById("navBack");
  const isHome = view === "home";

  siteNav.classList.toggle("visible", !isHome);
  siteNav.setAttribute("aria-hidden", isHome ? "true" : "false");
  siteNav.inert = isHome;
  topNav.classList.toggle("visible", !isHome);
  topNav.setAttribute("aria-hidden", isHome ? "true" : "false");
  topNav.inert = isHome;

  topNav.querySelectorAll("[data-nav]").forEach((button) => {
    button.classList.toggle("active", button.dataset.nav === view);
  });

  if (view === "project") {
    const rendered = renderProject(slug);
    if (!rendered) {
      const fallback = { view: "projects", slug: null };
      history.replaceState(fallback, "", makeHash(fallback.view, fallback.slug));
      activateView(fallback.view, fallback.slug);
      return;
    }
    backDestination = "projects";
    navBack.textContent = "← Projects";
  } else {
    teardownProjectMedia();
    backDestination = "home";
    navBack.textContent = "← Home";
  }

  updateDocumentTitle(view, slug);

  const activeView = document.getElementById(targetViewId);
  if (activeView) {
    activeView.scrollTop = 0;
    // Move focus to the view's first heading so screen readers announce the new context.
    const focusTarget = activeView.querySelector("h1, h2, [id$='-title']");
    if (focusTarget && view !== "home") {
      const hadTabIndex = focusTarget.hasAttribute("tabindex");
      focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
      if (!hadTabIndex) {
        focusTarget.addEventListener(
          "blur",
          () => focusTarget.removeAttribute("tabindex"),
          { once: true }
        );
      }
    }
  }
}

function renderProject(slug) {
  const { project, isNda } = getProject(slug);

  if (!project) {
    return false;
  }

  const renderParagraphs = (paragraphs, safe) =>
    paragraphs.map((p) => `<p>${safe ? sanitizeHtml(p) : p}</p>`).join("");

  const bodyHtml = renderParagraphs(project.body, isNda);
  const body2Html = project.body2 ? renderParagraphs(project.body2, isNda) : "";
  const metaHtml = project.meta
    .map(
      (item) => `
        <div class="project-meta-item">
          <span class="project-meta-label">${escapeHtml(item.label)}</span>
          <span class="project-meta-value">${escapeHtml(item.value)}</span>
        </div>
      `
    )
    .join("");

  const ndaBadge = isNda ? `<span class="project-meta-label">Protected Access</span>` : "";
  const safeTitle = escapeHtml(project.title);
  const galleryHtml = Array.isArray(project.gallery) && project.gallery.length
    ? `
      <section class="project-gallery" aria-label="${safeTitle} gallery">
        ${project.gallery
          .map((image, index) => {
            const isVideo = typeof image !== "string" && image.type === "video";
            const src = escapeHtml(typeof image === "string" ? image : image.src);
            const rawAlt =
              typeof image === "string"
                ? `${project.title} image ${index + 1}`
                : image.alt || `${project.title} image ${index + 1}`;
            const alt = escapeHtml(rawAlt);
            const rawCaption = typeof image === "string" ? "" : image.caption || "";
            const caption = escapeHtml(rawCaption);

            return `
              <figure class="project-gallery-item${isVideo ? " project-gallery-item-video" : ""}">
                ${
                  isVideo
                    ? `
                      <video
                        class="project-gallery-media"
                        data-src="${src}"
                        muted
                        loop
                        playsinline
                        preload="none"
                        width="1200"
                        height="900"
                        aria-label="${safeTitle} video ${index + 1}"
                      ></video>
                    `
                    : `
                      <img
                        class="project-gallery-media"
                        src="${src}"
                        alt="${alt}"
                        width="1200"
                        height="900"
                        loading="lazy"
                        decoding="async"
                        fetchpriority="low"
                        tabindex="0"
                        role="button"
                        data-lightbox
                      />
                    `
                }
                ${caption ? `<figcaption class="project-gallery-caption">${caption}</figcaption>` : ""}
              </figure>
            `;
          })
          .join("")}
      </section>
    `
    : "";

  teardownProjectMedia();
  document.getElementById("projectCard").innerHTML = `
    <div class="project-header">
      <p class="project-eyebrow">${escapeHtml(project.eyebrow)}</p>
      <h2 class="project-title" id="project-title">${safeTitle}</h2>
      ${ndaBadge}
    </div>
    <div class="project-body project-body-with-meta">
      <aside class="project-meta project-meta-float">${metaHtml}</aside>
      ${bodyHtml}
    </div>
    ${galleryHtml}
    ${body2Html ? `<div class="project-body">${body2Html}</div>` : ""}
  `;
  setupProjectMedia();

  return true;
}

let projectMediaObserver = null;

function teardownProjectMedia() {
  if (projectMediaObserver) {
    projectMediaObserver.disconnect();
    projectMediaObserver = null;
  }

  const card = document.getElementById("projectCard");
  if (!card) return;

  card.querySelectorAll("video.project-gallery-media").forEach((video) => {
    video.pause();
    if (video.getAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
  });
}

function setupProjectMedia() {
  const card = document.getElementById("projectCard");
  if (!card) return;

  const videos = card.querySelectorAll("video.project-gallery-media[data-src]");
  if (!videos.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadVideo(video) {
    const src = video.dataset.src;
    if (!src || video.getAttribute("src")) return;
    video.src = src;
  }

  function playSafely(video) {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  if (reduceMotion) {
    // No autoplay: show the first frame and let the visitor press play.
    videos.forEach((video) => {
      video.controls = true;
      video.preload = "metadata";
      loadVideo(video);
    });
    return;
  }

  if (!("IntersectionObserver" in window)) {
    videos.forEach((video) => {
      loadVideo(video);
      playSafely(video);
    });
    return;
  }

  projectMediaObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting) {
          loadVideo(video);
          playSafely(video);
        } else {
          video.pause();
        }
      });
    },
    { root: null, rootMargin: "120px 0px", threshold: 0.15 }
  );

  videos.forEach((video) => projectMediaObserver.observe(video));
}

function renderNdaCards() {
  const wrap = document.getElementById("ndaProjectsWrap");
  const grid = document.getElementById("ndaProjectsGrid");
  if (!wrap || !grid) return;

  if (!ndaUnlocked) {
    wrap.hidden = true;
    grid.innerHTML = "";
    return;
  }

  const cardsHtml = Object.values(ndaProjects)
    .map(
      (project, index) => `
        <button class="project-card" data-project="${escapeHtml(project.slug)}" type="button">
          <span class="project-index">${String(index + 1).padStart(2, "0")}</span>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.summary || "Confidential case study available after protected unlock.")}</p>
          <span class="project-tag">${escapeHtml(project.tag || "Protected · Confidential")}</span>
        </button>
      `
    )
    .join("");

  grid.innerHTML = cardsHtml;
  wrap.hidden = false;
}

function b64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

function concatBytes(a, b) {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

async function decryptNdaPayload(password) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("crypto-unavailable");
  }

  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const salt = b64ToBytes(NDA_ENCRYPTED_PAYLOAD.salt);
  const iv = b64ToBytes(NDA_ENCRYPTED_PAYLOAD.iv);
  const ciphertext = b64ToBytes(NDA_ENCRYPTED_PAYLOAD.ciphertext);
  const tag = b64ToBytes(NDA_ENCRYPTED_PAYLOAD.tag);
  const data = concatBytes(ciphertext, tag);

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: NDA_ENCRYPTED_PAYLOAD.iterations,
      hash: "SHA-256"
    },
    keyMaterial,
    {
      name: "AES-GCM",
      length: 256
    },
    false,
    ["decrypt"]
  );

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv
    },
    key,
    data
  );

  const json = new TextDecoder().decode(decrypted);
  const parsed = JSON.parse(json);
  const projectsBySlug = {};

  (parsed.projects || []).forEach((project) => {
    projectsBySlug[project.slug] = project;
  });

  return projectsBySlug;
}

const NDA_SUBMIT_LABEL = "Unlock Protected Work";

async function handleNdaUnlockSubmit(event) {
  event.preventDefault();

  const passwordInput = document.getElementById("ndaPassword");
  const status = document.getElementById("ndaStatus");
  const submitBtn = document.getElementById("ndaSubmitBtn");
  const password = passwordInput.value.trim();
  const now = Date.now();

  if (now < ndaLockedUntil) {
    const remaining = Math.ceil((ndaLockedUntil - now) / 1000);
    status.textContent = `Too many attempts. Try again in ${remaining}s.`;
    return;
  }

  if (password.length < 8) {
    status.textContent = "Password must be at least 8 characters.";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Decrypting...";
  status.textContent = "Checking password...";

  try {
    ndaProjects = await decryptNdaPayload(password);
    ndaUnlocked = true;
    ndaAttempts = 0;
    renderNdaCards();
    status.textContent = "Protected projects unlocked for this session.";
    passwordInput.value = "";
    submitBtn.textContent = "Protected Unlocked";
  } catch (error) {
    ndaAttempts++;
    ndaUnlocked = false;
    ndaProjects = {};
    if (ndaAttempts >= 5) {
      ndaLockedUntil = Date.now() + 30000;
      status.textContent = "Too many failed attempts. Locked for 30 seconds.";
    } else if (error && (error.name === "OperationError" || error.name === "InvalidAccessError")) {
      status.textContent = "Incorrect password. Request access if you need a new one.";
    } else {
      status.textContent = "Unlock failed. Try again or contact me.";
    }
    submitBtn.textContent = NDA_SUBMIT_LABEL;
    renderNdaCards();
  } finally {
    submitBtn.disabled = false;
  }
}

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

function openLightbox(image) {
  if (!lightbox || typeof lightbox.showModal !== "function") return;

  const figure = image.closest(".project-gallery-item");
  const caption = figure ? figure.querySelector(".project-gallery-caption") : null;
  lightboxImg.src = image.currentSrc || image.src;
  lightboxImg.alt = image.alt;
  lightboxCaption.textContent = caption ? caption.textContent : "";
  lightboxCaption.hidden = !caption;
  lightbox.showModal();
}

if (lightbox) {
  // Tapping anywhere (image, backdrop, or the close button) dismisses the viewer.
  lightbox.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("close", () => {
    lightboxImg.removeAttribute("src");
  });
}

document.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("img[data-lightbox]")) {
    event.preventDefault();
    openLightbox(event.target);
  }
});

document.addEventListener("click", (event) => {
  const lightboxImage = event.target.closest("img[data-lightbox]");
  if (lightboxImage) {
    openLightbox(lightboxImage);
    return;
  }

  const copyButton = event.target.closest("[data-copy-value]");
  if (copyButton) {
    copyValueToClipboard(copyButton);
    return;
  }

  const navButton = event.target.closest("[data-nav]");
  if (navButton) {
    navigate(navButton.dataset.nav);
    return;
  }

  const projectButton = event.target.closest("[data-project]");
  if (projectButton) {
    navigate("project", projectButton.dataset.project);
  }
});

document.getElementById("navBack").addEventListener("click", () => {
  navigate(backDestination);
});

if (NDA_FEATURE_ENABLED) {
  const ndaUnlockForm = document.getElementById("ndaUnlockForm");
  if (ndaUnlockForm) {
    ndaUnlockForm.addEventListener("submit", handleNdaUnlockSubmit);
  }
}

window.addEventListener("popstate", (event) => {
  const route = event.state
    ? normalizeRoute(event.state.view, event.state.slug)
    : parseHashRoute();
  activateView(route.view, route.slug);
});

const copyStatusTimers = new WeakMap();

async function copyValueToClipboard(button) {
  const value = button.dataset.copyValue;
  const card = button.closest(".contact-card");
  const status = card ? card.querySelector(".contact-copy-status") : null;
  if (!status || !value) return;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    status.textContent = "Copied to clipboard.";
  } catch {
    status.textContent = "Could not copy. Please copy the text manually.";
  }

  clearTimeout(copyStatusTimers.get(status));
  copyStatusTimers.set(
    status,
    setTimeout(() => {
      status.textContent = "";
    }, 4000)
  );
}

const initialRoute = parseHashRoute();
history.replaceState(initialRoute, "", makeHash(initialRoute.view, initialRoute.slug));
activateView(initialRoute.view, initialRoute.slug);
if (NDA_FEATURE_ENABLED) {
  renderNdaCards();
}
