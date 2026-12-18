import { neutralityReport } from '../data/more';
import { IconCheck, IconShield } from '../components/Icons';

export default function Neutralitaet() {
  const r = neutralityReport;
  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Neutralität prüfen</p>
            <h1 className="section-title">Prüfbar statt <span className="accent">behauptet.</span></h1>
            <p className="section-lead">Hier siehst du die Regeln, Kennzahlen und Checks, mit denen wir unsere eigene Arbeit sichtbar machen. Keine Blackbox.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>Report: {r.generatedAt}</span>
              <span className={`pill ${r.status.includes('Demo') ? 'pill-warn' : 'pill-ok'}`}>{r.status}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="grid-4" style={{marginBottom: 28}}>
            <div className="card card-pad stat"><span className="stat-label">Quellenquote</span><span className="stat-value brand">{Math.round(r.sourceCoverage * 100)}%</span><span className="stat-note">Belegte Claims im Datensatz</span></div>
            <div className="card card-pad stat"><span className="stat-label">Parteien / Programme</span><span className="stat-value">{r.partyCount} / {r.programCount}</span><span className="stat-note">Im gleichen Raster erfasst</span></div>
            <div className="card card-pad stat"><span className="stat-label">Belegte Claims</span><span className="stat-value">{r.sourcedClaims}<span style={{fontSize: 16, color:'var(--ink-faint)', fontWeight: 600}}> / {r.trackedClaims}</span></span><span className="stat-note">Mit Quellenangabe</span></div>
            <div className="card card-pad stat"><span className="stat-label">Externe Tracker</span><span className="stat-value" style={{color:'var(--ok)'}}>{r.externalConnections}</span><span className="stat-note">Keine Analytics, keine Ads</span></div>
          </div>

          <div className="split-2" style={{alignItems:'start'}}>
            <div className="card card-pad">
              <p className="eyebrow eyebrow-line">Checks</p>
              <h2 style={{fontSize: 24, fontWeight: 750, letterSpacing: '-0.02em', marginBottom: 18}}>Was wir prüfen</h2>
              <div className="check-list">
                {r.checks.map(c => (
                  <div key={c.name} className="check-item">
                    <span className={`check-icon ${c.ok ? 'ok' : 'bad'}`}>{c.ok ? <IconCheck size={15} /> : '!'}</span>
                    <div>
                      <p className="check-name">{c.name}</p>
                      <p className="check-note">{c.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card card-pad">
              <p className="eyebrow eyebrow-line">Methode</p>
              <h2 style={{fontSize: 24, fontWeight: 750, letterSpacing: '-0.02em', marginBottom: 18}}>Wie wir Neutralität angehen</h2>
              <div className="prose" style={{maxWidth: 'none'}}>
                <p><strong>Neutralität ist kein Zustand, sondern eine Methode.</strong> Wir können nicht versprechen, frei von jeder Perspektive zu sein. Wir können aber transparent machen, wie Inhalte entstehen.</p>
                <ul>
                  <li><strong>Gleiches Raster:</strong> Parteien und Themen werden nach denselben Kategorien dargestellt.</li>
                  <li><strong>Quellenpflicht:</strong> Behauptungen brauchen einen Beleg mit Datum und Herkunft.</li>
                  <li><strong>Trennung:</strong> Fakt, Kontext und Einordnung werden getrennt ausgewiesen.</li>
                  <li><strong>Keine Empfehlung:</strong> Der Wahlkompass berechnet Nähe, keine Empfehlung.</li>
                  <li><strong>Korrekturen:</strong> Fehler werden dokumentiert und korrigiert.</li>
                </ul>
                <div className="callout">
                  <p><IconShield size={16} /> <strong style={{marginLeft: 6}}>Wichtig:</strong> Dieser Prototyp nutzt einen Demo-Datensatz. Vor einer öffentlichen Nutzung müssen alle Inhalte redaktionell geprüft werden.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
