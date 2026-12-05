// ladder.js — the rules of the climb: what a rung may do, what it costs,
// and how the forge finds the cheapest way up. Pure logic, no DOM, so the
// same code that judges a player's rung also powers the Hint button.

import { inWordbook, WORDBOOK } from './lexicon.js';

export const MOVE_COSTS = { change: 1, swap: 2, insert: 2, delete: 2 };
export const MOVE_LABELS = {
  change: 'Change one letter',
  swap: 'Swap two neighbours',
  insert: 'Insert a letter',
  delete: 'Delete a letter',
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Which smithing moves a level has unlocked so far. Change is always
// available; Swap joins at level 3, Insert/Delete at level 5.
export function unlocksForLevel(levelNumber) {
  return {
    change: true,
    swap: levelNumber >= 3,
    insert: levelNumber >= 5,
    delete: levelNumber >= 5,
  };
}

// Classify the move from one word to another, ignoring unlocks and the
// wordbook. Returns { kind, cost, changed } or null when no single
// smithing move explains the step. `changed` lists the tile positions
// that differ, for the flip animation.
export function classifyMove(from, to) {
  if (from === to) return null;
  if (from.length === to.length) {
    const diff = [];
    for (let i = 0; i < from.length; i++) {
      if (from[i] !== to[i]) diff.push(i);
    }
    if (diff.length === 1) {
      return { kind: 'change', cost: MOVE_COSTS.change, changed: diff };
    }
    if (diff.length === 2 && diff[1] === diff[0] + 1
      && from[diff[0]] === to[diff[1]] && from[diff[1]] === to[diff[0]]) {
      return { kind: 'swap', cost: MOVE_COSTS.swap, changed: diff };
    }
    return null;
  }
  if (to.length === from.length + 1) {
    const at = insertionPoint(from, to);
    if (at >= 0) return { kind: 'insert', cost: MOVE_COSTS.insert, changed: [at] };
    return null;
  }
  if (to.length === from.length - 1) {
    const at = insertionPoint(to, from);
    if (at >= 0) return { kind: 'delete', cost: MOVE_COSTS.delete, changed: [at] };
    return null;
  }
  return null;
}

// If `longer` is `shorter` with one extra letter, return where it sits.
function insertionPoint(shorter, longer) {
  let i = 0;
  while (i < shorter.length && shorter[i] === longer[i]) i++;
  for (let j = i; j < shorter.length; j++) {
    if (shorter[j] !== longer[j + 1]) return -1;
  }
  return i;
}

// Judge a candidate rung: is it a word, is the move legal here, and if
// not, why not — in plain words the player can act on.
export function validateRung(from, to, unlocks) {
  const word = String(to || '').toUpperCase().trim();
  if (!word) return { ok: false, reason: 'Type the next rung first.' };
  if (!/^[A-Z]+$/.test(word)) {
    return { ok: false, reason: 'Letters only — no spaces or symbols.' };
  }
  if (word === from) {
    return { ok: false, reason: `That is still ${from}. A rung must move.` };
  }
  if (word.length < 3 || word.length > 6) {
    return { ok: false, reason: 'Rungs are words of 3 to 6 letters.' };
  }
  if (!inWordbook(word)) {
    return { ok: false, reason: `${word} is not in the wordbook. Try another word.` };
  }
  const move = classifyMove(from, word);
  if (!move) {
    if (word.length === from.length) {
      const diff = [...from].filter((c, i) => c !== word[i]).length;
      return {
        ok: false,
        reason: `That changes ${diff} letters at once. A rung changes one letter`
          + (unlocks.swap ? ', or swaps two neighbours.' : '.'),
      };
    }
    return {
      ok: false,
      reason: 'That is more than one move away. Change one letter at a time'
        + (unlocks.insert ? ', or insert or delete a single letter.' : '.'),
    };
  }
  if (!unlocks[move.kind]) {
    const when = move.kind === 'swap' ? 'level 3' : 'level 5';
    return {
      ok: false,
      reason: `${MOVE_LABELS[move.kind]} is a smithing move — it unlocks at ${when}.`,
    };
  }
  return { ok: true, word, move };
}

// Every legal next rung from a word under these unlocks, with its move.
export function neighboursOf(word, unlocks) {
  const found = new Map();
  const offer = (candidate) => {
    if (candidate === word || found.has(candidate)) return;
    if (!inWordbook(candidate)) return;
    const move = classifyMove(word, candidate);
    if (move && unlocks[move.kind]) found.set(candidate, move);
  };
  for (let i = 0; i < word.length; i++) {
    for (const letter of LETTERS) {
      if (letter !== word[i]) offer(word.slice(0, i) + letter + word.slice(i + 1));
    }
  }
  if (unlocks.swap) {
    for (let i = 0; i + 1 < word.length; i++) {
      offer(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
    }
  }
  if (unlocks.insert && word.length < 6) {
    for (let i = 0; i <= word.length; i++) {
      for (const letter of LETTERS) offer(word.slice(0, i) + letter + word.slice(i));
    }
  }
  if (unlocks.delete && word.length > 3) {
    for (let i = 0; i < word.length; i++) offer(word.slice(0, i) + word.slice(i + 1));
  }
  return found;
}

// Dijkstra over the wordbook: the cheapest climb from `from` to `to`.
// Returns { cost, path } where path includes both ends, or null.
export function shortestPath(from, to, unlocks) {
  if (from === to) return { cost: 0, path: [from] };
  const dist = new Map([[from, 0]]);
  const prev = new Map();
  const settled = new Set();
  const queue = [[0, from]];
  while (queue.length > 0) {
    queue.sort((a, b) => a[0] - b[0]);
    const [cost, word] = queue.shift();
    if (settled.has(word)) continue;
    settled.add(word);
    if (word === to) break;
    for (const [next, move] of neighboursOf(word, unlocks)) {
      const nextCost = cost + move.cost;
      if (nextCost < (dist.get(next) ?? Infinity)) {
        dist.set(next, nextCost);
        prev.set(next, word);
        queue.push([nextCost, next]);
      }
    }
  }
  if (!dist.has(to)) return null;
  const path = [to];
  let cursor = to;
  while (cursor !== from) {
    cursor = prev.get(cursor);
    path.unshift(cursor);
  }
  return { cost: dist.get(to), path };
}

// How many letters already sit where the target wants them ("home").
export function homeCount(word, target) {
  const n = Math.min(word.length, target.length);
  let home = 0;
  for (let i = 0; i < n; i++) if (word[i] === target[i]) home++;
  return home;
}

// Score a finished climb. Par is the cheapest possible cost; every point
// over par, every hint and every undo trims the forge's mark, while a
// hot forge (rungs that kept bringing letters home) adds its bonus.
export function scoreLevel({ cost, par, hints, undos, heatBonus = 0 }) {
  const over = Math.max(0, cost - par);
  const score = Math.max(100, 1000 - over * 80 - hints * 100 - undos * 25 + heatBonus);
  const stars = cost <= par ? 3 : cost <= par + 2 ? 2 : 1;
  return { score, stars, over, heatBonus };
}

export function wordbookWords() {
  return [...WORDBOOK];
}
