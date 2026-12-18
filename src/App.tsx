import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Home from './pages/Home';
import Brief from './pages/Brief';
import Wahlen from './pages/Wahlen';
import Parteien from './pages/Parteien';
import Argumente from './pages/Argumente';
import Wahlkompass from './pages/Wahlkompass';
import PolitikCheck from './pages/PolitikCheck';
import Neutralitaet from './pages/Neutralitaet';
import Suche from './pages/Suche';
import { InfoPage } from './pages/InfoPages';
import { BackToTop, ScrollProgress, useCountUp, useParallax, usePrefersReducedMotion, useRevealOnScroll } from './components/Motion';
import { usePageMeta } from './components/Seo';

type Route = {
  path: string;
  label: string;
  nav?: boolean;
  element: ReactNode;
};

const normalizePath = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

function usePath() {
  const [path, setPath] = useState(normalizePath(window.location.pathname));
  useEffect(() => {
    const onPop = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = (to: string) => {
    if (to === path) return;
    window.history.pushState({}, '', to);
    setPath(to);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };
  return { path, navigate };
}

const navItems = [
  { path: '/brief', label: 'Brief' },
  { path: '/wahlen', label: 'Wahlen' },
  { path: '/parteien', label: 'Parteien' },
  { path: '/argumente', label: 'Argumente' },
  { path: '/wahlkompass', label: 'Wahlkompass' },
];

export default function App() {
  const { path, navigate } = usePath();
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('politix-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.body.dataset.theme = theme;
    localStorage.setItem('politix-theme', theme);
  }, [theme]);

  // Scroll animations (reveal, count-up, hero parallax) for the current page.
  useRevealOnScroll([path]);
  useCountUp([path]);
  useParallax([path]);
  // Title, description, canonical and social meta for the current route.
  usePageMeta(path);

  useEffect(() => { setMobileOpen(false); }, [path]);

  // Header gets out of the way while reading (transform only, skipped for reduced motion).
  useEffect(() => {
    if (reducedMotion) return;
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const delta = y - last;
      if (y < 90) setHeaderHidden(false);
      else if (delta > 8) setHeaderHidden(true);
      else if (delta < -8) setHeaderHidden(false);
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(v => !v); }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (to: string) => { navigate(to); setSearchOpen(false); setQuery(''); };
  // Keep the typed query when jumping into the search page.
  const goSearch = () => { navigate('/suche'); setSearchOpen(false); };

  const routes: Route[] = useMemo(() => [
    { path: '/', label: 'Start', element: <Home go={go} /> },
    { path: '/brief', label: 'Brief', nav: true, element: <Brief /> },
    { path: '/wahlen', label: 'Wahlen', nav: true, element: <Wahlen /> },
    { path: '/parteien', label: 'Parteien', nav: true, element: <Parteien /> },
    { path: '/argumente', label: 'Argumente', nav: true, element: <Argumente /> },
    { path: '/wahlkompass', label: 'Wahlkompass', nav: true, element: <Wahlkompass /> },
    { path: '/politik-check', label: 'Politik-Check', element: <PolitikCheck /> },
    { path: '/neutralitaet', label: 'Neutralität prüfen', element: <Neutralitaet /> },
    { path: '/suche', label: 'Suche', element: <Suche initialQuery={query} go={go} /> },
    { path: '/ueber', label: 'Über Politix', element: <InfoPage slug="ueber" /> },
    { path: '/charta', label: 'Charta', element: <InfoPage slug="charta" /> },
    { path: '/methodik', label: 'Methodik', element: <InfoPage slug="methodik" /> },
    { path: '/quellen', label: 'Quellen', element: <InfoPage slug="quellen" /> },
    { path: '/korrekturen', label: 'Korrekturen', element: <InfoPage slug="korrekturen" /> },
    { path: '/datenschutz', label: 'Datenschutz', element: <InfoPage slug="datenschutz" /> },
    { path: '/impressum', label: 'Impressum', element: <InfoPage slug="impressum" /> },
    { path: '/barrierefreiheit', label: 'Barrierefreiheit', element: <InfoPage slug="barrierefreiheit" /> },
    { path: '/ki-transparenz', label: 'KI-Transparenz', element: <InfoPage slug="ki-transparenz" /> },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [query]);

  const active = routes.find(r => r.path === path) || routes[0];
  const isActive = (p: string) => path === p;

  return (
    <div className="app">
      <ScrollProgress />
      <a className="skip-link" href="#main">Zum Inhalt springen</a>
      <header className={`site-header ${headerHidden && !mobileOpen ? 'is-hidden' : ''}`}>
        <div className="container header-inner">
          <button className="brand" onClick={() => go('/')} aria-label="Politix Startseite">
            <img
              className="brand-logo"
              src="/assets/politix-logo-banner.png"
              alt=""
              width={1176}
              height={308}
            />
          </button>

          <nav className={`main-nav ${mobileOpen ? 'open' : ''}`} aria-label="Hauptnavigation">
            {navItems.map(item => (
              <button
                key={item.path}
                className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                aria-current={isActive(item.path) ? 'page' : undefined}
                onClick={() => go(item.path)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button className="btn btn-ghost btn-sm header-search-btn" onClick={() => setSearchOpen(true)} aria-label="Suche öffnen">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <span className="hide-mobile">Suchen</span>
              <kbd className="kbd hide-mobile">Ctrl K</kbd>
            </button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Hellen Modus aktivieren' : 'Dunklen Modus aktivieren'} title={theme === 'dark' ? 'Hell' : 'Dunkel'}>
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 1 0 9.8 9.8Z"/></svg>
              )}
            </button>
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(v => !v)} aria-label="Menü" aria-expanded={mobileOpen}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={mobileOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}/></svg>
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="mobile-nav">
            {navItems.map(item => (
              <button
                key={item.path}
                className={`mobile-nav-link ${isActive(item.path) ? 'active' : ''}`}
                aria-current={isActive(item.path) ? 'page' : undefined}
                onClick={() => go(item.path)}
              >
                {item.label}
              </button>
            ))}
            <button className="mobile-nav-link" onClick={() => { go('/politik-check'); }}>Politik-Check</button>
            <button className="mobile-nav-link" onClick={() => { go('/neutralitaet'); }}>Neutralität prüfen</button>
          </div>
        )}
      </header>

      <main id="main" className="site-main" key={path}>
        {active.element}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <button className="footer-wordmark" onClick={() => go('/')} aria-label="Politix Startseite">
              <img
                className="brand-logo footer-logo"
                src="/assets/politix-logo-banner.png"
                alt=""
                width={1176}
                height={308}
              />
            </button>
            <p className="footer-tagline">Politik verstehen. Selbst entscheiden.</p>
            <p className="footer-note">Ein unabhängiges, quelloffenes Informationsprojekt. Keine Wahlempfehlung. Keine Werbung. Kein Tracking.</p>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <p className="footer-head">Produkt</p>
              <button onClick={() => go('/brief')}>Daily Brief</button>
              <button onClick={() => go('/wahlen')}>Wahlen</button>
              <button onClick={() => go('/parteien')}>Parteien</button>
              <button onClick={() => go('/argumente')}>Argumente</button>
              <button onClick={() => go('/wahlkompass')}>Wahlkompass</button>
              <button onClick={() => go('/politik-check')}>Politik-Check</button>
            </div>
            <div className="footer-col">
              <p className="footer-head">Transparenz</p>
              <button onClick={() => go('/ueber')}>Über Politix</button>
              <button onClick={() => go('/neutralitaet')}>Neutralität prüfen</button>
              <button onClick={() => go('/charta')}>Charta</button>
              <button onClick={() => go('/methodik')}>Methodik</button>
              <button onClick={() => go('/quellen')}>Quellen</button>
              <button onClick={() => go('/korrekturen')}>Korrekturen</button>
              <button onClick={() => go('/ki-transparenz')}>KI-Transparenz</button>
            </div>
            <div className="footer-col">
              <p className="footer-head">Rechtliches</p>
              <button onClick={() => go('/impressum')}>Impressum</button>
              <button onClick={() => go('/datenschutz')}>Datenschutz</button>
              <button onClick={() => go('/barrierefreiheit')}>Barrierefreiheit</button>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Politix · Prototyp</span>
          <span className="footer-bottom-right">
            <span className="status-dot" aria-hidden="true"></span>
            Demo-Datensatz · Inhalte beispielhaft
          </span>
        </div>
      </footer>

      <BackToTop />

      {searchOpen && (
        <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Suche" onMouseDown={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}>
          <div className="search-panel">
            <div className="search-input-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" style={{flex:'0 0 auto', color:'var(--ink-faint)'}}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <input className="search-input" autoFocus placeholder="Suche nach Themen, Parteien, Briefs…" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { goSearch(); } }} />
              <button className="kbd-btn" onClick={() => setSearchOpen(false)}>Esc</button>
            </div>
            <div className="search-suggest">
              <p className="search-suggest-label">Schnellzugriff</p>
              <div className="search-suggest-list">
                {[['Mindestlohn', '/brief'], ['Parteien vergleichen', '/parteien'], ['Landtagswahlen', '/wahlen'], ['Wahlkompass starten', '/wahlkompass'], ['Neutralitäts-Report', '/neutralitaet']].map(([label, to]) => (
                  <button key={label} className="search-suggest-item" onClick={() => go(to)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5"/></svg>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="search-footer">
              <span>Enter öffnet die Suche</span>
              <span>Strg K zum Öffnen</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
