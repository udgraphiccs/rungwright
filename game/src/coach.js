// coach.js — the forge-master's guided first steps. On the opening
// climb the coach walks a new player rung by rung (CAT → COT → DOT →
// DOG); the first Swap and first Stretch climbs get a one-line nudge
// each. The coach never blocks play: it is a banner the player can
// dismiss, and it steps aside once the lesson lands.

const FIRST_CLIMB_STEPS = [
  {
    atWord: 'CAT',
    title: 'Coach · step 1 of 3',
    text: 'Forge your first rung: change the A in CAT to O. Tap the A tile, keep the Change tool, tap O — or just type COT and press Enter.',
  },
  {
    atWord: 'COT',
    title: 'Coach · step 2 of 3',
    text: 'COT is forged. Now change the C to D: type DOT. One letter per rung, and every rung must be a real word.',
  },
  {
    atWord: 'DOT',
    title: 'Coach · step 3 of 3',
    text: 'Nearly there: change the T to G and you have DOG — the target. Gold letters are home; DOG lights them all.',
  },
];

const TOOL_INTROS = {
  3: {
    title: 'Coach · the Swap tool',
    text: 'New tool unlocked: Swap. ANGEL becomes ANGLE by trading the E and L — tap the Swap tool, then tap the E tile.',
  },
  5: {
    title: 'Coach · Stretch and Trim',
    text: 'New tools unlocked: Stretch grows a word (ICE → DICE), Trim shrinks it. Tap a + gap, then a letter.',
  },
};

// The coach banner for the current state, or null when the coach has
// nothing to say. `state` needs level, rungs, progress, coachOff.
export function coachBanner(state) {
  if (state.coachOff) return null;
  const current = state.rungs[state.rungs.length - 1].word;
  if (state.level.id === 1 && !state.progress[1]) {
    const step = FIRST_CLIMB_STEPS.find((s) => s.atWord === current);
    if (step) return step;
    return {
      title: 'Coach',
      text: 'Forge rungs toward DOG: each rung changes one letter and must be a real word. The preview under the tiles judges your rung before you commit.',
    };
  }
  const intro = TOOL_INTROS[state.level.id];
  if (intro && state.rungs.length === 1 && !state.progress[state.level.id]) {
    return intro;
  }
  return null;
}
