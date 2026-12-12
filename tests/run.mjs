// Headless playtest: a greedy bot climbs hundreds of seeded towers through
// the real engine (map, combat, drafts, shops, rests, events, boss).
import assert from 'node:assert';
import { CARDS, RELICS, TONICS, cardDef, draftPool } from '../game/src/cards.js';
import { ENEMIES } from '../game/src/enemies.js';
import { cardCost, endTurn, incomingDamage, livingEnemies, newCombat, playCard, useTonic } from '../game/src/combat.js';
import { encounterFor } from '../game/src/enemies.js';
import { allNodes, nodeById, reachableIds } from '../game/src/mapgen.js';
import { addTonic, fightReward, gainRelic, newRun, rollEvent, rollRelic, rollTonic, shopStock } from '../game/src/run.js';

// --- static sanity of the content tables ---
assert.ok(Object.keys(CARDS).length >= 32, 'at least 32 cards');
assert.ok(draftPool().length >= 28, 'draft pool is deep');
assert.ok(Object.keys(ENEMIES).length >= 10, 'at least 10 enemy kinds');
assert.ok(Object.keys(RELICS).length >= 10, 'at least 10 relics');
for (const id of Object.keys(CARDS)) {
  const def = cardDef(id);
  const up = cardDef(id, true);
  assert.ok(def.text.length > 4 && up.text.length > 4, `${id} has rules text`);
  assert.ok(def.cost >= 0, `${id} cost sane`);
}
for (const [id, enemy] of Object.entries(ENEMIES)) {
  assert.ok(enemy.hp > 0 && enemy.moves.length >= 3, `${id} has hp and a pattern`);
}

// --- bot ---
function cardValue(combat, instance) {
  const def = cardDef(instance.id, instance.up);
  const fx = def.fx;
  if (fx.unplayable) return -99;
  const incoming = incomingDamage(combat);
  let value = 0;
  if (fx.dmg) value += fx.dmg * (fx.hits || 1) * (def.target === 'all' ? livingEnemies(combat).length : 1);
  if (fx.dmgPerHand) value += fx.dmgPerHand * combat.hand.length;
  if (fx.arc) value += fx.arc * 0.8;
  if (fx.burn) value += fx.burn * 2.2;
  if (fx.burnAll) value += fx.burnAll * 2.2 * livingEnemies(combat).length;
  if (fx.exposed) value += 4;
  if (fx.weak || fx.weakAll) value += 4;
  if (fx.block) value += fx.block * (incoming > combat.player.block ? 1.15 : 0.35);
  if (fx.blockFromIntent) value += Math.min(incoming, 22) * 1.1;
  if (fx.draw) value += fx.draw * 3.2;
  if (fx.heal) value += combat.player.hp < combat.player.maxHp * 0.6 ? fx.heal * 1.2 : fx.heal * 0.2;
  if (def.type === 'power') value += 13;
  if (fx.energyNext) value += 5;
  value -= cardCost(combat, instance) * 1.6;
  return value;
}

function botFight(run, kind, floor) {
  const combat = newCombat(run, kind, floor, encounterFor(run.rng, kind, floor));
  let guard = 0;
  while (!combat.over && guard++ < 300) {
    if (combat.player.hp <= 16 && run.tonics.includes('healing')) {
      run.tonics.splice(run.tonics.indexOf('healing'), 1);
      useTonic(combat, 'healing', run.rng);
      continue;
    }
    let best = null;
    combat.hand.forEach((instance, i) => {
      if (cardCost(combat, instance) > combat.energy) return;
      const value = cardValue(combat, instance);
      if (!best || value > best.value) best = { i, value, instance };
    });
    if (!best || best.value <= 0.5) {
      endTurn(combat, run.rng);
      assert.ok(combat.energy >= 0, 'energy never negative');
      continue;
    }
    const def = cardDef(best.instance.id, best.instance.up);
    let target = null;
    if (def.target === 'enemy') {
      const foes = livingEnemies(combat).slice()
        .sort((a, b) => (b.status.exposed - a.status.exposed) || (a.hp - b.hp));
      target = foes[0]?.uid;
    }
    const before = combat.hand.length;
    const result = playCard(combat, best.i, target, run.rng);
    assert.ok(result.ok, `bot card plays: ${def.name}`);
    assert.ok(combat.hand.length <= before + 4, 'hand size sane');
  }
  assert.ok(combat.over, 'fight terminates');
  run.hp = combat.player.hp;
  run.maxHp = combat.player.maxHp;
  return combat.won;
}

function botRun(seed) {
  const run = newRun(seed);
  // Map invariants: boss reachable, every node has a path upward.
  const nodes = allNodes(run.map);
  assert.ok(nodes.some((n) => n.kind === 'boss'), 'boss exists');
  assert.ok(nodes.some((n) => n.kind === 'elite'), 'elite exists');
  assert.ok(nodes.some((n) => n.kind === 'rest'), 'rest exists');
  for (const node of nodes) {
    if (node.kind !== 'boss') assert.ok(node.next.length >= 1, `${node.id} leads upward`);
  }
  let steps = 0;
  while (steps++ < 40) {
    const reachable = reachableIds(run.map, run.currentId).map((id) => nodeById(run.map, id));
    assert.ok(reachable.length, 'always somewhere to climb');
    const hpFrac = run.hp / run.maxHp;
    const pick = reachable.find((n) => n.kind === 'boss')
      || (hpFrac < 0.42 && reachable.find((n) => n.kind === 'rest'))
      || reachable.find((n) => n.kind === 'treasure')
      || (hpFrac > 0.62 && reachable.find((n) => n.kind === 'elite'))
      || (run.shells > 130 && reachable.find((n) => n.kind === 'shop'))
      || run.rng.pick(reachable);
    pick.visited = true;
    run.currentId = pick.id;
    if (pick.kind === 'battle' || pick.kind === 'elite' || pick.kind === 'boss') {
      const won = botFight(run, pick.kind, pick.row);
      if (!won) return { won: false, fights: run.fightsWon, floor: pick.row };
      run.fightsWon++;
      if (pick.kind === 'boss') return { won: true, fights: run.fightsWon, floor: 9 };
      const reward = fightReward(run, pick.kind, pick.row);
      run.shells += reward.shells;
      if (reward.relic) gainRelic(run, reward.relic);
      if (reward.tonic) addTonic(run, reward.tonic);
      const draftPick = reward.draft
        .map((id) => ({ id, rarity: CARDS[id].rarity }))
        .sort((a, b) => ({ rare: 3, uncommon: 2, common: 1 }[b.rarity] - { rare: 3, uncommon: 2, common: 1 }[a.rarity]))[0];
      if (draftPick && !(run.deck.length > 24 && draftPick.rarity === 'common')) {
        run.deck.push({ id: draftPick.id, up: false });
        run.cardsDrafted++;
      }
    } else if (pick.kind === 'rest') {
      if (hpFrac < 0.68) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      else {
        const options = run.deck.filter((c) => !c.up && c.id !== 'soggy_page');
        if (options.length) run.rng.pick(options).up = true;
      }
    } else if (pick.kind === 'shop') {
      const shop = shopStock(run, pick.row);
      for (const item of shop.cards) {
        if (run.shells >= item.price + 40 && CARDS[item.id].rarity !== 'common') {
          run.shells -= item.price;
          run.deck.push({ id: item.id, up: false });
          break;
        }
      }
      if (shop.relic && run.shells >= shop.relicPrice) {
        run.shells -= shop.relicPrice;
        gainRelic(run, shop.relic);
      }
    } else if (pick.kind === 'event') {
      const event = rollEvent(run);
      const choice = event.choices.find((c) => !c.needs || c.needs(run)) || event.choices.at(-1);
      choice.apply(run);
      if (run.hp <= 0) return { won: false, fights: run.fightsWon, floor: pick.row };
    } else if (pick.kind === 'treasure') {
      gainRelic(run, rollRelic(run));
      run.shells += 35;
    }
  }
  throw new Error('run did not terminate');
}

const RUNS = 400;
let wins = 0;
let totalFights = 0;
let reachedBoss = 0;
for (let i = 0; i < RUNS; i++) {
  const result = botRun(`bot-${i}`);
  if (result.won) wins++;
  if (result.floor >= 8) reachedBoss++;
  totalFights += result.fights;
}
const winRate = wins / RUNS;
console.log(`bot: ${RUNS} runs, wins ${wins} (${(winRate * 100).toFixed(1)}%), reached boss ${reachedBoss}, avg fights won ${(totalFights / RUNS).toFixed(2)}`);
assert.ok(winRate > 0.03 && winRate < 0.75, `win rate in a sane band, got ${winRate}`);
assert.ok(reachedBoss / RUNS > 0.15, 'a fair share of runs reach the boss');

// Determinism: same seed, same tower.
const a = newRun('golden');
const b = newRun('golden');
assert.deepEqual(
  allNodes(a.map).map((n) => `${n.id}:${n.kind}:${n.next.join(',')}`),
  allNodes(b.map).map((n) => `${n.id}:${n.kind}:${n.next.join(',')}`),
  'seeded map is deterministic',
);
console.log('ALL TESTS PASS');
