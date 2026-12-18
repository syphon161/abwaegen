import { useMemo, useState } from 'react';
import { parties, TOPICS } from '../data/content';
import { IconExternal } from '../components/Icons';

export default function Parteien() {
  const [topic, setTopic] = useState<string>('alle');
  const [selected, setSelected] = useState<string[]>(['cdu', 'spd', 'gruene']);
  const [mode, setMode] = useState<'vergleich' | 'profile'>('vergleich');

  const shown = useMemo(() => parties.filter(p => selected.includes(p.id)), [selected]);
  const topics = topic === 'alle' ? [...TOPICS] : [topic as typeof TOPICS[number]];

  const toggle = (id: string) => {
    setSelected(prev => prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]);
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Parteien-Atlas</p>
            <h1 className="section-title">Programme im <span className="accent">gleichen Raster.</span></h1>
            <p className="section-lead">Vergleiche Parteipositionen entlang derselben Themen. Keine Bewertung, keine Empfehlung – nur belegte Positionen im einheitlichen Format.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>{parties.length} Parteien</span>
              <span className="pill pill-neutral">{TOPICS.length} Themen</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="toolbar toolbar-wrap">
            <div className="toolbar-left" style={{flexWrap:'wrap'}}>
              <div className="segmented">
                <button className={`seg ${mode === 'vergleich' ? 'active' : ''}`} onClick={() => setMode('vergleich')}>Vergleich</button>
                <button className={`seg ${mode === 'profile' ? 'active' : ''}`} onClick={() => setMode('profile')}>Profile</button>
              </div>
              <select className="input" style={{width: 220}} value={topic} onChange={e => setTopic(e.target.value)}>
                <option value="alle">Alle Themen</option>
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="party-select">
              {parties.map(p => (
                <button key={p.id} className={`party-chip ${selected.includes(p.id) ? 'active' : ''}`} onClick={() => toggle(p.id)} title={p.name}>
                  <span className="party-dot" style={{background: p.color}}></span>
                  {p.short}
                </button>
              ))}
            </div>
          </div>

          {mode === 'vergleich' && (
            <div className="compare-wrap">
              {topics.map(t => (
                <div key={t} className="compare-topic">
                  <h2 className="compare-topic-title">{t}</h2>
                  <div className="compare-grid" style={{gridTemplateColumns: `repeat(${Math.max(1, shown.length)}, minmax(0, 1fr))`}}>
                    {shown.map(p => {
                      const pos = p.positions[t];
                      return (
                        <div key={p.id} className="card card-pad compare-card">
                          <div className="compare-party-head">
                            <span className="party-dot" style={{background: p.color, width: 10, height: 10}}></span>
                            <span className="compare-party-name">{p.short}</span>
                            <span className="compare-stance">{pos?.stance}</span>
                          </div>
                          <p className="compare-summary">{pos?.summary || '—'}</p>
                          {pos?.quote && <p className="compare-quote">„{pos.quote}"</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {mode === 'profile' && (
            <div className="grid-3">
              {parties.filter(p => selected.includes(p.id)).map(p => (
                <article key={p.id} className="card card-pad party-profile">
                  <div className="party-profile-head">
                    <span className="party-avatar" style={{background: p.color}}>{p.short.slice(0, 2).toUpperCase()}</span>
                    <div>
                      <h3 className="party-profile-name">{p.short}</h3>
                      <p className="party-profile-full">{p.name}</p>
                    </div>
                  </div>
                  <p className="party-profile-desc">{p.description}</p>
                  <div className="party-meta">
                    <div className="party-meta-row"><span>Gründung</span><strong>{p.founded}</strong></div>
                    <div className="party-meta-row"><span>Einordnung</span><strong>{p.orientation}</strong></div>
                    <div className="party-meta-row"><span>Programm</span><strong>{p.programTitle} ({p.programDate})</strong></div>
                  </div>
                  <div className="party-positions-preview">
                    {topics.slice(0, 4).map(t => (
                      <div key={t} className="party-pos-line">
                        <span className="party-pos-topic">{t}</span>
                        <span className="party-pos-stance">{p.positions[t]?.stance}</span>
                      </div>
                    ))}
                  </div>
                  <a className="btn btn-secondary btn-sm" style={{marginTop: 16, alignSelf: 'flex-start'}} href={p.programUrl} target="_blank" rel="noreferrer">
                    Programmquelle <IconExternal />
                  </a>
                </article>
              ))}
            </div>
          )}

          <p className="disclaimer-note">
            <strong>Hinweis:</strong> Die Kurzpositionen sind für den Prototyp zusammengefasst und dienen der Demonstration des Vergleichsformats.
            Für eine öffentliche Nutzung müssen alle Positionen einzeln gegen die Primärquellen geprüft und mit Seiten-/Abschnittsbelegen versehen werden.
          </p>
        </div>
      </section>
    </div>
  );
}
