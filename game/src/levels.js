// levels.js — the nine climbs of the RUNGWRIGHT campaign, from a first
// cat-to-dog stroll to the wordwright's own test: turn WORD into GAME.
// `par` is the cheapest possible cost of the climb, verified against the
// hint solver; `teach` is the one line shown when a climb begins.

export const LEVELS = [
  {
    id: 1,
    title: 'First Rungs',
    start: 'CAT',
    target: 'DOG',
    par: 3,
    teach: 'Change one letter per rung. CAT becomes DOG in three.',
    blurb: 'Every wordwright starts with a cat and a dog.',
  },
  {
    id: 2,
    title: 'Cold Snap',
    start: 'COLD',
    target: 'WARM',
    par: 4,
    teach: 'Letters already matching the target glow gold — they are home.',
    blurb: 'Thaw the word, one letter at a time.',
  },
  {
    id: 3,
    title: 'The Swap Smithy',
    start: 'ANGEL',
    target: 'ANKLE',
    par: 3,
    teach: 'New move: SWAP two neighbouring letters for cost 2. ANGEL hides ANGLE.',
    blurb: 'A swap can do in one rung what changes cannot.',
  },
  {
    id: 4,
    title: 'Love and War',
    start: 'LOVE',
    target: 'HATE',
    par: 3,
    teach: 'Watch the gold letters: a good rung often brings more letters home.',
    blurb: 'Three small steps from love to hate.',
  },
  {
    id: 5,
    title: 'Meltwater',
    start: 'ICE',
    target: 'FIRE',
    par: 5,
    teach: 'New moves: INSERT or DELETE one letter for cost 2. ICE can grow into RICE.',
    blurb: 'Words can stretch and shrink now.',
  },
  {
    id: 6,
    title: 'Head to Tail',
    start: 'HEAD',
    target: 'TAIL',
    par: 5,
    teach: 'Stuck? The Hint button forges the cheapest next rung — for 100 points.',
    blurb: 'The classic climb, end to end.',
  },
  {
    id: 7,
    title: 'Moonshot',
    start: 'MOON',
    target: 'STAR',
    par: 5,
    teach: 'Plan two rungs ahead: a letter that looks wrong may open the way.',
    blurb: 'From moonlight to starlight.',
  },
  {
    id: 8,
    title: 'Daily Bread',
    start: 'FLOUR',
    target: 'BREAD',
    par: 6,
    teach: 'Long words, same rules. Keep the home letters gold and climb.',
    blurb: 'Bake a loaf out of five letters.',
  },
  {
    id: 9,
    title: "The Wordwright's Test",
    start: 'WORD',
    target: 'GAME',
    par: 5,
    teach: 'The final climb. Turn WORD itself into GAME, at par if you can.',
    blurb: 'Prove the forge is yours.',
  },
];

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || LEVELS[0];
}

export const MAX_STARS = LEVELS.length * 3;
