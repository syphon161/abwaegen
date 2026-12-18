import { useMemo, useState, useEffect } from 'react';
import { briefs, parties } from '../data/content';
import { elections, argumentsData, theses } from '../data/more';
import { IconSearch, IconArrow } from '../components/Icons';

type Result = { type: string; title: string; text: string; to: string; meta?: string };

export default function Suche({ initialQuery, go }: { initialQuery?: string; go: (p: string) => void }) {
  const [q, setQ] = useState(
    () => new URLSearchParams(window.location.search).get('q') || initialQuery || '',
  );
  useEffect(() => { if (initialQuery) setQ(initialQuery); }, [initialQuery]);

  const results = useMemo<Result[]>(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return [];
    const out: Result[] = [];
    for (const b of briefs) {
      const hay = `${b.title} ${b.summary} ${b.topic} ${b.context}`.toLowerCase();
      if (hay.includes(qq)) out.push({ type: 'Brief', title: b.title, text: b.summary, to: '/brief', meta: b.topic });
    }
    for (const p of parties) {
      const hay = `${p.name} ${p.short} ${p.description} ${Object.values(p.positions).map(x => x.summary + ' ' + x.stance).join(' ')}`.toLowerCase();
      if (hay.includes(qq)) out.push({ type: 'Partei', title: p.short === p.name ? p.name : `${p.short} – ${p.name}`, text: p.description, to: '/parteien', meta: p.orientation });
    }
    for (const a of argumentsData) {
      const hay = `${a.question} ${a.summary} ${a.topic}`.toLowerCase();
      if (hay.includes(qq)) out.push({ type: 'Argument', title: a.question, text: a.summary, to: '/argumente', meta: a.topic });
    }
    for (const e of elections) {
      const hay = `${e.name} ${e.level} ${e.status}`.toLowerCase();
      if (hay.includes(qq)) out.push({ type: 'Wahl', title: e.name, text: `${e.level} · ${e.status}`, to: '/wahlen', meta: e.date });
    }
    for (const t of theses) {
      const hay = `${t.text} ${t.axis}`.toLowerCase();
      if (hay.includes(qq)) out.push({ type: 'These', title: t.text, text: t.explain, to: '/wahlkompass', meta: t.axis });
    }
    // static pages
    const pages = [
      { title: 'Neutralität prüfen', text: 'Report, Checks und Methode zur Transparenz.', to: '/neutralitaet' },
      { title: 'Methodik', text: 'Wie Politix Themen auswählt und einordnet.', to: '/methodik' },
      { title: 'Quellen', text: 'Welche Quellen genutzt werden und warum.', to: '/quellen' },
      { title: 'Charta', text: 'Die Grundsätze von Politix.', to: '/charta' },
      { title: 'KI-Transparenz', text: 'Wie KI eingesetzt und gekennzeichnet wird.', to: '/ki-transparenz' },
      { title: 'Datenschutz', text: 'Datensparsame Nutzung ohne Tracking.', to: '/datenschutz' },
      { title: 'Impressum', text: 'Anbieterkennzeichnung.', to: '/impressum' },
      { title: 'Politik-Check', text: 'Eigene thematische Schwerpunkte reflektieren.', to: '/politik-check' },
    ];
    for (const p of pages) {
      const hay = `${p.title} ${p.text}`.toLowerCase();
      if (hay.includes(qq)) out.push({ type: 'Seite', title: p.title, text: p.text, to: p.to });
    }
    return out.slice(0, 30);
  }, [q]);

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div style={{maxWidth: 760, width: '100%'}}>
            <p className="eyebrow eyebrow-line">Suche</p>
            <h1 className="section-title">Finde, was <span className="accent">dich interessiert.</span></h1>
            <p className="section-lead">Durchsuche Briefs, Parteien, Argumente, Wahlen und Thesen – alles an einem Ort.</p>
            <div className="search-page-box">
              <div className="input-wrap">
                <span className="input-icon-el"><IconSearch size={18} /></span>
                <input className="input input-icon" style={{height: 52, fontSize: 16, paddingLeft: 46}} placeholder="z. B. Mindestlohn, Klimaschutz, CDU, Europawahl…" value={q} onChange={e => setQ(e.target.value)} autoFocus />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container" style={{maxWidth: 900}}>
          {!q.trim() && (
            <div className="empty-state">
              <div className="empty-icon"><IconSearch /></div>
              <h3>Wonach suchst du?</h3>
              <p>Tippe einen Begriff ein, zum Beispiel ein Thema, eine Partei oder eine Wahl.</p>
            </div>
          )}
          {q.trim() && results.length === 0 && (
            <div className="empty-state">
              <h3>Keine Ergebnisse für „{q}"</h3>
              <p>Versuch einen anderen Begriff oder schau direkt in einem der Module nach.</p>
            </div>
          )}
          {results.length > 0 && (
            <div className="search-results">
              <p className="search-result-count">{results.length} Ergebnis{results.length === 1 ? '' : 'se'}</p>
              {results.map((r, i) => (
                <button key={i} className="search-result card" onClick={() => go(r.to)}>
                  <div className="search-result-body">
                    <div className="search-result-meta">
                      <span className="tag">{r.type}</span>
                      {r.meta && <span className="muted" style={{fontSize: 12}}>{r.meta}</span>}
                    </div>
                    <h3 className="search-result-title">{r.title}</h3>
                    <p className="search-result-text">{r.text}</p>
                  </div>
                  <span className="search-result-arrow"><IconArrow /></span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}


