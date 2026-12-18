import { useState } from 'react';
import { argumentsData } from '../data/more';
import { politixCitation } from '../lib/cite';
import { CopyButton } from '../components/CopyButton';
import { IconExternal, IconScale } from '../components/Icons';

export default function Argumente() {
  const [active, setActive] = useState(argumentsData[0]?.id ?? '');
  const item = argumentsData.find(a => a.id === active) || argumentsData[0];

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Argumente</p>
            <h1 className="section-title">Pro & Contra. <span className="accent">Gleich viel Raum.</span></h1>
            <p className="section-lead">Streitfragen fair gegenübergestellt: beide Seiten mit Belegen, ohne Stimmungsgewichtung. Du entscheidest, was dich überzeugt.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>{argumentsData.length} Themen</span>
              <span className="pill pill-neutral">Beide Seiten belegt</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container argument-layout">
          <aside className="argument-aside">
            <p className="detail-label" style={{marginBottom: 10}}>Themen</p>
            <div className="argument-topic-list">
              {argumentsData.map(a => (
                <button key={a.id} className={`argument-topic-btn ${a.id === active ? 'active' : ''}`} onClick={() => setActive(a.id)}>
                  <span className="argument-topic-tag">{a.topic}</span>
                  <span className="argument-topic-q">{a.question}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="argument-main">
            {item && (
              <article className="card card-pad">
                <div className="argument-head">
                  <div className="argument-head-top">
                    <span className="tag">{item.topic}</span>
                    <CopyButton
                      text={politixCitation({
                        title: item.question,
                        section: 'Argumente',
                        path: '/argumente',
                        extra: item.topic,
                      })}
                    />
                  </div>
                  <h2 className="argument-question">{item.question}</h2>
                  <p className="argument-summary">{item.summary}</p>
                </div>

                <div className="procontra">
                  <div className="procontra-col pro">
                    <div className="procontra-head">
                      <span className="procontra-badge pro">Pro</span>
                      <span className="procontra-label">Argumente dafür</span>
                    </div>
                    <div className="procontra-list">
                      {item.pro.map((p, i) => (
                        <div key={i} className="arg-card">
                          <h3>{p.title}</h3>
                          <p>{p.text}</p>
                          <div className="arg-sources">
                            {p.sources.map((s, j) => (
                              <a key={j} className="inline-source" href={s.url} target="_blank" rel="noreferrer">
                                {s.label} <IconExternal />
                              </a>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="procontra-col contra">
                    <div className="procontra-head">
                      <span className="procontra-badge contra">Contra</span>
                      <span className="procontra-label">Argumente dagegen</span>
                    </div>
                    <div className="procontra-list">
                      {item.contra.map((c, i) => (
                        <div key={i} className="arg-card">
                          <h3>{c.title}</h3>
                          <p>{c.text}</p>
                          <div className="arg-sources">
                            {c.sources.map((s, j) => (
                              <a key={j} className="inline-source" href={s.url} target="_blank" rel="noreferrer">
                                {s.label} <IconExternal />
                              </a>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {item.facts.length > 0 && (
                  <div className="facts-box">
                    <p className="detail-label" style={{marginBottom: 12}}>Fakten & Kontext</p>
                    <div className="facts-grid">
                      {item.facts.map((f, i) => (
                        <div key={i} className="fact-card">
                          <span className="fact-label">{f.label}</span>
                          <span className="fact-value" style={{fontSize: 16}}>{f.value}</span>
                          <a className="inline-source" href={f.source.url} target="_blank" rel="noreferrer" style={{marginTop: 6}}>
                            {f.source.label} <IconExternal />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="argument-note">
                  <IconScale size={16} />
                  <p>Beide Seiten werden nach demselben Format dargestellt. Die Reihenfolge ist nicht als Gewichtung zu lesen.</p>
                </div>
              </article>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
