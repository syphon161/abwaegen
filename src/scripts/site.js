const THEME_KEY = 'abwaegen-theme';
const THEME_KEY_LEGACY = 'theme';
const DESIGN_KEY = 'abwaegen-theme-design';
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

const NAMED_THEMES = ['sepia', 'mitternacht', 'salbei', 'terrakotta', 'graphit', 'alizedezign'];

function normalizeTheme(value) {
  return ['light', 'dark', 'system'].includes(value) ? value : null;
}
function normalizeDesign(value) {
  return NAMED_THEMES.includes(value) ? value : null;
}
function preferredTheme() {
  const saved = normalizeTheme(readStorage(THEME_KEY)) || normalizeTheme(readStorage(THEME_KEY_LEGACY));
  return saved || 'system';
}
function preferredDesign() {
  const saved = normalizeDesign(readStorage(DESIGN_KEY));
  if (saved) return saved;
  // Migration: older versions stored the design inside the theme key.
  return normalizeDesign(readStorage(THEME_KEY)) || normalizeDesign(readStorage(THEME_KEY_LEGACY)) || '';
}
function migrateLegacyDesign() {
  const legacy = normalizeDesign(readStorage(THEME_KEY)) || normalizeDesign(readStorage(THEME_KEY_LEGACY));
  if (!legacy) return;
  if (!normalizeDesign(readStorage(DESIGN_KEY))) writeStorage(DESIGN_KEY, legacy);
  writeStorage(THEME_KEY, 'system');
  removeStorage(THEME_KEY_LEGACY);
}
function systemTheme() {
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}
function resolvedTheme(theme) {
  if (theme === 'light' || theme === 'dark') return theme;
  return systemTheme();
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
  const clamped = Math.min(150, Math.max(85, Math.round(n / 5) * 5));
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
  // A named design replaces the standard light/system/dark choice, so the two
  // groups never look selected at the same time.
  const hasDesign = !!state.design;
  document.querySelectorAll('[data-theme-choice]').forEach((el) => {
    const value = el.getAttribute('data-theme-choice');
    const active = !hasDesign && value === state.theme;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-theme-design]').forEach((el) => {
    const value = el.getAttribute('data-theme-design');
    const active = value === state.design;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-text-size-slider]').forEach((el) => {
    if (!(el instanceof HTMLInputElement)) return;
    if (el.value !== String(state.textPercent)) el.value = String(state.textPercent);
    const pct = ((state.textPercent - 100) / 50) * 100;
    el.style.setProperty('--p', pct + '%');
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
    design: preferredDesign(),
    textPercent: preferredTextPercent(),
    contrast: preferredContrast(),
    reduceMotion: preferredMotionReduced(),
  };
}

function applyTheme(theme, design) {
  const normalized = normalizeTheme(theme) || 'system';
  const designName = normalizeDesign(design) || '';
  const dark = resolvedTheme(normalized) === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.body.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.themeMode = normalized;
  document.documentElement.dataset.themeName = designName;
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
  removeStorage(DESIGN_KEY);
  removeStorage(TEXT_KEY);
  removeStorage(CONTRAST_KEY);
  removeStorage(MOTION_KEY);
  applyTheme('system', '');
  applyTextSize(100);
  applyContrast(false);
  // default motion follows system preference after reset
  applyReduceMotion(!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
}

migrateLegacyDesign();
applyTheme(preferredTheme(), preferredDesign());
applyTextSize(preferredTextPercent());
applyContrast(preferredContrast());
applyReduceMotion(preferredMotionReduced());

// Follow system theme unless user explicitly chose light/dark
(() => {
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (!mq) return;
  const handler = () => {
    if (preferredTheme() === 'system') applyTheme('system', preferredDesign());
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

// Prevent label+input double-toggle for switch controls
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t instanceof HTMLInputElement && t.closest('.switch')) {
    e.stopPropagation();
  }
}, true);

// Settings controls (header popover + settings page)
document.addEventListener('click', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  const themeBtn = target.closest('[data-theme-choice]');
  if (themeBtn) {
    const next = normalizeTheme(themeBtn.getAttribute('data-theme-choice')) || 'system';
    writeStorage(THEME_KEY, next);
    writeStorage(THEME_KEY_LEGACY, next);
    // Choosing light/system/dark leaves the extra design again.
    removeStorage(DESIGN_KEY);
    applyTheme(next, '');
    return;
  }

  const designBtn = target.closest('[data-theme-design]');
  if (designBtn) {
    const next = normalizeDesign(designBtn.getAttribute('data-theme-design')) || '';
    if (next) writeStorage(DESIGN_KEY, next);
    else removeStorage(DESIGN_KEY);
    applyTheme(preferredTheme(), next);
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

// Header popover menus (settings / trust / language / mobile more / nav dropdowns)
(() => {
  const defs = [
    { btnIds: ['settings-toggle'], menuId: 'settings-menu', focusOnOpen: true },
    { btnIds: ['trust-toggle'], menuId: 'trust-menu', focusOnOpen: true },
    { btnIds: ['lang-toggle'], menuId: 'lang-menu', focusOnOpen: true },
    { btnIds: ['more-toggle-mobile'], menuId: 'more-menu', backdropId: 'more-backdrop', closeId: 'more-menu-close', focusOnOpen: true },
  ];
  // Die zwei Aufklappmenüs der Hauptnavigation: Panel sitzt direkt unter dem Knopf.
  document.querySelectorAll('[data-nav-dropdown]').forEach((wrap) => {
    const btn = wrap.querySelector('button[aria-controls]');
    const panel = btn && document.getElementById(btn.getAttribute('aria-controls'));
    if (btn && panel) defs.push({ btnIds: [btn.id], menuId: panel.id, wrap, focusOnOpen: false });
  });
  const menus = [];
  const focusables = (menu) => Array.from(menu.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
    .filter((el) => el instanceof HTMLElement && el.offsetParent !== null);

  for (const def of defs) {
    const btns = def.btnIds.map((id) => document.getElementById(id)).filter(Boolean);
    const menu = document.getElementById(def.menuId);
    if (!btns.length || !menu) continue;
    const backdrop = def.backdropId ? document.getElementById(def.backdropId) : null;
    const closeBtn = def.closeId ? document.getElementById(def.closeId) : null;
    let lastTrigger = btns[0];

    const setExpanded = (open) => btns.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    const close = (restoreFocus = false) => {
      menu.hidden = true;
      if (backdrop) backdrop.hidden = true;
      setExpanded(false);
      document.body.classList.remove('more-open');
      if (restoreFocus && lastTrigger instanceof HTMLElement) lastTrigger.focus({ preventScroll: true });
    };
    const open = (trigger, focusTarget = null) => {
      menus.forEach((m) => { if (m.menu !== menu) m.close(); });
      lastTrigger = trigger || btns[0];
      menu.hidden = false;
      if (backdrop) backdrop.hidden = false;
      setExpanded(true);
      document.body.classList.add('more-open');
      // Wide popovers (settings) stay inside the viewport: flip to the right
      // of the trigger when there is not enough room to its left.
      if (menu.classList.contains('settings-popover')) {
        const margin = 12;
        menu.style.left = '';
        menu.style.right = '';
        const wrap = lastTrigger.parentElement?.getBoundingClientRect();
        if (wrap) {
          const width = menu.offsetWidth;
          const spaceLeft = wrap.right - margin;
          const spaceRight = window.innerWidth - margin - wrap.left;
          if (width > spaceLeft && width <= spaceRight) {
            menu.style.left = '0';
            menu.style.right = 'auto';
          }
        }
      }
      const items = focusables(menu);
      const target = focusTarget === 'last' ? items[items.length - 1] : focusTarget === 'first' ? items[0] : def.focusOnOpen ? items[0] : null;
      if (target) target.focus({ preventScroll: true });
    };

    menus.push({ menu, close });

    btns.forEach((btn) => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden ? open(btn) : close(); });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (menu.hidden) open(btn, 'first'); else focusables(menu)[0]?.focus();
        } else if (e.key === 'ArrowUp' && menu.hidden) {
          e.preventDefault();
          open(btn, 'last');
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (menu.hidden) return;
      const target = e.target;
      if (menu.contains(target) || btns.some((b) => b.contains(target))) return;
      close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); close(true); }
    });

    // Aufklappmenüs schließen, sobald der Fokus sie per Tab verlässt.
    if (def.wrap) {
      def.wrap.addEventListener('focusout', (e) => {
        if (menu.hidden) return;
        const next = e.relatedTarget;
        if (!(next instanceof Node) || def.wrap.contains(next)) return;
        close();
      });
    }

    menu.addEventListener('keydown', (e) => {
      // Fokus im mobilen Mehr-Sheet halten (es liegt modal über der Seite)
      if (e.key === 'Tab' && menu.id === 'more-menu' && window.matchMedia('(max-width: 900px)').matches) {
        const items = focusables(menu);
        if (items.length) {
          const first = items[0], last = items[items.length - 1];
          if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        }
      }
      const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      const items = focusables(menu);
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      let next = 0;
      if (e.key === 'ArrowDown') next = idx < 0 ? 0 : (idx + 1) % items.length;
      else if (e.key === 'ArrowUp') next = idx <= 0 ? items.length - 1 : idx - 1;
      else if (e.key === 'End') next = items.length - 1;
      e.preventDefault();
      items[next].focus();
    });

    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) close();
    });
    if (closeBtn) closeBtn.addEventListener('click', () => close(true));

    const mq = window.matchMedia('(max-width: 900px)');
    const onBreakpoint = () => { if (!menu.hidden) close(); };
    if (mq.addEventListener) mq.addEventListener('change', onBreakpoint);
    else if (mq.addListener) mq.addListener(onBreakpoint);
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


// Mobile nav: Öffnen/Schließen wird weiter unten zentral gesteuert
// (inkl. aria-expanded, Icon-Wechsel, inert-Sync und Escape).
// Ein zweiter Toggle-Handler hier würde den Zustand sofort wieder umkehren.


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
    pt: {d:'dias', h:'h', m:'min', today:'Hoje', tomorrow:'Amanhã', prefix:'em '},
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
  const motionPref = (() => { try { return localStorage.getItem('abwaegen-reduce-motion'); } catch { return null; } })();
  const reduce = motionPref === 'reduce' || motionPref === 'on' || motionPref === 'true'
    ? true
    : (motionPref === 'full' || motionPref === 'off' || motionPref === 'false')
      ? false
      : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (reduce || !('IntersectionObserver' in window)) return;
  const selectors = [
    '.lead-main',
    '.balance-panel',
    '.teaser-strip',
    '.manifesto',
    '.how-it-works',
    '.proof',
    '.faq',
    '.honesty',
    '.page-hero',
    '.home-hero .hero-brief-head',
    '.home-hero .hero-brief-list > li',
    '.home-hero .hero-brief-actions',
    '.home-hero .hero-side-card',
    '.modules-section > .section-index',
    '.modules-section > .section-heading',
    '.modules-section > .section-lead',
    '.area-card',
    '.area-list > li',
    '.metric-card',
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
  const els = Array.from(new Set(selectors.flatMap((sel) => Array.from(document.querySelectorAll(sel)))));
  if (!els.length) return;
  document.documentElement.classList.add('reveal-ready');
  const vh = window.innerHeight || 800;
  const groups = new Map();
  els.forEach((el) => {
    el.classList.add('reveal');
    const parentKey = el.parentElement;
    const idx = (groups.get(parentKey) || 0);
    groups.set(parentKey, idx + 1);
    const delay = Math.min(idx, 6) * 70;
    if (delay) el.style.setProperty('--reveal-delay', delay + 'ms');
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
    de: { idle: 'Tippe, um zu suchen.', loading: 'Index wird geladen …', empty: 'Keine Treffer.', error: 'Suche konnte nicht geladen werden.', count: (n) => n + (n === 1 ? ' Treffer' : ' Treffer'), hint: 'Strg+K', examples: 'Beispiele', suggestions: 'Vorschläge', groups: {brief:'Brief', party:'Parteien', argument:'Argumente', election:'Wahlen', page:'Seiten'} },
    en: { idle: 'Type to search.', loading: 'Loading index…', empty: 'No results.', error: 'Search could not be loaded.', count: (n) => n + (n === 1 ? ' result' : ' results'), hint: 'Ctrl+K', examples: 'Examples', suggestions: 'Suggestions', groups: {brief:'Brief', party:'Parties', argument:'Arguments', election:'Elections', page:'Pages'} },
    fr: { idle: 'Tapez pour rechercher.', loading: "Chargement de l'index…", empty: 'Aucun résultat.', error: 'La recherche n’a pas pu être chargée.', count: (n) => n + (n === 1 ? ' résultat' : ' résultats'), hint: 'Ctrl+K', examples: 'Exemples', suggestions: 'Suggestions', groups: {brief:'Brief', party:'Partis', argument:'Arguments', election:'Élections', page:'Pages'} },
    tr: { idle: 'Aramak için yazın.', loading: 'Dizin yükleniyor…', empty: 'Sonuç yok.', error: 'Arama yüklenemedi.', count: (n) => n + ' sonuç', hint: 'Ctrl+K', examples: 'Örnekler', suggestions: 'Öneriler', groups: {brief:'Brief', party:'Partiler', argument:'Argümanlar', election:'Seçimler', page:'Sayfalar'} },
    es: { idle: 'Escribe para buscar.', loading: 'Cargando índice…', empty: 'Sin resultados.', error: 'No se pudo cargar la búsqueda.', count: (n) => n + (n === 1 ? ' resultado' : ' resultados'), hint: 'Ctrl+K', examples: 'Ejemplos', suggestions: 'Sugerencias', groups: {brief:'Brief', party:'Partidos', argument:'Argumentos', election:'Elecciones', page:'Páginas'} },
    it: { idle: 'Digita per cercare.', loading: 'Caricamento indice…', empty: 'Nessun risultato.', error: 'Impossibile caricare la ricerca.', count: (n) => n + (n === 1 ? ' risultato' : ' risultati'), hint: 'Ctrl+K', examples: 'Esempi', suggestions: 'Suggerimenti', groups: {brief:'Brief', party:'Partiti', argument:'Argomenti', election:'Elezioni', page:'Pagine'} },
    pl: { idle: 'Wpisz, aby wyszukać.', loading: 'Ładowanie indeksu…', empty: 'Brak wyników.', error: 'Nie udało się wczytać wyszukiwania.', count: (n) => n + (n === 1 ? ' wynik' : ' wyników'), hint: 'Ctrl+K', examples: 'Przykłady', suggestions: 'Sugestie', groups: {brief:'Brief', party:'Partie', argument:'Argumenty', election:'Wybory', page:'Strony'} },
    pt: { idle: 'Escreva para pesquisar.', loading: 'A carregar índice…', empty: 'Sem resultados.', error: 'Não foi possível carregar a pesquisa.', count: (n) => n + (n === 1 ? ' resultado' : ' resultados'), hint: 'Ctrl+K', examples: 'Exemplos', suggestions: 'Sugestões', groups: {brief:'Brief', party:'Partidos', argument:'Argumentos', election:'Eleições', page:'Páginas'} },
  };
  const t = labels[lang] || labels.en;
  let data = null;
  let loading = null;
  let activeIndex = -1;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function iconFor(kind) {
    const icons = {
      brief: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h9l3 3v13H6z"/><path d="M15 4v3h3"/><path d="M9 12h6M9 16h6"/></svg>',
      party: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
      argument: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10"/><path d="M7 12h6"/><path d="M5 3h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4 4v-4H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg>',
      election: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16"/><path d="M7 16V9"/><path d="M12 16V5"/><path d="M17 16v-7"/></svg>',
      page: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8"/></svg>'
    };
    return icons[kind] || icons.page;
  }

  function highlight(text, terms) {
    const raw = String(text || '');
    if (!terms.length) return esc(raw);
    let out = '';
    let i = 0;
    while (i < raw.length) {
      let matchedLen = 0;
      for (const term of terms) {
        if (!term) continue;
        const restNorm = normalize(raw.slice(i));
        if (restNorm.startsWith(term)) { matchedLen = term.length; break; }
      }
      if (matchedLen > 0) {
        let j = i;
        let acc = '';
        while (j < raw.length && normalize(raw.slice(i, j + 1)).length < matchedLen) j++;
        j = Math.min(raw.length, j + 1);
        out += '<mark class="search-mark">' + esc(raw.slice(i, j)) + '</mark>';
        i = j;
      } else {
        out += esc(raw[i]);
        i += 1;
      }
    }
    return out;
  }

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

  function groupOrder(kind) {
    const order = { brief: 0, party: 1, argument: 2, election: 3, page: 4 };
    return order[kind] ?? 9;
  }
  function groupLabel(kind) {
    return (t.groups && t.groups[kind]) || kind || '';
  }

  function render(items, q, terms) {
    results.innerHTML = '';
    results.scrollTop = 0;
    activeIndex = -1;
    const query = String(q || '').trim();
    if (!query) {
      meta.textContent = t.idle;
      renderExamples();
      return;
    }
    if (!items.length) {
      meta.textContent = t.empty;
      const li = document.createElement('li');
      li.className = 'search-empty-state';
      li.innerHTML = '<p class="search-empty-title"></p><p class="search-empty-sub"></p>';
      li.querySelector('.search-empty-title').textContent = t.empty;
      li.querySelector('.search-empty-sub').textContent = t.suggestions + ':';
      results.appendChild(li);
      const sugg = (data || []).filter((it) => (it.l || 'de') === lang).slice(0, 5);
      for (const item of sugg) {
        results.appendChild(renderItem(item, []));
      }
      return;
    }
    meta.textContent = t.count(items.length);
    const groups = new Map();
    for (const item of items.slice(0, 28)) {
      const k = item.k || 'page';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(item);
    }
    const sortedKinds = Array.from(groups.keys()).sort((a,b) => groupOrder(a) - groupOrder(b));
    const frag = document.createDocumentFragment();
    for (const kind of sortedKinds) {
      const head = document.createElement('li');
      head.className = 'search-group-head';
      head.setAttribute('aria-hidden', 'true');
      head.textContent = groupLabel(kind);
      frag.appendChild(head);
      for (const item of groups.get(kind)) {
        frag.appendChild(renderItem(item, terms));
      }
    }
    results.appendChild(frag);
  }

  function safeHref(u) {
    const s = String(u || '').trim();
    if (!s) return '#';
    if (s.startsWith('/') && !s.startsWith('//')) return s;
    if (s.startsWith('#')) return s;
    try {
      const p = new URL(s).protocol;
      return (p === 'https:' || p === 'http:') ? s : '#';
    } catch { return '#'; }
  }

  function renderItem(item, terms) {
    const li = document.createElement('li');
    li.className = 'search-item';
    li.setAttribute('role', 'option');
    const a = document.createElement('a');
    a.className = 'search-link search-link-rich';
    a.href = safeHref(item.u);
    a.innerHTML = '<span class="search-item-icon"></span><span class="search-item-main"><span class="search-item-title"></span><span class="search-item-desc"></span></span><span class="search-kind"></span>';
    a.querySelector('.search-item-icon').innerHTML = iconFor(item.k || 'page');
    a.querySelector('.search-item-title').innerHTML = highlight(item.t || '', terms);
    a.querySelector('.search-item-desc').innerHTML = highlight(item.d || '', terms);
    a.querySelector('.search-kind').textContent = item.kl || groupLabel(item.k || 'page') || '';
    li.appendChild(a);
    return li;
  }

  function renderExamples() {
    const examples = {
      de: ['Mindestlohn', 'CDU/CSU', 'Energie', 'Landtagswahl', 'Swiper'],
      en: ['Minimum wage', 'CDU/CSU', 'Energy', 'Election', 'Swiper'],
      fr: ['Salaire minimum', 'CDU/CSU', 'Énergie', 'Élection', 'Swiper'],
      tr: ['Asgari ücret', 'CDU/CSU', 'Enerji', 'Seçim', 'Swiper'],
      es: ['Salario mínimo', 'CDU/CSU', 'Energía', 'Elecciones', 'Swiper'],
      it: ['Salario minimo', 'CDU/CSU', 'Energia', 'Elezioni', 'Swiper'],
      pl: ['Płaca minimalna', 'CDU/CSU', 'Energia', 'Wybory', 'Swiper'],
      pt: ['Salário mínimo', 'CDU/CSU', 'Energia', 'Eleições', 'Swiper'],
    };
    const list = examples[lang] || examples.en;
    const frag = document.createDocumentFragment();
    const head = document.createElement('li');
    head.className = 'search-group-head';
    head.textContent = t.examples;
    frag.appendChild(head);
    for (const q of list) {
      const li = document.createElement('li');
      li.className = 'search-item';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'search-link search-link-rich search-example';
      b.innerHTML = '<span class="search-item-icon"></span><span class="search-item-main"><span class="search-item-title"></span><span class="search-item-desc"></span></span><span class="search-kind"></span>';
      b.querySelector('.search-item-icon').innerHTML = iconFor('page');
      b.querySelector('.search-item-title').textContent = q;
      b.querySelector('.search-item-desc').textContent = '';
      b.querySelector('.search-kind').textContent = '↵';
      b.addEventListener('click', () => { input.value = q; if (data) runSearch(q); input.focus(); });
      li.appendChild(b);
      frag.appendChild(li);
    }
    results.appendChild(frag);
  }

  function runSearch(q) {
    const nq = normalize(q).trim();
    if (!nq) { render([], '', []); return; }
    const terms = nq.split(/\s+/).filter(Boolean);
    const pool = (data || []).filter((e) => (e.l || 'de') === lang);
    const scored = [];
    for (const item of pool) {
      const hay = normalize(item.x || ((item.t || '') + ' ' + (item.d || '')));
      let ok = true;
      let score = 0;
      for (const term of terms) {
        const idx = hay.indexOf(term);
        if (idx === -1) { ok = false; break; }
        score += idx === 0 ? 8 : 2;
        if (normalize(item.t || '').includes(term)) score += 6;
      }
      if (ok) scored.push({ item, score });
    }
    scored.sort((a,b) => b.score - a.score || String(a.item.t || '').localeCompare(String(b.item.t || '')));
    render(scored.map(s => s.item), nq, terms);
  }

  function visibleLinks() {
    return Array.from(results.querySelectorAll('.search-link'));
  }
  function setActive(index) {
    const links = visibleLinks();
    activeIndex = index;
    links.forEach((a, i) => {
      const on = i === activeIndex;
      a.classList.toggle('is-active', on);
      a.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) a.scrollIntoView({ block: 'nearest' });
    });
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
    if (input.value.trim()) runSearch(input.value); else render([], '', []);
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    toggle.focus?.();
  }

  toggle.addEventListener('click', () => { void openDialog(); });
  closeBtn?.addEventListener('click', closeDialog);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); });
  input.addEventListener('input', () => { if (!data) return; runSearch(input.value); });

  input.addEventListener('keydown', (e) => {
    const links = visibleLinks();
    if (e.key === 'ArrowDown') { e.preventDefault(); if (links.length) setActive(Math.min(activeIndex + 1, links.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (links.length) setActive(Math.max(activeIndex - 1, 0)); }
    else if (e.key === 'Enter') {
      if (activeIndex >= 0 && links[activeIndex]) {
        e.preventDefault();
        const href = links[activeIndex].getAttribute('href');
        if (href) { closeDialog(); window.location.href = href; }
        else links[activeIndex].click();
      }
    } else if (e.key === 'Escape') { closeDialog(); }
  });

  document.addEventListener('keydown', (e) => {
    const key = String(e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === 'k') {
      e.preventDefault();
      if (dialog.open) closeDialog();
      else void openDialog();
      return;
    }
    if (key === 'escape' && dialog.open) { closeDialog(); return; }
    if (key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Seiten mit eigener Suchlogik (z. B. das Glossar) behandeln die Taste bereits.
      if (e.defaultPrevented) return;
      const tag = ((e.target && e.target.tagName) || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      void openDialog();
    }
  });
})();

// Term hints (delegated, works for dynamic content)
(() => {
  const MARGIN = 12;
  const MAX_WIDTH = 320;
  const GAP = 8;
  let openBtn = null;
  let repositionQueued = false;

  function popFor(btn){ return document.getElementById(btn.getAttribute('aria-controls') || ''); }
  function resetPop(pop){
    if (!pop) return;
    pop.hidden = true;
    pop.style.left = ''; pop.style.top = ''; pop.style.width = ''; pop.style.maxHeight = '';
  }
  function closeAll(except){
    openBtn = null;
    document.querySelectorAll('.term-hint-btn[aria-expanded="true"]').forEach(btn => {
      if (except && btn === except) return;
      btn.setAttribute('aria-expanded','false');
      btn.closest('.term-hint-wrap')?.classList.remove('is-open');
      resetPop(popFor(btn));
    });
  }
  function place(btn, pop){
    pop.hidden = false;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const width = Math.min(MAX_WIDTH, vw - MARGIN * 2);
    const r = btn.getBoundingClientRect();
    pop.style.width = width + 'px';
    pop.style.maxHeight = Math.max(96, vh - MARGIN * 2) + 'px';

    let left = r.left;
    if (left + width > vw - MARGIN) left = r.right - width;
    left = Math.min(Math.max(MARGIN, left), vw - MARGIN - width);

    const h = pop.getBoundingClientRect().height;
    const below = r.bottom + GAP;
    const above = r.top - GAP - h;
    let top;
    if (below + h <= vh - MARGIN) top = below;
    else if (above >= MARGIN) top = above;
    else top = Math.max(MARGIN, Math.min(below, vh - MARGIN - h));

    pop.style.left = Math.floor(left) + 'px';
    pop.style.top = Math.floor(top) + 'px';
  }

  function reposition(){
    if (repositionQueued || !openBtn) return;
    repositionQueued = true;
    requestAnimationFrame(() => {
      repositionQueued = false;
      if (!openBtn) return;
      const pop = popFor(openBtn);
      if (pop && !pop.hidden) place(openBtn, pop);
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('.term-hint-btn') : null;
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      const pop = popFor(btn);
      if (!pop) return;
      const open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(btn);
      btn.setAttribute('aria-expanded', String(!open));
      btn.closest('.term-hint-wrap')?.classList.toggle('is-open', !open);
      openBtn = open ? null : btn;
      if (open) resetPop(pop); else place(btn, pop);
      return;
    }
    if (e.target instanceof Element && e.target.closest('.term-hint-pop')) return;
    closeAll();
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.term-hint-btn[aria-expanded="true"]');
    if (!open) return;
    closeAll();
    open.focus();
  });
  window.addEventListener('resize', reposition);
  window.addEventListener('scroll', (e) => {
    if (e.target instanceof Element && e.target.closest('.term-hint-pop')) return;
    reposition();
  }, true);
})();

// Prefetch internal pages on intent
(() => {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn && (conn.saveData || /2g/.test(String(conn.effectiveType || '')))) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-data: reduce)').matches) return;
  const seen = new Set();
  const toUrl = (a) => {
    try {
      const url = new URL(a.getAttribute('href') || '', location.href);
      if (url.origin !== location.origin) return null;
      if (url.pathname === location.pathname) return null;
      return url.pathname + url.search;
    } catch { return null; }
  };
  const prefetch = (href) => {
    if (!href || seen.has(href)) return;
    seen.add(href);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    link.as = 'document';
    document.head.appendChild(link);
  };
  const idle = (fn) => ('requestIdleCallback' in window) ? window.requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200);
  const intentSelector = '.primary-nav a[href^="/"], .mobile-tabbar a[href^="/"], .more-menu a[href^="/"], .hero-quicklinks a[href^="/"], .bento-card[href^="/"]';
  document.addEventListener('pointerover', (e) => {
    const a = e.target?.closest?.(intentSelector);
    if (a) prefetch(toUrl(a));
  }, { passive: true });
  document.addEventListener('focusin', (e) => {
    const a = e.target?.closest?.(intentSelector);
    if (a) prefetch(toUrl(a));
  });
  idle(() => {
    Array.from(document.querySelectorAll('.primary-nav a[href^="/"], .mobile-tabbar a[href^="/"]'))
      .filter((a) => a.offsetParent !== null)
      .map(toUrl)
      .filter(Boolean)
      .slice(0, 6)
      .forEach(prefetch);
  });
})();

// Floating back-to-top button
(() => {
  const fab = document.getElementById('back-to-top-fab');
  if (!fab) return;
  const threshold = 320;
  const update = () => {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    fab.classList.toggle('is-visible', y > threshold);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
  fab.addEventListener('click', () => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const main = document.getElementById('main');
    if (main && typeof main.focus === 'function') main.focus({ preventScroll: true });
  });
})();

// iOS wendet :active-Press-Feedback nur an, wenn ein Touch-Listener registriert ist.
// Passiv registriert: kostet nichts und blockiert das Scrollen nicht.
if ('ontouchstart' in window) {
  document.addEventListener('touchstart', () => {}, { passive: true });
}

// Mehr-Sheet: am Kopf nach unten ziehen schließt es (Geste wie in nativen Apps).
// Ein einfacher Tipp bleibt unberührt; die Schaltfläche „Schließen" bleibt die
// barrierefreie Alternative ohne Geste.
(() => {
  const menu = document.getElementById('more-menu');
  const head = menu?.querySelector('.more-menu-head');
  if (!menu || !head) return;
  const mq = window.matchMedia('(max-width: 900px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const CLOSE_AT = 90;
  let startY = 0;
  let dy = 0;
  let dragId = null;
  const reset = () => {
    menu.style.transition = '';
    menu.style.transform = '';
    menu.style.animation = '';
  };
  const onMove = (e) => {
    if (dragId === null || e.pointerId !== dragId) return;
    dy = Math.max(0, e.clientY - startY);
    if (dy > 4) {
      e.preventDefault();
      menu.style.transform = `translateY(calc(-100% + ${dy}px))`;
    }
  };
  const end = (e) => {
    if (dragId === null || e.pointerId !== dragId) return;
    dragId = null;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    if (dy > CLOSE_AT) {
      menu.style.transition = reduce.matches ? 'none' : 'transform .16s ease';
      menu.style.transform = 'translateY(0)';
      window.setTimeout(() => {
        document.getElementById('more-menu-close')?.click();
        reset();
      }, reduce.matches ? 0 : 150);
    } else {
      menu.style.transition = reduce.matches ? 'none' : 'transform .18s ease';
      menu.style.transform = '';
      window.setTimeout(reset, reduce.matches ? 0 : 200);
    }
  };
  head.addEventListener('pointerdown', (e) => {
    if (!mq.matches || menu.hidden || e.button > 0) return;
    startY = e.clientY;
    dy = 0;
    dragId = e.pointerId;
    menu.style.animation = 'none';
    menu.style.transition = 'none';
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  });
})();


(() => {
  const cols = Array.from(document.querySelectorAll('details.footer-col'));
  if (!cols.length) return;
  const mq = window.matchMedia('(max-width: 900px)');
  const heads = cols.map((d) => d.querySelector('.footer-head')).filter(Boolean);

  // Desktop: Spalten sind dauerhaft offen, die Überschrift ist kein
  // Bedienelement. Mobil: klassisches Akkordeon, initial zugeklappt.
  const apply = () => {
    const mobile = mq.matches;
    cols.forEach((d) => {
      const head = d.querySelector('.footer-head');
      if (mobile) {
        d.open = false;
        if (head) {
          head.removeAttribute('tabindex');
          head.setAttribute('aria-disabled', 'false');
        }
      } else {
        d.open = true;
        if (head) {
          head.setAttribute('tabindex', '-1');
          head.setAttribute('aria-disabled', 'true');
        }
      }
    });
  };

  // Auf dem Desktop darf ein Klick das details-Element nicht zuklappen.
  heads.forEach((head) => {
    head.addEventListener('click', (event) => {
      if (!mq.matches) event.preventDefault();
    });
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply, { once: true });
  else apply();
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', apply);
  else if (typeof mq.addListener === 'function') mq.addListener(apply);
})();
