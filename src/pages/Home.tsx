import { briefs, parties } from '../data/content';
import { elections } from '../data/more';
import { neutralityReport } from '../data/more';
import { IconArrow, IconShield, IconScale, IconBook, IconChart, IconCheck, IconFile, IconCompass } from '../components/Icons';

export default function Home({ go }: { go: (p: string) => void }) {
  const latest = briefs.slice(0, 3);
  const nextElection = elections.find(e => e.status === 'bevorstehend');

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow eyebrow-line">Unabhängig · Belegt · Prüfbar</p>
            <h1 className="hero-title">
              Politik verstehen.<br />
              <span className="accent">Selbst entscheiden.</span>
            </h1>
            <p className="hero-lead">
              Politix ordnet politische Informationen nach nachvollziehbaren Regeln: mit Quellen, gleichen Maßstäben für alle
              und ohne Wahlempfehlung. Damit du dir dein eigenes Bild machen kannst.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => go('/brief')}>
                Zum Daily Brief
                <IconArrow />
              </button>
              <button className="btn btn-secondary" onClick={() => go('/neutralitaet')}>
                Neutralität prüfen
              </button>
            </div>
            <div className="hero-trust">
              <span className="hero-trust-item"><IconCheck /> Ohne Werbung</span>
              <span className="hero-trust-item"><IconCheck /> Ohne Tracking</span>
              <span className="hero-trust-item"><IconCheck /> Offene Quellen</span>
            </div>
          </div>

          <div className="hero-panel">
            <div className="hero-panel-card">
              <div className="hero-panel-top">
                <span className="pill pill-brand"><span className="dot"></span>Live-Überblick</span>
                <span className="hero-panel-date">Stand {neutralityReport.generatedAt}</span>
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-label">Parteien im Vergleich</span>
                  <span className="stat-value">{neutralityReport.partyCount}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Belegte Claims</span>
                  <span className="stat-value">{neutralityReport.sourcedClaims}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Externe Tracker</span>
                  <span className="stat-value brand">{neutralityReport.externalConnections}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Quellenquote</span>
                  <span className="stat-value">{Math.round(neutralityReport.sourceCoverage * 100)}%</span>
                </div>
              </div>
              <div className="hero-panel-note">
                <IconShield />
                <p>Jede Kennzahl stammt aus dem veröffentlichten Neutralitäts-Report. Keine versteckten Verbindungen.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODULES */}
      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow eyebrow-line">Die Module</p>
              <h2 className="section-title">Fünf Wege, Politik <span className="accent">klarer</span> zu sehen.</h2>
              <p className="section-lead">Von der Tageslage bis zum Programmvergleich – jedes Modul folgt derselben Methode: gleiche Regeln, sichtbare Quellen.</p>
            </div>
          </div>
          <div className="modules-grid">
            <button className="module-card" onClick={() => go('/brief')}>
              <div className="module-icon"><IconFile /></div>
              <div className="module-body">
                <p className="module-kicker">01 · Daily Brief</p>
                <h3>Was heute wichtig ist.</h3>
                <p>Kurze Einordnung aktueller politischer Themen – mit Quelle, Kontext und Einordnung.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/parteien')}>
              <div className="module-icon"><IconBook /></div>
              <div className="module-body">
                <p className="module-kicker">02 · Parteien-Atlas</p>
                <h3>Programme im gleichen Raster.</h3>
                <p>Positionen von {parties.length} Parteien zu denselben Themen – direkt vergleichbar.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/argumente')}>
              <div className="module-icon"><IconScale /></div>
              <div className="module-body">
                <p className="module-kicker">03 · Argumente</p>
                <h3>Pro und Contra. Fair.</h3>
                <p>Streitfragen mit beiden Seiten, gleich viel Raum und nachvollziehbaren Belegen.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/wahlkompass')}>
              <div className="module-icon"><IconCompass /></div>
              <div className="module-body">
                <p className="module-kicker">04 · Wahlkompass</p>
                <h3>Vergleichen. Nicht empfehlen.</h3>
                <p>Deine Position zu Thesen – abgeglichen mit Parteipositionen, ohne Wahlempfehlung.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/wahlen')}>
              <div className="module-icon"><IconChart /></div>
              <div className="module-body">
                <p className="module-kicker">05 · Wahlen</p>
                <h3>Termine und Ergebnisse.</h3>
                <p>Kommende und vergangene Wahlen auf Basis amtlicher Daten, klar zusammengefasst.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card module-card-accent" onClick={() => go('/politik-check')}>
              <div className="module-icon"><IconShield /></div>
              <div className="module-body">
                <p className="module-kicker">Neu · Politik-Check</p>
                <h3>Wo stehst du thematisch?</h3>
                <p>Reflektiere deine Schwerpunkte entlang wichtiger Politikfelder – lokal, privat, ohne Speicherung.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
          </div>
        </div>
      </section>

      {/* LATEST BRIEFS */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-head row-between">
            <div>
              <p className="eyebrow eyebrow-line">Daily Brief</p>
              <h2 className="section-title">Gerade relevant.</h2>
              <p className="section-lead">Kurz, eingeordnet, mit Quelle. Kein Meinungsfeed.</p>
            </div>
            <button className="btn btn-secondary" onClick={() => go('/brief')}>Alle Briefs <IconArrow /></button>
          </div>
          <div className="grid-3">
            {latest.map(item => (
              <article key={item.id} className="card card-hover card-pad brief-card">
                <div className="brief-card-top">
                  <span className="tag">{item.topic}</span>
                  <span className="brief-date">{formatDate(item.date)}</span>
                </div>
                <h3 className="brief-title">{item.title}</h3>
                <p className="brief-summary">{item.summary}</p>
                <div className="brief-footer">
                  <span className="brief-meta">{item.readMin} Min. · {item.sources.length} Quelle{item.sources.length > 1 ? 'n' : ''}</span>
                  <button className="text-link" onClick={() => go('/brief')}>Lesen <IconArrow /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="home-section">
        <div className="container">
          <div className="principles-layout">
            <div className="principles-copy">
              <p className="eyebrow eyebrow-line">Unsere Charta</p>
              <h2 className="section-title">Keine Abkürzungen <span className="accent">zur Meinung.</span></h2>
              <p className="section-lead">
                Perfekte Neutralität gibt es nicht. Deshalb machen wir unsere Methode prüfbar: gleiche Regeln, offene Belege, sichtbare Korrekturen.
              </p>
              <button className="btn btn-secondary" style={{marginTop: 24}} onClick={() => go('/charta')}>Charta lesen <IconArrow /></button>
            </div>
            <div className="principles-grid">
              {[
                ['Gleiche Regeln', 'Alle Parteien und Positionen laufen durch dasselbe Raster.'],
                ['Quellen sichtbar', 'Jede Aussage führt zu Quelle, Datum und Kontext.'],
                ['Keine Empfehlung', 'Wir ordnen ein. Die Entscheidung bleibt bei dir.'],
                ['Privat by Design', 'Keine Konten, keine Werbung, kein Tracking.'],
                ['KI mit Etikett', 'Maschinelle Hilfe wird markiert und geprüft.'],
                ['Korrigierbar', 'Fehler können gemeldet und nachvollzogen werden.'],
              ].map(([title, text], i) => (
                <div className="principle" key={title}>
                  <span className="principle-num">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ELECTION TEASER + TRUST */}
      <section className="home-section home-section-alt">
        <div className="container split-2">
          <div className="card card-pad next-election-card">
            <p className="eyebrow eyebrow-line">Nächster Wahltermin</p>
            {nextElection ? (
              <>
                <h3 className="next-election-title">{nextElection.name}</h3>
                <p className="next-election-date">{formatDateLong(nextElection.date)}</p>
                <div className="next-election-meta">
                  <span className="pill pill-neutral">{nextElection.level}</span>
                  <span className="pill pill-brand"><span className="dot"></span>{nextElection.status}</span>
                </div>
                <ul className="next-election-list">
                  {nextElection.highlights.map(h => <li key={h}>{h}</li>)}
                </ul>
                <button className="btn btn-secondary" style={{marginTop: 20}} onClick={() => go('/wahlen')}>Alle Wahlen <IconArrow /></button>
              </>
            ) : <p className="muted">Kein Termin geladen.</p>}
          </div>

          <div className="trust-block">
            <p className="eyebrow eyebrow-line">Transparenz</p>
            <h2 className="section-title" style={{fontSize: 'clamp(28px,3.5vw,40px)'}}>Prüfbar statt behauptet.</h2>
            <p className="section-lead">Wir sagen nicht nur, dass wir neutral arbeiten – wir zeigen die Regeln, die Daten und den Report.</p>
            <div className="trust-list">
              <button className="trust-item" onClick={() => go('/neutralitaet')}>
                <span className="trust-item-icon"><IconShield /></span>
                <span className="trust-item-body"><strong>Neutralität prüfen</strong><span>Report, Kennzahlen und Checks</span></span>
                <IconArrow />
              </button>
              <button className="trust-item" onClick={() => go('/methodik')}>
                <span className="trust-item-icon"><IconBook /></span>
                <span className="trust-item-body"><strong>Methodik</strong><span>Wie wir auswählen und einordnen</span></span>
                <IconArrow />
              </button>
              <button className="trust-item" onClick={() => go('/quellen')}>
                <span className="trust-item-icon"><IconFile /></span>
                <span className="trust-item-body"><strong>Quellen</strong><span>Welche Quellen wir nutzen und warum</span></span>
                <IconArrow />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
export function formatDateLong(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
}

