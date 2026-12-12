// All screens as HTML strings. main.js owns state and clicks (data-action).
import { NODE_KINDS, STATUS_INFO } from './config.js';
import { RELICS, TONICS, cardDef } from './cards.js';
import { intentOf } from './enemies.js';
import { incomingDamage, cardCost } from './combat.js';
import { allNodes, nodeById, reachableIds } from './mapgen.js';
import { creatureArt, keeperArt } from './art.js';
import { runScore } from './run.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function cardHtml(id, up, opts = {}) {
  const def = cardDef(id, up);
  const classes = ['card', def.type, def.rarity, opts.small ? 'small' : '',
    opts.playable ? 'playable' : '', opts.selected ? 'selected' : '',
    opts.unaffordable ? 'unaffordable' : '', opts.extraClass || ''].join(' ');
  const cost = opts.cost !== undefined ? opts.cost : def.cost;
  return `<div class="${classes}" ${opts.attrs || ''} title="${esc(def.text)}">
    <div class="cost">${cost >= 99 ? '—' : cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${def.icon}</div>
    <div class="card-type">${def.type}</div>
    <div class="card-text">${esc(def.text)}</div>
    <div class="rarity">${def.rarity}${def.upgraded ? ' · upgraded' : ''}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
  </div>`;
}

function statusChips(status) {
  return Object.entries(status)
    .filter(([key, value]) => value > 0 && STATUS_INFO[key])
    .map(([key, value]) => `<span class="status-chip ${key}" title="${esc(STATUS_INFO[key].text)}">${STATUS_INFO[key].icon} ${STATUS_INFO[key].name} ${value}</span>`)
    .join('');
}

export function topBar(state) {
  const run = state.run;
  if (!run) return '';
  const hp = state.combat ? state.combat.player.hp : run.hp;
  const maxHp = state.combat ? state.combat.player.maxHp : run.maxHp;
  const floor = run.currentId === 'boss' ? 'The Lamp Room'
    : run.currentId ? `Floor ${(nodeById(run.map, run.currentId)?.row ?? 0) + 1} of 9` : 'The Reef Stairs';
  const relics = run.relics.map((id) =>
    `<div class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join('');
  const tonics = run.tonics.map((id, i) =>
    `<button class="tonic-chip" data-action="tonic" data-index="${i}" ${state.screen === 'combat' ? '' : 'disabled'}
      title="${esc(TONICS[id].name)} — ${esc(TONICS[id].text)}">${TONICS[id].icon} ${esc(TONICS[id].name)}</button>`).join('');
  return `<div class="topbar">
    <span class="brand">SALTGLASS</span>
    <span class="stat">❤ <span class="hp-bar"><span class="hp-fill" style="display:block;width:${Math.max(0, hp / maxHp * 100)}%"></span></span> <b>${hp}/${maxHp}</b></span>
    <span class="stat">🐚 <b>${run.shells}</b> shells</span>
    <span class="stat">🗼 ${floor}</span>
    <span class="stat">🃏 Deck <b>${run.deck.length}</b></span>
    ${tonics}
    <div class="relic-row">${relics}</div>
    <button class="icon-btn" data-action="deck" title="View your deck">Deck</button>
    <button class="icon-btn" data-action="help" title="How to play">?</button>
    <button class="icon-btn" data-action="mute" title="Sound on/off">${state.muted ? '🔇' : '🔊'}</button>
  </div>`;
}

function miniMap(run) {
  const rows = [...run.map.rows].reverse().map((row) => {
    const nodes = row.map((node) => {
      const cls = node.id === run.currentId ? 'current' : node.visited ? 'visited' : '';
      return `<div class="mini-node ${cls}" title="${NODE_KINDS[node.kind].label}">${NODE_KINDS[node.kind].icon}</div>`;
    }).join('');
    return `<div class="mini-row">${nodes}</div>`;
  }).join('');
  return `<div class="minimap">
    <h4>TOWER MAP</h4>
    <div class="mini-node boss ${run.currentId === 'boss' ? 'current' : ''}" title="The Hollow Tide">♛</div>
    ${rows}
    <div class="mini-caption">Climb 8 floors.<br>The Hollow Tide<br>waits at the top.</div>
  </div>`;
}

function foeHtml(state, enemy) {
  const intent = intentOf(enemy);
  const targetable = state.selectedCard !== null && enemy.hp > 0;
  const intentHtml = enemy.hp > 0
    ? `<div class="intent" title="Next move: ${esc(intent.label)}">${intent.parts.map((p) => `<span>${p.icon} ${esc(p.text)}</span>`).join('')}
        <span class="intent-label">${esc(intent.label)}</span></div>`
    : `<div class="intent">💨 dissolved</div>`;
  return `<div class="foe ${enemy.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-foe="${enemy.uid}"
      ${targetable ? `data-action="target" data-target="${enemy.uid}"` : ''}>
    ${intentHtml}
    <div class="foe-art">${creatureArt(enemy.def.art, enemy.def.hue)}</div>
    <div class="foe-name">${esc(enemy.name)}</div>
    <div class="foe-hp">
      ${enemy.block > 0 ? `<span class="block-chip" title="Block">🛡 ${enemy.block}</span>` : ''}
      <span class="hp-bar"><span class="hp-fill" style="display:block;width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></span></span>
      <span class="hp-num">${enemy.hp}/${enemy.maxHp}</span>
    </div>
    <div class="status-row">${statusChips(enemy.status)}</div>
  </div>`;
}

export function combatScreen(state) {
  const { run, combat } = state;
  const p = combat.player;
  const hand = combat.hand.map((instance, i) => {
    const def = cardDef(instance.id, instance.up);
    const cost = cardCost(combat, instance);
    const affordable = cost <= combat.energy && !def.fx.unplayable;
    const angle = (i - (combat.hand.length - 1) / 2) * 3.2;
    return `<div style="transform:rotate(${angle}deg) translateY(${Math.abs(i - (combat.hand.length - 1) / 2) * 4}px)">
      ${cardHtml(instance.id, instance.up, {
        cost, playable: affordable, unaffordable: !affordable,
        selected: state.selectedCard === i, keyHint: String(i + 1),
        attrs: `data-action="card" data-index="${i}"`,
      })}</div>`;
  }).join('');
  const orbs = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<div class="orb ${i < combat.energy ? '' : 'spent'}">🔥</div>`).join('');
  const logLines = combat.log.slice(-3).map((line, i, arr) =>
    `<div class="${i === arr.length - 1 ? 'latest' : ''}">${esc(line)}</div>`).join('');
  const incoming = incomingDamage(combat);
  const selectedDef = state.selectedCard !== null && combat.hand[state.selectedCard]
    ? cardDef(combat.hand[state.selectedCard].id, combat.hand[state.selectedCard].up) : null;
  return `<div class="screen">
    ${topBar(state)}
    <div class="combat-main">
      ${miniMap(run)}
      <div class="arena">
        <div class="foes">${combat.enemies.map((e) => foeHtml(state, e)).join('')}</div>
        ${selectedDef ? `<div class="target-banner">🎯 ${esc(selectedDef.name)} — click an enemy to strike (or press Esc to cancel)</div>` : ''}
        <div class="keeper-row">
          <div class="keeper" data-keeper>
            <div class="keeper-art">${keeperArt()}</div>
            <div class="keeper-name">The Keeper ${p.block > 0 ? `<span class="block-chip">🛡 ${p.block}</span>` : ''}</div>
            <div class="status-row">${statusChips(p.status)}</div>
          </div>
          <div class="combat-log">${logLines}</div>
          <div class="incoming">Enemy intents<br><b>⚔ ${incoming}</b><br>incoming damage</div>
        </div>
      </div>
    </div>
    <div class="hand-row">
      <div class="pile"><div class="pile-icon">🃏</div><div class="pile-count">${combat.drawPile.length}</div><div class="pile-label">Deck</div></div>
      <div class="hand">${hand || '<div class="panel-sub">Your hand is empty — end the turn.</div>'}</div>
      <div class="pile"><div class="pile-icon">♻</div><div class="pile-count">${combat.discardPile.length}</div><div class="pile-label">Discard</div></div>
      <div class="energy-box">
        <div class="energy-orbs">${orbs}</div>
        <div class="energy-label">FLAME ${combat.energy}/${combat.maxEnergy}</div>
        <button class="end-turn" data-action="end-turn">End Turn ⏎</button>
      </div>
    </div>
  </div>`;
}

function mapNodePos(map, node) {
  if (node.kind === 'boss') return { x: 50, y: 8.5 };
  const rowCount = map.rows[node.row].length;
  const x = rowCount === 1 ? 50 : 16 + (node.col / (rowCount - 1)) * 68;
  const y = 91 - node.row * 10.3;
  return { x, y };
}

export function mapScreen(state) {
  const run = state.run;
  const reachable = new Set(reachableIds(run.map, run.currentId));
  const nodes = allNodes(run.map);
  const paths = nodes.flatMap((node) => node.next.map((nextId) => {
    const a = mapNodePos(run.map, node);
    const b = mapNodePos(run.map, nodeById(run.map, nextId));
    const taken = node.visited && nodeById(run.map, nextId).visited;
    return `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
      stroke="${taken ? '#ffd76a' : 'rgba(190,227,234,.45)'}" stroke-width="${taken ? 4 : 2.5}" vector-effect="non-scaling-stroke" stroke-dasharray="${taken ? '' : '7 6'}"/>`;
  })).join('');
  const nodeHtml = nodes.map((node) => {
    const pos = mapNodePos(run.map, node);
    const isReachable = reachable.has(node.id);
    const cls = ['map-node', node.kind === 'boss' ? 'boss-node' : '',
      node.id === run.currentId ? 'current' : node.visited ? 'visited' : isReachable ? 'reachable' : 'locked'].join(' ');
    return `<button class="${cls}" style="left:${pos.x}%;top:${pos.y}%"
      ${isReachable ? `data-action="node" data-node="${node.id}"` : 'disabled'}
      title="${NODE_KINDS[node.kind].label} — ${NODE_KINDS[node.kind].blurb}">
      ${NODE_KINDS[node.kind].icon}<span class="node-label">${NODE_KINDS[node.kind].label}</span></button>`;
  }).join('');
  const deckCounts = {};
  for (const c of run.deck) {
    const key = `${c.id}|${c.up}`;
    deckCounts[key] = (deckCounts[key] || 0) + 1;
  }
  const deckRows = Object.entries(deckCounts)
    .map(([key, count]) => {
      const [id, up] = key.split('|');
      const def = cardDef(id, up === 'true');
      return `<div class="deck-row ${def.type}"><span>${def.icon} ${esc(def.name)}</span><span>×${count} · ${def.cost >= 99 ? '—' : def.cost}🔥</span></div>`;
    }).join('');
  const legend = Object.values(NODE_KINDS).map((k) =>
    `<div class="legend-row"><span class="legend-icon">${k.icon}</span><span><b>${k.label}</b> — ${k.blurb}</span></div>`).join('');
  return `<div class="screen">
    ${topBar(state)}
    <div class="map-layout">
      <div class="map-board">
        <svg class="paths" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>
        ${nodeHtml}
      </div>
      <div class="side-panel">
        <h3>🗼 THE TOWER</h3>
        <p>${run.currentId ? 'Choose your next room. The gold path is the road you have climbed.' : 'The storm is rising. Choose a door on the first floor and climb to the lamp room.'}</p>
        ${state.message ? `<div class="message-banner">${esc(state.message)}</div>` : ''}
        <h3>ROOMS</h3>
        ${legend}
        <h3>🃏 YOUR DECK (${run.deck.length})</h3>
        <div class="deck-list">${deckRows}</div>
        ${run.relics.length ? `<h3>✦ RELICS</h3>${run.relics.map((id) => `<p>${RELICS[id].icon} <b>${esc(RELICS[id].name)}</b> — ${esc(RELICS[id].text)}</p>`).join('')}` : ''}
      </div>
    </div>
  </div>`;
}

export function rewardScreen(state) {
  const reward = state.reward;
  const draft = reward.draft.map((id, i) =>
    cardHtml(id, false, { attrs: `data-action="draft" data-index="${i}"`, extraClass: 'pick-card' })).join('');
  return `<div class="screen">
    ${topBar(state)}
    <div class="center-panel">
      <div class="panel-title">✦ Room Cleared ✦</div>
      <div class="reward-line">🐚 +${reward.shells} shells
        ${reward.relic ? ` · ${RELICS[reward.relic].icon} Relic: <b>${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}` : ''}
        ${reward.tonicTaken ? ` · 🧪 Tonic added to your belt` : ''}</div>
      <div class="panel-sub">Draft one card into your deck — build combos: Exposed before big attacks,
        Burn under a wall of Block, cheap cards to feed Glass Shards.</div>
      <div class="draft-row">${draft}</div>
      <button class="ghost-btn" data-action="skip-draft">Skip — keep the deck lean</button>
    </div>
  </div>`;
}

export function restScreen(state) {
  return `<div class="screen">
    ${topBar(state)}
    <div class="center-panel">
      <div class="panel-title">☕ A Quiet Landing</div>
      <div class="panel-sub">Rain on glass, a kettle on the stove. One kindness before the next floor.</div>
      ${state.message ? `<div class="message-banner">${esc(state.message)}</div>` : ''}
      <div class="choice-row">
        <button class="choice-card" data-action="rest-heal"><span class="choice-icon">🛏</span><b>Rest</b>
          Heal ${Math.round(state.run.maxHp * 0.3)} HP (30% of max).</button>
        <button class="choice-card" data-action="rest-upgrade"><span class="choice-icon">🔨</span><b>Hone a Card</b>
          Upgrade one card in your deck, permanently.</button>
        <button class="choice-card" data-action="rest-leave"><span class="choice-icon">🗼</span><b>Climb On</b>
          Save your strength. Nothing happens.</button>
      </div>
    </div>
  </div>`;
}

export function shopScreen(state) {
  const shop = state.shop;
  const run = state.run;
  const cards = shop.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.id, false, { small: true, attrs: item.sold ? '' : `data-action="buy-card" data-index="${i}"`, extraClass: 'pick-card' })}
      <div><span class="price-tag ${run.shells < item.price ? 'cant' : ''}">🐚 ${item.price}</span></div>
    </div>`).join('');
  return `<div class="screen">
    ${topBar(state)}
    <div class="center-panel">
      <div class="panel-title">◉ The Moth-Merchant</div>
      <div class="panel-sub">“Shells for the light, keeper. Fair prices, mostly.” You hold 🐚 <b>${run.shells}</b>.</div>
      ${state.message ? `<div class="message-banner">${esc(state.message)}</div>` : ''}
      <div class="shop-grid">${cards}</div>
      <div class="choice-row">
        ${shop.relic && !shop.relicSold ? `<button class="choice-card" data-action="buy-relic" ${run.shells < shop.relicPrice ? 'disabled' : ''}>
          <span class="choice-icon">${RELICS[shop.relic].icon}</span><b>${esc(RELICS[shop.relic].name)}</b>
          ${esc(RELICS[shop.relic].text)}<br><span class="price-tag">🐚 ${shop.relicPrice}</span></button>` : ''}
        ${!shop.tonicSold ? `<button class="choice-card" data-action="buy-tonic" ${run.shells < TONICS[shop.tonic].price ? 'disabled' : ''}>
          <span class="choice-icon">${TONICS[shop.tonic].icon}</span><b>${esc(TONICS[shop.tonic].name)}</b>
          ${esc(TONICS[shop.tonic].text)}<br><span class="price-tag">🐚 ${TONICS[shop.tonic].price}</span></button>` : ''}
        ${!shop.removed ? `<button class="choice-card" data-action="buy-remove" ${run.shells < shop.removePrice ? 'disabled' : ''}>
          <span class="choice-icon">✂</span><b>Card Removal</b>
          The moths eat one card from your deck.<br><span class="price-tag">🐚 ${shop.removePrice}</span></button>` : ''}
        ${!shop.healed ? `<button class="choice-card" data-action="buy-heal" ${run.shells < shop.healPrice ? 'disabled' : ''}>
          <span class="choice-icon">🍲</span><b>Hot Soup</b>
          Heal 20 HP.<br><span class="price-tag">🐚 ${shop.healPrice}</span></button>` : ''}
      </div>
      <button class="big-btn" data-action="leave-shop">Leave the Shop</button>
    </div>
  </div>`;
}

export function eventScreen(state) {
  const event = state.event;
  const choices = event.choices.map((choice, i) => {
    const enabled = !choice.needs || choice.needs(state.run);
    return `<button class="choice-card" data-action="event-choice" data-index="${i}" ${enabled ? '' : 'disabled'}>
      <b>${esc(choice.label)}</b>${esc(choice.detail)}</button>`;
  }).join('');
  return `<div class="screen">
    ${topBar(state)}
    <div class="center-panel">
      <div style="font-size:76px">${event.icon}</div>
      <div class="panel-title">${esc(event.title)}</div>
      <div class="panel-sub">${esc(event.text)}</div>
      ${state.message ? `<div class="message-banner">${esc(state.message)}</div>` : ''}
      <div class="choice-row">${choices}</div>
    </div>
  </div>`;
}

export function treasureScreen(state) {
  const relic = state.treasureRelic;
  return `<div class="screen">
    ${topBar(state)}
    <div class="center-panel">
      <div style="font-size:84px">✦</div>
      <div class="panel-title">A Drowned Reliquary</div>
      <div class="panel-sub">${relic
        ? `Inside, dry as a held breath: ${RELICS[relic].icon} <b>${esc(RELICS[relic].name)}</b> — ${esc(RELICS[relic].text)}`
        : 'Inside: shells, and the smell of low tide.'} Plus 🐚 ${state.treasureShells} shells.</div>
      <button class="big-btn" data-action="treasure-take">Take It &amp; Climb</button>
    </div>
  </div>`;
}

export function titleScreen(state) {
  const preview = ['sun_in_a_jar', 'salt_hook', 'ninth_bell'].map((id) => cardHtml(id, false, { small: true })).join('');
  return `<div class="screen title-screen">
    <div class="title-lamp">🏮</div>
    <div class="game-title">SALTGLASS</div>
    <div class="game-subtitle">Keeper of the Drowned Light · a roguelike deckbuilder</div>
    <p class="title-blurb">The Hollow Tide is climbing your lighthouse to put out the lamp.
      Draft a deck of flares, bells and brine, read every enemy's intent, and climb
      eight storm floors to the lamp room. Every run is different; every death teaches.</p>
    <div class="title-cards">${preview}</div>
    <button class="big-btn" data-action="start">▶ &nbsp;Begin the Climb</button>
    <div>
      <button class="ghost-btn" data-action="help">How to Play</button>
    </div>
    <div class="seed-line">Run seed <input id="seed-input" value="${esc(state.seed)}" maxlength="24">
      — same seed, same tower. Keys: 1–9 play cards · Enter ends turn.</div>
  </div>`;
}

export function endScreen(state, won) {
  const run = state.run;
  const score = runScore(run, won);
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `<div class="screen">
    ${topBar(state)}
    <div class="center-panel">
      <div style="font-size:84px">${won ? '☀' : '🌊'}</div>
      <div class="panel-title">${won ? 'The Light Holds!' : 'The Lamp Goes Out'}</div>
      <div class="panel-sub">${won
        ? 'The Hollow Tide breaks against the glass and falls back into the sea. Ships you will never see steer home by your light.'
        : 'Salt water over the wick. Somewhere below, the moths are already telling the story — and dealing a new deck.'}</div>
      <div class="end-stats">
        <div class="end-stat"><div class="end-num">${score}</div><div class="end-label">Score</div></div>
        <div class="end-stat"><div class="end-num">${run.fightsWon}</div><div class="end-label">Fights won</div></div>
        <div class="end-stat"><div class="end-num">${run.deck.length}</div><div class="end-label">Deck size</div></div>
        <div class="end-stat"><div class="end-num">${run.relics.length}</div><div class="end-label">Relics</div></div>
        <div class="end-stat"><div class="end-num">${run.shellsEarned}</div><div class="end-label">Shells earned</div></div>
        <div class="end-stat"><div class="end-num">${minutes}m</div><div class="end-label">Climb time</div></div>
      </div>
      <div class="seed-line">Seed: ${esc(run.seed)}</div>
      <button class="big-btn" data-action="restart">↻ &nbsp;New Run</button>
      <button class="ghost-btn" data-action="deck">View Final Deck</button>
    </div>
  </div>`;
}

export function deckOverlay(state) {
  const run = state.run;
  const cards = run.deck.map((c, i) => cardHtml(c.id, c.up, {
    small: true,
    extraClass: state.pickMode ? 'pick-card' : '',
    attrs: state.pickMode ? `data-action="pick-deck-card" data-index="${i}"` : '',
  })).join('');
  const title = state.pickMode === 'upgrade' ? '🔨 Choose a card to upgrade'
    : state.pickMode === 'remove' ? '✂ Choose a card to remove'
    : `🃏 Your Deck (${run.deck.length} cards)`;
  return `<div class="overlay">
    <h2>${title}</h2>
    <div class="card-grid">${cards}</div>
    <div style="margin-top:20px"><button class="big-btn" data-action="close-overlay">${state.pickMode ? 'Cancel' : 'Close'}</button></div>
  </div>`;
}

export function helpOverlay() {
  return `<div class="overlay">
    <h2>🏮 How to Play Saltglass</h2>
    <div class="help-box">
      <p>You are the keeper. Climb <b>8 floors</b> of branching rooms, then face <b>The Hollow Tide</b> in the lamp room.</p>
      <ul>
        <li><b>Combat:</b> each turn you draw 5 cards and gain 3 🔥 Flame. Click a card to play it;
          attack cards then ask you to click an enemy. Keys <b>1–9</b> select cards, <b>Enter</b> ends the turn.</li>
        <li><b>Intents:</b> the bubble over each enemy is its next move — ⚔ damage, 🛡 block, ▲ buff,
          ≋ Weak, ◎ Exposed, 📄 a Soggy Page into your discard. Plan around it: block the big hit,
          kill the buffer first.</li>
        <li><b>Statuses:</b> ♨ Burn ticks every turn. ◎ Exposed takes +50% attack damage.
          ≋ Weak deals −25%. ▲ Might adds damage. ⬢ Guard grants Block each turn.</li>
        <li><b>Deckbuilding:</b> after each fight, draft 1 of 3 cards (or skip). Elites and treasure
          grant relics. Rests heal or upgrade. Shops sell cards, relics, tonics and card removal.</li>
        <li><b>Combos:</b> Salt Hook (Exposed) into Anchor Drop. Oil Slick + Flare while Tidewall holds.
          Cheap cards feed Glass Shards. Powers bend the whole fight — play them early.</li>
        <li><b>Tonics</b> (top bar) are free to use in combat. Block vanishes at the start of your
          next turn unless the Storm Glass says otherwise.</li>
      </ul>
    </div>
    <div style="margin-top:20px"><button class="big-btn" data-action="close-overlay">Back to the Light</button></div>
  </div>`;
}

export function renderApp(state) {
  let html = '';
  switch (state.screen) {
    case 'title': html = titleScreen(state); break;
    case 'map': html = mapScreen(state); break;
    case 'combat': html = combatScreen(state); break;
    case 'reward': html = rewardScreen(state); break;
    case 'rest': html = restScreen(state); break;
    case 'shop': html = shopScreen(state); break;
    case 'event': html = eventScreen(state); break;
    case 'treasure': html = treasureScreen(state); break;
    case 'victory': html = endScreen(state, true); break;
    case 'gameover': html = endScreen(state, false); break;
    default: html = titleScreen(state);
  }
  if (state.overlay === 'deck') html += deckOverlay(state);
  if (state.overlay === 'help') html += helpOverlay();
  return html;
}
