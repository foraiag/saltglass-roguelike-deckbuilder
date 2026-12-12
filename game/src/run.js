// A whole climb: deck, relics, shells, tonics and the tower map.
import { PLAYER_MAX_HP, START_SHELLS, TONIC_SLOTS } from './config.js';
import { CARD_PRICE, RELICS, STARTER_DECK, TONICS, rollDraft } from './cards.js';
import { generateMap } from './mapgen.js';
import { makeRng } from './rng.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    map: generateMap(rng),
    currentId: null,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP,
    shells: START_SHELLS,
    relics: [], tonics: ['healing'],
    fightsWon: 0, cardsDrafted: 0, shellsEarned: 0, turnsTaken: 0,
    startedAt: Date.now(),
  };
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return null;
  run.relics.push(relicId);
  if (relicId === 'salt_heart') {
    run.maxHp += 14;
    run.hp = Math.min(run.maxHp, run.hp + 14);
  }
  return RELICS[relicId];
}

export function rollRelic(run) {
  const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return unowned.length ? run.rng.pick(unowned) : null;
}

export function rollTonic(run) {
  return run.rng.pick(Object.keys(TONICS));
}

export function addTonic(run, tonicId) {
  if (run.tonics.length >= TONIC_SLOTS) return false;
  run.tonics.push(tonicId);
  return true;
}

export function fightReward(run, kind, floor) {
  let shells = kind === 'boss' ? 0
    : kind === 'elite' ? run.rng.int(38, 55)
    : run.rng.int(14, 24) + floor * 2;
  if (run.relics.includes('ledger_of_tides')) shells = Math.round(shells * 1.4);
  const draftCount = 3 + (run.relics.includes('glass_eye') ? 1 : 0);
  return {
    shells,
    draft: kind === 'boss' ? [] : rollDraft(run.rng, draftCount, floor),
    relic: kind === 'elite' ? rollRelic(run) : null,
    tonic: kind !== 'boss' && run.rng.chance(0.35) ? rollTonic(run) : null,
  };
}

export function shopStock(run, floor) {
  const cards = rollDraft(run.rng, 4, floor).map((id) => ({
    id, price: Math.round(CARD_PRICE[cardRarity(id)] * (0.9 + run.rng.next() * 0.25)),
    sold: false,
  }));
  return {
    cards,
    relic: rollRelic(run), relicPrice: 160, relicSold: false,
    tonic: rollTonic(run), tonicSold: false,
    removePrice: 60, removed: false,
    healPrice: 35, healed: false,
  };
}

import { CARDS } from './cards.js';
function cardRarity(id) { return CARDS[id].rarity; }

export const EVENTS = [
  {
    id: 'shrine', title: 'The Salt Shrine', icon: '⛩',
    text: 'A shrine of packed salt hums with the tide. Offerings of shell and memory crust its steps.',
    choices: [
      { label: 'Offer 40 shells', detail: 'Gain a relic.', needs: (run) => run.shells >= 40,
        apply: (run) => { run.shells -= 40; const r = gainRelic(run, rollRelic(run)); return r ? `The shrine sighs. You take the ${r.name}.` : 'The shrine sighs, but holds nothing new.'; } },
      { label: 'Pray for the light', detail: 'Heal 18 HP.',
        apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warmth, like a held hand. The lamp steadies.'; } },
      { label: 'Leave it be', detail: 'Nothing happens.',
        apply: () => 'You climb on. The humming fades behind you.' },
    ],
  },
  {
    id: 'wreck', title: 'Wreck of the Paper Boat', icon: '⛵',
    text: 'A boat made of charts and prayer-books is wedged in the stairwell, its hold still dry.',
    choices: [
      { label: 'Search the hold', detail: 'Add a random rare card to your deck.',
        apply: (run) => { const id = rollDraft(run.rng, 1, 9)[0]; run.deck.push({ id, up: false }); return 'Between the charts: a card, perfectly dry.'; } },
      { label: 'Strip the brass', detail: 'Gain 70 shells.',
        apply: (run) => { run.shells += 70; run.shellsEarned += 70; return 'The moth-merchant will pay well for this.'; } },
      { label: 'Burn it for warmth', detail: 'Heal 12 HP, upgrade a random card.',
        apply: (run) => {
          run.hp = Math.min(run.maxHp, run.hp + 12);
          const options = run.deck.filter((c) => !c.up && c.id !== 'soggy_page');
          if (options.length) run.rng.pick(options).up = true;
          return 'Paper boats burn blue, and kind.';
        } },
    ],
  },
  {
    id: 'moth_market', title: 'The Moth Market', icon: '🦋',
    text: 'A hundred moths hold a market in the lee of a window. They trade in memories, fairly.',
    choices: [
      { label: 'Sell a memory', detail: 'Lose 8 HP. Gain 90 shells.', needs: (run) => run.hp > 8,
        apply: (run) => { run.hp -= 8; run.shells += 90; run.shellsEarned += 90; return 'You cannot recall the face, but the shells are real.'; } },
      { label: 'Buy a tonic', detail: 'Pay 25 shells for a random tonic.', needs: (run) => run.shells >= 25,
        apply: (run) => { run.shells -= 25; const t = rollTonic(run); return addTonic(run, t) ? `A moth presses the ${TONICS[t].name} into your hand.` : 'Your tonic belt is full; the moths keep the shells.'; } },
      { label: 'Watch, and learn', detail: 'Upgrade a random card.',
        apply: (run) => {
          const options = run.deck.filter((c) => !c.up && c.id !== 'soggy_page');
          if (options.length) run.rng.pick(options).up = true;
          return 'The moths trade light itself. You take notes.';
        } },
    ],
  },
  {
    id: 'mirror', title: 'The Standing Mirror', icon: '🪞',
    text: 'Your reflection keeps the lamp. It looks tired. It offers to trade places for a while.',
    choices: [
      { label: 'Trade', detail: 'Remove a random starter card. Gain a relic.',
        apply: (run) => {
          const idx = run.deck.findIndex((c) => ['wick_strike', 'glass_guard'].includes(c.id));
          if (idx >= 0) run.deck.splice(idx, 1);
          const r = gainRelic(run, rollRelic(run));
          return r ? `Your reflection smiles with your mouth. You hold the ${r.name}.` : 'Your reflection smiles. Nothing changes hands.';
        } },
      { label: 'Polish the glass', detail: 'Heal 10 HP. Gain 30 shells.',
        apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 10); run.shells += 30; return 'Behind the glass: a cache of shells, and your own face, kinder.'; } },
      { label: 'Walk past', detail: 'Nothing happens.',
        apply: () => 'It watches you go. So do you.' },
    ],
  },
];

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}

export function runScore(run, won) {
  const floor = run.currentId === 'boss' ? 9 : 0;
  return Math.max(0,
    run.fightsWon * 120 + run.cardsDrafted * 25 + run.relics.length * 90 +
    run.shells + run.hp * 4 + floor * 40 + (won ? 1000 : 0));
}
