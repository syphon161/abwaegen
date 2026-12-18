import { useState } from 'react';
import { elections } from '../data/more';
import { formatDateLong } from '../lib/dates';
import { IconCalendar, IconExternal } from '../components/Icons';

export default function Wahlen() {
  const [tab, setTab] = useState<'bevorstehend' | 'abgeschlossen'>('bevorstehend');
  const items = elections.filter(e => e.status === tab);
  const otherCount = elections.filter(e => e.status !== tab).length;

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Wahlen</p>
            <h1 className="section-title">Termine. Ergebnisse. <span className="accent">Amtlich.</span></h1>
            <p className="section-lead">Wahltermine und Ergebnisse aus offiziellen Quellen – klar eingeordnet, ohne Prognosen oder Empfehlungen.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>{elections.length} Einträge</span>
              <span className="pill pill-neutral">Quelle: Wahlleitungen</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="toolbar">
            <div className="segmented">
              <button className={`seg ${tab === 'bevorstehend' ? 'active' : ''}`} onClick={() => setTab('bevorstehend')}>Bevorstehend</button>
              <button className={`seg ${tab === 'abgeschlossen' ? 'active' : ''}`} onClick={() => setTab('abgeschlossen')}>Abgeschlossen</button>
            </div>
            <span className="muted" style={{fontSize: 13}}>{items.length} angezeigt · {otherCount} weitere im anderen Tab</span>
          </div>

          <div className="stack" style={{gap: 18}}>
            {items.map(e => (
              <article key={e.id} className="card card-pad election-card">
                <div className="election-top">
                  <div className="election-top-left">
                    <div className="election-icon"><IconCalendar /></div>
                    <div>
                      <div className="election-meta-row">
                        <span className="pill pill-neutral">{e.level}</span>
                        <span className={`pill ${e.status === 'bevorstehend' ? 'pill-brand' : 'pill-ok'}`}>
                          <span className="dot"></span>{e.status === 'bevorstehend' ? 'Bevorstehend' : 'Abgeschlossen'}
                        </span>
                      </div>
                      <h2 className="election-title">{e.name}</h2>
                      <p className="election-date">{formatDateLong(e.date)}</p>
                    </div>
                  </div>
                  <a className="btn btn-secondary btn-sm" href={e.source.url} target="_blank" rel="noreferrer">
                    Amtliche Quelle <IconExternal />
                  </a>
                </div>

                <div className="election-body">
                  <div className="election-facts">
                    {e.turnout && <div className="fact"><span className="fact-label">Wahlbeteiligung</span><span className="fact-value">{e.turnout}</span></div>}
                    {e.eligible && <div className="fact"><span className="fact-label">Wahlberechtigte</span><span className="fact-value">{e.eligible}</span></div>}
                    <div className="fact"><span className="fact-label">Quelle</span><span className="fact-value" style={{fontSize: 13, fontWeight: 600}}>{e.source.label}</span></div>
                  </div>

                  {e.results && (
                    <div className="results">
                      <p className="detail-label" style={{marginBottom: 12}}>Ergebnis (Auswahl)</p>
                      <div className="result-bars">
                        {e.results.map(r => (
                          <div key={r.party} className="result-row">
                            <span className="result-name">{r.party}</span>
                            <div className="result-track"><div className="result-fill" style={{width: `${r.pct}%`, background: r.color}} /></div>
                            <span className="result-pct">{r.pct.toFixed(1).replace('.', ',')} %</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="election-highlights">
                    <p className="detail-label" style={{marginBottom: 10}}>Hinweise</p>
                    <ul className="bullet-list">
                      {e.highlights.map(h => <li key={h}>{h}</li>)}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

