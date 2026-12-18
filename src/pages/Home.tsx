import { useEffect, useState } from 'react';
import { briefs, parties, TOPICS } from '../data/content';
import { elections, theses, neutralityReport } from '../data/more';
import {
  IconArrow,
  IconShield,
  IconScale,
  IconBook,
  IconCheck,
  IconFile,
  IconCompass,
  IconChart,
} from '../components/Icons';
import { revealAttrs } from '../components/Motion';
import { formatDate, formatDateLong } from '../lib/dates';

const STEPS = [
  {
    title: 'Lesen, was wirklich passiert.',
    text: 'Der Daily Brief trennt Meldung, Kontext und Einordnung. Jede Aussage führt zu einer Quelle mit Datum – damit du nicht glauben musst, was du liest.',
  },
  {
    title: 'Vergleichen, wer was will.',
    text: 'Der Parteien-Atlas stellt alle Parteien im selben Themenraster gegenüber. Gleiche Felder, gleiche Regeln – Unterschiede werden sichtbar, ohne dass eine Seite bevorteilt wird.',
  },
  {
    title: 'Prüfen und selbst entscheiden.',
    text: 'Wahlkompass und Argumente zeigen Übereinstimmungen und Streitpunkte. Es gibt keine Empfehlung: Die Entscheidung bleibt bei dir.',
  },
];

const MARQUEE_ITEMS = [
  'Daily Brief',
  'Parteien-Atlas',
  'Argumente',
  'Wahlkompass',
  'Wahlen',
  'Politik-Check',
  'Keine Werbung',
  'Kein Tracking',
  'Offene Quellen',
];

export default function Home({ go }: { go: (p: string) => void }) {
  const [activeStep, setActiveStep] = useState(0);
  const latest = briefs.slice(0, 3);
  const nextElection = elections.find((e) => e.status === 'bevorstehend');

  useEffect(() => {
    const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-sticky-step]'));
    if (steps.length === 0 || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveStep(Number((entry.target as HTMLElement).dataset.stickyStep));
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <div className="home">
      {/* ---------- HERO ---------- */}
      <section className="home-hero">
        <div className="hero-glow" data-parallax="0.18" aria-hidden="true" />
        <div className="hero-glow hero-glow-2" data-parallax="0.1" aria-hidden="true" />
        <div className="container home-hero-inner">
          <div className="home-hero-copy">
            <p className="eyebrow eyebrow-line" {...revealAttrs()}>
              Unabhängig · Belegt · Prüfbar
            </p>
            <h1 className="home-hero-title" {...revealAttrs(60)}>
              Politik verstehen.
              <br />
              <em>Selbst entscheiden.</em>
            </h1>
            <p className="home-hero-lead" {...revealAttrs(120)}>
              Politix ordnet politische Informationen nach nachvollziehbaren Regeln: mit Quellen, gleichen Maßstäben
              für alle und ohne Wahlempfehlung. Damit du dir dein eigenes Bild machen kannst.
            </p>
            <div className="home-hero-actions" {...revealAttrs(180)}>
              <button className="btn btn-primary" onClick={() => go('/brief')}>
                Zum Daily Brief
                <IconArrow />
              </button>
              <button className="btn btn-secondary" onClick={() => go('/neutralitaet')}>
                Neutralität prüfen
              </button>
            </div>
            <ul className="home-hero-trust" {...revealAttrs(240)}>
              <li><IconCheck /> Ohne Werbung</li>
              <li><IconCheck /> Ohne Tracking</li>
              <li><IconCheck /> Offene Quellen</li>
            </ul>
          </div>

          <div className="home-hero-visual" data-parallax="-0.05">
            <div className="hero-card" {...revealAttrs(150)}>
              <div className="hero-card-head">
                <span className="pill pill-brand"><span className="dot" /> Daily Brief</span>
                <span className="hero-card-date">{formatDateLong(briefs[0].date)}</span>
              </div>
              <h2>{briefs[0].title}</h2>
              <p>{briefs[0].summary}</p>
              <div className="hero-card-foot">
                <span className="tag">{briefs[0].topic}</span>
                <button className="text-link" onClick={() => go('/brief')}>
                  Weiterlesen <IconArrow />
                </button>
              </div>
            </div>
            <div className="hero-mini" {...revealAttrs(260)}>
              <div>
                <b data-count={briefs.length}>0</b>
                <span>Briefs im Archiv</span>
              </div>
              <div>
                <b data-count={parties.length}>0</b>
                <span>Parteien im Vergleich</span>
              </div>
              <div>
                <b data-count={neutralityReport.externalConnections}>0</b>
                <span>Externe Tracker</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-marquee" aria-hidden="true">
          <div className="hero-marquee-track">
            {[0, 1].map((group) => (
              <div className="hero-marquee-group" key={group}>
                {MARQUEE_ITEMS.map((item) => (
                  <span className="hero-marquee-item" key={item}>{item}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- STATS ---------- */}
      <section className="stats-band" aria-label="Kennzahlen">
        <div className="container stats-band-inner">
          <div className="stat-cell" {...revealAttrs()}>
            <div className="stat">
              <span className="stat-label">Parteien</span>
              <span className="stat-value" data-count={parties.length}>0</span>
              <span className="stat-note">Im gleichen Themenraster</span>
            </div>
          </div>
          <div className="stat-cell" {...revealAttrs(80)}>
            <div className="stat">
              <span className="stat-label">Themen</span>
              <span className="stat-value" data-count={TOPICS.length}>0</span>
              <span className="stat-note">Für jeden Vergleich gleich</span>
            </div>
          </div>
          <div className="stat-cell" {...revealAttrs(160)}>
            <div className="stat">
              <span className="stat-label">Thesen</span>
              <span className="stat-value" data-count={theses.length}>0</span>
              <span className="stat-note">Im Wahlkompass</span>
            </div>
          </div>
          <div className="stat-cell" {...revealAttrs(240)}>
            <div className="stat">
              <span className="stat-label">Quellenquote</span>
              <span className="stat-value" data-count={Math.round(neutralityReport.sourceCoverage * 100)} data-count-suffix=" %">0</span>
              <span className="stat-note">Belegte Claims im Datensatz</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- KERNFUNKTIONEN ---------- */}
      <section className="home-section">
        <div className="container">
          <div className="section-head" {...revealAttrs()}>
            <p className="eyebrow eyebrow-line">Die Module</p>
            <h2 className="section-title">
              Fünf Wege, Politik <span className="accent">klarer</span> zu sehen.
            </h2>
            <p className="section-lead">
              Von der Tageslage bis zum Programmvergleich – jedes Modul folgt derselben Methode: gleiche Regeln,
              sichtbare Quellen.
            </p>
          </div>
          <div className="modules-grid">
            <button className="module-card" onClick={() => go('/brief')} {...revealAttrs(0)}>
              <div className="module-icon"><IconFile /></div>
              <div className="module-body">
                <p className="module-kicker">01 · Daily Brief</p>
                <h3>Was heute wichtig ist.</h3>
                <p>Kurze Einordnung aktueller politischer Themen – mit Quelle, Kontext und Einordnung.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/parteien')} {...revealAttrs(70)}>
              <div className="module-icon"><IconBook /></div>
              <div className="module-body">
                <p className="module-kicker">02 · Parteien-Atlas</p>
                <h3>Programme im gleichen Raster.</h3>
                <p>Positionen von {parties.length} Parteien zu denselben Themen – direkt vergleichbar.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/argumente')} {...revealAttrs(140)}>
              <div className="module-icon"><IconScale /></div>
              <div className="module-body">
                <p className="module-kicker">03 · Argumente</p>
                <h3>Pro und Contra. Fair.</h3>
                <p>Streitfragen mit beiden Seiten, gleich viel Raum und nachvollziehbaren Belegen.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/wahlkompass')} {...revealAttrs(0)}>
              <div className="module-icon"><IconCompass /></div>
              <div className="module-body">
                <p className="module-kicker">04 · Wahlkompass</p>
                <h3>Vergleichen. Nicht empfehlen.</h3>
                <p>Deine Position zu Thesen – abgeglichen mit Parteipositionen, ohne Wahlempfehlung.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card" onClick={() => go('/wahlen')} {...revealAttrs(70)}>
              <div className="module-icon"><IconChart /></div>
              <div className="module-body">
                <p className="module-kicker">05 · Wahlen</p>
                <h3>Termine und Ergebnisse.</h3>
                <p>Kommende und vergangene Wahlen auf Basis amtlicher Daten, klar zusammengefasst.</p>
              </div>
              <span className="module-arrow"><IconArrow /></span>
            </button>
            <button className="module-card module-card-accent" onClick={() => go('/politik-check')} {...revealAttrs(140)}>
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

      {/* ---------- LATEST BRIEFS ---------- */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-head row-between" {...revealAttrs()}>
            <div>
              <p className="eyebrow eyebrow-line">Daily Brief</p>
              <h2 className="section-title">Gerade relevant.</h2>
              <p className="section-lead">Kurz, eingeordnet, mit Quelle. Kein Meinungsfeed.</p>
            </div>
            <button className="btn btn-secondary" onClick={() => go('/brief')}>
              Alle Briefs <IconArrow />
            </button>
          </div>
          <div className="grid-3">
            {latest.map((item, i) => (
              <article key={item.id} className="card card-hover card-pad brief-card" {...revealAttrs(i * 80)}>
                <div className="brief-card-top">
                  <span className="tag">{item.topic}</span>
                  <span className="brief-date">{formatDate(item.date)}</span>
                </div>
                <h3 className="brief-title">{item.title}</h3>
                <p className="brief-summary">{item.summary}</p>
                <div className="brief-footer">
                  <span className="brief-meta">
                    {item.readMin} Min. · {item.sources.length} Quelle{item.sources.length > 1 ? 'n' : ''}
                  </span>
                  <button className="text-link" onClick={() => go('/brief')}>
                    Lesen <IconArrow />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- HALTUNG ---------- */}
      <section className="quote-band" aria-label="Unsere Haltung">
        <div className="container">
          <blockquote className="quote-band-text" {...revealAttrs()}>
            „Perfekte Neutralität gibt es nicht. Deshalb machen wir unsere Methode prüfbar.“
          </blockquote>
          <p className="quote-band-source" {...revealAttrs(120)}>
            Unsere Haltung
            <span aria-hidden="true">·</span>
            <button className="text-link" onClick={() => go('/charta')}>Charta lesen <IconArrow /></button>
          </p>
        </div>
      </section>

      {/* ---------- ABLAUF / STICKY ---------- */}
      <section className="home-section">
        <div className="container">
          <div className="section-head" {...revealAttrs()}>
            <p className="eyebrow eyebrow-line">So funktioniert's</p>
            <h2 className="section-title">
              In drei Schritten zur <span className="accent">eigenen Meinung.</span>
            </h2>
            <p className="section-lead">Kein Algorithmus, der dir sagt, was du denken sollst. Ein Ablauf, der dir hilft, selbst zu urteilen.</p>
          </div>

          <div className="sticky-flow">
            <div className="sticky-visual" aria-hidden="true">
              <div className="sticky-visual-card">
                <div className="sticky-visual-head">
                  <span className="pill pill-brand"><span className="dot" /> Live-Vorschau</span>
                  <span className="muted" style={{ fontSize: 12 }}>Schritt 0{activeStep + 1}</span>
                </div>

                {activeStep === 0 && (
                  <div className="sticky-panel" key="panel-0">
                    <span className="tag mock-brief-tag">{briefs[0].topic}</span>
                    <p className="mock-title">{briefs[0].title}</p>
                    <p className="mock-text">{briefs[0].summary}</p>
                    <div className="mock-lines">
                      <div className="mock-line w-90" />
                      <div className="mock-line w-75" />
                      <div className="mock-line w-60" />
                    </div>
                    <div className="mock-source">
                      <span className="dot" /> Quelle: {briefs[0].sources[0].label}
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="sticky-panel" key="panel-1">
                    <p className="mock-title">Parteien im gleichen Raster</p>
                    <p className="mock-text">Thema: Wirtschaft. Gleiche Felder für alle.</p>
                    {[
                      { p: parties[0], v: 82 },
                      { p: parties[1], v: 64 },
                      { p: parties[2], v: 71 },
                    ].map(({ p, v }) => (
                      <div className="mock-compare-row" key={p.id}>
                        <span className="mock-compare-name">
                          <span className="party-dot" style={{ background: p.color }} /> {p.short}
                        </span>
                        <span className="mock-compare-track">
                          <span className="mock-compare-fill" style={{ width: `${v}%`, background: p.color }} />
                        </span>
                        <span className="mock-compare-pct">{p.positions['Wirtschaft']?.stance ? 'Position' : '–'}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="sticky-panel" key="panel-2">
                    <p className="mock-title">Wo du stehst – ohne Empfehlung</p>
                    <p className="mock-quote">„Der gesetzliche Mindestlohn sollte deutlich angehoben werden."</p>
                    <div className="mock-lines">
                      <div className="mock-line w-90" />
                      <div className="mock-line w-60" />
                    </div>
                    {[
                      { p: parties[1], v: 88 },
                      { p: parties[2], v: 79 },
                      { p: parties[0], v: 54 },
                    ].map(({ p, v }) => (
                      <div className="mock-compare-row" key={p.id}>
                        <span className="mock-compare-name">
                          <span className="party-dot" style={{ background: p.color }} /> {p.short}
                        </span>
                        <span className="mock-compare-track">
                          <span className="mock-compare-fill" style={{ width: `${v}%`, background: p.color }} />
                        </span>
                        <span className="mock-compare-pct">{v} %</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="sticky-steps">
              {STEPS.map((step, i) => (
                <div
                  key={step.title}
                  className={`sticky-step ${activeStep === i ? 'active' : ''}`}
                  data-sticky-step={i}
                >
                  <span className="sticky-step-num">0{i + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- VERTRAUEN ---------- */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="principles-layout">
            <div className="principles-copy">
              <p className="eyebrow eyebrow-line" {...revealAttrs()}>Unsere Charta</p>
              <h2 className="section-title" {...revealAttrs(60)}>
                Keine Abkürzungen <span className="accent">zur Meinung.</span>
              </h2>
              <p className="section-lead" {...revealAttrs(120)}>
                Perfekte Neutralität gibt es nicht. Deshalb machen wir unsere Methode prüfbar: gleiche Regeln, offene
                Belege, sichtbare Korrekturen.
              </p>
              <button className="btn btn-secondary" style={{ marginTop: 24 }} onClick={() => go('/charta')} {...revealAttrs(180)}>
                Charta lesen <IconArrow />
              </button>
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
                <div className="principle" key={title} {...revealAttrs(i * 60)}>
                  <span className="principle-num">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="split-2" style={{ marginTop: 64 }}>
            <div className="card card-pad next-election-card" {...revealAttrs()}>
              <p className="eyebrow eyebrow-line">Nächster Wahltermin</p>
              {nextElection ? (
                <>
                  <h3 className="next-election-title">{nextElection.name}</h3>
                  <p className="next-election-date">{formatDateLong(nextElection.date)}</p>
                  <div className="next-election-meta">
                    <span className="pill pill-neutral">{nextElection.level}</span>
                    <span className="pill pill-brand"><span className="dot" />{nextElection.status}</span>
                  </div>
                  <ul className="next-election-list">
                    {nextElection.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                  <button className="btn btn-secondary" style={{ marginTop: 20 }} onClick={() => go('/wahlen')}>
                    Alle Wahlen <IconArrow />
                  </button>
                </>
              ) : (
                <p className="muted">Kein Termin geladen.</p>
              )}
            </div>

            <div className="trust-block" {...revealAttrs(100)}>
              <p className="eyebrow eyebrow-line">Transparenz</p>
              <h2 className="section-title" style={{ fontSize: 'clamp(28px, 3.5vw, 40px)' }}>
                Prüfbar statt behauptet.
              </h2>
              <p className="section-lead">
                Wir sagen nicht nur, dass wir neutral arbeiten – wir zeigen die Regeln, die Daten und den Report.
              </p>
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
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-panel" {...revealAttrs()}>
            <div className="cta-copy">
              <p className="cta-kicker">Dein nächster Schritt</p>
              <h2 className="cta-title">Mach dir dein eigenes Bild.</h2>
              <p className="cta-lead">
                Starte mit dem Daily Brief oder gleiche direkt deine Positionen im Wahlkompass ab – ohne Empfehlung,
                ohne Tracking, ohne Anmeldung.
              </p>
            </div>
            <div className="cta-actions">
              <button className="btn cta-btn-light" onClick={() => go('/brief')}>
                Daily Brief öffnen <IconArrow />
              </button>
              <button className="btn cta-btn-outline" onClick={() => go('/wahlkompass')}>
                Wahlkompass starten <IconCompass />
              </button>
              <button className="btn cta-btn-outline" onClick={() => go('/neutralitaet')}>
                Neutralität prüfen <IconShield />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

