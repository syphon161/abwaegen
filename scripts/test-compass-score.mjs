import assert from 'node:assert/strict';
import { scoreCompass, stanceToNum, topParties, hasEnoughCoverage } from '../src/lib/compass-score.mjs';

function run(name, fn) {
  try { fn(); console.log('ok - ' + name); }
  catch (e) { console.error('FAIL - ' + name); console.error(e.stack || e.message); process.exitCode = 1; }
}

run('stanceToNum maps known stances', () => {
  assert.equal(stanceToNum('zustimmung'), 2);
  assert.equal(stanceToNum('eher_zustimmung'), 1);
  assert.equal(stanceToNum('differenziert'), 0);
  assert.equal(stanceToNum('neutral'), 0);
  assert.equal(stanceToNum('eher_ablehnung'), -1);
  assert.equal(stanceToNum('ablehnung'), -2);
  assert.equal(stanceToNum('keine_aussage'), null);
  assert.equal(stanceToNum('unknown'), null);
});

run('ranking with fixed answers is deterministic', () => {
  const questions = [
    { id: 'q1', topic: 'wirtschaft', text: 'These 1' },
    { id: 'q2', topic: 'klima', text: 'These 2' },
    { id: 'q3', topic: 'soziales', text: 'These 3' }
  ];
  const parties = [
    { id: 'a', name: 'Partei A', positions: {
      q1: { stance: 'zustimmung', sourceUrl: 'https://example.org/a' },
      q2: { stance: 'ablehnung', sourceUrl: 'https://example.org/a' },
      q3: { stance: 'differenziert', sourceUrl: 'https://example.org/a' }
    }},
    { id: 'b', name: 'Partei B', positions: {
      q1: { stance: 'ablehnung', sourceUrl: 'https://example.org/b' },
      q2: { stance: 'zustimmung', sourceUrl: 'https://example.org/b' },
      q3: { stance: 'differenziert', sourceUrl: 'https://example.org/b' }
    }},
    { id: 'c', name: 'Partei C', positions: {
      q1: { stance: 'zustimmung', sourceUrl: 'https://example.org/c' },
      q2: { stance: 'keine_aussage', sourceUrl: 'https://example.org/c' },
      q3: { stance: 'differenziert', sourceUrl: 'https://example.org/c' }
    }}
  ];
  const answers = {
    q1: { value: 2, weight: 1 },
    q2: { value: -2, weight: 1 },
    q3: { value: 0, weight: 1 }
  };

  const out = scoreCompass({ questions, parties, answers });
  assert.equal(out.answeredCount, 3);
  assert.deepEqual(out.scores.map((s) => s.id), ['a', 'c', 'b']);
  assert.equal(out.scores[0].pct, 100);
  assert.equal(out.scores[0].compared, 3);
  assert.equal(out.scores[0].missingCount, 0);

  // C matches both answered comparable theses but misses q2 -> 100% on compared, but fewer compared than A
  assert.equal(out.scores[1].id, 'c');
  assert.equal(out.scores[1].pct, 100);
  assert.equal(out.scores[1].compared, 2);
  assert.equal(out.scores[1].missingCount, 1);

  // B is opposite on q1/q2 -> distance 8 of 12 => 33%
  assert.equal(out.scores[2].id, 'b');
  assert.equal(out.scores[2].pct, 33);
  assert.equal(out.scores[2].compared, 3);
});

run('double weight counts twice', () => {
  const questions = [
    { id: 'q1', topic: 'wirtschaft', text: 'These 1' },
    { id: 'q2', topic: 'klima', text: 'These 2' }
  ];
  const parties = [
    { id: 'a', name: 'A', positions: {
      q1: { stance: 'zustimmung', sourceUrl: 'https://example.org/a' },
      q2: { stance: 'ablehnung', sourceUrl: 'https://example.org/a' }
    }}
  ];
  // q1 matches fully, q2 is opposite. q2 is double weighted => distance 4*2=8, max 4*1 + 4*2 = 12 => 33%
  const out = scoreCompass({ questions, parties, answers: { q1: { value: 2, weight: 1 }, q2: { value: 2, weight: 2 } } });
  assert.equal(out.scores[0].pct, 33);
  assert.equal(out.scores[0].weighted, 1);
});

run('half weight counts half', () => {
  const questions = [
    { id: 'q1', topic: 'wirtschaft', text: 'These 1' },
    { id: 'q2', topic: 'klima', text: 'These 2' }
  ];
  const parties = [
    { id: 'a', name: 'A', positions: {
      q1: { stance: 'zustimmung', sourceUrl: 'https://example.org/a' },
      q2: { stance: 'ablehnung', sourceUrl: 'https://example.org/a' }
    }}
  ];
  // q1 matches (weight 0.5), q2 is opposite (weight 1): distance 4, max 4*0.5 + 4*1 = 6 => 33 %.
  // If weight 0.5 were treated as 1, the result would be 50 %.
  const out = scoreCompass({ questions, parties, answers: { q1: { value: 2, weight: 0.5 }, q2: { value: 2, weight: 1 } } });
  assert.equal(out.scores[0].pct, 33);
  assert.equal(out.scores[0].weighted, 0);
});

run('legacy weight 4 is capped at 2', () => {
  const questions = [{ id: 'q1', topic: 'wirtschaft', text: 'These 1' }];
  const parties = [
    { id: 'a', name: 'A', positions: { q1: { stance: 'ablehnung', sourceUrl: 'https://example.org/a' } } }
  ];
  const out = scoreCompass({ questions, parties, answers: { q1: { value: 2, weight: 4 } } });
  const out2 = scoreCompass({ questions, parties, answers: { q1: { value: 2, weight: 2 } } });
  assert.equal(out.scores[0].pct, out2.scores[0].pct);
});

run('missing source is not counted as comparable', () => {
  const questions = [{ id: 'q1', topic: 'wirtschaft', text: 'These 1' }];
  const parties = [
    { id: 'a', name: 'A', positions: { q1: { stance: 'zustimmung', sourceUrl: '' } } }
  ];
  const out = scoreCompass({ questions, parties, answers: { q1: { value: 2, weight: 1 } } });
  assert.equal(out.scores[0].compared, 0);
  assert.equal(out.scores[0].missingCount, 1);
  assert.equal(out.scores[0].pct, 0);
});

run('skipped answers are ignored', () => {
  const questions = [
    { id: 'q1', topic: 'wirtschaft', text: 'These 1' },
    { id: 'q2', topic: 'klima', text: 'These 2' }
  ];
  const parties = [
    { id: 'a', name: 'A', positions: {
      q1: { stance: 'zustimmung', sourceUrl: 'https://example.org/a' },
      q2: { stance: 'ablehnung', sourceUrl: 'https://example.org/a' }
    }}
  ];
  const out = scoreCompass({ questions, parties, answers: { q1: { value: 2, weight: 1 } } });
  assert.equal(out.answeredCount, 1);
  assert.equal(out.scores[0].pct, 100);
  assert.equal(out.scores[0].compared, 1);
});

run('topParties excludes parties with too little coverage', () => {
  const questions = ['q1', 'q2', 'q3', 'q4'].map((id, i) => ({ id, topic: 'wirtschaft', text: 'These ' + (i + 1) }));
  const pos = (stance, count) => Object.fromEntries(
    questions.slice(0, count).map((q) => [q.id, { stance, sourceUrl: 'https://example.org/x' }])
  );
  const parties = [
    { id: 'a', name: 'Partei A', positions: pos('zustimmung', 4) }, // 100 %, 4/4
    { id: 'b', name: 'Partei B', positions: pos('zustimmung', 2) }, // 100 %, 2/4
    { id: 'c', name: 'Partei C', positions: pos('zustimmung', 1) }, // 100 %, 1/4 -> nicht ranken
    { id: 'd', name: 'Partei D', positions: pos('ablehnung', 2) }   // 0 %, 2/4 -> ranken
  ];
  const answers = Object.fromEntries(questions.map((q) => [q.id, { value: 2, weight: 1 }]));
  const out = scoreCompass({ questions, parties, answers });
  const top = topParties(out, 3);
  assert.deepEqual(top.map((s) => s.id), ['a', 'b', 'd']);
  assert.equal(top.some((s) => s.id === 'c'), false);
  assert.equal(hasEnoughCoverage(out.scores.find((s) => s.id === 'c'), 4), false);
  assert.equal(hasEnoughCoverage(out.scores.find((s) => s.id === 'b'), 4), true);
});

if (process.exitCode) process.exit(process.exitCode);
console.log('compass-score tests passed');
