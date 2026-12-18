import { useMemo, useState } from 'react';
import { briefs } from '../data/content';
import { formatDate, todayLong } from '../lib/dates';
import { politixCitation } from '../lib/cite';
import { CopyButton } from '../components/CopyButton';
import { IconExternal, IconFilter } from '../components/Icons';

const TOPICS = ['Alle', ...Array.from(new Set(briefs.map(b => b.topic)))];

export default function Brief() {
  const [topic, setTopic] = useState('Alle');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(briefs[0]?.id ?? null);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return briefs.filter(b => {
      if (topic !== 'Alle' && b.topic !== topic) return false;
      if (!qq) return true;
      const hay = `${b.title} ${b.summary} ${b.context} ${b.topic}`.toLowerCase();
      return hay.includes(qq);
    });
  }, [topic, q]);

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Daily Brief</p>
            <h1 className="section-title">Was heute <span className="accent">wichtig</span> ist.</h1>
            <p className="section-lead">Kurze Einordnungen aktueller politischer Themen. Jede Meldung mit Quelle, Kontext und klarer Trennung von Fakt und Einordnung.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>{briefs.length} Briefs</span>
              <span className="pill pill-neutral">Stand: {todayLong()}</span>
              <span className="pill pill-neutral">Demo-Datensatz</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="input-wrap" style={{minWidth: 280, flex: '1 1 260px'}}>
                <span className="input-icon-el"><IconFilter size={16} /></span>
                <input className="input input-icon" placeholder="Briefs filtern…" value={q} onChange={e => setQ(e.target.value)} />
              </div>
            </div>
            <div className="toolbar-right">
              <div className="filter-chips">
                {TOPICS.map(t => (
                  <button key={t} className={`chip ${topic === t ? 'active' : ''}`} onClick={() => setTopic(t)}>{t}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="brief-list">
            {filtered.length === 0 && (
              <div className="empty-state">
                <h3>Keine Treffer</h3>
                <p>Für diesen Filter gibt es keine Briefs. Versuch einen anderen Begriff oder ein anderes Thema.</p>
              </div>
            )}
            {filtered.map(item => {
              const isOpen = open === item.id;
              return (
                <article key={item.id} className={`card brief-row ${isOpen ? 'open' : ''}`}>
                  <button className="brief-row-head" onClick={() => setOpen(isOpen ? null : item.id)} aria-expanded={isOpen}>
                    <div className="brief-row-main">
                      <div className="brief-row-meta">
                        <span className="tag">{item.topic}</span>
                        <span className="brief-date">{formatDate(item.date)}</span>
                        <span className="brief-date">· {item.readMin} Min.</span>
                      </div>
                      <h2 className="brief-row-title">{item.title}</h2>
                      <p className="brief-row-summary">{item.summary}</p>
                    </div>
                    <span className={`chev ${isOpen ? 'open' : ''}`} aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m6 9 6 6 6-6"/></svg>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="brief-row-body">
                      <div className="brief-detail-grid">
                        <div className="brief-detail-block">
                          <p className="detail-label">Kontext</p>
                          <p>{item.context}</p>
                        </div>
                        <div className="brief-detail-block">
                          <p className="detail-label">Was ist neu?</p>
                          <p>{item.whatChanged}</p>
                        </div>
                        <div className="brief-detail-block">
                          <p className="detail-label">Warum es wichtig ist</p>
                          <p>{item.whyItMatters}</p>
                        </div>
                      </div>
                      <div className="source-box">
                        <div className="source-box-head">
                          <p className="detail-label">Quellen</p>
                          <CopyButton
                            text={politixCitation({
                              title: item.title,
                              section: 'Daily Brief',
                              dateISO: item.date,
                              path: '/brief',
                              extra: item.topic,
                            })}
                          />
                        </div>
                        <div className="source-list">
                          {item.sources.map((s, i) => (
                            <a key={i} className="source-link" href={s.url} target="_blank" rel="noreferrer">
                              <span className="source-type">{s.type}</span>
                              <span className="source-label">{s.label}</span>
                              <span className="source-date">{formatDate(s.date)}</span>
                              <IconExternal />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
