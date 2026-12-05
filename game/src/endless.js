// endless.js — climbs beyond the campaign: a Daily Forge seeded by
// the calendar date (every player worldwide forges the same climb
// today) and an Endless Forge that deals a fresh climb whenever the
// last one falls. Both draw start/target pairs from the wordbook
// and keep only pairs the solver proves climbable at a fair par.

import { WORDBOOK } from './lexicon.js';
import { shortestPath } from './ladder.js';

const FULL_UNLOCKS = { change: true, swap: true, insert: true, delete: true };

// A small seeded generator (mulberry32) so the Daily Forge is the
// same for everyone on the same date, with no network involved.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dateSeed(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return (y * 372 + m * 31 + d) * 2654435761 >>> 0;
}

export function dateLabel(date) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getDate()}`;
}

const poolByLength = new Map();
for (const word of WORDBOOK) {
  if (!poolByLength.has(word.length)) poolByLength.set(word.length, []);
  poolByLength.get(word.length).push(word);
}
for (const pool of poolByLength.values()) pool.sort();

function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

// Deal one climb: a start and target of the same length (or one
// apart) whose cheapest climb costs between 3 and 8 — long enough
// to plan, short enough to finish. Retries until the solver agrees.
export function dealClimb(random) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const length = 3 + Math.floor(random() * 4); // 3..6
    const pool = poolByLength.get(length) || [];
    if (pool.length < 2) continue;
    const start = pickFrom(random, pool);
    const targetPool = random() < 0.75
      ? pool
      : (poolByLength.get(length === 6 ? 5 : length + 1) || pool);
    const target = pickFrom(random, targetPool);
    if (target === start) continue;
    const found = shortestPath(start, target, FULL_UNLOCKS);
    if (found && found.cost >= 3 && found.cost <= 8) {
      return { start, target, par: found.cost, ghost: found.path };
    }
  }
  // The wordbook always holds this one.
  const fallback = shortestPath('MOON', 'STAR', FULL_UNLOCKS);
  return { start: 'MOON', target: 'STAR', par: fallback.cost, ghost: fallback.path };
}

export function dailyClimb(date = new Date()) {
  const climb = dealClimb(seededRandom(dateSeed(date)));
  return {
    id: 99,
    mode: 'daily',
    title: `Daily Forge · ${dateLabel(date)}`,
    start: climb.start,
    target: climb.target,
    par: climb.par,
    ghost: climb.ghost,
    teach: 'Today’s seeded climb — the same for every wordwright. All tools unlocked.',
    blurb: 'A fresh climb every day.',
  };
}

export function endlessClimb(random = Math.random) {
  const climb = dealClimb(random);
  return {
    id: 98,
    mode: 'endless',
    title: 'Endless Forge',
    start: climb.start,
    target: climb.target,
    par: climb.par,
    ghost: climb.ghost,
    teach: 'An endless climb, dealt fresh from the wordbook. All tools unlocked.',
    blurb: 'Climb until the forge cools.',
  };
}
