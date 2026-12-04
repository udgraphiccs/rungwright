// main.js — RUNGWRIGHT game flow: state, rung forging, hints, undo,
// level completion and the campaign. Rendering lives in render.js,
// rules in ladder.js, words in lexicon.js, climbs in levels.js.

import { classifyMove, validateRung, shortestPath, scoreLevel, unlocksForLevel, homeCount, MOVE_LABELS } from './ladder.js';
import { LEVELS, levelById } from './levels.js';
import { renderLadder, renderLevelRail, renderHud, renderHowto, renderLevelComplete, renderCampaignComplete, wordTiles, el } from './render.js';
import { buildLetterPad, bindKeyboard, bindButton } from './input.js';
import { soundRung, soundSwap, soundInvalid, soundHint, soundWin, soundClick, toggleMute, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'rungwright-progress-v1';

const state = {
  level: LEVELS[0],
  rungs: [],
  cost: 0,
  hints: 0,
  undos: 0,
  candidate: '',
  message: '',
  messageKind: 'info',
  progress: {},
  unlocked: 1,
  overlay: null,
  lastResult: null,
  shake: false,
};

function currentWord() {
  return state.rungs[state.rungs.length - 1].word;
}

function unlocks() {
  return unlocksForLevel(state.level.id);
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ progress: state.progress, unlocked: state.unlocked }));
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
    }
  } catch { /* fresh campaign */ }
}

function startLevel(id) {
  state.level = levelById(id);
  state.rungs = [{ word: state.level.start, move: null }];
  state.cost = 0;
  state.hints = 0;
  state.undos = 0;
  state.candidate = '';
  state.overlay = null;
  state.lastResult = null;
  state.message = state.level.teach;
  state.messageKind = 'teach';
  $('rungInput').value = '';
  renderAll();
  $('rungInput').focus();
}

function setMessage(text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

function previewText() {
  const word = state.candidate;
  if (!word) return { text: 'Type your next rung — the forge will judge it before you commit.', kind: 'dim' };
  const verdict = validateRung(currentWord(), word, unlocks());
  if (!verdict.ok) return { text: verdict.reason, kind: 'bad' };
  const home = homeCount(word, state.level.target);
  const wins = word === state.level.target ? ' · That reaches the target!' : '';
  return {
    text: `${word} — ${MOVE_LABELS[verdict.move.kind]}, cost ${verdict.move.cost}. `
      + `${home} of ${state.level.target.length} letters home.${wins}`,
    kind: 'good',
  };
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
  $('rungInput').value = '';
  const after = homeCount(verdict.word, state.level.target);
  if (verdict.move.kind === 'swap') soundSwap(); else soundRung(after - before);
  if (verdict.word === state.level.target) {
    finishLevel();
    return;
  }
  const gained = after - before;
  setMessage(
    `${verdict.word} — ${MOVE_LABELS[verdict.move.kind]}, cost ${verdict.move.cost}. `
    + (gained > 0
      ? `${gained} more letter${gained === 1 ? '' : 's'} home.`
      : gained < 0
        ? 'A letter left home — sometimes the way up goes sideways.'
        : 'Same letters home. Keep climbing.'),
    'good',
  );
  renderAll();
}

function finishLevel() {
  const result = scoreLevel({ cost: state.cost, par: state.level.par, hints: state.hints, undos: state.undos });
  state.lastResult = result;
  const previous = state.progress[state.level.id];
  if (!previous || result.score > previous.score) {
    state.progress[state.level.id] = { score: result.score, stars: result.stars, cost: state.cost };
  }
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.level.id + 1));
  saveProgress();
  soundWin();
  setMessage(`${state.level.target} reached — climb complete!`, 'good');
  state.overlay = state.level.id === LEVELS.length ? 'campaign' : 'complete';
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
  state.candidate = '';
  $('rungInput').value = '';
  setMessage(`Stepped back to ${currentWord()}. Undo costs 25 points at the summit.`, 'info');
  soundClick();
  renderAll();
}

function renderCandidate() {
  const box = $('candidateTiles');
  box.replaceChildren();
  const word = state.candidate || currentWord();
  const tiles = wordTiles(word, state.level.target, [], state.candidate ? 'candidate' : 'candidate dimmed');
  box.append(tiles);
  const preview = previewText();
  const line = $('preview');
  line.textContent = preview.text;
  line.className = `preview ${preview.kind}`;
  const input = $('rungInput');
  input.classList.toggle('shake', state.shake);
}

function renderOverlay() {
  const overlay = $('overlay');
  const body = $('overlayBody');
  const primary = $('overlayPrimary');
  if (!state.overlay) {
    overlay.hidden = true;
    return;
  }
  overlay.hidden = false;
  if (state.overlay === 'howto') {
    renderHowto(body);
    primary.textContent = 'Start climbing';
  } else if (state.overlay === 'complete') {
    renderLevelComplete(body, state, state.lastResult);
    primary.textContent = `Next climb: ${levelById(state.level.id + 1).title}`;
  } else {
    renderCampaignComplete(body, state);
    primary.textContent = 'Back to the forge';
  }
}

function renderAll() {
  $('levelKicker').textContent = `Climb ${state.level.id} of ${LEVELS.length} · ${state.level.title}`;
  $('targetBanner').textContent = `${state.level.start} → ${state.level.target}`;
  $('levelTeach').textContent = state.level.teach;
  renderHud($('hud'), state);
  renderLadder($('ladder'), state);
  renderLevelRail($('rail'), state, (id) => { soundClick(); startLevel(id); });
  renderCandidate();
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
    startLevel(state.level.id + 1);
    return;
  }
  state.overlay = null;
  soundClick();
  renderAll();
  $('rungInput').focus();
}

// --- Screenshot staging (?shot=cover|howto|play|results) ---
// Each shot is a genuine game state reached through the game's own
// moves, so the screenshots show the real forge at work.
function stageRungs(words) {
  state.rungs = [{ word: words[0], move: null }];
  state.cost = 0;
  for (let i = 1; i < words.length; i++) {
    const move = classifyMove(words[i - 1], words[i]);
    state.rungs.push({ word: words[i], move });
    state.cost += move.cost;
  }
}

function stageShot(name) {
  state.progress = {
    1: { score: 1000, stars: 3, cost: 3 },
    2: { score: 920, stars: 3, cost: 4 },
    3: { score: 1000, stars: 3, cost: 3 },
    4: { score: 840, stars: 2, cost: 5 },
    5: { score: 920, stars: 3, cost: 5 },
    6: { score: 760, stars: 2, cost: 7 },
  };
  state.unlocked = 7;
  if (name === 'cover') {
    state.level = levelById(7);
    stageRungs(['MOON', 'MOOR', 'BOOR', 'BOAR']);
    state.candidate = 'SOAR';
    $('rungInput').value = 'SOAR';
    setMessage('BOAR — Change one letter, cost 1. Two letters are home; SOAR brings a third.', 'good');
  } else if (name === 'howto') {
    state.level = levelById(1);
    stageRungs(['CAT']);
    state.overlay = 'howto';
    setMessage(state.level.teach, 'teach');
  } else if (name === 'play') {
    state.level = levelById(5);
    stageRungs(['ICE', 'RICE']);
    state.candidate = 'RACE';
    $('rungInput').value = 'RACE';
    setMessage('RICE — Insert a letter, cost 2. The word grew; now change one letter toward FIRE.', 'good');
  } else if (name === 'results') {
    state.level = levelById(2);
    stageRungs(['COLD', 'CORD', 'WORD', 'WARD', 'WARM']);
    state.hints = 1;
    state.lastResult = scoreLevel({ cost: state.cost, par: state.level.par, hints: state.hints, undos: 0 });
    state.progress[2] = { score: state.lastResult.score, stars: state.lastResult.stars, cost: state.cost };
    state.overlay = 'complete';
    setMessage('WARM reached — climb complete!', 'good');
  }
  renderAll();
  window.__shotReady = true;
}

function init() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) loadProgress();
  buildLetterPad($('pad'),
    (letter) => {
      if (state.overlay) return;
      const input = $('rungInput');
      input.value = (input.value + letter).slice(0, 6);
      state.candidate = input.value;
      soundClick();
      renderCandidate();
      input.focus();
    },
    () => {
      if (state.overlay) return;
      const input = $('rungInput');
      input.value = input.value.slice(0, -1);
      state.candidate = input.value;
      renderCandidate();
      input.focus();
    },
    () => submitRung());
  bindKeyboard($('rungInput'), {
    onCandidate: (value) => { state.candidate = value; renderCandidate(); },
    onSubmit: () => submitRung(),
    onUndo: () => undoRung(),
    onEscape: () => { if (state.overlay) closeOverlay(); },
  });
  bindButton('forgeBtn', () => submitRung());
  bindButton('hintBtn', () => useHint());
  bindButton('undoBtn', () => undoRung());
  bindButton('restartBtn', () => { soundClick(); startLevel(state.level.id); });
  bindButton('howtoBtn', () => openHowto());
  bindButton('muteBtn', () => { toggleMute(); renderAll(); });
  bindButton('overlayPrimary', () => closeOverlay());
  bindButton('overlayClose', () => { state.overlay = null; renderAll(); });
  window.__rung = {
    summary: () => ({
      level: state.level.id,
      current: currentWord(),
      cost: state.cost,
      rungs: state.rungs.map((r) => r.word),
      overlay: state.overlay,
      message: state.message,
      candidate: state.candidate,
    }),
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
