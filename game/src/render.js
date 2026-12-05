// render.js — draws the forge: the ladder of rungs, the letter tiles,
// the tool bar, the heat and distance meters, the campaign rail and
// the overlays. It only reads state and builds DOM; every decision
// lives in main.js, ladder.js, forge-tools.js and feedback.js.

import { MOVE_LABELS, homeCount } from './ladder.js';
import { LEVELS, MAX_STARS, CAMPAIGN_TITLE } from './levels.js';
import { TOOLS, toolUnlocked } from './forge-tools.js';
import { paceAgainstPar, paceLabel, gradeBlurb, campaignTitle } from './feedback.js';
import { wordbookSize } from './lexicon.js';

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

// The campaign rail: twelve climbs with their stars, locked ones
// dimmed, then the Daily and Endless forge modes and the totals.
export function renderLevelRail(container, state, handlers) {
  container.replaceChildren();
  container.append(el('h2', 'rail-title', CAMPAIGN_TITLE));
  for (const level of LEVELS) {
    const done = state.progress[level.id];
    const locked = level.id > state.unlocked;
    const current = state.mode === 'campaign' && level.id === state.level.id;
    const btn = el('button', 'level-btn' + (current ? ' current' : '') + (locked ? ' locked' : ''));
    btn.type = 'button';
    btn.disabled = locked;
    const head = el('span', 'level-head');
    head.append(el('span', 'level-num', String(level.id)));
    head.append(el('span', 'level-name', level.title));
    if (done) head.append(starRow(done.stars));
    btn.append(head);
    btn.append(el('span', 'level-route',
      `${level.start} → ${level.target} · par ${level.par}`
      + (done ? ` · ${done.score} pts` : locked ? ' · locked' : '')));
    btn.addEventListener('click', () => handlers.onPickLevel(level.id));
    container.append(btn);
  }

  const modes = el('div', 'rail-modes');
  modes.append(el('h3', 'rail-modes-title', 'Forge modes'));
  const dailyBtn = el('button', 'mode-btn' + (state.mode === 'daily' ? ' current' : ''), '☀ Daily Forge');
  dailyBtn.type = 'button';
  dailyBtn.append(el('span', 'mode-sub', state.dailyDone ? 'Forged today ✓' : 'Today’s seeded climb'));
  dailyBtn.addEventListener('click', () => handlers.onDaily());
  modes.append(dailyBtn);
  const endlessBtn = el('button', 'mode-btn' + (state.mode === 'endless' ? ' current' : ''), '∞ Endless Forge');
  endlessBtn.type = 'button';
  endlessBtn.append(el('span', 'mode-sub',
    state.endlessStreak > 0 ? `Streak ${state.endlessStreak} · best ${state.endlessBest}` : 'Fresh climbs, dealt forever'));
  endlessBtn.addEventListener('click', () => handlers.onEndless());
  modes.append(endlessBtn);
  container.append(modes);

  const totals = campaignTotals(state);
  const foot = el('div', 'rail-foot');
  foot.append(el('span', '', `Score ${totals.score}`));
  foot.append(el('span', '', `Stars ${totals.stars} / ${MAX_STARS}`));
  container.append(foot);
  const bar = el('div', 'rail-progress');
  const fill = el('div', 'rail-progress-fill');
  fill.style.width = `${Math.round((totals.stars / MAX_STARS) * 100)}%`;
  bar.append(fill);
  container.append(bar);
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

// The strip above the tiles: cost against par, letters home, rungs
// used, hints spent, and the live score the climb is pacing toward.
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
}

// The two live meters under the HUD: forge heat (the combo that pays
// score) and distance-to-target (the cheapest finish from here).
export function renderMeters(container, state, unlocks) {
  container.replaceChildren();
  const { level, rungs, heat, cost } = state;
  const current = rungs[rungs.length - 1].word;

  const heatBox = el('div', 'meter heat-meter');
  heatBox.append(el('span', 'meter-label', 'Forge heat'));
  const pips = el('span', 'heat-pips');
  for (let i = 0; i < 5; i++) {
    pips.append(el('span', 'heat-pip' + (i < heat ? ' lit' : ''), '◆'));
  }
  heatBox.append(pips);
  heatBox.append(el('span', 'meter-note',
    heat >= 3 ? `Blazing · +${heat * 25} pts a rung` : heat > 0 ? `Warm · +${heat * 25} pts a rung` : 'Bring a letter home to stoke it'));
  container.append(heatBox);

  const pace = paceAgainstPar({ word: current, target: level.target, unlocks, costSoFar: cost, par: level.par });
  const distBox = el('div', 'meter dist-meter');
  distBox.append(el('span', 'meter-label', 'Cheapest finish'));
  if (pace.finish) {
    distBox.append(el('span', 'meter-value', `${pace.finish.cost} cost from ${current}`));
    const bar = el('div', 'dist-bar');
    const total = Math.max(level.par, pace.projected, 1);
    const doneFill = el('div', 'dist-fill done');
    doneFill.style.width = `${Math.round((cost / total) * 100)}%`;
    const leftFill = el('div', 'dist-fill left');
    leftFill.style.width = `${Math.round((pace.finish.cost / total) * 100)}%`;
    bar.append(doneFill, leftFill);
    distBox.append(bar);
    distBox.append(el('span', 'meter-note', paceLabel(pace)));
  } else {
    distBox.append(el('span', 'meter-value', 'No way up from here'));
    distBox.append(el('span', 'meter-note', 'Undo a rung and take another line.'));
  }
  container.append(distBox);
}

// The smithing tool bar: Change, Swap, Stretch, Trim — locked tools
// say when they unlock. The picked tool glows.
export function renderToolBar(container, state, onPickTool) {
  container.replaceChildren();
  container.append(el('span', 'tool-label', 'Smithing tools'));
  for (const tool of TOOLS) {
    const unlocked = toolUnlocked(tool, state.level.id);
    const btn = el('button', 'tool-btn' + (state.tool === tool.id ? ' picked' : '') + (unlocked ? '' : ' locked'));
    btn.type = 'button';
    btn.disabled = !unlocked;
    btn.title = tool.blurb;
    btn.append(el('span', 'tool-glyph', tool.glyph));
    btn.append(el('span', 'tool-name', tool.label));
    btn.append(el('span', 'tool-cost', unlocked ? `cost ${tool.cost}` : `level ${tool.unlockLevel}`));
    btn.addEventListener('click', () => onPickTool(tool.id));
    container.append(btn);
  }
}

// The workbench tiles: the current word (or the candidate being
// forged) as tappable tiles, with + gaps shown in Stretch mode and
// the picked tile pulsing. Tapping is the mouse-first way to play.
export function renderWorkbench(container, state, handlers) {
  container.replaceChildren();
  const current = state.rungs[state.rungs.length - 1].word;
  const showing = state.candidate || current;
  const row = el('div', 'tiles workbench' + (state.candidate ? '' : ' dimmed'));
  const stretch = state.tool === 'insert' && !state.candidate;
  const gapBtn = (gap) => {
    const btn = el('button', 'gap-btn' + (state.selection.gap === gap ? ' picked' : ''), '+');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Insert a letter at position ${gap + 1}`);
    btn.addEventListener('click', () => handlers.onGap(gap));
    return btn;
  };
  if (stretch) row.append(gapBtn(0));
  [...showing].forEach((letter, i) => {
    const tile = el('button', 'tile work-tile', letter);
    tile.type = 'button';
    if (state.level.target[i] === letter) tile.classList.add('home');
    if (state.selection.index === i) tile.classList.add('picked');
    tile.setAttribute('aria-label', `Tile ${i + 1}: ${letter}`);
    tile.addEventListener('click', () => handlers.onTile(i));
    row.append(tile);
    if (stretch) row.append(gapBtn(i + 1));
  });
  container.append(row);
}

// "Did you mean" chips under the preview: legal rungs close to a
// mistyped word, one tap to forge the suggestion instead.
export function renderSuggestions(container, suggestions, legalCount, onPick) {
  container.replaceChildren();
  if (suggestions.length > 0) {
    container.append(el('span', 'suggest-label', 'Did you mean'));
    for (const s of suggestions) {
      const chip = el('button', 'suggest-chip', s.word);
      chip.type = 'button';
      chip.title = `${MOVE_LABELS[s.move.kind]}, cost ${s.move.cost}`;
      chip.addEventListener('click', () => onPick(s.word));
      container.append(chip);
    }
  } else if (legalCount !== null && legalCount !== undefined) {
    container.append(el('span', 'suggest-count', `${legalCount} legal rungs leave this word · Hint reveals the cheapest`));
  }
}

// The coach banner: a guided nudge with a dismiss button.
export function renderCoach(container, banner, onDismiss) {
  container.replaceChildren();
  if (!banner) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  const text = el('p', 'coach-text');
  text.append(el('strong', 'coach-title', `${banner.title} — `));
  text.append(document.createTextNode(banner.text));
  container.append(text);
  const close = el('button', 'coach-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss the coach');
  close.addEventListener('click', onDismiss);
  container.append(close);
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
  rules.append(rule('3 · Stretch or trim — cost 2 (level 5)',
    'ICE → DICE, or DICE → ICE. Words may grow and shrink between 3 and 6 letters.'));
  rules.append(rule('Forge with the tools',
    'Tap a tile, pick a tool, tap a letter — the workbench builds your rung. Or type the whole word. The preview judges it before you commit.'));
  rules.append(rule('Gold letters are home',
    'A letter already matching the target in the same place glows gold. '
    + 'A good rung usually brings more letters home — but sometimes you must move one away first.'));
  rules.append(rule('Heat, par and the cheapest finish',
    'Rungs that bring letters home stoke the forge heat, worth +25 pts each. '
    + 'The meter always shows the cheapest finish from where you stand, so you can pace against par.'));
  container.append(rules);
  const controls = el('div', 'howto-controls');
  controls.append(el('h3', '', 'Controls'));
  const list = el('ul', '');
  for (const line of [
    'Tap tiles and tools with the mouse, or type the next word and press Enter.',
    'Click letters on the letter pad to build a rung letter by letter.',
    'Backspace edits; Ctrl+Z or Undo steps back one rung.',
    'A mistyped rung offers “Did you mean” chips — one tap forges the suggestion.',
    'Hint (−100 pts) searches the whole wordbook for the cheapest next rung.',
  ]) list.append(el('li', '', line));
  controls.append(list);
  container.append(controls);
  container.append(el('p', 'howto-foot',
    `Twelve climbs, from CAT → DOG to the final test: WORD → GAME — then a Daily Forge and an Endless Forge. `
    + `Every rung must be a word in the wordbook — ${wordbookSize()} common words.`));
}

export function renderLevelComplete(container, state, result) {
  container.replaceChildren();
  const { level, rungs } = state;
  container.append(el('p', 'complete-kicker',
    state.mode === 'campaign' ? `Climb ${level.id} of ${LEVELS.length} complete` : `${level.title} complete`));
  container.append(el('h2', '', `${level.start} → ${level.target}`));
  const stars = el('div', 'complete-stars');
  stars.append(starRow(result.stars));
  stars.append(el('span', 'grade-badge', `Grade ${result.grade}`));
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
  stats.append(stat('Peak heat', `${state.peakHeat} ◆`));
  stats.append(stat('Hints', String(state.hints)));
  container.append(stats);
  container.append(el('p', 'path-label', 'Your climb'));
  container.append(el('p', 'complete-path', rungs.map((r) => r.word).join(' → ')));
  if (result.ghost && result.ghost.path.join('>') !== rungs.map((r) => r.word).join('>')) {
    container.append(el('p', 'path-label', `Cheapest climb (cost ${result.ghost.cost})`));
    container.append(el('p', 'complete-path ghost-path', result.ghost.path.join(' → ')));
  }
  container.append(el('p', 'complete-note', gradeBlurb(result.grade)));
}

export function renderCampaignComplete(container, state) {
  container.replaceChildren();
  const totals = campaignTotals(state);
  container.append(el('p', 'complete-kicker', 'Campaign complete'));
  container.append(el('h2', '', campaignTitle(totals.stars, MAX_STARS)));
  const stars = el('div', 'complete-stars');
  stars.append(starRow(Math.min(3, Math.round(totals.stars / LEVELS.length))));
  stars.append(el('span', 'grade-badge', `${totals.stars} / ${MAX_STARS} stars`));
  container.append(stars);
  const stats = el('div', 'complete-stats');
  const stat = (label, value) => {
    const cell = el('div', 'hud-cell');
    cell.append(el('span', 'hud-label', label));
    cell.append(el('span', 'hud-value', value));
    return cell;
  };
  stats.append(stat('Total score', String(totals.score)));
  stats.append(stat('Stars', `${totals.stars} / ${MAX_STARS}`));
  stats.append(stat('Climbs', `${LEVELS.length} forged`));
  container.append(stats);
  container.append(el('p', 'path-label', 'The final climb'));
  container.append(el('p', 'complete-path', state.rungs.map((r) => r.word).join(' → ')));
  const grid = el('div', 'campaign-grid');
  for (const level of LEVELS) {
    const done = state.progress[level.id];
    const cell = el('div', 'campaign-cell');
    cell.append(el('span', 'campaign-route', `${level.start} → ${level.target}`));
    cell.append(starRow(done ? done.stars : 0));
    grid.append(cell);
  }
  container.append(grid);
  container.append(el('p', 'complete-note',
    `You forged all twelve climbs, from CAT → DOG to WORD → GAME. `
    + 'Replay any climb from the rail to chase the stars you missed, '
    + 'or keep the forge hot in the Daily and Endless Forges.'));
}
