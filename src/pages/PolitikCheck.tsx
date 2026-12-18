import { useState } from 'react';
import { TOPICS } from '../data/content';

const QUESTIONS = [
  { topic: TOPICS[0], q: 'Wie wichtig ist dir wirtschaftliche Stabilität und ein starker Standort?' },
  { topic: TOPICS[1], q: 'Wie wichtig ist dir eine klare und geregelte Migrationspolitik?' },
  { topic: TOPICS[2], q: 'Wie wichtig ist dir ambitionierter Klima- und Umweltschutz?' },
  { topic: TOPICS[3], q: 'Wie wichtig sind dir soziale Absicherung und Gerechtigkeit?' },
  { topic: TOPICS[4], q: 'Wie wichtig sind dir innere und äußere Sicherheit?' },
  { topic: TOPICS[5], q: 'Wie wichtig ist dir eine starke europäische Zusammenarbeit?' },
  { topic: TOPICS[6], q: 'Wie wichtig ist dir eine schnelle Digitalisierung des Staates?' },
  { topic: TOPICS[7], q: 'Wie wichtig sind dir Investitionen in Bildung und Chancen?' },
];

const LABELS = ['Unwichtig', 'Eher unwichtig', 'Neutral', 'Wichtig', 'Sehr wichtig'];

export default function PolitikCheck() {
  const [values, setValues] = useState<Record<string, number>>({});
  const done = Object.keys(values).length;

  const sorted = [...QUESTIONS].sort((a, b) => (values[b.topic] ?? -1) - (values[a.topic] ?? -1));
  const top = sorted.filter(q => (values[q.topic] ?? 0) >= 3).slice(0, 3);

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Politik-Check</p>
            <h1 className="section-title">Worauf legst du <span className="accent">Wert?</span></h1>
            <p className="section-lead">Kein Test mit richtig oder falsch. Der Politik-Check hilft dir, deine eigenen Schwerpunkte zu erkennen – privat und ohne Speicherung.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>{done}/{QUESTIONS.length} beantwortet</span>
              <span className="pill pill-neutral">Nur lokal im Browser</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container split-2" style={{alignItems:'start'}}>
          <div className="stack" style={{gap: 14}}>
            {QUESTIONS.map((q) => {
              const v = values[q.topic];
              return (
                <div key={q.topic} className="card card-pad" style={{padding: 20}}>
                  <div style={{display:'flex', justifyContent:'space-between', gap: 12, marginBottom: 10, flexWrap:'wrap'}}>
                    <span className="tag">{q.topic}</span>
                    <span style={{fontSize: 12, color: 'var(--ink-faint)'}}>{v != null ? LABELS[v] : 'Noch nicht gewählt'}</span>
                  </div>
                  <p style={{fontSize: 16, fontWeight: 650, lineHeight: 1.5, marginBottom: 16, letterSpacing: '-0.01em'}}>{q.q}</p>
                  <div className="scale-row">
                    {LABELS.map((label, i) => (
                      <button key={i} className={`scale-btn ${v === i ? 'active' : ''}`} onClick={() => setValues(s => ({...s, [q.topic]: i}))} aria-label={label} title={label}>
                        <span className="scale-num">{i + 1}</span>
                      </button>
                    ))}
                  </div>
                  <div className="scale-labels"><span>Unwichtig</span><span>Sehr wichtig</span></div>
                </div>
              );
            })}
          </div>

          <div className="card card-pad" style={{position:'sticky', top: 88}}>
            <p className="eyebrow eyebrow-line">Dein Profil</p>
            <h2 style={{fontSize: 24, fontWeight: 750, letterSpacing: '-0.02em', marginBottom: 8}}>Deine Schwerpunkte</h2>
            <p style={{color:'var(--ink-muted)', fontSize: 14, lineHeight: 1.75, marginBottom: 20}}>
              Basierend auf deinen Antworten. Das ist keine politische Einordnung, sondern eine Reflexion deiner Prioritäten.
            </p>

            {done === 0 ? (
              <div className="empty-state" style={{padding: 32}}>
                <p style={{margin:0}}>Beantworte links ein paar Fragen, um dein Profil zu sehen.</p>
              </div>
            ) : (
              <div className="stack" style={{gap: 14}}>
                {sorted.map(q => {
                  const v = values[q.topic] ?? 0;
                  return (
                    <div key={q.topic}>
                      <div style={{display:'flex', justifyContent:'space-between', gap: 12, fontSize: 13, marginBottom: 6}}>
                        <span style={{fontWeight: 600}}>{q.topic}</span>
                        <span style={{color:'var(--ink-muted)'}}>{LABELS[v]}</span>
                      </div>
                      <div className="result-track"><div className="result-fill" style={{width: `${(v/4)*100}%`, background: 'var(--brand)'}} /></div>
                    </div>
                  );
                })}
              </div>
            )}

            {top.length > 0 && (
              <div style={{marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--line)'}}>
                <p className="detail-label" style={{marginBottom: 10}}>Deine Top-Themen</p>
                <div style={{display:'flex', gap: 8, flexWrap:'wrap'}}>
                  {top.map(t => <span key={t.topic} className="pill pill-brand">{t.topic}</span>)}
                </div>
              </div>
            )}

            <button className="btn btn-ghost btn-sm" style={{marginTop: 20}} onClick={() => setValues({})}>Zurücksetzen</button>
          </div>
        </div>
      </section>
    </div>
  );
}
