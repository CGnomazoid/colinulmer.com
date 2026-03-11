/* ============================================================
   ColinUlmer.com — Single Page App
   ============================================================ */

// ─── Project data ──────────────────────────────────────────

const PROJECTS = {
  'elementa': {
    eyebrow: 'The Gallery \u2014 Los Angeles, CA',
    title: 'Elementa',
    body: [
      '<strong>Elementa</strong> is an immersive dining theater experience at <strong>The Gallery</strong> in downtown Los Angeles. Guests are taken on a 5-course culinary journey through the five classical elements \u2014 Earth, Water, Air, Fire, and the Aether \u2014 with each course preceded by a live show moment from our narrator character, <strong>The Curator</strong>.',
      'The 80-seat theater features 20 interactive projection mapped tables that respond to hand gestures, four massive projection mapped windows, and two large sculptural surfaces used as projection canvases. Every surface in the room becomes part of the story.',
      '<strong>Elementa</strong> opened in <strong>January 2025</strong> to rave reviews for the food, the live performance, and the overall theater experience.',
    ],
    body2: [
      'As <strong>Technical Director</strong>, I was responsible for all show and technical systems in the building \u2014 from hardware maintenance and software upkeep to overseeing new media content production and seasonal updates.',
    ],
    meta: [
      { label: 'Role',   value: 'Technical Director' },
      { label: 'Opened', value: 'January 2025' },
      { label: 'Venue',  value: 'The Gallery, Downtown LA' },
    ],
  },

  'horizon-lounge': {
    eyebrow: 'The Gallery \u2014 Los Angeles, CA',
    title: 'Horizon Lounge',
    body: [
      'The <strong>Horizon Lounge</strong> is the bar and restaurant space within <strong>The Gallery</strong> in downtown Los Angeles. The concept: a living, breathing miniature version of the Downtown LA skyline with projection mapping and miniature screens in the windows to make it come alive.',
      'Alongside another artist, I designed and modeled <strong>52 unique miniature building facades</strong> that were 3D printed in-house at our shop in Burbank, California. The assembly structure was engineered to allow individual facades to be removed easily for repairs and seasonal updates.',
      'The cityscape is updated seasonally. For <strong>Valentine\u2019s Day 2025</strong>, the city was mapped to show hearts and candy with a warm sunset filling the skyline behind it.',
    ],
    body2: [
      'As <strong>Technical Director</strong>, I oversaw the production and installation of all immersive elements in the space, as well as ongoing maintenance of the projection systems and the creation of new seasonal content.',
    ],
    meta: [
      { label: 'Role',   value: 'Technical Director' },
      { label: 'Opened', value: 'January 2025' },
      { label: 'Venue',  value: 'The Gallery, Downtown LA' },
    ],
  },
};

// ─── Router ────────────────────────────────────────────────

let backDestination = 'home';
const KNOWN_VIEWS = new Set(['home', 'about', 'projects', 'contact', 'project']);

function normalizeRoute(view, slug) {
  if (!KNOWN_VIEWS.has(view)) return { view: 'home', slug: null };
  if (view === 'project' && !PROJECTS[slug]) return { view: 'projects', slug: null };
  return { view, slug: slug || null };
}

function parseHashRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return { view: 'home', slug: null };
  if (KNOWN_VIEWS.has(hash) && hash !== 'project') return { view: hash, slug: null };
  if (hash.startsWith('project/')) {
    return normalizeRoute('project', decodeURIComponent(hash.slice('project/'.length)));
  }
  return { view: 'home', slug: null };
}

function navigate(view, slug) {
  const route = normalizeRoute(view, slug);
  history.pushState(route, '', makeHash(route.view, route.slug));
  activateView(route.view, route.slug);
}

function makeHash(view, slug) {
  if (view === 'home') return location.pathname;
  if (view === 'project') return `#project/${slug}`;
  return `#${view}`;
}

function activateView(view, slug) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

  const nav = document.getElementById('siteNav');
  const topNav = document.getElementById('topNav');
  const isHome = view === 'home';
  nav.classList.toggle('visible', !isHome);
  nav.setAttribute('aria-hidden', isHome ? 'true' : 'false');
  topNav.classList.toggle('visible', !isHome);

  // Highlight active top-nav button
  topNav.querySelectorAll('.card-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === view);
  });

  const navBack = document.getElementById('navBack');
  if (view === 'project') {
    backDestination = 'projects';
    navBack.textContent = '\u2190 Projects';
  } else {
    backDestination = 'home';
    navBack.textContent = '\u2190 Home';
  }

  if (view !== 'about') {
    clearTimeout(scrollHideTimer);
    scrollIndicator.classList.remove('visible');
  }

  if (view === 'project' && slug) {
    renderProject(slug);
  }

  requestAnimationFrame(() => {
    const el = document.getElementById(`view-${view}`);
    if (!el) return;
    el.classList.add('active');
    const card = el.querySelector('.about-glass-card');
    if (card) card.scrollTop = 0;
  });
}

window.addEventListener('popstate', e => {
  const route = e.state ? normalizeRoute(e.state.view, e.state.slug) : parseHashRoute();
  activateView(route.view, route.slug);
});

// ─── Project Renderer ──────────────────────────────────────

function renderProject(slug) {
  const p = PROJECTS[slug];
  if (!p) return false;

  const bodyHtml = p.body.map(t => `<p>${t}</p>`).join('');

  const body2Html = p.body2
    ? `<div class="about-divider"></div><div class="about-body">${p.body2.map(t => `<p>${t}</p>`).join('')}</div>`
    : '';

  const metaHtml = p.meta.map(m =>
    `<div class="project-meta-item">
      <span class="project-meta-label">${m.label}</span>
      <span class="project-meta-value">${m.value}</span>
    </div>`
  ).join('');

  document.getElementById('projectCard').innerHTML = `
    <p class="about-eyebrow">${p.eyebrow}</p>
    <h1 class="about-name">${p.title}</h1>
    <div class="about-body">${bodyHtml}</div>
    ${body2Html}
    <div class="project-meta">${metaHtml}</div>
  `;

  attachSpotlights();
  return true;
}

// ─── Event Delegation ──────────────────────────────────────

document.addEventListener('click', e => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    navigate(navBtn.dataset.nav);
    return;
  }

  const projectBtn = e.target.closest('[data-project]');
  if (projectBtn) {
    navigate('project', projectBtn.dataset.project);
    return;
  }
});

document.getElementById('navBack').addEventListener('click', () => {
  navigate(backDestination);
});

// ─── About Scroll Indicator ────────────────────────────────

const aboutCard        = document.querySelector('#view-about .about-glass-card');
const scrollIndicator  = document.getElementById('aboutScrollIndicator');
const scrollThumb      = document.getElementById('aboutScrollThumb');
let scrollHideTimer    = null;

function updateScrollIndicator() {
  if (!aboutCard) return;
  const { scrollTop, scrollHeight, clientHeight } = aboutCard;
  if (scrollHeight <= clientHeight) return;

  const ratio      = clientHeight / scrollHeight;
  const thumbPct   = ratio * 100;
  const progress   = scrollTop / (scrollHeight - clientHeight);
  const thumbTopPct = progress * (100 - thumbPct);

  scrollThumb.style.height = `${thumbPct}%`;
  scrollThumb.style.top    = `${thumbTopPct}%`;

  scrollIndicator.classList.add('visible');
  clearTimeout(scrollHideTimer);
  scrollHideTimer = setTimeout(() => scrollIndicator.classList.remove('visible'), 1500);
}

if (aboutCard) aboutCard.addEventListener('scroll', updateScrollIndicator);

// ─── Cursor Spotlight ──────────────────────────────────────

const spotlightAttached = new WeakSet();

function attachSpotlights() {
  document.querySelectorAll('.liquid-glass-card, .about-glass-card, .project-card').forEach(el => {
    if (spotlightAttached.has(el)) return;
    spotlightAttached.add(el);
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });
}

// ─── Init ──────────────────────────────────────────────────

const initialRoute = parseHashRoute();
history.replaceState(initialRoute, '', makeHash(initialRoute.view, initialRoute.slug));
activateView(initialRoute.view, initialRoute.slug);
attachSpotlights();
