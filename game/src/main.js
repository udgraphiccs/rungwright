// main.js — RUNGWRIGHT game flow: state, tool forging, heat, hints,
// undo, level completion, the campaign and the Daily/Endless modes.
// Rendering lives in render.js, rules in ladder.js, tools in
// forge-tools.js, live feedback in feedback.js, words in lexicon.js,
// climbs in levels.js and endless.js, guidance in coach.js.

import { classifyMove, validateRung, shortestPath, scoreLevel, unlocksForLevel, homeCount, MOVE_LABELS } from './ladder.js';
import { LEVELS, levelById } from './levels.js';
import {
  renderLadder, renderLevelRail, renderHud, renderMeters, renderToolBar,
  renderWorkbench, renderSuggestions, renderCoach, renderHowto,
  renderLevelComplete, renderCampaignComplete,
} from './render.js';
import { buildLetterPad, bindKeyboard, bindButton } from './input.js';
import { applyTool, toolPrompt } from './forge-tools.js';
import { cheapestFinish, legalRungCount, nearMissSuggestions, heatAfterRung, heatBonusFor, gradeForClimb } from './feedback.js';
import { coachBanner } from './coach.js';
import { dailyClimb, endlessClimb } from './endless.js';
import { soundRung, soundSwap, soundInvalid, soundHint, soundWin, soundClick, toggleMute, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'rungwright-progress-v2';

const state = {
  mode: 'campaign',
  level: LEVELS[0],
  rungs: [],
  cost: 0,
  hints: 0,
  undos: 0,
  heat: 0,
  peakHeat: 0,
  heatBonus: 0,
  candidate: '',
  tool: 'change',
  selection: { index: null, gap: null },
  message: '',
  messageKind: 'info',
  progress: {},
  unlocked: 1,
  overlay: null,
  lastResult: null,
  shake: false,
  coachOff: false,
  dailyDone: false,
  endlessStreak: 0,
  endlessBest: 0,
  sparks: 0,
};

function currentWord() {
  return state.rungs[state.rungs.length - 1].word;
}

function unlocks() {
  return unlocksForLevel(state.level.id);
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      progress: state.progress,
      unlocked: state.unlocked,
      dailyDone: state.dailyDone,
      dailyDate: state.dailyDate || null,
      endlessStreak: state.endlessStreak,
      endlessBest: state.endlessBest,
    }));
  } catch { /* storage unavailable: the campaign still plays */ }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && typeof data === 'object') {
      state.progress = data.progress || {};
      state.unlocked = Math.max(1, Math.min(LEVELS.length, data.unlocked || 1));
      state.dailyDate = data.dailyDate || null;
      state.dailyDone = Boolean(data.dailyDone) && state.dailyDate === new Date().toDateString();
      state.endlessStreak = data.endlessStreak || 0;
      state.endlessBest = data.endlessBest || 0;
    }
  } catch { /* fresh campaign */ }
}

function resetClimb(level) {
  state.level = level;
  state.rungs = [{ word: level.start, move: null }];
  state.cost = 0;
  state.hints = 0;
  state.undos = 0;
  state.heat = 0;
  state.peakHeat = 0;
  state.heatBonus = 0;
  state.candidate = '';
  state.tool = 'change';
  state.selection = { index: null, gap: null };
  state.overlay = null;
  state.lastResult = null;
  state.message = level.teach;
  state.messageKind = 'teach';
  $('rungInput').value = '';
}

function startLevel(id) {
  state.mode = 'campaign';
  resetClimb(levelById(id));
  renderAll();
  $('rungInput').focus();
}

function startDaily() {
  state.mode = 'daily';
  resetClimb(dailyClimb());
  renderAll();
  $('rungInput').focus();
}

function startEndless() {
  state.mode = 'endless';
  resetClimb(endlessClimb());
  renderAll();
  $('rungInput').focus();
}

function setMessage(text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

function previewText() {
  const word = state.candidate;
  if (!word) {
    return { text: toolPrompt(state.tool, state.selection, currentWord()), kind: 'dim' };
  }
  const verdict = validateRung(currentWord(), word, unlocks());
  if (!verdict.ok) return { text: verdict.reason, kind: 'bad' };
  const home = homeCount(word, state.level.target);
  const wins = word === state.level.target ? ' · That reaches the target!' : '';
  const finish = cheapestFinish(word, state.level.target, unlocks());
  const tail = finish && word !== state.level.target
    ? ` Cheapest finish from ${word}: ${finish.cost}.`
    : '';
  return {
    text: `${word} — ${MOVE_LABELS[verdict.move.kind]}, cost ${verdict.move.cost}. `
      + `${home} of ${state.level.target.length} letters home.${wins}${tail}`,
    kind: 'good',
  };
}

function spawnSparks(count) {
  const host = $('candidateTiles');
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    spark.style.left = `${20 + Math.random() * 60}%`;
    spark.style.animationDelay = `${Math.random() * 0.15}s`;
    host.append(spark);
    setTimeout(() => spark.remove(), 900);
  }
}

function submitRung() {
  if (state.overlay) return;
  const verdict = validateRung(currentWord(), state.candidate, unlocks());
  if (!verdict.ok) {
    setMessage(verdict.reason, 'bad');
    state.shake = true;
    soundInvalid();
    renderAll();
    state.shake = false;
    return;
  }
  const before = homeCount(currentWord(), state.level.target);
  state.rungs.push({ word: verdict.word, move: verdict.move });
  state.cost += verdict.move.cost;
  state.candidate = '';
  state.selection = { index: null, gap: null };
  $('rungInput').value = '';
  const after = homeCount(verdict.word, state.level.target);
  state.heat = heatAfterRung(state.heat, before, after);
  state.peakHeat = Math.max(state.peakHeat, state.heat);
  const bonus = heatBonusFor(state.heat);
  state.heatBonus += bonus;
  if (verdict.move.kind === 'swap') soundSwap(); else soundRung(after - before);
  spawnSparks(4 + state.heat * 2);
  if (verdict.word === state.level.target) {
    finishLevel();
    return;
  }
  const gained = after - before;
  setMessage(
    `${verdict.word} — ${MOVE_LABELS[verdict.move.kind]}, cost ${verdict.move.cost}. `
    + (gained > 0
      ? `${gained} more letter${gained === 1 ? '' : 's'} home. Forge heat ${state.heat} ◆ (+${bonus} pts).`
      : gained < 0
        ? 'A letter left home — sometimes the way up goes sideways. The forge cools a little.'
        : 'Same letters home. Keep climbing.'),
    'good',
  );
  renderAll();
}

function finishLevel() {
  const ghost = cheapestFinish(state.level.start, state.level.target, unlocks());
  const scored = scoreLevel({
    cost: state.cost, par: state.level.par, hints: state.hints, undos: state.undos, heatBonus: state.heatBonus,
  });
  const grade = gradeForClimb({ cost: state.cost, par: state.level.par, hints: state.hints, peakHeat: state.peakHeat });
  state.lastResult = { ...scored, grade, ghost };
  if (state.mode === 'campaign') {
    const previous = state.progress[state.level.id];
    if (!previous || scored.score > previous.score) {
      state.progress[state.level.id] = { score: scored.score, stars: scored.stars, cost: state.cost };
    }
    state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.level.id + 1));
    state.overlay = state.level.id === LEVELS.length ? 'campaign' : 'complete';
  } else if (state.mode === 'daily') {
    state.dailyDone = true;
    state.dailyDate = new Date().toDateString();
    state.overlay = 'complete';
  } else {
    state.endlessStreak += 1;
    state.endlessBest = Math.max(state.endlessBest, state.endlessStreak);
    state.overlay = 'complete';
  }
  saveProgress();
  soundWin();
  setMessage(`${state.level.target} reached — climb complete!`, 'good');
  renderAll();
}

function useHint() {
  if (state.overlay) return;
  const found = shortestPath(currentWord(), state.level.target, unlocks());
  if (!found || found.path.length < 2) {
    setMessage('The forge finds no way up from here. Undo a rung and try another line.', 'bad');
    soundInvalid();
    renderAll();
    return;
  }
  const next = found.path[1];
  const move = classifyMove(currentWord(), next);
  state.hints += 1;
  state.candidate = next;
  state.selection = { index: null, gap: null };
  $('rungInput').value = next;
  setMessage(
    `Hint forged: ${next} (${MOVE_LABELS[move.kind]}, cost ${move.cost}). `
    + `The cheapest way up from ${currentWord()} costs ${found.cost} in all. Press Enter to forge it.`,
    'hint',
  );
  soundHint();
  renderAll();
  $('rungInput').focus();
}

function undoRung() {
  if (state.overlay || state.rungs.length <= 1) return;
  const removed = state.rungs.pop();
  state.cost -= removed.move ? removed.move.cost : 0;
  state.undos += 1;
  state.heat = Math.max(0, state.heat - 1);
  state.candidate = '';
  state.selection = { index: null, gap: null };
  $('rungInput').value = '';
  setMessage(`Stepped back to ${currentWord()}. Undo costs 25 points at the summit.`, 'info');
  soundClick();
  renderAll();
}

// --- Tool forging: tap a tile or gap, tap a letter, forge the rung ---
function pickTool(toolId) {
  if (state.overlay) return;
  state.tool = toolId;
  state.selection = { index: null, gap: null };
  state.candidate = '';
  $('rungInput').value = '';
  soundClick();
  renderAll();
}

function tapTile(index) {
  if (state.overlay) return;
  const word = currentWord();
  if (state.tool === 'delete') {
    const candidate = applyTool(word, 'delete', { index }, null);
    if (candidate) setCandidate(candidate);
    return;
  }
  if (state.tool === 'swap') {
    const at = index + 1 < word.length ? index : index - 1;
    const candidate = applyTool(word, 'swap', { index: at }, null);
    state.selection = { index: at, gap: null };
    if (candidate) setCandidate(candidate);
    else renderAll();
    return;
  }
  if (state.tool === 'insert') {
    state.selection = { index: null, gap: index + 1 };
    renderAll();
    return;
  }
  state.selection = { index, gap: null };
  soundClick();
  renderAll();
}

function tapGap(gap) {
  if (state.overlay) return;
  state.selection = { index: null, gap };
  soundClick();
  renderAll();
}

function tapLetter(letter) {
  if (state.overlay) return;
  const word = currentWord();
  const needsSelection = (state.tool === 'change' && state.selection.index !== null)
    || (state.tool === 'insert' && state.selection.gap !== null);
  if (needsSelection) {
    const candidate = applyTool(word, state.tool, state.selection, letter);
    if (candidate) {
      setCandidate(candidate);
      return;
    }
  }
  const input = $('rungInput');
  input.value = (input.value + letter).slice(0, 6);
  state.candidate = input.value;
  soundClick();
  renderCandidateArea();
  input.focus();
}

function setCandidate(word) {
  state.candidate = word;
  $('rungInput').value = word;
  soundClick();
  renderCandidateArea();
  // Keep Enter meaning "forge": after a chip or tool tap builds the
  // rung, focus returns to the input so Enter forges it.
  $('rungInput').focus();
}

function renderCandidateArea() {
  renderWorkbench($('candidateTiles'), state, { onTile: tapTile, onGap: tapGap });
  const preview = previewText();
  const line = $('preview');
  line.textContent = preview.text;
  line.className = `preview ${preview.kind}`;
  const input = $('rungInput');
  input.classList.toggle('shake', state.shake);
  const verdict = state.candidate ? validateRung(currentWord(), state.candidate, unlocks()) : null;
  const suggestions = verdict && !verdict.ok
    ? nearMissSuggestions(state.candidate, currentWord(), state.level.target, unlocks())
    : [];
  renderSuggestions(
    $('suggestions'),
    suggestions,
    state.candidate ? null : legalRungCount(currentWord(), unlocks()),
    (word) => setCandidate(word),
  );
}

function renderOverlay() {
  const overlay = $('overlay');
  const body = $('overlayBody');
  const primary = $('overlayPrimary');
  const close = $('overlayClose');
  if (!state.overlay) {
    overlay.hidden = true;
    return;
  }
  overlay.hidden = false;
  if (state.overlay === 'howto') {
    renderHowto(body);
    primary.textContent = 'Start climbing';
    close.textContent = 'Close';
  } else if (state.overlay === 'complete') {
    renderLevelComplete(body, state, state.lastResult);
    if (state.mode === 'campaign') {
      primary.textContent = `Next climb: ${levelById(state.level.id + 1).title}`;
    } else if (state.mode === 'daily') {
      primary.textContent = 'Back to the campaign';
    } else {
      primary.textContent = `Next endless climb (streak ${state.endlessStreak})`;
    }
    close.textContent = 'Replay this climb';
  } else {
    renderCampaignComplete(body, state);
    primary.textContent = '∞ Endless Forge';
    close.textContent = 'Back to the forge';
  }
}

function renderAll() {
  $('levelKicker').textContent = state.mode === 'campaign'
    ? `Climb ${state.level.id} of ${LEVELS.length} · ${state.level.title}`
    : state.level.title;
  $('targetBanner').textContent = `${state.level.start} → ${state.level.target}`;
  $('levelTeach').textContent = state.level.teach;
  renderCoach($('coachBar'), coachBanner(state), () => { state.coachOff = true; renderAll(); });
  renderHud($('hud'), state);
  renderMeters($('meters'), state, unlocks());
  renderLadder($('ladder'), state);
  renderToolBar($('toolBar'), state, pickTool);
  renderLevelRail($('rail'), state, {
    onPickLevel: (id) => { soundClick(); startLevel(id); },
    onDaily: () => { soundClick(); startDaily(); },
    onEndless: () => { soundClick(); startEndless(); },
  });
  renderCandidateArea();
  const message = $('message');
  message.textContent = state.message;
  message.className = `message ${state.messageKind}`;
  $('undoBtn').disabled = state.rungs.length <= 1;
  $('muteBtn').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  renderOverlay();
}

function openHowto() {
  state.overlay = 'howto';
  soundClick();
  renderAll();
}

function closeOverlay() {
  if (state.overlay === 'complete') {
    if (state.mode === 'campaign') startLevel(state.level.id + 1);
    else if (state.mode === 'daily') startLevel(Math.min(state.unlocked, LEVELS.length));
    else startEndless();
    return;
  }
  if (state.overlay === 'campaign') {
    startEndless();
    return;
  }
  state.overlay = null;
  soundClick();
  renderAll();
  $('rungInput').focus();
}

function secondaryOverlay() {
  if (state.overlay === 'complete') {
    const level = state.level;
    const mode = state.mode;
    resetClimb(level);
    state.mode = mode;
    renderAll();
    $('rungInput').focus();
    return;
  }
  state.overlay = null;
  soundClick();
  renderAll();
}

// --- Screenshot staging (?shot=cover|howto|play|results) ---
// Each shot is a genuine game state reached through the game's own
// moves, so the screenshots show the real forge at work.
function stageRungs(words) {
  state.rungs = [{ word: words[0], move: null }];
  state.cost = 0;
  state.heat = 0;
  state.heatBonus = 0;
  for (let i = 1; i < words.length; i++) {
    const move = classifyMove(words[i - 1], words[i]);
    const before = homeCount(words[i - 1], state.level.target);
    const after = homeCount(words[i], state.level.target);
    state.rungs.push({ word: words[i], move });
    state.cost += move.cost;
    state.heat = heatAfterRung(state.heat, before, after);
    state.heatBonus += heatBonusFor(state.heat);
  }
  state.peakHeat = state.heat;
}

function stageShot(name) {
  state.progress = {
    1: { score: 1075, stars: 3, cost: 3 },
    2: { score: 1025, stars: 3, cost: 4 },
    3: { score: 1050, stars: 3, cost: 3 },
    4: { score: 900, stars: 2, cost: 5 },
    5: { score: 1000, stars: 3, cost: 4 },
    6: { score: 800, stars: 2, cost: 7 },
  };
  state.unlocked = 7;
  state.endlessStreak = 4;
  state.endlessBest = 9;
  if (name === 'cover') {
    state.level = levelById(7);
    stageRungs(['MOON', 'MOOR', 'BOOR', 'BOAR']);
    state.tool = 'change';
    state.selection = { index: 0, gap: null };
    state.candidate = 'SOAR';
    $('rungInput').value = 'SOAR';
    setMessage('BOAR — Change one letter, cost 1. Two letters are home; SOAR brings a third and stokes the heat.', 'good');
  } else if (name === 'howto') {
    state.level = levelById(1);
    stageRungs(['CAT']);
    state.overlay = 'howto';
    setMessage(state.level.teach, 'teach');
  } else if (name === 'play') {
    state.level = levelById(5);
    stageRungs(['ICE']);
    state.tool = 'insert';
    state.selection = { index: null, gap: 0 };
    state.candidate = '';
    $('rungInput').value = '';
    setMessage('Stretch tool: the + gap before the I is picked — tap D and ICE grows into DICE, on the way to FIRE.', 'teach');
  } else if (name === 'results') {
    state.progress = {
      1: { score: 1075, stars: 3, cost: 3 },
      2: { score: 1025, stars: 3, cost: 4 },
      3: { score: 1050, stars: 3, cost: 3 },
      4: { score: 950, stars: 3, cost: 3 },
      5: { score: 1000, stars: 3, cost: 4 },
      6: { score: 1025, stars: 3, cost: 5 },
      7: { score: 1025, stars: 3, cost: 5 },
      8: { score: 975, stars: 3, cost: 6 },
      9: { score: 1050, stars: 3, cost: 3 },
      10: { score: 1000, stars: 3, cost: 4 },
      11: { score: 1000, stars: 3, cost: 6 },
      12: { score: 1025, stars: 3, cost: 5 },
    };
    state.unlocked = 12;
    state.level = levelById(12);
    stageRungs(['WORD', 'CORD', 'CARD', 'CARE', 'CAME', 'GAME']);
    state.overlay = 'campaign';
    setMessage('GAME reached — campaign complete!', 'good');
  }
  renderAll();
  window.__shotReady = true;
}

function init() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) loadProgress();
  buildLetterPad($('pad'),
    (letter) => tapLetter(letter),
    () => {
      if (state.overlay) return;
      const input = $('rungInput');
      input.value = input.value.slice(0, -1);
      state.candidate = input.value;
      renderCandidateArea();
      input.focus();
    },
    () => submitRung());
  bindKeyboard($('rungInput'), {
    onCandidate: (value) => { state.candidate = value; renderCandidateArea(); },
    onSubmit: () => submitRung(),
    onUndo: () => undoRung(),
    onEscape: () => { if (state.overlay) secondaryOverlay(); },
  });
  bindButton('forgeBtn', () => submitRung());
  bindButton('hintBtn', () => useHint());
  bindButton('undoBtn', () => undoRung());
  bindButton('restartBtn', () => {
    soundClick();
    const level = state.level;
    const mode = state.mode;
    resetClimb(level);
    state.mode = mode;
    renderAll();
  });
  bindButton('howtoBtn', () => openHowto());
  bindButton('muteBtn', () => { toggleMute(); renderAll(); });
  bindButton('overlayPrimary', () => closeOverlay());
  bindButton('overlayClose', () => secondaryOverlay());
  window.__rung = {
    summary: () => ({
      mode: state.mode,
      level: state.level.id,
      current: currentWord(),
      cost: state.cost,
      heat: state.heat,
      rungs: state.rungs.map((r) => r.word),
      overlay: state.overlay,
      message: state.message,
      candidate: state.candidate,
      tool: state.tool,
      selection: state.selection,
      unlocked: state.unlocked,
      progress: state.progress,
    }),
    // Test hooks for the local playtest: drive the same handlers the
    // buttons call, so a scripted run exercises the real game flow.
    forge: (word) => { state.candidate = word; $('rungInput').value = word; submitRung(); },
    hint: () => useHint(),
    undo: () => undoRung(),
    level: (id) => startLevel(id),
    daily: () => startDaily(),
    endless: () => startEndless(),
    tool: (id) => pickTool(id),
    tile: (i) => tapTile(i),
    gap: (g) => tapGap(g),
    letter: (l) => tapLetter(l),
  };
  if (shot) {
    stageShot(shot);
  } else {
    startLevel(Math.min(state.unlocked, LEVELS.length));
    if (state.unlocked === 1 && !state.progress[1]) {
      state.overlay = 'howto';
      renderAll();
    }
  }
}

init();
