// forge-tools.js — the smithing tools a player forges rungs with.
// A tool turns the current word into a candidate rung by direct
// manipulation: tap a tile, pick a tool, tap a letter. Typing the
// whole word still works; the tools are the mouse-first way to play,
// and each tool maps to exactly one ladder move kind.

export const TOOLS = [
  {
    id: 'change',
    label: 'Change',
    glyph: '✎',
    cost: 1,
    unlockLevel: 1,
    blurb: 'Tap a tile, then a letter: swap that letter for a new one.',
  },
  {
    id: 'swap',
    label: 'Swap',
    glyph: '⇄',
    cost: 2,
    unlockLevel: 3,
    blurb: 'Tap two neighbouring tiles to trade their places.',
  },
  {
    id: 'insert',
    label: 'Stretch',
    glyph: '+',
    cost: 2,
    unlockLevel: 5,
    blurb: 'Tap a gap between tiles, then a letter: grow the word.',
  },
  {
    id: 'delete',
    label: 'Trim',
    glyph: '−',
    cost: 2,
    unlockLevel: 5,
    blurb: 'Tap a tile to strike that letter out of the word.',
  },
];

export function toolById(id) {
  return TOOLS.find((tool) => tool.id === id) || TOOLS[0];
}

export function toolUnlocked(tool, levelNumber) {
  return levelNumber >= tool.unlockLevel;
}

// Apply a tool to the current word. `selection` is { index } for a
// tapped tile or { gap } for a tapped gap (0..word.length); `letter`
// is the pad letter for tools that need one. Returns the candidate
// word, or null when the tap does not complete a move yet.
export function applyTool(word, toolId, selection, letter) {
  if (!word) return null;
  if (toolId === 'change') {
    if (selection.index === null || selection.index === undefined) return null;
    if (!letter || letter === word[selection.index]) return null;
    return word.slice(0, selection.index) + letter + word.slice(selection.index + 1);
  }
  if (toolId === 'swap') {
    const i = selection.index;
    if (i === null || i === undefined || i + 1 >= word.length) return null;
    if (word[i] === word[i + 1]) return null;
    return word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2);
  }
  if (toolId === 'insert') {
    if (selection.gap === null || selection.gap === undefined) return null;
    if (!letter || word.length >= 6) return null;
    return word.slice(0, selection.gap) + letter + word.slice(selection.gap);
  }
  if (toolId === 'delete') {
    const i = selection.index;
    if (i === null || i === undefined || word.length <= 3) return null;
    return word.slice(0, i) + word.slice(i + 1);
  }
  return null;
}

// What the forge should say while a tool is picked but no candidate
// is forged yet: the next tap the player owes the tool.
export function toolPrompt(toolId, selection, word) {
  if (toolId === 'change') {
    return selection.index === null || selection.index === undefined
      ? 'Change tool: tap a tile of the word to re-letter it.'
      : `Change tool: tile ${selection.index + 1} (${word[selection.index]}) picked — now tap its new letter.`;
  }
  if (toolId === 'swap') {
    return 'Swap tool: tap the left tile of a neighbouring pair to trade them.';
  }
  if (toolId === 'insert') {
    return selection.gap === null || selection.gap === undefined
      ? 'Stretch tool: tap a + gap to grow the word there.'
      : 'Stretch tool: gap picked — now tap the letter to insert.';
  }
  if (toolId === 'delete') {
    return 'Trim tool: tap a tile to strike that letter out.';
  }
  return 'Tap a tile, pick a tool, tap a letter — or just type the rung.';
}
