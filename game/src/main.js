// Saltglass glue: state machine, clicks, combat flow and feedback.
import { cardDef } from './cards.js';
import { encounterFor } from './enemies.js';
import { endTurn, livingEnemies, newCombat, playCard, useTonic } from './combat.js';
import { nodeById } from './mapgen.js';
import {
  addTonic, fightReward, gainRelic, newRun, rollEvent, rollRelic, rollTonic, shopStock,
} from './run.js';
import { renderApp } from './render.js';
import { attachKeyboard } from './input.js';
import { stageShot } from './shots.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { burst, flash, floatText, shake } from './fx.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);

const state = {
  screen: 'title',
  seed: params.get('seed') || `tide-${Date.now().toString(36)}`,
  run: null, combat: null, selectedCard: null,
  reward: null, shop: null, event: null,
  treasureRelic: null, treasureShells: 0,
  message: '', overlay: null, pickMode: null, muted: false,
  busy: false,
};

function render() {
  stage.innerHTML = renderApp(state);
  const status = document.getElementById('status');
  if (status) {
    status.textContent = state.screen === 'combat' && state.combat
      ? `Combat. Your HP ${state.combat.player.hp}. Flame ${state.combat.energy}. `
        + state.combat.enemies.map((e) => `${e.name} ${e.hp} HP`).join('. ')
      : `Saltglass, ${state.screen} screen.`;
  }
}

function startRun(seed) {
  state.run = newRun(seed || state.seed);
  state.seed = state.run.seed;
  state.combat = null;
  state.selectedCard = null;
  state.message = '';
  state.overlay = null;
  state.pickMode = null;
  state.screen = 'map';
}

function beginCombat(kind, floor, enemyIds) {
  const ids = enemyIds || encounterFor(state.run.rng, kind, floor);
  state.combat = newCombat(state.run, kind, floor, ids);
  state.selectedCard = null;
  state.screen = 'combat';
}

function enterNode(nodeId) {
  const run = state.run;
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  node.visited = true;
  run.currentId = nodeId;
  state.message = '';
  const floor = node.row;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    beginCombat(node.kind, floor);
    sfx.bell();
  } else if (node.kind === 'rest') {
    state.screen = 'rest';
  } else if (node.kind === 'shop') {
    state.shop = shopStock(run, floor);
    state.screen = 'shop';
  } else if (node.kind === 'event') {
    state.event = rollEvent(run);
    state.screen = 'event';
  } else if (node.kind === 'treasure') {
    state.treasureRelic = rollRelic(run);
    state.treasureShells = run.rng.int(25, 45);
    state.screen = 'treasure';
  }
}

function foeEl(uid) { return stage.querySelector(`[data-foe="${uid}"]`); }
function keeperEl() { return stage.querySelector('[data-keeper]'); }

function animateEvents(events) {
  let delay = 0;
  for (const event of events) {
    const at = delay;
    delay += 130;
    setTimeout(() => {
      if (event.type === 'damage') {
        const el = foeEl(event.target);
        flash(el);
        if (event.amount > 0) floatText(stage, el, `-${event.amount}`, event.killed ? '' : '');
        if (event.blocked > 0) floatText(stage, el, `🛡 ${event.blocked}`, 'blocked');
        if (event.killed) { burst(stage, el, '💨', 12); sfx.death(); }
        else sfx.hit();
        if (event.amount >= 14) shake(stage, true);
      } else if (event.type === 'playerDamage') {
        if (event.amount > 0) { floatText(stage, keeperEl(), `-${event.amount}`, 'hurt'); flash(keeperEl()); sfx.hurt(); }
        if (event.blocked > 0) { floatText(stage, keeperEl(), `🛡 ${event.blocked}`, 'blocked'); sfx.block(); }
        if (event.amount >= 14) shake(stage, true);
      } else if (event.type === 'heal' && event.amount > 0) {
        floatText(stage, keeperEl(), `+${event.amount} ❤`, 'heal');
        sfx.heal();
      } else if (event.type === 'block') {
        floatText(stage, keeperEl(), `🛡 +${event.amount}`, 'blocked');
        sfx.block();
      } else if (event.type === 'play') {
        if (event.cardType === 'power') sfx.power(); else sfx.card();
      } else if (event.type === 'enemyAct') {
        flash(foeEl(event.target), 'hit-flash');
      } else if (event.type === 'newTurn') {
        sfx.turn();
      }
    }, at);
  }
}

function afterCombat() {
  const run = state.run;
  const combat = state.combat;
  run.hp = combat.player.hp;
  run.maxHp = combat.player.maxHp;
  run.turnsTaken += combat.turn;
  if (!combat.won) {
    state.screen = 'gameover';
    sfx.lose();
    return;
  }
  run.fightsWon++;
  if (run.relics.includes('iron_kettle')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (combat.kind === 'boss') {
    state.screen = 'victory';
    sfx.win();
    return;
  }
  const reward = fightReward(run, combat.kind, combat.floor);
  run.shells += reward.shells;
  run.shellsEarned += reward.shells;
  if (reward.relic) gainRelic(run, reward.relic);
  reward.tonicTaken = reward.tonic ? addTonic(run, reward.tonic) : false;
  state.reward = reward;
  state.screen = 'reward';
  sfx.coin();
}

function settleCombat(events) {
  render();
  animateEvents(events);
  if (state.combat && state.combat.over) {
    state.busy = true;
    setTimeout(() => { state.busy = false; afterCombat(); render(); }, 950);
  }
}

function tryPlayCard(handIndex, targetUid) {
  if (state.busy || state.screen !== 'combat') return;
  const combat = state.combat;
  const instance = combat.hand[handIndex];
  if (!instance) return;
  const def = cardDef(instance.id, instance.up);
  if (def.target === 'enemy' && !targetUid && livingEnemies(combat).length > 1
      && state.selectedCard !== handIndex) {
    state.selectedCard = handIndex;
    sfx.card();
    render();
    return;
  }
  const result = playCard(combat, handIndex, targetUid, state.run.rng);
  state.selectedCard = null;
  if (!result.ok) {
    combat.log.push(result.reason);
    render();
    return;
  }
  settleCombat(result.events);
}

function doEndTurn() {
  if (state.busy || state.screen !== 'combat' || !state.combat || state.combat.over) return;
  state.selectedCard = null;
  const result = endTurn(state.combat, state.run.rng);
  settleCombat(result.events);
}

const actions = {
  'start': () => {
    const input = document.getElementById('seed-input');
    startRun(input && input.value.trim() ? input.value.trim() : state.seed);
    sfx.bell();
    render();
  },
  'restart': () => { state.screen = 'title'; state.seed = `tide-${Date.now().toString(36)}`; render(); },
  'help': () => { state.overlay = 'help'; render(); },
  'deck': () => { if (state.run) { state.overlay = 'deck'; state.pickMode = null; render(); } },
  'close-overlay': () => { state.overlay = null; state.pickMode = null; render(); },
  'mute': () => { state.muted = !state.muted; setMuted(state.muted); render(); },
  'node': (el) => { enterNode(el.dataset.node); render(); },
  'card': (el) => tryPlayCard(Number(el.dataset.index), null),
  'target': (el) => {
    if (state.selectedCard !== null) tryPlayCard(state.selectedCard, el.dataset.target);
  },
  'end-turn': () => doEndTurn(),
  'tonic': (el) => {
    if (state.screen !== 'combat' || state.busy) return;
    const index = Number(el.dataset.index);
    const tonicId = state.run.tonics[index];
    if (!tonicId) return;
    state.run.tonics.splice(index, 1);
    const result = useTonic(state.combat, tonicId, state.run.rng);
    settleCombat(result.events);
  },
  'draft': (el) => {
    const id = state.reward.draft[Number(el.dataset.index)];
    if (id) {
      state.run.deck.push({ id, up: false });
      state.run.cardsDrafted++;
      state.message = `${cardDef(id).name} joins your deck.`;
    }
    state.reward = null;
    state.screen = 'map';
    sfx.card();
    render();
  },
  'skip-draft': () => {
    state.reward = null;
    state.message = 'A lean deck draws its combos more often.';
    state.screen = 'map';
    render();
  },
  'rest-heal': () => {
    const heal = Math.round(state.run.maxHp * 0.3);
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + heal);
    state.message = `You rest. +${heal} HP. The kettle sings.`;
    state.screen = 'map';
    sfx.heal();
    render();
  },
  'rest-upgrade': () => { state.overlay = 'deck'; state.pickMode = 'upgrade'; render(); },
  'rest-leave': () => { state.message = 'You climb on, kettle unboiled.'; state.screen = 'map'; render(); },
  'pick-deck-card': (el) => {
    const index = Number(el.dataset.index);
    const card = state.run.deck[index];
    if (!card) return;
    if (state.pickMode === 'upgrade') {
      if (card.up || card.id === 'soggy_page') { state.message = 'That card cannot be honed further.'; }
      else { card.up = true; state.message = `${cardDef(card.id, true).name} — honed by lamplight.`; }
      state.overlay = null; state.pickMode = null; state.screen = 'map';
    } else if (state.pickMode === 'remove') {
      const [removed] = state.run.deck.splice(index, 1);
      state.message = `The moths eat ${cardDef(removed.id, removed.up).name}.`;
      state.overlay = null; state.pickMode = null; // stay in shop
    }
    sfx.power();
    render();
  },
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (!item || item.sold) return;
    if (state.run.shells < item.price) { state.message = 'Not enough shells, keeper.'; render(); return; }
    state.run.shells -= item.price;
    item.sold = true;
    state.run.deck.push({ id: item.id, up: false });
    state.run.cardsDrafted++;
    state.message = `${cardDef(item.id).name} joins your deck.`;
    sfx.coin();
    render();
  },
  'buy-relic': () => {
    if (state.run.shells < state.shop.relicPrice) return;
    state.run.shells -= state.shop.relicPrice;
    gainRelic(state.run, state.shop.relic);
    state.message = 'A relic changes hands, moth-light and all.';
    state.shop.relicSold = true;
    sfx.coin();
    render();
  },
  'buy-tonic': () => {
    const price = { healing: 40, fire_oil: 45, flame: 40, aegis: 40 }[state.shop.tonic];
    if (state.run.shells < price) return;
    if (!addTonic(state.run, state.shop.tonic)) { state.message = 'Your tonic belt is full (3).'; render(); return; }
    state.run.shells -= price;
    state.shop.tonicSold = true;
    state.message = 'Tonic belted. Use it from the top bar in combat.';
    sfx.coin();
    render();
  },
  'buy-remove': () => {
    if (state.run.shells < state.shop.removePrice) return;
    state.run.shells -= state.shop.removePrice;
    state.shop.removed = true;
    state.overlay = 'deck';
    state.pickMode = 'remove';
    render();
  },
  'buy-heal': () => {
    if (state.run.shells < state.shop.healPrice) return;
    state.run.shells -= state.shop.healPrice;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 20);
    state.shop.healed = true;
    state.message = 'Hot soup. +20 HP. The moths applaud with their wings.';
    sfx.heal();
    render();
  },
  'leave-shop': () => { state.shop = null; state.message = ''; state.screen = 'map'; render(); },
  'event-choice': (el) => {
    const choice = state.event.choices[Number(el.dataset.index)];
    if (!choice || (choice.needs && !choice.needs(state.run))) return;
    state.message = choice.apply(state.run);
    state.event = null;
    state.screen = 'map';
    sfx.bell();
    render();
  },
  'treasure-take': () => {
    if (state.treasureRelic) gainRelic(state.run, state.treasureRelic);
    state.run.shells += state.treasureShells;
    state.run.shellsEarned += state.treasureShells;
    state.message = 'The reliquary is lighter. You are not.';
    state.treasureRelic = null;
    state.screen = 'map';
    sfx.coin();
    render();
  },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el, event);
});

attachKeyboard({
  startFromTitle: () => { if (state.screen === 'title') actions.start(); },
  cardKey: (index) => { if (state.screen === 'combat' && !state.overlay) tryPlayCard(index, null); },
  endTurnKey: () => {
    if (state.screen === 'title') actions.start();
    else doEndTurn();
  },
  escapeKey: () => {
    if (state.overlay) { state.overlay = null; state.pickMode = null; render(); }
    else if (state.selectedCard !== null) { state.selectedCard = null; render(); }
  },
  toggleMute: () => actions.mute(),
  toggleDeck: () => {
    if (state.overlay === 'deck') { state.overlay = null; render(); }
    else actions.deck();
  },
});

const shot = params.get('shot');
if (shot) {
  setMuted(true);
  state.muted = true;
  stageShot(state, { startRun, beginCombat }, shot);
  render();
  if (shot === 'cover') {
    const foe = stage.querySelector('[data-foe="e0"]');
    floatText(stage, foe, '-14', '', true);
    burst(stage, foe, '✦', 7);
  }
  if (shot === 'boss') {
    const foe = stage.querySelector('[data-foe="e0"]');
    floatText(stage, foe, '♨ -5', 'hurt', true);
  }
} else {
  render();
}
