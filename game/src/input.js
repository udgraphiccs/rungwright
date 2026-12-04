// input.js — keyboard and mouse: the rung input, the letter pad, and
// the buttons. It forwards every intention to main.js through callbacks
// and never touches game state itself.

import { el } from './render.js';

const PAD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

// Build the A–Z letter pad so the game is fully playable with the mouse.
export function buildLetterPad(container, onLetter, onBackspace, onSubmit) {
  container.replaceChildren();
  for (const rowText of PAD_ROWS) {
    const row = el('div', 'pad-row');
    for (const letter of rowText) {
      const key = el('button', 'pad-key', letter);
      key.type = 'button';
      key.addEventListener('click', () => onLetter(letter));
      row.append(key);
    }
    container.append(row);
  }
  const lastRow = container.lastElementChild;
  const back = el('button', 'pad-key wide', '⌫ Delete');
  back.type = 'button';
  back.addEventListener('click', onBackspace);
  const forge = el('button', 'pad-key wide forge', 'Forge rung ⏎');
  forge.type = 'button';
  forge.addEventListener('click', onSubmit);
  lastRow.append(back, forge);
}

// Wire the text input and global keys. Enter forges, Ctrl+Z undoes,
// Escape closes an overlay, and typing anywhere lands in the input.
export function bindKeyboard(input, handlers) {
  input.addEventListener('input', () => {
    input.value = input.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
    handlers.onCandidate(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handlers.onSubmit();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') handlers.onEscape();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      handlers.onUndo();
    }
    if (document.activeElement !== input && /^[a-zA-Z]$/.test(event.key)
      && !event.ctrlKey && !event.metaKey && !event.altKey) {
      input.focus();
    }
  });
}

export function bindButton(id, handler) {
  const node = document.getElementById(id);
  if (node) node.addEventListener('click', handler);
  return node;
}
