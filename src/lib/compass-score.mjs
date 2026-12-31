/**
 * Pure scoring for Wahlkompass.
 * - Only positions with a known stance AND a sourceUrl are counted.
 * - Skipped answers are ignored.
 * - weight 2 counts double, weight 0.5 counts half (legacy weights >= 3 are capped at 2).
 * - match = 1 - (distance / maxDistance), distance per question = |user - party|, max = 4.
 */
export const MIN_COVERAGE = 0.3;

export function stanceToNum(stance) {
  const map = { zustimmung: 2, eher_zustimmung: 1, differenziert: 0, neutral: 0, eher_ablehnung: -1, ablehnung: -2 };
  return Object.prototype.hasOwnProperty.call(map, stance) ? map[stance] : null;
}

export function scoreCompass({ questions, parties, answers, topicWeights }) {
  const maxDistPerQ = 4;
  const scores = (parties || []).map((p) => {
    let distance = 0;
    let maxDistance = 0;
    let compared = 0;
    let missingCount = 0;
    let weighted = 0;
    const details = [];
    const byTopic = {};

    for (const q of (questions || [])) {
      const a = (answers || {})[q.id];
      if (!a || a.value === undefined || a.value === null || a.value === '') continue;
      const userVal = Number(a.value);
      if (Number.isNaN(userVal)) continue;
      const baseW = Number(a.weight) === 0.5 ? 0.5 : Number(a.weight) >= 2 ? 2 : 1;
      const twRaw = Number((topicWeights || {})[q.topic || 'sonstiges']);
      const topicW = twRaw > 1 ? 2 : 1;
      const w = baseW * topicW;
      if (w > 1) weighted++;

      const pos = (p.positions || {})[q.id] || null;
      const stance = pos?.stance || 'keine_aussage';
      const partyVal = stanceToNum(stance);
      const hasSource = !!(pos && pos.sourceUrl);
      const topic = q.topic || 'sonstiges';

      if (!byTopic[topic]) byTopic[topic] = { compared: 0, distance: 0, maxDistance: 0, missing: 0 };
      if (partyVal === null || !hasSource) {
        missingCount += 1;
        byTopic[topic].missing += 1;
        details.push({ qid: q.id, topic, question: q.text, kind: 'missing', user: userVal, weight: w, partyLabel: stance, rationale: pos?.rationale || '', sourceLabel: pos?.sourceLabel || 'Programmquelle', sourceUrl: pos?.sourceUrl || null, sourcePage: pos?.sourcePage || null, sourceDate: pos?.sourceDate || null });
        continue;
      }

      const d = Math.abs(userVal - partyVal);
      distance += d * w;
      maxDistance += maxDistPerQ * w;
      compared += 1;
      byTopic[topic].compared += 1;
      byTopic[topic].distance += d * w;
      byTopic[topic].maxDistance += maxDistPerQ * w;
      let kind = 'neutral';
      if (d <= 1) kind = 'agree';
      else if (d >= 3) kind = 'disagree';
      details.push({ qid: q.id, topic, question: q.text, kind, user: userVal, party: partyVal, weight: w, partyLabel: stance, rationale: pos?.rationale || '', sourceLabel: pos?.sourceLabel || 'Programmquelle', sourceUrl: pos?.sourceUrl || null, sourcePage: pos?.sourcePage || null, sourceDate: pos?.sourceDate || null });
    }

    const match = maxDistance > 0 && Number.isFinite(distance) && Number.isFinite(maxDistance) ? (1 - (distance / maxDistance)) : 0;
    const topicProfile = Object.fromEntries(Object.entries(byTopic).map(([topic, t]) => [
      topic,
      {
        compared: t.compared,
        missing: t.missing,
        match: t.maxDistance > 0 && Number.isFinite(t.distance) && Number.isFinite(t.maxDistance) ? (1 - (t.distance / t.maxDistance)) : null,
        pct: t.maxDistance > 0 && Number.isFinite(t.distance) && Number.isFinite(t.maxDistance) ? Math.round((1 - (t.distance / t.maxDistance)) * 100) : null
      }
    ]));

    const safePct = Number.isFinite(match) ? Math.round(match * 100) : 0;
    return { id: p.id, name: p.name, match, pct: safePct, compared, maxDistance, missingCount, weighted, details, topicProfile };
  });

  const answeredCount = (questions || []).filter((q) => {
    const a = (answers || {})[q.id];
    return a && a.value !== undefined && a.value !== null && a.value !== '';
  }).length;

  const ranked = [...scores].sort((a, b) => b.pct - a.pct || b.compared - a.compared || String(a.name).localeCompare(String(b.name), 'de'));
  return { answeredCount, scores: ranked };
}

/** True when a party has a documented position for at least MIN_COVERAGE of the answered questions. */
export function hasEnoughCoverage(score, answeredCount) {
  return answeredCount > 0 && score.compared / answeredCount >= MIN_COVERAGE;
}

/** Sorts parties with enough data first (by match), then the rest alphabetically. */
export function rankScores(scores, answeredCount) {
  return [...(scores || [])].sort((a, b) => {
    const lowA = !hasEnoughCoverage(a, answeredCount);
    const lowB = !hasEnoughCoverage(b, answeredCount);
    if (lowA !== lowB) return lowA ? 1 : -1;
    return b.pct - a.pct || b.compared - a.compared || String(a.name).localeCompare(String(b.name), 'de');
  });
}

/** Top parties by match; parties without enough documented theses are never ranked. */
export function topParties(result, limit = 3) {
  const answeredCount = result?.answeredCount || 0;
  return rankScores(result?.scores, answeredCount)
    .filter((s) => hasEnoughCoverage(s, answeredCount))
    .slice(0, limit);
}
