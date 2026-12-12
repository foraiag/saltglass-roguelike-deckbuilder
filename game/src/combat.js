// Turn-based combat engine. Pure logic, no DOM: the UI renders state and
// animates the events each action returns, and tests drive whole runs here.
import { BASE_ENERGY, HAND_SIZE } from './config.js';
import { cardDef } from './cards.js';
import { ENEMIES, intentOf, scaleHp } from './enemies.js';

let uidCounter = 1;
export function makeCardInstance(id, up = false) {
  return { uid: uidCounter++, id, up };
}

function blankStatus() {
  return { burn: 0, exposed: 0, weak: 0, might: 0, guard: 0 };
}

export function newCombat(run, kind, floor, enemyIds) {
  const rng = run.rng;
  const enemies = enemyIds.map((defId, i) => {
    const def = ENEMIES[defId];
    const hp = scaleHp(def.hp, floor, kind);
    return {
      uid: `e${i}`, defId, def, name: def.name, hp, maxHp: hp,
      block: def.startBlock || 0, status: blankStatus(),
      moveIndex: rng.int(0, def.moves.length - 1),
    };
  });
  const combat = {
    kind, floor, turn: 1, over: false, won: false,
    energy: BASE_ENERGY, maxEnergy: BASE_ENERGY,
    drawPile: rng.shuffle(run.deck.map((c) => makeCardInstance(c.id, c.up))),
    hand: [], discardPile: [], exhaustPile: [],
    player: {
      hp: run.hp, maxHp: run.maxHp, block: 0, status: blankStatus(),
      powers: { burnOnAttack: 0, exposedBonus: 0, energyPerTurn: 0 },
      energyNext: 0,
    },
    enemies, log: [], cardsPlayed: 0, firstAttackUsed: false,
    relics: new Set(run.relics),
  };
  if (combat.relics.has('bell_clapper')) combat.player.block += 6;
  if (combat.relics.has('drowned_crown')) combat.player.status.might += 1;
  if (combat.relics.has('mothwing_cloak')) for (const e of enemies) e.status.weak += 1;
  if (combat.relics.has('ninth_key') && (kind === 'elite' || kind === 'boss')) combat.energy += 1;
  const opening = HAND_SIZE + (combat.relics.has('brass_astrolabe') ? 2 : 0);
  drawCards(combat, opening, rng);
  combat.log.push(kind === 'boss' ? 'The Hollow Tide rises over the lamp room.'
    : kind === 'elite' ? `${enemies[0].name} bars the stairs. It guards a relic.`
    : 'Storm-things spill through the glass.');
  return combat;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(combat, count, rng) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.log.push('Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function cardCost(combat, instance) {
  const def = cardDef(instance.id, instance.up);
  if (def.type === 'attack' && combat.relics.has('gull_feather') && !combat.firstAttackUsed) return 0;
  return def.cost;
}

function damageEnemy(combat, enemy, raw, events, source) {
  if (enemy.hp <= 0) return 0;
  let amount = raw;
  if (enemy.status.exposed > 0 && source === 'attack') amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  events.push({ type: 'damage', target: enemy.uid, amount: dealt, blocked, killed: enemy.hp <= 0 });
  if (enemy.hp <= 0) combat.log.push(`${enemy.name} dissolves into spray.`);
  return dealt;
}

function damagePlayer(combat, raw, events) {
  let amount = raw;
  if (combat.player.status.exposed > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.player.block, amount);
  combat.player.block -= blocked;
  const dealt = amount - blocked;
  combat.player.hp = Math.max(0, combat.player.hp - dealt);
  events.push({ type: 'playerDamage', amount: dealt, blocked });
  return dealt;
}

function checkOver(combat) {
  if (combat.player.hp <= 0) { combat.over = true; combat.won = false; }
  else if (!livingEnemies(combat).length) { combat.over = true; combat.won = true; }
}

export function playCard(combat, handIndex, targetUid, rng) {
  const events = [];
  if (combat.over) return { ok: false, reason: 'The fight is over.', events };
  const instance = combat.hand[handIndex];
  if (!instance) return { ok: false, reason: 'No such card.', events };
  const def = cardDef(instance.id, instance.up);
  if (def.fx.unplayable) return { ok: false, reason: 'A Soggy Page cannot be played.', events };
  const cost = cardCost(combat, instance);
  if (cost > combat.energy) return { ok: false, reason: 'Not enough Flame.', events };
  const living = livingEnemies(combat);
  let target = living.find((e) => e.uid === targetUid) || living[0];
  if (def.target === 'enemy' && !target) return { ok: false, reason: 'No target.', events };

  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayed++;
  if (def.type === 'attack') combat.firstAttackUsed = true;
  const fx = def.fx;
  const p = combat.player;
  events.push({ type: 'play', card: def.name, cardType: def.type });
  combat.log.push(`You play ${def.name}.`);

  const attackDamage = (enemy, base) => {
    let raw = base + p.status.might;
    if (enemy.status.exposed > 0) raw += p.powers.exposedBonus;
    if (p.status.weak > 0) raw = Math.floor(raw * 0.75);
    return Math.max(0, raw);
  };

  if (fx.dmg || fx.dmgPerHand) {
    const targets = def.target === 'all' ? livingEnemies(combat) : [target];
    const hits = fx.hits || 1;
    let totalUnblocked = 0;
    let killedAny = false;
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) {
        if (enemy.hp <= 0) break;
        const base = fx.dmgPerHand ? fx.dmgPerHand * (combat.hand.length + 1) : fx.dmg;
        const before = enemy.hp;
        totalUnblocked += damageEnemy(combat, enemy, attackDamage(enemy, base), events, 'attack');
        if (before > 0 && enemy.hp <= 0) killedAny = true;
      }
      if (p.powers.burnOnAttack && enemy.hp > 0) enemy.status.burn += p.powers.burnOnAttack;
    }
    if (fx.arc) {
      const other = livingEnemies(combat).find((e) => e.uid !== target.uid);
      if (other) damageEnemy(combat, other, attackDamage(other, fx.arc), events, 'attack');
    }
    if (fx.healFromDmg && totalUnblocked > 0) {
      const heal = Math.floor(totalUnblocked * fx.healFromDmg);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      events.push({ type: 'heal', amount: heal });
    }
    if (fx.killDraw && killedAny) drawCards(combat, fx.killDraw, rng);
  }
  if (fx.burn && target && target.hp > 0) target.status.burn += fx.burn;
  if (fx.burnAll) for (const e of livingEnemies(combat)) e.status.burn += fx.burnAll;
  if (fx.exposed && target && target.hp > 0) target.status.exposed += fx.exposed;
  if (fx.weak && target && target.hp > 0) target.status.weak += fx.weak;
  if (fx.weakAll) for (const e of livingEnemies(combat)) e.status.weak += fx.weakAll;
  if (fx.block) { p.block += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.blockFromIntent) {
    const biggest = Math.max(0, ...livingEnemies(combat).map((e) => {
      const intent = intentOf(e);
      return intent.perHit * (intent.move.hits || 1);
    }));
    p.block += biggest + fx.blockFromIntent;
    events.push({ type: 'block', amount: biggest + fx.blockFromIntent });
  }
  if (fx.heal) {
    const healed = Math.min(p.maxHp - p.hp, fx.heal);
    p.hp += healed;
    events.push({ type: 'heal', amount: healed });
  }
  if (fx.energyNext) p.energyNext += fx.energyNext;
  if (fx.might) p.status.might += fx.might;
  if (fx.guard) p.status.guard += fx.guard;
  if (fx.burnOnAttack) p.powers.burnOnAttack += fx.burnOnAttack;
  if (fx.exposedBonus) p.powers.exposedBonus += fx.exposedBonus;
  if (fx.energyPerTurn) p.powers.energyPerTurn += fx.energyPerTurn;
  if (fx.draw) drawCards(combat, fx.draw, rng);

  if (def.type === 'power' || fx.exhaust) combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  checkOver(combat);
  return { ok: true, events };
}

export function useTonic(combat, tonicId, rng) {
  const events = [{ type: 'tonic', tonic: tonicId }];
  const p = combat.player;
  if (tonicId === 'healing') { const h = Math.min(p.maxHp - p.hp, 14); p.hp += h; events.push({ type: 'heal', amount: h }); }
  if (tonicId === 'flame') combat.energy += 2;
  if (tonicId === 'aegis') { p.block += 16; events.push({ type: 'block', amount: 16 }); }
  if (tonicId === 'fire_oil') for (const e of livingEnemies(combat)) damageEnemy(combat, e, 14, events, 'tonic');
  combat.log.push('You uncork a tonic.');
  checkOver(combat);
  return { ok: true, events };
}

export function endTurn(combat, rng) {
  const events = [];
  if (combat.over) return { ok: false, events };
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  // Enemy phase: Burn ticks, Block resets, then each living enemy acts.
  for (const enemy of livingEnemies(combat)) {
    if (enemy.status.burn > 0) {
      const tick = enemy.status.burn + (combat.relics.has('ember_wick') ? 1 : 0);
      enemy.status.burn = Math.max(0, enemy.status.burn - 1);
      damageEnemy(combat, enemy, tick, events, 'burn');
      combat.log.push(`${enemy.name} smoulders for ${tick}.`);
    }
  }
  checkOver(combat);
  if (combat.over) return { ok: true, events };

  for (const enemy of livingEnemies(combat)) {
    enemy.block = 0;
    const { move, perHit } = intentOf(enemy);
    combat.log.push(`${enemy.name}: ${move.label}.`);
    events.push({ type: 'enemyAct', target: enemy.uid, label: move.label });
    if (move.dmg) {
      for (let h = 0; h < (move.hits || 1); h++) damagePlayer(combat, perHit, events);
    }
    if (move.block) enemy.block += move.block;
    if (move.might) enemy.status.might += move.might;
    if (move.mightAll) for (const e of livingEnemies(combat)) e.status.might += move.mightAll;
    if (move.heal) {
      const ally = livingEnemies(combat).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (ally) ally.hp = Math.min(ally.maxHp, ally.hp + move.heal);
    }
    if (move.weakPlayer) combat.player.status.weak += move.weakPlayer;
    if (move.exposedPlayer) combat.player.status.exposed += move.exposedPlayer;
    if (move.pages) {
      for (let i = 0; i < move.pages; i++) combat.discardPile.push(makeCardInstance('soggy_page'));
    }
    enemy.moveIndex++;
    checkOver(combat);
    if (combat.over) return { ok: true, events };
  }

  // Statuses decay, then a fresh player turn.
  for (const e of combat.enemies) {
    e.status.weak = Math.max(0, e.status.weak - 1);
    e.status.exposed = Math.max(0, e.status.exposed - 1);
  }
  combat.player.status.weak = Math.max(0, combat.player.status.weak - 1);
  combat.player.status.exposed = Math.max(0, combat.player.status.exposed - 1);

  combat.turn++;
  const carry = combat.relics.has('storm_glass') ? Math.floor(combat.player.block / 2) : 0;
  combat.player.block = carry + combat.player.status.guard;
  combat.energy = BASE_ENERGY + combat.player.powers.energyPerTurn + combat.player.energyNext;
  combat.player.energyNext = 0;
  drawCards(combat, HAND_SIZE, rng);
  events.push({ type: 'newTurn', turn: combat.turn });
  return { ok: true, events };
}

export function incomingDamage(combat) {
  return livingEnemies(combat).reduce((sum, e) => {
    const intent = intentOf(e);
    return sum + intent.perHit * (intent.move.hits || 1);
  }, 0);
}
