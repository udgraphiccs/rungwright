// feedback.js — what the forge tells the player after every move:
// how far the target still is (the cheapest finish from here), how
// the climb is pacing against par, which near-miss words a mistyped
// rung might have meant, and the grade a finished climb earns.

import { shortestPath, neighboursOf, homeCount } from './ladder.js';

const distanceCache = new Map();

function cacheKey(word, target, unlocks) {
  return `${word}>${target}:${unlocks.swap ? 1 : 0}${unlocks.insert ? 1 : 0}`;
}

// The cheapest finish from `word` to `target`: { cost, path } or
// null when the wordbook holds no way up from here. Cached per word,
// since the HUD asks on every render.
export function cheapestFinish(word, target, unlocks) {
  const key = cacheKey(word, target, unlocks);
  if (!distanceCache.has(key)) {
    distanceCache.set(key, shortestPath(word, target, unlocks));
  }
  return distanceCache.get(key);
}

// Pace against par: cost already spent plus the cheapest finish,
// compared with the climb's par. Returns { finish, projected, over }
// where `over` is how far past par the best remaining line lands.
export function paceAgainstPar({ word, target, unlocks, costSoFar, par }) {
  const finish = cheapestFinish(word, target, unlocks);
  if (!finish) return { finish: null, projected: null, over: null };
  const projected = costSoFar + finish.cost;
  return { finish, projected, over: projected - par };
}

export function paceLabel(pace) {
  if (!pace.finish) return 'No way up from here — undo a rung.';
  if (pace.over <= 0) return 'On pace for par.';
  if (pace.over === 1) return 'One over par on the best line.';
  return `${pace.over} over par on the best line.`;
}

// How many legal rungs leave this word, and the best few by letters
// brought home. The count is shown freely; the words themselves are
// what the paid Hint sells, so only near-misses reveal names.
export function legalRungCount(word, unlocks) {
  return neighboursOf(word, unlocks).size;
}

function letterDistance(a, b) {
  const n = Math.max(a.length, b.length);
  let diff = Math.abs(a.length - b.length);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff + (n - Math.min(a.length, b.length)) * 0;
}

// "Did you mean" chips for a rung that failed validation: legal
// neighbours of the current word close to what the player typed,
// best first (closest spelling, then most letters home).
export function nearMissSuggestions(typed, word, target, unlocks, limit = 3) {
  if (!typed) return [];
  const scored = [];
  for (const [candidate, move] of neighboursOf(word, unlocks)) {
    scored.push({
      word: candidate,
      move,
      distance: letterDistance(typed, candidate),
      home: homeCount(candidate, target),
    });
  }
  scored.sort((a, b) => (a.distance - b.distance) || (b.home - a.home));
  return scored.filter((s) => s.distance <= 2).slice(0, limit);
}

// Heat: consecutive rungs that bring a letter home stoke the forge.
// Heat pays a score bonus and shows as a flame meter; a rung that
// moves a letter away cools the forge by one.
export function heatAfterRung(heat, homeBefore, homeAfter) {
  if (homeAfter > homeBefore) return Math.min(5, heat + 1);
  if (homeAfter < homeBefore) return Math.max(0, heat - 1);
  return heat;
}

export function heatBonusFor(heat) {
  return heat * 25;
}

// The summit grade for a finished climb, from cost against par,
// hints spent, and the hottest the forge burned.
export function gradeForClimb({ cost, par, hints, peakHeat }) {
  const over = cost - par;
  if (over <= 0 && hints === 0 && peakHeat >= 3) return 'S';
  if (over <= 0 && hints <= 1) return 'A';
  if (over <= 2) return 'B';
  if (over <= 4) return 'C';
  return 'D';
}

export function gradeBlurb(grade) {
  return {
    S: 'A masterwork — par, no hints, and the forge at full heat.',
    A: 'A fine forge — the cheapest climb there is.',
    B: 'A sound climb. Par is within reach on a replay.',
    C: 'You reached the top. Replay the climb to chase par.',
    D: 'The summit counts. A cooler head will find a cheaper line.',
  }[grade] || '';
}

// The title a finished campaign earns from its star total.
export function campaignTitle(stars, maxStars) {
  const share = maxStars ? stars / maxStars : 0;
  if (share >= 0.95) return 'Master Wordwright';
  if (share >= 0.75) return 'Forge Master';
  if (share >= 0.5) return 'Journeyman Smith';
  return 'Wordwright';
}
