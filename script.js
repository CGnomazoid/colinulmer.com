/* ============================================================
   ColinUlmer.com — Single Page App
   ============================================================ */

const PASSWORD = 'Cerberus';

// ─── Project data ──────────────────────────────────────────

const PROJECTS = {
  'elementa': {
    eyebrow: 'The Gallery \u2014 Los Angeles, CA',
    title: 'Elementa',
    nda: false,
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
    nda: false,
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

  'nbc-hollywood-bowl': {
    eyebrow: 'The Hollywood Bowl \u2014 Los Angeles, CA',
    title: 'Nightmare Before Christmas',
    nda: true,
    body: [
      '<strong>The Nightmare Before Christmas</strong> at the Hollywood Bowl is an annual live-to-film concert experience featuring a full orchestra performing Danny Elfman\u2019s iconic score alongside stunning large-scale visuals projected across the Bowl\u2019s famous shell and surrounding architecture.',
      'Working at <strong>Mousetrappe</strong>, I contributed to the production of visual content for this world-class event, working through the production pipeline from asset creation through final compositing and delivery.',
    ],
    meta: [
      { label: 'Client', value: 'The Hollywood Bowl' },
      { label: 'Studio', value: 'Mousetrappe' },
      { label: 'Type',   value: 'Large-Scale Projection \u00b7 Live Event' },
    ],
  },

  'expressions-of-america': {
    eyebrow: 'National WWII Museum \u2014 New Orleans, LA',
    title: 'Expressions of America',
    nda: true,
    body: [
      '<strong>Expressions of America</strong> is a nighttime spectacular at the <strong>National World War II Museum</strong> in New Orleans, celebrating the stories and sacrifices of the American people through large-scale immersive visuals.',
      'Working at <strong>Medici XD</strong>, I developed and implemented an <strong>AI-based upscaling and colorization pipeline</strong> for over <strong>2,000 archival images</strong>, bringing historical photographs to life with modern fidelity while preserving their authenticity and historical integrity.',
    ],
    meta: [
      { label: 'Client', value: 'National WWII Museum' },
      { label: 'Studio', value: 'Medici XD' },
      { label: 'Type',   value: 'Nighttime Spectacular \u00b7 AI Pipeline' },
    ],
  },

  'wondrous-journeys': {
    eyebrow: 'Disneyland \u2014 Anaheim, CA',
    title: 'Wondrous Journeys',
    nda: true,
    body: [
      '<strong>Wondrous Journeys</strong> is a nighttime spectacular at <strong>Disneyland</strong> in Anaheim, California, celebrating Disney\u2019s 100th anniversary through large-scale projection mapping, fireworks, and immersive storytelling across the park\u2019s iconic structures and waterways.',
      'Working at <strong>Mousetrappe</strong>, I contributed to the visual production of this landmark show, working across the pipeline from asset creation through compositing for one of Disney\u2019s most significant anniversary celebrations.',
    ],
    meta: [
      { label: 'Client', value: 'Disney' },
      { label: 'Studio', value: 'Mousetrappe' },
      { label: 'Type',   value: 'Nighttime Spectacular \u00b7 Projection Mapping' },
    ],
  },
};

// ─── Router ────────────────────────────────────────────────

let backDestination = 'home';

function navigate(view, slug) {
  history.pushState({ view, slug: slug || null }, '', makeHash(view, slug));
  activateView(view, slug);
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
  const { view, slug } = e.state || { view: 'home', slug: null };
  activateView(view, slug);
});

// ─── Project Renderer ──────────────────────────────────────

function renderProject(slug) {
  const p = PROJECTS[slug];
  if (!p) return;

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
}

// ─── NDA Gate ──────────────────────────────────────────────

const pwOverlay   = document.getElementById('pwOverlay');
const pwInput     = document.getElementById('pwInput');
const pwError     = document.getElementById('pwError');
const ndaLocked   = document.getElementById('ndaLocked');
const ndaUnlocked = document.getElementById('ndaUnlocked');

function openPasswordModal() {
  pwError.style.display = 'none';
  pwInput.value = '';
  pwInput.type = 'password';
  pwOverlay.classList.add('active');
  setTimeout(() => pwInput.focus(), 50);
}

function closePasswordModal() {
  pwOverlay.classList.remove('active');
  pwInput.type = 'text';
}

function tryUnlock() {
  if (pwInput.value === PASSWORD) {
    sessionStorage.setItem('nda_unlocked', '1');
    closePasswordModal();
    showNdaProjects();
  } else {
    pwError.style.display = 'block';
    pwInput.value = '';
    pwInput.focus();
  }
}

function showNdaProjects() {
  ndaLocked.style.display = 'none';
  ndaUnlocked.style.display = 'block';
}

if (sessionStorage.getItem('nda_unlocked') === '1') {
  showNdaProjects();
}

document.getElementById('ndaUnlockBtn').addEventListener('click', openPasswordModal);
document.getElementById('pwCancel').addEventListener('click', closePasswordModal);
document.getElementById('pwSubmit').addEventListener('click', tryUnlock);
pwInput.addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });
pwOverlay.addEventListener('click', e => { if (e.target === pwOverlay) closePasswordModal(); });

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

aboutCard.addEventListener('scroll', updateScrollIndicator);

// ─── Cursor Spotlight ──────────────────────────────────────

const spotlightAttached = new WeakSet();

function attachSpotlights() {
  document.querySelectorAll('.liquid-glass-card, .about-glass-card, .project-card, .pw-modal').forEach(el => {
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

history.replaceState({ view: 'home', slug: null }, '');
document.getElementById('view-home').classList.add('active');
attachSpotlights();
