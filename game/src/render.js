// render.js — draws the forge: the ladder of rungs, the letter tiles,
// the heads-up display and the overlays. It only reads state and builds
// DOM; every decision lives in main.js and ladder.js.

import { MOVE_LABELS, homeCount } from './ladder.js';
import { LEVELS, MAX_STARS } from './levels.js';

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function starRow(stars, total = 3) {
  const row = el('span', 'stars');
  for (let i = 0; i < total; i++) {
    row.append(el('span', i < stars ? 'star lit' : 'star', '★'));
  }
  return row;
}

// One word as letter tiles. Letters that match the target in the same
// place are "home" and glow gold; `changed` tiles get the flip class.
export function wordTiles(word, target, changed = [], extraClass = '') {
  const row = el('div', `tiles ${extraClass}`.trim());
  [...word].forEach((letter, i) => {
    const tile = el('span', 'tile', letter);
    if (target && target[i] === letter) tile.classList.add('home');
    if (changed.includes(i)) tile.classList.add('flipped');
    row.append(tile);
  });
  return row;
}

// The ladder itself: target ghost at the top, then every rung climbed,
// newest nearest the player, start word at the foot.
export function renderLadder(container, state) {
  container.replaceChildren();
  const { level, rungs } = state;
  const ghost = el('div', 'rung ghost');
  ghost.append(el('span', 'rung-tag', 'TARGET'));
  ghost.append(wordTiles(level.target, level.target, [], 'ghost-tiles'));
  ghost.append(el('span', 'rung-note', `${level.target} · par ${level.par}`));
  container.append(ghost);

  const climbed = [...rungs].reverse();
  climbed.forEach((rung, index) => {
    const row = el('div', 'rung' + (index === 0 && rungs.length > 1 ? ' latest' : ''));
    const moveTag = rung.move ? MOVE_LABELS[rung.move.kind] : 'Start word';
    row.append(el('span', 'rung-tag', index === climbed.length - 1 ? 'START' : `RUNG ${(rungs.length - 1) - index}`));
    row.append(wordTiles(rung.word, level.target, rung.move ? rung.move.changed : []));
    const cost = rung.move ? `cost ${rung.move.cost}` : 'the foot of the ladder';
    row.append(el('span', 'rung-note', `${moveTag} · ${cost}`));
    container.append(row);
  });
}

// The campaign rail: nine climbs with their stars, locked ones dimmed.
export function renderLevelRail(container, state, onPick) {
  container.replaceChildren();
  container.append(el('h2', 'rail-title', 'The Nine Climbs'));
  for (const level of LEVELS) {
    const done = state.progress[level.id];
    const locked = level.id > state.unlocked;
    const btn = el('button', 'level-btn' + (level.id === state.level.id ? ' current' : '') + (locked ? ' locked' : ''));
    btn.type = 'button';
    btn.disabled = locked;
    const head = el('span', 'level-head');
    head.append(el('span', 'level-num', String(level.id)));
    head.append(el('span', 'level-name', level.title));
    btn.append(head);
    btn.append(el('span', 'level-route', `${level.start} → ${level.target} · par ${level.par}`));
    if (done) {
      const meta = el('span', 'level-meta');
      meta.append(starRow(done.stars));
      meta.append(el('span', 'level-score', `${done.score} pts`));
      btn.append(meta);
    } else {
      btn.append(el('span', 'level-meta dim', locked ? 'Locked — finish the climb before' : level.blurb));
    }
    btn.addEventListener('click', () => onPick(level.id));
    container.append(btn);
  }
  const totals = campaignTotals(state);
  const foot = el('div', 'rail-foot');
  foot.append(el('span', '', `Campaign score ${totals.score}`));
  foot.append(el('span', '', `Stars ${totals.stars} / ${MAX_STARS}`));
  container.append(foot);
}

export function campaignTotals(state) {
  let score = 0;
  let stars = 0;
  for (const level of LEVELS) {
    const done = state.progress[level.id];
    if (done) {
      score += done.score;
      stars += done.stars;
    }
  }
  return { score, stars };
}

// The strip above the tiles: cost against par, letters home, rungs used.
export function renderHud(container, state) {
  container.replaceChildren();
  const { level, cost, rungs, hints } = state;
  const current = rungs[rungs.length - 1].word;
  const home = homeCount(current, level.target);
  const items = [
    ['Cost so far', `${cost} / par ${level.par}`],
    ['Letters home', `${home} of ${level.target.length}`],
    ['Rungs', String(rungs.length - 1)],
    ['Hints used', String(hints)],
  ];
  for (const [label, value] of items) {
    const cell = el('div', 'hud-cell');
    cell.append(el('span', 'hud-label', label));
    cell.append(el('span', 'hud-value', value));
    container.append(cell);
  }
  const moves = el('div', 'hud-moves');
  moves.append(el('span', 'hud-label', 'Moves unlocked'));
  const list = el('span', 'move-chips');
  list.append(el('span', 'chip on', 'Change · 1'));
  list.append(el('span', 'chip' + (level.id >= 3 ? ' on' : ''), level.id >= 3 ? 'Swap · 2' : 'Swap · level 3'));
  list.append(el('span', 'chip' + (level.id >= 5 ? ' on' : ''), level.id >= 5 ? 'Insert/Delete · 2' : 'Insert/Delete · level 5'));
  moves.append(list);
  container.append(moves);
}

export function renderHowto(container) {
  container.replaceChildren();
  container.append(el('h2', '', 'How to play RUNGWRIGHT'));
  container.append(el('p', 'howto-lede',
    'You are a wordwright. Each climb starts on one word and must end on another. '
    + 'You climb by forging rungs: every rung is a real word that differs from the last '
    + 'by a single smithing move. Reach the target word in as little total cost as you can.'));
  const rules = el('div', 'howto-rules');
  const rule = (title, body) => {
    const box = el('div', 'howto-rule');
    box.append(el('h3', '', title));
    box.append(el('p', '', body));
    return box;
  };
  rules.append(rule('1 · Change one letter — cost 1',
    'CAT → COT. The everyday rung. Always available.'));
  rules.append(rule('2 · Swap two neighbours — cost 2 (level 3)',
    'ANGEL → ANGLE. The twist: swap adjacent letters to reach words no single change can.'));
  rules.append(rule('3 · Insert or delete a letter — cost 2 (level 5)',
    'ICE → RICE, or RICE → ICE. Words may grow and shrink between 3 and 6 letters.'));
  rules.append(rule('Gold letters are home',
    'A letter already matching the target in the same place glows gold. '
    + 'A good rung usually brings more letters home — but sometimes you must move one away first.'));
  rules.append(rule('Par, stars and score',
    'Par is the cheapest possible climb. Finish at par for 3 stars; par + 2 still earns 2. '
    + 'Score starts at 1000 and drops 80 per point over par, 100 per hint and 25 per undo.'));
  rules.append(rule('The Hint forge',
    'Stuck? Hint searches the whole wordbook for the cheapest next rung and shows it. '
    + 'It costs 100 points, so forge your own way when you can.'));
  container.append(rules);
  const controls = el('div', 'howto-controls');
  controls.append(el('h3', '', 'Controls'));
  const list = el('ul', '');
  for (const line of [
    'Type the next word and press Enter (or click Forge rung).',
    'Click letters on the letter pad to build a rung with the mouse.',
    'Backspace edits; Ctrl+Z or Undo steps back one rung.',
    'The preview line under the tiles judges your rung before you forge it.',
  ]) list.append(el('li', '', line));
  controls.append(list);
  container.append(controls);
  container.append(el('p', 'howto-foot',
    'Nine climbs, from CAT → DOG to the final test: WORD → GAME. '
    + 'Every rung must be a word in the wordbook — 905 common words.'));
}

export function renderLevelComplete(container, state, result) {
  container.replaceChildren();
  const { level, rungs } = state;
  container.append(el('p', 'complete-kicker', `Climb ${level.id} of ${LEVELS.length} complete`));
  container.append(el('h2', '', `${level.start} → ${level.target}`));
  const stars = el('div', 'complete-stars');
  stars.append(starRow(result.stars));
  container.append(stars);
  const stats = el('div', 'complete-stats');
  const stat = (label, value) => {
    const cell = el('div', 'hud-cell');
    cell.append(el('span', 'hud-label', label));
    cell.append(el('span', 'hud-value', value));
    return cell;
  };
  stats.append(stat('Your cost', `${state.cost} (par ${level.par})`));
  stats.append(stat('Score', String(result.score)));
  stats.append(stat('Rungs', String(rungs.length - 1)));
  stats.append(stat('Hints', String(state.hints)));
  container.append(stats);
  container.append(el('p', 'complete-path', rungs.map((r) => r.word).join(' → ')));
  container.append(el('p', 'complete-note',
    result.stars === 3
      ? 'A perfect forge — the cheapest climb there is.'
      : result.stars === 2
        ? 'A fine climb. Par is within reach on a replay.'
        : 'You reached the top. Replay the climb to chase par.'));
}

export function renderCampaignComplete(container, state) {
  container.replaceChildren();
  const totals = campaignTotals(state);
  container.append(el('p', 'complete-kicker', 'Campaign complete'));
  container.append(el('h2', '', 'Master Wordwright'));
  const stars = el('div', 'complete-stars');
  stars.append(starRow(Math.min(3, Math.round(totals.stars / LEVELS.length))));
  container.append(stars);
  container.append(el('p', 'complete-note',
    `You forged all nine climbs, from CAT → DOG to WORD → GAME. `
    + `Total score ${totals.score}, with ${totals.stars} of ${MAX_STARS} stars. `
    + 'Replay any climb from the rail to chase the stars you missed.'));
}
