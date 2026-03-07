// Cursor spotlight on glass elements
document.querySelectorAll('.liquid-glass-card, .about-glass-card, .project-card, .pw-modal').forEach(el => {
  el.addEventListener('mousemove', e => {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

// NDA project page password gate (expressions-of-america, nbc-hollywood-bowl, wondrous-journeys)
const pwOverlay = document.getElementById('pwOverlay');
const pwContent = document.getElementById('pageContent');
if (pwOverlay && pwContent) {
  const PASSWORD = 'Cerberus';
  const input  = document.getElementById('pwInput');
  const error  = document.getElementById('pwError');
  const submit = document.getElementById('pwSubmit');

  function unlock() {
    pwOverlay.style.display = 'none';
    pwContent.style.display = 'block';
  }

  if (sessionStorage.getItem('nda_unlocked') === '1') {
    unlock();
  } else {
    setTimeout(() => input.focus(), 50);
  }

  function tryUnlock() {
    if (input.value === PASSWORD) {
      sessionStorage.setItem('nda_unlocked', '1');
      unlock();
    } else {
      error.style.display = 'block';
      input.value = '';
      input.focus();
    }
  }

  submit.addEventListener('click', tryUnlock);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });
}
