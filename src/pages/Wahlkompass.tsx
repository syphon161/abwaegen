import { useMemo, useState } from 'react';
import { parties } from '../data/content';
import { theses } from '../data/more';
import { IconArrow, IconCheck } from '../components/Icons';

type Answer = -2 | -1 | 0 | 1 | 2 | null;
const OPTIONS: { value: -2 | -1 | 0 | 1 | 2; label: string }[] = [
  { value: -2, label: 'Stimme nicht zu' },
  { value: -1, label: 'Eher nicht' },
  { value: 0, label: 'Neutral' },
  { value: 1, label: 'Eher zu' },
  { value: 2, label: 'Stimme zu' },
];

export default function Wahlkompass() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [step, setStep] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const current = theses[step];
  const answeredCount = Object.values(answers).filter(v => v !== null && v !== undefined).length;
  const progress = Math.round((answeredCount / theses.length) * 100);

  const setAnswer = (id: string, v: Answer) => setAnswers(a => ({ ...a, [id]: v }));

  const results = useMemo(() => {
    return parties.map(p => {
      let match = 0;
      let max = 0;
      for (const t of theses) {
        const a = answers[t.id];
        if (a === null || a === undefined) continue;
        const pp = t.positions[p.id] ?? 0;
        const dist = Math.abs(a - pp); // 0..4
        match += (4 - dist);
        max += 4;
      }
      const pct = max === 0 ? 0 : Math.round((match / max) * 100);
      return { party: p, pct, match, max };
    }).sort((a, b) => b.pct - a.pct);
  }, [answers]);

  const reset = () => { setAnswers({}); setStep(0); setShowResult(false); };

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">Wahlkompass</p>
            <h1 className="section-title">Vergleichen. <span className="accent">Nicht empfehlen.</span></h1>
            <p className="section-lead">Gib deine Haltung zu {theses.length} Thesen an und sieh, wie sie sich mit den Positionen der Parteien überschneidet. Keine Wahlempfehlung.</p>
            <div className="page-meta">
              <span className="pill pill-brand"><span className="dot"></span>{theses.length} Thesen</span>
              <span className="pill pill-neutral">Lokal im Browser · keine Speicherung</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container compass-layout">
          <div className="card card-pad compass-main">
            <div className="compass-progress">
              <div className="compass-progress-top">
                <span>These {Math.min(step + 1, theses.length)} von {theses.length}</span>
                <span>{progress}% beantwortet</span>
              </div>
              <div className="progress-track"><div className="progress-fill" style={{width: `${((step + (answers[current?.id] != null ? 1 : 0)) / theses.length) * 100}%`}} /></div>
            </div>

            {!showResult && current && (
              <div className="thesis">
                <span className="tag">{current.axis}</span>
                <h2 className="thesis-text">{current.text}</h2>
                <p className="thesis-explain">{current.explain}</p>

                <div className="answer-options">
                  {OPTIONS.map(o => (
                    <button key={o.value} className={`answer-btn ${answers[current.id] === o.value ? 'active' : ''}`} onClick={() => setAnswer(current.id, o.value)}>
                      <span className="answer-radio" aria-hidden="true">{answers[current.id] === o.value ? <IconCheck size={14} /> : null}</span>
                      {o.label}
                    </button>
                  ))}
                </div>

                <div className="compass-nav">
                  <button className="btn btn-secondary" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>Zurück</button>
                  <div style={{display:'flex', gap: 10}}>
                    {step < theses.length - 1 ? (
                      <button className="btn btn-primary" onClick={() => setStep(s => Math.min(theses.length - 1, s + 1))}>
                        Weiter <IconArrow />
                      </button>
                    ) : (
                      <button className="btn btn-primary" onClick={() => setShowResult(true)}>
                        Ergebnis anzeigen <IconArrow />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {showResult && (
              <div className="compass-result">
                <p className="eyebrow eyebrow-line">Dein Ergebnis</p>
                <h2 className="section-title" style={{fontSize: 32, marginBottom: 10}}>Übereinstimmung nach Thesen.</h2>
                <p className="section-lead" style={{marginBottom: 24}}>Das zeigt die Nähe deiner Antworten zu den hinterlegten Parteipositionen. <strong>Das ist keine Wahlempfehlung.</strong></p>

                <div className="result-list">
                  {results.map((r, i) => (
                    <div key={r.party.id} className="match-row">
                      <div className="match-rank">{i + 1}</div>
                      <div className="match-party">
                        <span className="party-dot" style={{background: r.party.color}}></span>
                        <span className="match-name">{r.party.short}</span>
                      </div>
                      <div className="match-track"><div className="match-fill" style={{width: `${r.pct}%`, background: r.party.color}} /></div>
                      <div className="match-pct">{r.pct}%</div>
                    </div>
                  ))}
                </div>

                <div className="compass-note">
                  <p><strong>Wichtig:</strong> Berechnet wird die Nähe auf Basis deiner Antworten und der hier hinterlegten Kurzpositionen. Das ersetzt keine eigene Auseinandersetzung mit Programmen und Kandidierenden.</p>
                </div>

                <div className="compass-nav" style={{marginTop: 24}}>
                  <button className="btn btn-secondary" onClick={() => setShowResult(false)}>Antworten ansehen</button>
                  <button className="btn btn-ghost" onClick={reset}>Neu starten</button>
                </div>
              </div>
            )}
          </div>

          <aside className="card card-pad compass-aside">
            <p className="detail-label" style={{marginBottom: 14}}>Alle Thesen</p>
            <div className="thesis-list">
              {theses.map((t, i) => {
                const a = answers[t.id];
                const done = a !== null && a !== undefined;
                return (
                  <button key={t.id} className={`thesis-list-item ${i === step && !showResult ? 'active' : ''} ${done ? 'done' : ''}`} onClick={() => { setStep(i); setShowResult(false); }}>
                    <span className="thesis-list-num">{i + 1}</span>
                    <span className="thesis-list-text">{t.text}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

