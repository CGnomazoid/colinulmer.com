const PROJECTS = {
  elementa: {
    eyebrow: "The Gallery - Los Angeles, CA",
    title: "Elementa",
    summary: "Immersive dining theater at The Gallery in downtown Los Angeles.",
    tag: "Themed Entertainment · Projection Mapping",
    body: [
      "<strong>Elementa</strong> is an immersive dining theater experience at <strong>The Gallery</strong> in downtown Los Angeles. Guests are taken on a 5-course culinary journey through the five classical elements - Earth, Water, Air, Fire, and the Aether - with each course preceded by a live show moment from our narrator character, <strong>The Curator</strong>.",
      "The 80-seat theater features 20 interactive projection mapped tables that respond to hand gestures, four massive projection mapped windows, and two large sculptural surfaces used as projection canvases. Every surface in the room becomes part of the story.",
      "<strong>Elementa</strong> opened in <strong>January 2025</strong> to rave reviews for the food, the live performance, and the overall theater experience."
    ],
    body2: [
      "As <strong>Technical Director</strong>, I was responsible for all show and technical systems in the building - from hardware maintenance and software upkeep to overseeing new media content production and seasonal updates."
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
        alt: "The Gallery Theater during Elementa's 'The Aether' course.",
        caption: "The Gallery Theater during Elementa's 'The Aether' course."
      },
      {
        src: "assets/images/elementa/IMG_3321.webp",
        alt: "Elementa guest seating and projection design",
        caption: "Our mockup bay for the projection mapped tables, where we designed and tested the interactive table system as well as one wall."
      },
      {
        src: "assets/images/elementa/IMG_3437.webp",
        alt: "Unreal Engine 5 environment for wall projection for 'Earth' course. (Designed and rendered by me)",
        caption: "Unreal Engine 5 environment for wall projection for 'Earth' course. (Designed and rendered by me)"
      },
      {
        src: "assets/images/elementa/NorthWest_Render04.1062.webp",
        alt: "Unreal Engine 5 environment for wall projection for 'Earth' course. (Designed and rendered by me)",
        caption: "Unreal Engine 5 environment for wall projection for 'Earth' course. (Designed and rendered by me)"
      },
      {
        src: "assets/images/elementa/IMG_1825.webp",
        alt: "Testing tabletop 3d printed sculpture, seeing how tall we could make it. (3D printed and assembled by me)",
        caption: "Testing tabletop 3d printed sculpture, seeing how tall we could make it. (3D printed and assembled by me)"
      },
      {
        src: "assets/images/elementa/IMG_2322.webp",
        alt: "Testing projection mapping content on the tabletop sculpture.",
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
    eyebrow: "The Gallery - Los Angeles, CA",
    title: "Horizon Lounge",
    summary: "Projection mapped miniature LA skyline bar at The Gallery.",
    tag: "3D Printing · Projection Mapping",
    body: [
      "The <strong>Horizon Lounge</strong> is the bar and restaurant space within <strong>The Gallery</strong> in downtown Los Angeles. The concept: a living, breathing miniature version of the Downtown LA skyline with projection mapping and miniature screens in the windows to make it come alive.",
      "Alongside another artist, I designed and modeled <strong>52 unique miniature building facades</strong> that were 3D printed in-house at our shop in Burbank, California. The assembly structure was engineered to allow individual facades to be removed easily for repairs and seasonal updates.",
      "The cityscape is updated seasonally. For <strong>Valentine's Day 2025</strong>, the city was mapped to show hearts and candy with a warm sunset filling the skyline behind it. As you can see below the night of the SuperBowl the miniature town came alive with football fever, showing team colors and logos on the buildings and in the windows."
    ],
    body2: [
      "As <strong>Technical Director</strong>, I oversaw the production and installation of all immersive elements in the space, as well as ongoing maintenance of the projection systems and the creation of new seasonal content."
    ],
    gallery: [
      {
        src: "assets/images/horizon-lounge/DD59064C-944D-4FE6-BB43-5C34969BDDC3 Large.webp",
        alt: "SuperBowl Week look for the Horizon Lounge miniature skyline installation at The Gallery",
        caption: "SuperBowl Week look for the Horizon Lounge miniature skyline installation at The Gallery"
      },
      {
        src: "assets/images/horizon-lounge/IMG_1381 Large.webp",
        alt: "Skyline Bar comes alive at night",
        caption: "Skyline Bar comes alive at night"
      },
      {
        type: "video",
        src: "assets/images/horizon-lounge/horizon-shadowbox-vid.mp4",
        caption: "Secondary 'mini-city' installation. 3D printed facade over an 86in TV with matching content."
      },
      {
        src: "assets/images/horizon-lounge/IMG_0667.webp",
        alt: "3d Printed 'mini-city' for Horizon Lounge",
        caption: "3d Printed 'mini-city' for Horizon Lounge."
      },
      {
        src: "assets/images/horizon-lounge/IMG_1421.webp",
        alt: "First test stand-up of one corner of the Horizon Lounge miniature city, full painted.",
        caption: "First test stand-up of one corner of the Horizon Lounge miniature city, full painted."
      },
      {
        src: "assets/images/horizon-lounge/Screenshot 2024-03-06 at 2.47.59\u202fPM.webp",
        alt: "3D render of one corner of the miniature city model in AutoDesk Maya (designed and modelled by me)",
        caption: "3D render of one corner of the miniature city model in AutoDesk Maya (designed and modelled by me)"
      }
    ],
    meta: [
      { label: "Role", value: "Technical Director" },
      { label: "Opened", value: "January 2025" },
      { label: "Venue", value: "The Gallery, Downtown LA" }
    ]
  }
};

// Encrypted payload for NDA projects. Content is decrypted client-side only after
// a correct password is entered and is not shipped as plain text in page markup.
const NDA_ENCRYPTED_PAYLOAD = {
  kdf: "PBKDF2",
  hash: "SHA-256",
  iterations: 600000,
  salt: "s0A6Kt3Ns6301Rwg+2kZtA==",
  iv: "tX0PbkbXZEU31ZOu",
  ciphertext: "T1tDXmUXkmd2c8sIQqqIqydyRqpA3os4gZyVQgds0B1rLMb6MfLR9Vf9NkKYn8qcCsWQIdK/lHXGqjXbyCuHrg3kFdS0B5UVnc2O9btxgl0tninxgX1acU+NqrhKvM2NUMIYbUewn0ZT/iUkrTJUfkAzn+652H6DLqprEJKX79ZimxASRIoUeze9yVabY8M9vGzgq0wKdbBVjK8gO12eHV5nonx34prOGg+E1k8yf+UP117p8PaAYe5KBQCv/kZYkMhgCdLmB/TPdNraHvXE+fRuK5OwywclO17jnX/EDhpvOlKoTG+MHBGuoHySjfGx/jadFC3/lq3z9gGO0lEOUTK8eVAazGGNrSa9hHQQoLTpV+M4UPCG7doKfApqE4qr+JSK+AWvQsRpEtGEQt3ZlUd3pKEADQZab52WSp3YmI0X1y/9jjmC5t50TtMdrfbCeU+7NnpyUlPstSO2wA3N3rcazoJuUcOCCJ1BScarXQovVC4EmTooOp1E7eSNn5SvD3qqHd61Fx0QObjM0tSh5nxZmc1CFIao7Zj8z1a/m7n/qxSmipop5aJIZl/dNTFAhoVnrWoeAjDJaEyPZezXxdrdb3eGVTnmtj1oW3//MH0fssOzLzXwIXsFISwSek0dW9dXGpodrFO1qzxIkAhBgSrGomIWZ7YBuZEVNWcZ1EJoaEkDGOUt3lpSN1YLVKvVeLoOtfQwMTYJQJVygTi2aKp+fqccJN3m2Fe8QBvqkJw0sEY/tM+xO0fqdLH4BlRgI8XDrO6pgSL/M3Giw3HgMGtrlI6AKNK7jQCH99UxMNUb8gyr2xW+LgP8zqsXGDPAmzRBoswN1CrNdmK2dnPGF9jDqjwJgDDkWqpjEAmpU9V1upJI97QSPnJYdRsX2Bcx8VljKU2O1HVQjHFrVBR/VL6vzfLT8bqUrqa/xlEmCk2QxAL09mFR2bpqzcCZRiRrKpzrD75trdrI3RGQMrX/5AZWwVefNznMy72NkyAU+6h2QRBeLSDnYrXWC94RskvWekm+C977YASkT8i4d5VquzYgIDO/fDkQngUdTBwcZk+Tq8TziC/lLNcH/EfZ5N+7p28un8WY5oBzY2hduaQ4ORxPyEy42/ydqENiHaoA2HlXmo1jWDjS7IANtk57iwRN4ePfSB/dILocBORpHf5KSRndB63hRVTvxvCt/gaVKOar2NZ2gTOLnbHHSDEpUHwYEAU4C/1ALUr+vTRisbgVKXz3+yktSGonYTOyVx/OOlU7R4BbfWjfrrLq8P3WgxFZ60xMK8sg7ziKC8IcM5sgIpcgv46EoufMpJ6UvRQNK5HaBatqMUtumh0JY+M8r1SD1XsRu8APP3ZffWrTvAxWMsXc0pb5QF/LteQ3lsZsbhSW+wLh9lDaOL4zEqoqg1yRQjtDDVVH5oOb5cR8368ooK1dKgAI3QqrB6Wb8Ge3N5kgnNwxIlOAkc0F4UmQ5fZLY2dDeRsLTNm9iaPfVWJJL6kdwKLuz/iAQY47PhL9aWjEaZR7chFEoW9DSoVmvBPP9V46U6/SnrtmAlItI5FQGTL59PPmpsYAtifWOORbWWU1DfJsgZcZZlpW+N+1r4RdJORMyOvIEfOyKSbDUBf/4J5L3GDk1pLuqiXVKQ9hkoDvj/u5Mpv86xu042a9zkRVeWiUNLaQiMNHa1oWLM4bOxy2lrrFHHv131kfU22OiTny9Hg2UMKwkqeA4HFCDvB30wP76jiuui880DDR2UNmZN2IQjQ/fWtSmfswwmH8qELOeuIZN9j1x1001F73Sjub59SRbWTc1VYkWV6nTKiQctf0Ua2XNJKmBW64Sg54hBTfSOHijDUKXUYvYXT2x9kzyEEBvcvfhLRnx840hr9aqpfrARX1pfQazq4TwRwDIUsQaTh9amzAyjaOCJpTfng2Vjk+z5wEFfSrSnU+f3P5Wlr8LOaClBIaLV9dgZy2hENhFapI0LQooy/jJX8uwWm5E4Ngqg0=",
  tag: "OwN3Lgk+3/ksefGONudurQ=="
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

function normalizeRoute(view, slug) {
  if (!KNOWN_VIEWS.has(view)) {
    return { view: "home", slug: null };
  }

  if (view === "project") {
    const hasPublicProject = Boolean(PROJECTS[slug]);
    const hasNdaProject = Boolean(ndaUnlocked && ndaProjects[slug]);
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
    return normalizeRoute("project", decodeURIComponent(hash.slice("project/".length)));
  }

  return { view: "home", slug: null };
}

function makeHash(view, slug) {
  if (view === "home") {
    return location.pathname;
  }

  if (view === "project") {
    return `#project/${slug}`;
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

  if (ndaUnlocked && ndaProjects[slug]) {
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
    backDestination = "home";
    navBack.textContent = "← Home";
  }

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
                        src="${src}"
                        autoplay
                        muted
                        loop
                        playsinline
                        preload="metadata"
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

  return true;
}

function renderNdaCards() {
  const wrap = document.getElementById("ndaProjectsWrap");
  const grid = document.getElementById("ndaProjectsGrid");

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

document.addEventListener("click", (event) => {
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

document.getElementById("ndaUnlockForm").addEventListener("submit", handleNdaUnlockSubmit);


window.addEventListener("popstate", (event) => {
  const route = event.state
    ? normalizeRoute(event.state.view, event.state.slug)
    : parseHashRoute();
  activateView(route.view, route.slug);
});

const initialRoute = parseHashRoute();
history.replaceState(initialRoute, "", makeHash(initialRoute.view, initialRoute.slug));
activateView(initialRoute.view, initialRoute.slug);
renderNdaCards();

async function copyValueToClipboard(button) {
  const value = button.dataset.copyValue;
  const card = button.closest(".contact-card");
  const status = card ? card.querySelector(".contact-copy-status") : null;
  if (!status || !value) return;

  try {
    await navigator.clipboard.writeText(value);
    status.textContent = "Copied to clipboard.";
  } catch {
    status.textContent = "Could not copy. Please copy the text manually.";
  }
}

// Respect prefers-reduced-motion: only load and play the decorative background video
// when the user has not requested reduced motion. This avoids unnecessary network requests.
(function setupBackgroundVideo() {
  const video = document.querySelector(".bg-video");
  if (!video) return;

  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function shouldPlayVideo() {
    return !mediaQuery.matches;
  }

  function loadAndPlayVideo() {
    if (video.src) return; // already loaded

    const src = video.dataset.src;
    const poster = video.dataset.poster;

    if (poster) video.poster = poster;
    if (src) {
      video.src = src;
      video.preload = "metadata";
      // Autoplay muted is allowed; play() call helps on some browsers
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }
  }

  function updateVideoForMotion() {
    if (shouldPlayVideo()) {
      loadAndPlayVideo();
    } else {
      // Pause + remove src to stop any in-flight request and free resources
      video.pause();
      if (video.src) {
        video.removeAttribute("src");
        video.load(); // reset network state
      }
    }
  }

  // Initial decision
  updateVideoForMotion();

  // React to OS/browser setting changes
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", updateVideoForMotion);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(updateVideoForMotion);
  }

  // Fix for background video freezing when using browser back/forward button.
  // Browsers often restore pages from bfcache (back/forward cache), which suspends
  // <video> elements. We detect this with the 'pageshow' event + persisted flag.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && shouldPlayVideo()) {
      // Page was restored from bfcache — the video is likely frozen.
      if (video.paused) {
        // Try a simple play() first (fastest, no re-buffering).
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            // If play() fails (rare on bfcache restore), do a full reload of the source.
            const currentSrc = video.src || video.dataset.src;
            if (currentSrc) {
              video.src = currentSrc;
              video.play().catch(() => {});
            }
          });
        }
      }
    }
  });

  // Also handle tab visibility changes (user switches tabs and returns).
  // Some browsers pause decorative videos when the page is hidden.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && shouldPlayVideo() && video.paused) {
      video.play().catch(() => {});
    }
  });
})();
