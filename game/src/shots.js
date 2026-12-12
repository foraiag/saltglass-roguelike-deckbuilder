// Screenshot staging (?shot=cover|map|draft|boss&seed=golden).
// Each shot is a real engine state reached by playing the run forward and
// dealing a representative hand, so screenshots show the game as it plays.
import { makeCardInstance } from './combat.js';

function climbTo(state, api, row, kind) {
  const run = state.run;
  // Walk a real path up the tower, following the map's own edges.
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  node.visited = true;
  for (let r = 1; r <= row; r++) {
    const options = node.next
      .map((id) => run.map.rows[r].find((n) => n.id === id))
      .filter(Boolean);
    const rank = { elite: 5, treasure: 4, battle: 3, event: 2, rest: 1, shop: 0 };
    node = (r === row && options.find((n) => n.kind === kind))
      || options.slice().sort((a, b) => rank[b.kind] - rank[a.kind])[0]
      || run.map.rows[r][0];
    node.visited = true;
  }
  run.currentId = node.id;
  return node;
}

function stockDeck(run) {
  run.deck.push(
    { id: 'salt_hook', up: true }, { id: 'bell_toll', up: false },
    { id: 'glass_shards', up: false }, { id: 'tidewall', up: false },
    { id: 'ember_toss', up: false }, { id: 'sun_in_a_jar', up: false },
    { id: 'steady_hand', up: true }, { id: 'furnace_heart', up: false },
  );
  run.relics.push('brass_astrolabe', 'ember_wick', 'bell_clapper');
  run.shells = 128;
  run.fightsWon = 5;
  run.cardsDrafted = 6;
}

function dealHand(combat, cards) {
  combat.discardPile.push(...combat.hand);
  combat.hand = cards.map(([id, up]) => makeCardInstance(id, up));
}

export function stageShot(state, api, shot) {
  document.body.classList.add('shot-mode');
  api.startRun('golden');
  const run = state.run;
  if (shot === 'map') {
    stockDeck(run);
    climbTo(state, api, 4, 'elite');
    run.hp = 51;
    state.screen = 'map';
    state.message = 'Halfway up. The lamp room is closer than the sea.';
    return;
  }
  if (shot === 'draft') {
    stockDeck(run);
    run.relics.push('glass_eye');
    climbTo(state, api, 5, 'elite');
    run.hp = 44;
    state.reward = {
      shells: 47, draft: ['ninth_bell', 'harpoon_line', 'oil_slick', 'perfect_lens'],
      relic: 'storm_glass', tonic: 'fire_oil', tonicTaken: true,
    };
    state.screen = 'reward';
    return;
  }
  if (shot === 'boss') {
    stockDeck(run);
    run.deck.push({ id: 'leviathan_tooth', up: false }, { id: 'turn_the_tide', up: false }, { id: 'flare', up: true });
    run.relics.push('storm_glass', 'drowned_crown');
    run.tonics = ['healing', 'fire_oil'];
    climbTo(state, api, 7, 'rest');
    run.map.boss.visited = true;
    run.currentId = 'boss';
    run.hp = 31;
    api.beginCombat('boss', 8, ['hollow_tide']);
    const combat = state.combat;
    const tide = combat.enemies[0];
    tide.hp = 84;
    tide.moveIndex = 3; // Breaker — the big telegraphed hit
    tide.status.might = 2;
    tide.status.burn = 4;
    tide.status.exposed = 2;
    combat.player.block = 14;
    combat.player.status.might = 2;
    combat.player.status.guard = 3;
    combat.turn = 6;
    dealHand(combat, [['leviathan_tooth', false], ['turn_the_tide', false], ['bell_toll', false], ['steady_hand', true], ['flare', true]]);
    combat.log = ['The Hollow Tide gathers itself into a breaker.', 'Your Burn smoulders. It is Exposed — strike now.'];
    state.screen = 'combat';
    return;
  }
  // cover: a mid-run fight against two storm-things, combo in hand
  stockDeck(run);
  climbTo(state, api, 4, 'battle');
  run.hp = 52;
  run.tonics = ['healing', 'flame'];
  api.beginCombat('battle', 4, ['drowned_chorister', 'gullwraith']);
  const combat = state.combat;
  combat.enemies[0].hp = 27;
  combat.enemies[0].status.burn = 3;
  combat.enemies[0].status.exposed = 2;
  combat.enemies[0].moveIndex = 1; // Dissonant Note ⚔ 10
  combat.enemies[1].hp = 19;
  combat.enemies[1].block = 6;
  combat.enemies[1].moveIndex = 2; // Dive ⚔ 11
  combat.player.block = 9;
  combat.player.status.might = 1;
  combat.turn = 3;
  dealHand(combat, [['salt_hook', true], ['glass_shards', false], ['tidewall', false], ['ember_toss', false], ['sun_in_a_jar', false]]);
  combat.log = ['The Chorister is Exposed and burning.', 'Glass Shards grows with every card in hand — play it before the others.'];
  state.selectedCard = 1;
  state.screen = 'combat';
}
