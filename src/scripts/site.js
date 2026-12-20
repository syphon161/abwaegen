const THEME_KEY = 'abwaegen-theme';
const THEME_KEY_LEGACY = 'theme';
const TEXT_KEY = 'abwaegen-text-size';
const CONTRAST_KEY = 'abwaegen-contrast';
const MOTION_KEY = 'abwaegen-reduce-motion';

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function removeStorage(key) {
  try { localStorage.removeItem(key); } catch {}
}

function normalizeTheme(value) {
  return (value === 'light' || value === 'dark' || value === 'system') ? value : null;
}
function preferredTheme() {
  const saved = normalizeTheme(readStorage(THEME_KEY)) || normalizeTheme(readStorage(THEME_KEY_LEGACY));
  return saved || 'system';
}
function resolvedTheme(theme) {
  if (theme === 'light' || theme === 'dark') return theme;
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}

function normalizeTextPercent(value) {
  if (value === null || value === undefined || value === '') return null;
  const raw = String(value).trim().toLowerCase();
  if (raw === 'small') return 94;
  if (raw === 'normal') return 100;
  if (raw === 'large') return 112;
  if (raw === 'xlarge') return 125;
  const n = Number(raw.replace('%', ''));
  if (!Number.isFinite(n)) return null;
  const clamped = Math.min(150, Math.max(100, Math.round(n / 5) * 5));
  return clamped;
}
function preferredTextPercent() {
  return normalizeTextPercent(readStorage(TEXT_KEY)) ?? 100;
}

function preferredContrast() {
  return readStorage(CONTRAST_KEY) === 'high';
}
function preferredMotionReduced() {
  const saved = readStorage(MOTION_KEY);
  if (saved === 'reduce' || saved === 'on' || saved === 'true') return true;
  if (saved === 'full' || saved === 'off' || saved === 'false') return false;
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function syncSettingsControls(state) {
  document.querySelectorAll('[data-theme-choice]').forEach((el) => {
    const value = el.getAttribute('data-theme-choice');
    const active = value === state.theme;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-text-size-slider]').forEach((el) => {
    if (!(el instanceof HTMLInputElement)) return;
    if (el.value !== String(state.textPercent)) el.value = String(state.textPercent);
  });
  document.querySelectorAll('[data-text-size-value]').forEach((el) => {
    el.textContent = state.textPercent + '%';
  });
  document.querySelectorAll('[data-text-size-preview]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    el.style.fontSize = (state.textPercent / 100) + 'em';
  });

  document.querySelectorAll('[data-contrast-toggle]').forEach((el) => {
    if (el instanceof HTMLInputElement) el.checked = !!state.contrast;
    else el.setAttribute('aria-pressed', String(!!state.contrast));
  });
  document.querySelectorAll('[data-motion-toggle]').forEach((el) => {
    if (el instanceof HTMLInputElement) el.checked = !!state.reduceMotion;
    else el.setAttribute('aria-pressed', String(!!state.reduceMotion));
  });
}

function getState() {
  return {
    theme: preferredTheme(),
    textPercent: preferredTextPercent(),
    contrast: preferredContrast(),
    reduceMotion: preferredMotionReduced(),
  };
}

function applyTheme(theme) {
  const normalized = normalizeTheme(theme) || 'system';
  const dark = resolvedTheme(normalized) === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.body.dataset.theme = resolvedTheme(normalized);
  document.documentElement.dataset.themeMode = normalized;
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#14171f' : '#f7f6f2');
  syncSettingsControls(getState());
}

function applyTextSize(value) {
  const percent = normalizeTextPercent(value) ?? 100;
  const px = (18 * percent / 100).toFixed(2).replace(/\.00$/, '');
  document.documentElement.style.fontSize = px + 'px';
  document.documentElement.dataset.textSizePercent = String(percent);
  // legacy compatibility
  const legacy = percent <= 96 ? 'small' : percent >= 125 ? 'xlarge' : percent >= 110 ? 'large' : 'normal';
  document.documentElement.dataset.textSize = legacy;
  syncSettingsControls(getState());
}

function applyContrast(on) {
  document.documentElement.classList.toggle('contrast', !!on);
  document.documentElement.dataset.contrast = on ? 'high' : 'normal';
  syncSettingsControls(getState());
}

function applyReduceMotion(on) {
  document.documentElement.classList.toggle('reduce-motion', !!on);
  document.documentElement.dataset.motion = on ? 'reduce' : 'full';
  syncSettingsControls(getState());
}

function resetSettings() {
  removeStorage(THEME_KEY);
  removeStorage(THEME_KEY_LEGACY);
  removeStorage(TEXT_KEY);
  removeStorage(CONTRAST_KEY);
  removeStorage(MOTION_KEY);
  applyTheme('system');
  applyTextSize(100);
  applyContrast(false);
  // default motion follows system preference after reset
  applyReduceMotion(!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
}

applyTheme(preferredTheme());
applyTextSize(preferredTextPercent());
applyContrast(preferredContrast());
applyReduceMotion(preferredMotionReduced());

// Follow system theme unless user explicitly chose light/dark
(() => {
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (!mq) return;
  const handler = () => {
    if (preferredTheme() === 'system') applyTheme('system');
  };
  if (mq.addEventListener) mq.addEventListener('change', handler);
  else if (mq.addListener) mq.addListener(handler);
})();
// Follow system reduced-motion unless user explicitly chose
(() => {
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (!mq) return;
  const handler = () => {
    const saved = readStorage(MOTION_KEY);
    if (saved === null) applyReduceMotion(!!mq.matches);
  };
  if (mq.addEventListener) mq.addEventListener('change', handler);
  else if (mq.addListener) mq.addListener(handler);
})();

// Settings controls (header popover + settings page)
document.addEventListener('click', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  const themeBtn = target.closest('[data-theme-choice]');
  if (themeBtn) {
    const next = normalizeTheme(themeBtn.getAttribute('data-theme-choice')) || 'system';
    writeStorage(THEME_KEY, next);
    writeStorage(THEME_KEY_LEGACY, next);
    applyTheme(next);
    return;
  }

  const resetBtn = target.closest('[data-settings-reset]');
  if (resetBtn) {
    resetSettings();
    return;
  }

  // legacy text-size buttons (if any remain)
  const sizeBtn = target.closest('[data-text-size]');
  if (sizeBtn && !(sizeBtn instanceof HTMLInputElement)) {
    const raw = sizeBtn.getAttribute('data-text-size') || 'normal';
    const percent = normalizeTextPercent(raw) ?? 100;
    writeStorage(TEXT_KEY, String(percent));
    applyTextSize(percent);
  }
});

document.addEventListener('input', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;
  if (target.matches('[data-text-size-slider]') && target instanceof HTMLInputElement) {
    const percent = normalizeTextPercent(target.value) ?? 100;
    writeStorage(TEXT_KEY, String(percent));
    applyTextSize(percent);
  }
});

document.addEventListener('change', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;
  if (target.matches('[data-contrast-toggle]') && target instanceof HTMLInputElement) {
    const on = !!target.checked;
    writeStorage(CONTRAST_KEY, on ? 'high' : 'normal');
    applyContrast(on);
  }
  if (target.matches('[data-motion-toggle]') && target instanceof HTMLInputElement) {
    const on = !!target.checked;
    writeStorage(MOTION_KEY, on ? 'reduce' : 'full');
    applyReduceMotion(on);
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Header popover menus (settings / trust / more)
(() => {
  const pairs = [
    ['settings-toggle','settings-menu'],
    ['trust-toggle','trust-menu'],
    ['more-toggle','more-menu'],
  ];
  const menus = [];
  for (const [btnId, menuId] of pairs) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (!btn || !menu) continue;
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded','false'); };
    const open = () => {
      menus.forEach(m => { if (m.menu !== menu) m.close(); });
      menu.hidden = false;
      btn.setAttribute('aria-expanded','true');
      const first = menu.querySelector('button, [href], input, [tabindex]:not([tabindex="-1"])');
      if (first instanceof HTMLElement) first.focus({ preventScroll: true });
    };
    const entry = {btn, menu, close, open};
    menus.push(entry);
    btn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden ? open() : close(); });
    document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
  }
})();


// Hero balance subtle parallax (disabled for reduced motion)
(() => {
  const panel = document.querySelector('.balance-panel');
  const img = panel?.querySelector('.balance');
  if (!panel || !img) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || document.documentElement.classList.contains('reduce-motion')) return;
  let raf = 0;
  const onMove = (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = panel.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5);
      const y = ((e.clientY - r.top) / r.height - 0.5);
      img.style.setProperty('--px', (x * 10).toFixed(2) + 'px');
      img.style.setProperty('--py', (y * 8).toFixed(2) + 'px');
      img.style.setProperty('--pr', (x * 1.2).toFixed(2) + 'deg');
    });
  };
  const reset = () => { img.style.setProperty('--px','0px'); img.style.setProperty('--py','0px'); img.style.setProperty('--pr','0deg'); };
  panel.addEventListener('pointermove', onMove);
  panel.addEventListener('pointerleave', reset);
})();


// Mobile nav toggle
(() => {
  const btn = document.getElementById('nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (!btn || !nav) return;
  const close = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded','false'); };
  const open = () => { nav.classList.add('open'); btn.setAttribute('aria-expanded','true'); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); nav.classList.contains('open') ? close() : open(); });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) close(); });
})();


// metric-countup
(() => {
  const wrap = document.querySelector('.metric-cards');
  if (!wrap) return;
  const reduce = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('reduce-motion');
  const values = Array.from(wrap.querySelectorAll('.metric-value[data-count]'));

  const format = (el, a, b) => {
    const sep = el.dataset.sep || '';
    const suffix = el.dataset.suffix || '';
    if (el.dataset.count2 !== undefined && b !== null) return String(a) + sep + String(b);
    return String(a) + suffix;
  };

  const setFinal = () => {
    values.forEach((el) => {
      const a = el.dataset.count === 'null' || el.dataset.count === '' ? null : Number(el.dataset.count);
      const b = el.dataset.count2 !== undefined ? Number(el.dataset.count2) : null;
      if (a === null || Number.isNaN(a)) return;
      el.textContent = format(el, a, b);
    });
    wrap.classList.add('is-visible');
  };

  if (reduce || !('IntersectionObserver' in window)) { setFinal(); return; }
  wrap.classList.add('will-animate');

  let done = false;
  const run = () => {
    if (done) return; done = true;
    // start from 0
    values.forEach((el) => {
      const a = el.dataset.count === 'null' || el.dataset.count === '' ? null : Number(el.dataset.count);
      const b = el.dataset.count2 !== undefined ? Number(el.dataset.count2) : null;
      if (a === null || Number.isNaN(a)) return;
      el.textContent = format(el, 0, b !== null ? 0 : null);
    });
    wrap.classList.add('is-visible');
    const duration = 900;
    const start = performance.now();
    const items = values.map((el) => {
      const a = el.dataset.count === 'null' || el.dataset.count === '' ? null : Number(el.dataset.count);
      const b = el.dataset.count2 !== undefined ? Number(el.dataset.count2) : null;
      return { el, a, b };
    }).filter(x => x.a !== null && !Number.isNaN(x.a));

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      items.forEach(({el,a,b}) => {
        const va = Math.round(a * ease);
        const vb = b !== null ? Math.round(b * ease) : null;
        el.textContent = format(el, t === 1 ? a : va, b === null ? null : (t === 1 ? b : vb));
      });
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting)) { run(); io.disconnect(); }
  }, { threshold: 0.25 });
  io.observe(wrap);
})();


// Countdown for next election teaser
(() => {
  const els = Array.from(document.querySelectorAll('[data-countdown-date]'));
  if (!els.length) return;
  const lang = document.documentElement.lang || 'de';
  const units = {
    de: {d:'Tage', h:'Std.', m:'Min.', today:'Heute', tomorrow:'Morgen', prefix:'in '},
    en: {d:'days', h:'hrs', m:'min', today:'Today', tomorrow:'Tomorrow', prefix:'in '},
    fr: {d:'jours', h:'h', m:'min', today:"Aujourd'hui", tomorrow:'Demain', prefix:'dans '},
    tr: {d:'gün', h:'sa', m:'dk', today:'Bugün', tomorrow:'Yarın', prefix:''},
    es: {d:'días', h:'h', m:'min', today:'Hoy', tomorrow:'Mañana', prefix:'en '},
    it: {d:'giorni', h:'h', m:'min', today:'Oggi', tomorrow:'Domani', prefix:'tra '},
    pl: {d:'dni', h:'godz.', m:'min', today:'Dziś', tomorrow:'Jutro', prefix:'za '},
  }[lang] || {d:'days', h:'hrs', m:'min', today:'Today', tomorrow:'Tomorrow', prefix:'in '};

  const fmtFallback = (dateStr) => {
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString(lang || 'de', { day:'2-digit', month:'2-digit', year:'numeric' });
    } catch { return dateStr; }
  };

  const update = () => {
    const now = new Date();
    els.forEach((el) => {
      const dateStr = el.getAttribute('data-countdown-date');
      if (!dateStr) return;
      const target = new Date(dateStr + 'T00:00:00');
      if (Number.isNaN(target.getTime())) { el.textContent = fmtFallback(dateStr); return; }

      const diffMs = target.getTime() - now.getTime();
      if (diffMs < 0) {
        el.textContent = el.getAttribute('data-countdown-done') || fmtFallback(dateStr);
        return;
      }

      const totalMinutes = Math.floor(diffMs / 60000);
      const days = Math.floor(totalMinutes / (60 * 24));
      const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
      const minutes = totalMinutes % 60;

      if (days === 0 && hours === 0 && minutes === 0) { el.textContent = units.today; return; }
      if (days === 0) {
        el.textContent = units.prefix + hours + ' ' + units.h + ' ' + minutes + ' ' + units.m;
        return;
      }
      if (days === 1 && hours === 0) { el.textContent = units.tomorrow; return; }
      el.textContent = units.prefix + days + ' ' + units.d + ' ' + hours + ' ' + units.h + ' ' + minutes + ' ' + units.m;
    });
  };

  update();
  setInterval(update, 30000);
})();


// scroll-reveal (sections)
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const selectors = [
    '.lead-main',
    '.balance-panel',
    '.teaser-strip',
    '.manifesto',
    '.how-it-works',
    '.proof',
    '.modules-section',
    '.faq',
    '.honesty',
    '.page-hero',
    '.content > .stack > article',
    '.content > .stack > section',
    '.content > .grid-3 > article',
    '.content > .grid-3 > section',
    '.content > .grid-2 > article',
    '.content > .grid-2 > section',
    '.module-grid > a',
    '.notfound-visual',
    '.notfound-copy'
  ];
  const els = Array.from(document.querySelectorAll(selectors.join(',')));
  if (!els.length) return;
  document.documentElement.classList.add('reveal-ready');
  const vh = window.innerHeight || 800;
  els.forEach((el) => {
    el.classList.add('reveal');
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('is-visible');
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el) => { if (!el.classList.contains('is-visible')) io.observe(el); });
})();

// Sync hidden navigation controls for keyboard/tab order
(() => {
  const mq = window.matchMedia('(max-width: 900px)');
  const nav = document.getElementById('primary-nav');
  const toggle = document.getElementById('nav-toggle');
  const tabbar = document.querySelector('.mobile-tabbar');
  const tabLinks = tabbar ? Array.from(tabbar.querySelectorAll('a,button,[tabindex]')) : [];
  const navLinks = nav ? Array.from(nav.querySelectorAll('a,button,[tabindex]')) : [];
  const setHiddenState = (els, hidden) => {
    els.forEach((el) => {
      if (!el) return;
      el.inert = hidden;
      if (hidden) {
        el.setAttribute('aria-hidden', 'true');
        el.setAttribute('tabindex', '-1');
      } else {
        el.removeAttribute('aria-hidden');
        if (el.matches('a[href],button,input,select,textarea,summary')) el.removeAttribute('tabindex');
        else el.removeAttribute('tabindex');
      }
    });
  };
  const setToggleIcon = (open) => {
    if (!toggle) return;
    toggle.innerHTML = open
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  };
  const closeNav = () => {
    if (!nav) return;
    nav.classList.remove('open');
    document.body.classList.remove('nav-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    setToggleIcon(false);
  };
  const openNav = () => {
    if (!nav) return;
    nav.classList.add('open');
    document.body.classList.add('nav-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    setToggleIcon(true);
    const first = nav.querySelector('a,button,[tabindex]:not([tabindex="-1"])');
    if (first) first.focus({ preventScroll: true });
  };
  const sync = () => {
    const mobile = mq.matches;
    if (toggle) {
      toggle.hidden = !mobile;
      toggle.style.display = mobile ? '' : 'none';
      toggle.setAttribute('aria-expanded', nav?.classList.contains('open') ? 'true' : 'false');
    }
    if (!mobile) {
      closeNav();
      if (nav) { nav.inert = false; nav.removeAttribute('aria-hidden'); }
      navLinks.forEach((el) => { el.inert = false; el.removeAttribute('aria-hidden'); el.removeAttribute('tabindex'); });
    } else {
      const isOpen = !!nav?.classList.contains('open');
      if (nav) { nav.inert = !isOpen; if (!isOpen) nav.setAttribute('aria-hidden','true'); else nav.removeAttribute('aria-hidden'); }
      navLinks.forEach((el) => { el.inert = !isOpen; if (!isOpen) { el.setAttribute('aria-hidden','true'); el.setAttribute('tabindex','-1'); } else { el.removeAttribute('aria-hidden'); el.removeAttribute('tabindex'); } });
      if (toggle) { toggle.inert = false; toggle.removeAttribute('aria-hidden'); toggle.removeAttribute('tabindex'); }
    }
    if (tabbar) {
      tabbar.inert = !mobile;
      if (!mobile) tabbar.setAttribute('aria-hidden', 'true');
      else tabbar.removeAttribute('aria-hidden');
    }
    tabLinks.forEach((el) => {
      if (mobile) { el.removeAttribute('tabindex'); el.inert = false; el.removeAttribute('aria-hidden'); }
      else { el.setAttribute('tabindex', '-1'); el.inert = true; }
    });
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('open');
      if (isOpen) closeNav(); else openNav();
      sync();
    });
    nav.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a && mq.matches) { closeNav(); sync(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); sync(); toggle.focus(); }
    });
  }
  sync();
  if (mq.addEventListener) mq.addEventListener('change', sync);
  else if (mq.addListener) mq.addListener(sync);
  window.addEventListener('resize', sync);
})();

// Auto-link glossary terms (first match per term, main content only)
(() => {
  const TERMS = {"de":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"Zweitstimme"},{"id":"erststimme","t":"Erststimme"},{"id":"fuenf-prozent-huerde","t":"Fünf-Prozent-Hürde"},{"id":"koalition","t":"Koalition"},{"id":"opposition","t":"Opposition"},{"id":"fraktion","t":"Fraktion"},{"id":"haushalt","t":"Haushalt"},{"id":"schuldenbremse","t":"Schuldenbremse"},{"id":"mindestlohn","t":"Mindestlohn"},{"id":"inflation","t":"Inflation"},{"id":"buergergeld","t":"Bürgergeld"},{"id":"europaeische-union","t":"Europäische Union"},{"id":"nato","t":"NATO"},{"id":"abschiebung","t":"Abschiebung"}],"en":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"Second vote"},{"id":"erststimme","t":"First vote"},{"id":"fuenf-prozent-huerde","t":"Five-percent threshold"},{"id":"koalition","t":"Coalition"},{"id":"opposition","t":"Opposition"},{"id":"fraktion","t":"Parliamentary group"},{"id":"haushalt","t":"Budget"},{"id":"schuldenbremse","t":"Debt brake"},{"id":"mindestlohn","t":"Minimum wage"},{"id":"inflation","t":"Inflation"},{"id":"buergergeld","t":"Citizen's benefit"},{"id":"europaeische-union","t":"European Union"},{"id":"nato","t":"NATO"},{"id":"abschiebung","t":"Deportation"}],"fr":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"Deuxième voix"},{"id":"erststimme","t":"Première voix"},{"id":"fuenf-prozent-huerde","t":"Seuil de 5 %"},{"id":"koalition","t":"Coalition"},{"id":"opposition","t":"Opposition"},{"id":"fraktion","t":"Groupe parlementaire"},{"id":"haushalt","t":"Budget"},{"id":"schuldenbremse","t":"Frein à l'endettement"},{"id":"mindestlohn","t":"Salaire minimum"},{"id":"inflation","t":"Inflation"},{"id":"buergergeld","t":"Allocation citoyenne"},{"id":"europaeische-union","t":"Union européenne"},{"id":"nato","t":"OTAN"},{"id":"abschiebung","t":"Expulsion"}],"tr":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"İkinci oy"},{"id":"erststimme","t":"Birinci oy"},{"id":"fuenf-prozent-huerde","t":"Yüzde beş barajı"},{"id":"koalition","t":"Koalisyon"},{"id":"opposition","t":"Muhalefet"},{"id":"fraktion","t":"Parlamento grubu"},{"id":"haushalt","t":"Bütçe"},{"id":"schuldenbremse","t":"Borç freni"},{"id":"mindestlohn","t":"Asgari ücret"},{"id":"inflation","t":"Enflasyon"},{"id":"buergergeld","t":"Vatandaşlık parası"},{"id":"europaeische-union","t":"Avrupa Birliği"},{"id":"nato","t":"NATO"},{"id":"abschiebung","t":"Sınır dışı etme"}],"es":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"Segundo voto"},{"id":"erststimme","t":"Primer voto"},{"id":"fuenf-prozent-huerde","t":"Umbral del cinco por ciento"},{"id":"koalition","t":"Coalición"},{"id":"opposition","t":"Oposición"},{"id":"fraktion","t":"Grupo parlamentario"},{"id":"haushalt","t":"Presupuesto"},{"id":"schuldenbremse","t":"Freno de deuda"},{"id":"mindestlohn","t":"Salario mínimo"},{"id":"inflation","t":"Inflación"},{"id":"buergergeld","t":"Prestación ciudadana"},{"id":"europaeische-union","t":"Unión Europea"},{"id":"nato","t":"OTAN"},{"id":"abschiebung","t":"Deportación"}],"it":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"Secondo voto"},{"id":"erststimme","t":"Primo voto"},{"id":"fuenf-prozent-huerde","t":"Soglia del cinque per cento"},{"id":"koalition","t":"Coalizione"},{"id":"opposition","t":"Opposizione"},{"id":"fraktion","t":"Gruppo parlamentare"},{"id":"haushalt","t":"Bilancio"},{"id":"schuldenbremse","t":"Freno al debito"},{"id":"mindestlohn","t":"Salario minimo"},{"id":"inflation","t":"Inflazione"},{"id":"buergergeld","t":"Sussidio di cittadinanza tedesco"},{"id":"europaeische-union","t":"Unione europea"},{"id":"nato","t":"NATO"},{"id":"abschiebung","t":"Espulsione"}],"pl":[{"id":"bundestag","t":"Bundestag"},{"id":"bundesrat","t":"Bundesrat"},{"id":"zweitstimme","t":"Drugi głos"},{"id":"erststimme","t":"Pierwszy głos"},{"id":"fuenf-prozent-huerde","t":"Próg pięcioprocentowy"},{"id":"koalition","t":"Koalicja"},{"id":"opposition","t":"Opozycja"},{"id":"fraktion","t":"Frakcja parlamentarna"},{"id":"haushalt","t":"Budżet"},{"id":"schuldenbremse","t":"Hamulec zadłużenia"},{"id":"mindestlohn","t":"Płaca minimalna"},{"id":"inflation","t":"Inflacja"},{"id":"buergergeld","t":"Świadczenie obywatelskie"},{"id":"europaeische-union","t":"Unia Europejska"},{"id":"nato","t":"NATO"},{"id":"abschiebung","t":"Deportacja"}]};
  const PATHS = {"de":"/glossar/","en":"/en/glossary/","fr":"/fr/glossary/","tr":"/tr/glossary/","es":"/es/glossary/","it":"/it/glossary/","pl":"/pl/glossary/"};
  const lang = (document.documentElement.lang || 'de').toLowerCase();
  const terms = (TERMS[lang] || TERMS.de || []).slice().sort((a,b) => b.t.length - a.t.length);
  const base = PATHS[lang] || PATHS.de;
  if (!terms.length || !base) return;
  // don't self-link on glossary pages
  const p = location.pathname.replace(/\/+$/, '') || '/';
  if (p === base.replace(/\/+$/, '')) return;
  const root = document.querySelector('main');
  if (!root) return;
  const skipTags = new Set(['A','BUTTON','SCRIPT','STYLE','CODE','PRE','TEXTAREA','SELECT','OPTION','LABEL','H1','H2','H3','SUMMARY']);
  const linked = new Set();

  function walk(node) {
    if (!node) return;
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node;
      if (skipTags.has(el.tagName)) return;
      if (el.closest('.no-glossary,.mobile-tabbar,.site-footer,.site-top,.search-dialog,.compare-picker')) return;
      if (el.classList && (el.classList.contains('brand') || el.classList.contains('kicker'))) return;
      const kids = Array.from(el.childNodes);
      for (const k of kids) walk(k);
      return;
    }
    if (node.nodeType !== Node.TEXT_NODE) return;
    const text = node.nodeValue || '';
    if (!text.trim()) return;
    const lower = text.toLowerCase();
    let best = null;
    for (const term of terms) {
      if (linked.has(term.id)) continue;
      const needle = term.t.toLowerCase();
      const idx = lower.indexOf(needle);
      if (idx === -1) continue;
      // word boundary check
      const before = idx === 0 ? ' ' : lower[idx - 1];
      const afterIdx = idx + needle.length;
      const after = afterIdx >= lower.length ? ' ' : lower[afterIdx];
      const isWord = (ch) => /[A-Za-zÀ-ÖØ-öø-ÿ0-9_ÄÖÜäöüß]/.test(ch);
      if (isWord(before) || isWord(after)) continue;
      if (!best || idx < best.idx) best = { idx, term, needle };
    }
    if (!best) return;
    const { idx, term } = best;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + term.t.length);
    const after = text.slice(idx + term.t.length);
    const frag = document.createDocumentFragment();
    if (before) frag.appendChild(document.createTextNode(before));
    const a = document.createElement('a');
    a.className = 'glossary-link';
    a.href = base + '#' + term.id;
    a.textContent = match;
    a.title = term.t;
    frag.appendChild(a);
    if (after) frag.appendChild(document.createTextNode(after));
    node.parentNode.replaceChild(frag, node);
    linked.add(term.id);
    // continue scanning after text (newly inserted tail is last child of frag's parent context)
    // easiest: walk parent again lightly by scanning remaining text nodes via a follow-up
  }

  // walk text nodes in order
  function walkAll(rootEl) {
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (skipTags.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest('a,button,script,style,code,pre,textarea,select,label,nav,.mobile-tabbar,.site-footer,.site-top,.search-dialog,.compare-picker,.brand,.no-glossary')) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      if (!n.isConnected) continue;
      walk(n);
    }
  }
  walkAll(root);
})();

// Print buttons
document.addEventListener('click', (e) => {
  const btn = e.target instanceof Element ? e.target.closest('[data-print="page"]') : null;
  if (btn) window.print();
});

// Share button (Web Share API + copy fallback, no tracking)
(() => {
  const btn = document.getElementById('share-toggle');
  const feedback = document.getElementById('share-feedback');
  if (!btn) return;
  let timer = 0;
  const show = (msg) => {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.classList.add('is-visible');
    clearTimeout(timer);
    timer = window.setTimeout(() => feedback.classList.remove('is-visible'), 1800);
  };
  const copyText = async (text) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  };

  btn.addEventListener('click', async () => {
    const url = window.location.href;
    const title = document.title;
    const shareData = { title, url };
    if (navigator.share) {
      try {
        if (!navigator.canShare || navigator.canShare(shareData)) {
          await navigator.share(shareData);
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        // fall through to copy
      }
    }
    try {
      const ok = await copyText(url);
      show(ok ? (btn.dataset.labelCopied || 'Link copied') : (btn.dataset.labelError || 'Copy failed'));
    } catch {
      try {
        window.prompt(btn.dataset.labelShare || 'Share', url);
      } catch {}
    }
  });
})();

// Global search (Ctrl/Cmd+K) - local index only, no tracking
(() => {
  const toggle = document.getElementById('search-toggle');
  const dialog = document.getElementById('search-dialog');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const meta = document.getElementById('search-meta');
  const closeBtn = document.getElementById('search-close');
  if (!toggle || !dialog || !input || !results || !meta) return;

  const lang = (document.documentElement.lang || 'de').toLowerCase();
  const labels = {
    de: { idle: 'Tippe, um zu suchen.', loading: 'Index wird geladen …', empty: 'Keine Treffer.', error: 'Suche konnte nicht geladen werden.', count: (n) => n + ' Treffer', hint: 'Strg+K' },
    en: { idle: 'Type to search.', loading: 'Loading index…', empty: 'No results.', error: 'Search could not be loaded.', count: (n) => n + ' results', hint: 'Ctrl+K' },
    fr: { idle: 'Tapez pour rechercher.', loading: "Chargement de l'index…", empty: 'Aucun résultat.', error: 'La recherche n’a pas pu être chargée.', count: (n) => n + ' résultats', hint: 'Ctrl+K' },
    tr: { idle: 'Aramak için yazın.', loading: 'Dizin yükleniyor…', empty: 'Sonuç yok.', error: 'Arama yüklenemedi.', count: (n) => n + ' sonuç', hint: 'Ctrl+K' },
    es: { idle: 'Escribe para buscar.', loading: 'Cargando índice…', empty: 'Sin resultados.', error: 'No se pudo cargar la búsqueda.', count: (n) => n + ' resultados', hint: 'Ctrl+K' },
    it: { idle: 'Digita per cercare.', loading: 'Caricamento indice…', empty: 'Nessun risultato.', error: 'Impossibile caricare la ricerca.', count: (n) => n + ' risultati', hint: 'Ctrl+K' },
    pl: { idle: 'Wpisz, aby wyszukać.', loading: 'Ładowanie indeksu…', empty: 'Brak wyników.', error: 'Nie udało się wczytać wyszukiwania.', count: (n) => n + ' wyników', hint: 'Ctrl+K' },
  };
  const t = labels[lang] || labels.en;
  let data = null;
  let loading = null;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const normalize = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  async function ensureData() {
    if (data) return data;
    if (!loading) {
      meta.textContent = t.loading;
      loading = fetch('/search-index.json', { credentials: 'omit' })
        .then((r) => { if (!r.ok) throw new Error('http'); return r.json(); })
        .then((json) => { data = Array.isArray(json) ? json : []; return data; })
        .catch((e) => { loading = null; throw e; });
    }
    return loading;
  }

  function render(items, q) {
    results.innerHTML = '';
    if (!q) { meta.textContent = t.idle; return; }
    if (!items.length) {
      meta.textContent = t.empty;
      const li = document.createElement('li');
      li.className = 'search-empty';
      li.textContent = t.empty;
      results.appendChild(li);
      // suggestions
      const sugg = (data || []).filter((it) => (it.lang||'de') === lang).slice(0, 4);
      if (sugg.length) {
        const head = document.createElement('li');
        head.className = 'search-empty';
        head.style.opacity = '0.75';
        head.textContent = (lang==='de'?'Vorschläge:':lang==='fr'?'Suggestions :':lang==='tr'?'Öneriler:':lang==='es'?'Sugerencias:':lang==='it'?'Suggerimenti:':lang==='pl'?'Sugestie:':'Suggestions:');
        results.appendChild(head);
        for (const item of sugg) {
          const li2 = document.createElement('li');
          li2.className = 'search-item';
          const a = document.createElement('a');
          a.className = 'search-link';
          a.href = item.u;
          a.innerHTML = '<span class="search-item-main"><span class="search-item-title"></span><span class="search-item-desc"></span></span><span class="search-kind"></span>';
          a.querySelector('.search-item-title').textContent = item.t || '';
          a.querySelector('.search-item-desc').textContent = item.d || '';
          a.querySelector('.search-kind').textContent = item.kl || item.k || '';
          li2.appendChild(a);
          results.appendChild(li2);
        }
      }
      return;
    }
    meta.textContent = t.count(items.length);
    const frag = document.createDocumentFragment();
    for (const item of items.slice(0, 24)) {
      const li = document.createElement('li');
      li.className = 'search-item';
      li.setAttribute('role', 'option');
      const a = document.createElement('a');
      a.className = 'search-link';
      a.href = item.u;
      a.innerHTML = '<span class="search-item-main"><span class="search-item-title"></span><span class="search-item-desc"></span></span><span class="search-kind"></span>';
      a.querySelector('.search-item-title').textContent = item.t || '';
      a.querySelector('.search-item-desc').textContent = item.d || '';
      a.querySelector('.search-kind').textContent = item.kl || item.k || '';
      li.appendChild(a);
      frag.appendChild(li);
    }
    results.appendChild(frag);
  }

  function search(q) {
    const nq = normalize(q).trim();
    if (!nq) { render([], ''); return; }
    const terms = nq.split(/s+/).filter(Boolean);
    const pool = (data || []).filter((e) => e.l === lang);
    const scored = [];
    for (const item of pool) {
      const hay = normalize(item.x || (item.t + ' ' + item.d));
      let ok = true;
      let score = 0;
      for (const term of terms) {
        const idx = hay.indexOf(term);
        if (idx === -1) { ok = false; break; }
        score += idx === 0 ? 8 : 2;
        if (normalize(item.t).includes(term)) score += 6;
      }
      if (ok) scored.push({ item, score });
    }
    scored.sort((a,b) => b.score - a.score || String(a.item.t).localeCompare(String(b.item.t)));
    render(scored.map(s => s.item), nq);
  }

  async function openDialog() {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    try { await ensureData(); } catch {
      meta.textContent = t.error;
      return;
    }
    meta.textContent = t.idle;
    input.focus();
    if (input.value.trim()) search(input.value);
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    toggle.focus?.();
  }

  toggle.addEventListener('click', () => { void openDialog(); });
  closeBtn?.addEventListener('click', closeDialog);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeDialog();
  });
  input.addEventListener('input', () => {
    if (!data) return;
    search(input.value);
  });

  const HISTORY_KEY = 'abwaegen-search-history';
  function readHistory(){ try { const v = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(v) ? v.filter(x=>typeof x==='string').slice(0,5) : []; } catch { return []; } }
  function saveHistory(q){ const v = String(q||'').trim(); if(!v) return; const next = [v, ...readHistory().filter(x=>x.toLowerCase()!==v.toLowerCase())].slice(0,5); try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch {} }
  function renderHistory(){ const items = readHistory(); results.innerHTML=''; if(!items.length){ meta.textContent = t.idle; return; } meta.textContent = t.idle; const frag=document.createDocumentFragment(); for(const q of items){ const li=document.createElement('li'); li.className='search-item'; const b=document.createElement('button'); b.type='button'; b.className='search-link'; b.style.width='100%'; b.style.textAlign='left'; b.style.background='transparent'; b.style.border='0'; b.style.cursor='pointer'; b.textContent=q; b.addEventListener('click', ()=>{ input.value=q; if(data) search(q); }); li.appendChild(b); frag.appendChild(li);} results.appendChild(frag); }

  const _openDialog = openDialog;
  openDialog = async function(){
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else { dialog.setAttribute('open',''); }
    try { await ensureData(); } catch { meta.textContent = t.error; return; }
    input.focus();
    if (input.value.trim()) search(input.value); else renderHistory();
  };

  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveHistory(input.value); });

  document.addEventListener('keydown', (e) => {
    const key = String(e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === 'k') {
      e.preventDefault();
      if (dialog.open) closeDialog();
      else void openDialog();
      return;
    }
    if (key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      const editable = document.activeElement && (document.activeElement.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select');
      if (!editable && !dialog.open) { e.preventDefault(); void openDialog(); }
    }
  });
})();

// Back to top button
(() => {
  const btn = document.getElementById('back-to-top-fab');
  if (!btn) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = () => {
    const show = window.scrollY > 400;
    btn.classList.toggle('is-visible', show);
    btn.setAttribute('aria-hidden', String(!show));
    btn.tabIndex = show ? 0 : -1;
  };
  window.addEventListener('scroll', toggle, { passive: true });
  window.addEventListener('resize', toggle);
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const main = document.getElementById('main');
    if (main) main.focus?.({ preventScroll: true });
  });
  toggle();
})();

// Prefetch main navigation targets on intent/idle (same-origin only, no tracking).
(() => {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn && (conn.saveData || /2g/.test(String(conn.effectiveType || '')))) return;

  const seen = new Set();
  const selector = '.primary-nav a[href^="/"], .hero-quicklinks a[href^="/"]';
  const toUrl = (a) => {
    try {
      const url = new URL(a.getAttribute('href') || '', location.origin);
      if (url.origin !== location.origin) return null;
      if (url.pathname === location.pathname) return null;
      url.hash = '';
      url.search = '';
      return url.toString();
    } catch {
      return null;
    }
  };

  const prefetch = (href) => {
    if (!href || seen.has(href)) return;
    seen.add(href);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = href;
    document.head.appendChild(link);
  };

  document.addEventListener('pointerover', (e) => {
    const a = e.target.closest?.(selector);
    if (a) prefetch(toUrl(a));
  }, { passive: true });

  document.addEventListener('focusin', (e) => {
    const a = e.target.closest?.(selector);
    if (a) prefetch(toUrl(a));
  });

  const idle = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 1 }), 1200));
  idle(() => {
    Array.from(document.querySelectorAll('.primary-nav a[href^="/"]'))
      .map(toUrl)
      .filter(Boolean)
      .slice(0, 6)
      .forEach(prefetch);
  });
})();
