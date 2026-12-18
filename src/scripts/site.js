const button = document.querySelector('#theme');

function preferredTheme() {
  try {
    const saved = localStorage.getItem('politix-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  const lang = document.documentElement.lang || 'de';
  const en = lang.startsWith('en');
  if (button) {
    const isDark = theme === 'dark';
    button.textContent = isDark ? (en ? 'Light' : 'Hell') : (en ? 'Dark' : 'Dunkel');
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute('aria-label', isDark
      ? (en ? 'Dark mode active. Switch to light mode.' : 'Dunkle Darstellung aktiv. Zu heller Darstellung wechseln.')
      : (en ? 'Light mode active. Switch to dark mode.' : 'Helle Darstellung aktiv. Zu dunkler Darstellung wechseln.'));
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#131a22' : '#f4f1e9');
}

function applyTextSize(size) {
  const val = size === 'large' ? '19px' : size === 'small' ? '15px' : '16px';
  document.documentElement.style.fontSize = val;
}

function preferredTextSize() {
  try {
    const saved = localStorage.getItem('politix-text-size');
    if (saved === 'small' || saved === 'normal' || saved === 'large') return saved;
  } catch {}
  return 'normal';
}

applyTheme(preferredTheme());
applyTextSize(preferredTextSize());

button?.addEventListener('click', () => {
  const next = (document.body.dataset.theme || 'dark') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('politix-theme', next); } catch {}
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}


// Language menu (globe)
(() => {
  const btn = document.getElementById('lang-toggle');
  const menu = document.getElementById('lang-menu');
  if (!btn || !menu) return;
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded','false'); };
  const open = () => { menu.hidden = false; btn.setAttribute('aria-expanded','true'); const first = menu.querySelector('a'); if(first) first.focus({preventScroll:true}); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden ? open() : close(); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
})();
