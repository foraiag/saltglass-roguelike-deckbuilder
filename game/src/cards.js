// The card pool: attacks, skills and powers for the keeper's lantern deck.
// fx is a small effect vocabulary that combat.js interprets; `up` overrides
// fields when the card is upgraded at a rest site.
export const CARDS = {
  // ---- starter ----
  wick_strike: { name: 'Wick Strike', cost: 1, type: 'attack', rarity: 'starter', icon: '🕯', target: 'enemy',
    fx: { dmg: 6 }, up: { dmg: 9 }, text: (f) => `Deal ${f.dmg} damage.` },
  glass_guard: { name: 'Glass Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '🪟', target: 'self',
    fx: { block: 5 }, up: { block: 8 }, text: (f) => `Gain ${f.block} Block.` },
  flare: { name: 'Flare', cost: 1, type: 'attack', rarity: 'starter', icon: '✺', target: 'all',
    fx: { dmg: 4, burnAll: 1 }, up: { dmg: 6, burnAll: 2 },
    text: (f) => `Deal ${f.dmg} damage to ALL enemies. Apply ${f.burnAll} Burn to all.` },
  deep_breath: { name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'starter', icon: '≋', target: 'self',
    fx: { draw: 2 }, up: { draw: 3 }, text: (f) => `Draw ${f.draw} cards.` },

  // ---- common ----
  brine_jab: { name: 'Brine Jab', cost: 0, type: 'attack', rarity: 'common', icon: '🗡', target: 'enemy',
    fx: { dmg: 4 }, up: { dmg: 6 }, text: (f) => `Deal ${f.dmg} damage.` },
  salt_hook: { name: 'Salt Hook', cost: 1, type: 'attack', rarity: 'common', icon: '⚓', target: 'enemy',
    fx: { dmg: 5, exposed: 2 }, up: { dmg: 7, exposed: 3 },
    text: (f) => `Deal ${f.dmg} damage. Apply ${f.exposed} Exposed.` },
  gullshot: { name: 'Gullshot', cost: 1, type: 'attack', rarity: 'common', icon: '🪶', target: 'enemy',
    fx: { dmg: 3, hits: 2 }, up: { dmg: 4 }, text: (f) => `Deal ${f.dmg} damage ${f.hits} times.` },
  ember_toss: { name: 'Ember Toss', cost: 1, type: 'attack', rarity: 'common', icon: '♨', target: 'enemy',
    fx: { dmg: 5, burn: 2 }, up: { dmg: 7, burn: 3 },
    text: (f) => `Deal ${f.dmg} damage. Apply ${f.burn} Burn.` },
  anchor_drop: { name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'common', icon: '⚓', target: 'enemy',
    fx: { dmg: 15 }, up: { dmg: 20 }, text: (f) => `Deal ${f.dmg} damage.` },
  riptide: { name: 'Riptide', cost: 1, type: 'attack', rarity: 'common', icon: '🌊', target: 'enemy',
    fx: { dmg: 8, killDraw: 2 }, up: { dmg: 11 },
    text: (f) => `Deal ${f.dmg} damage. If this kills, draw ${f.killDraw} cards.` },
  oilskin: { name: 'Oilskin', cost: 1, type: 'skill', rarity: 'common', icon: '🧥', target: 'self',
    fx: { block: 7, draw: 1 }, up: { block: 10 },
    text: (f) => `Gain ${f.block} Block. Draw ${f.draw} card.` },
  duck_cover: { name: 'Duck & Cover', cost: 0, type: 'skill', rarity: 'common', icon: '⛱', target: 'self',
    fx: { block: 4 }, up: { block: 6 }, text: (f) => `Gain ${f.block} Block.` },
  steady_hand: { name: 'Steady Hand', cost: 1, type: 'skill', rarity: 'common', icon: '✋', target: 'self',
    fx: { draw: 2, block: 3 }, up: { draw: 3 },
    text: (f) => `Draw ${f.draw} cards. Gain ${f.block} Block.` },
  patch_lens: { name: 'Patch the Lens', cost: 1, type: 'skill', rarity: 'common', icon: '🔧', target: 'self',
    fx: { heal: 5, exhaust: true }, up: { heal: 8 },
    text: (f) => `Heal ${f.heal} HP. Exhaust.` },
  signal_mirror: { name: 'Signal Mirror', cost: 0, type: 'skill', rarity: 'common', icon: '🪞', target: 'self',
    fx: { energyNext: 1, exhaust: true }, up: { energyNext: 2 },
    text: (f) => `Gain ${f.energyNext} Flame next turn. Exhaust.` },
  dim_the_lamp: { name: 'Dim the Lamp', cost: 1, type: 'skill', rarity: 'common', icon: '🌑', target: 'enemy',
    fx: { weak: 2, block: 4 }, up: { weak: 3, block: 6 },
    text: (f) => `Apply ${f.weak} Weak. Gain ${f.block} Block.` },

  // ---- uncommon ----
  bell_toll: { name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🔔', target: 'all',
    fx: { dmg: 10, weakAll: 1 }, up: { dmg: 13, weakAll: 2 },
    text: (f) => `Deal ${f.dmg} damage to ALL enemies. Apply ${f.weakAll} Weak to all.` },
  lens_arc: { name: 'Arc of the Lens', cost: 1, type: 'attack', rarity: 'uncommon', icon: '⚡', target: 'enemy',
    fx: { dmg: 7, arc: 5 }, up: { dmg: 9, arc: 7 },
    text: (f) => `Deal ${f.dmg} damage. Arc ${f.arc} damage to another enemy.` },
  glass_shards: { name: 'Glass Shards', cost: 1, type: 'attack', rarity: 'uncommon', icon: '◆', target: 'enemy',
    fx: { dmgPerHand: 2 }, up: { dmgPerHand: 3 },
    text: (f) => `Deal ${f.dmgPerHand} damage for each card in your hand.` },
  harpoon_line: { name: 'Harpoon Line', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🎯', target: 'enemy',
    fx: { dmg: 12, exposed: 2, draw: 1 }, up: { dmg: 16 },
    text: (f) => `Deal ${f.dmg} damage. Apply ${f.exposed} Exposed. Draw ${f.draw} card.` },
  tidewall: { name: 'Tidewall', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🧱', target: 'self',
    fx: { block: 15 }, up: { block: 20 }, text: (f) => `Gain ${f.block} Block.` },
  oil_slick: { name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🛢', target: 'all',
    fx: { burnAll: 3 }, up: { burnAll: 4 },
    text: (f) => `Apply ${f.burnAll} Burn to ALL enemies.` },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: '💨', target: 'self',
    fx: { heal: 6, draw: 2, exhaust: true }, up: { heal: 9, draw: 3 },
    text: (f) => `Heal ${f.heal} HP. Draw ${f.draw} cards. Exhaust.` },
  read_the_storm: { name: 'Read the Storm', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🧭', target: 'self',
    fx: { draw: 2, exhaust: true }, up: { cost: 0, draw: 3 },
    text: (f) => `Draw ${f.draw} cards. Exhaust.` },
  furnace_heart: { name: 'Furnace Heart', cost: 2, type: 'power', rarity: 'uncommon', icon: '🔥', target: 'self',
    fx: { might: 2 }, up: { might: 3 },
    text: (f) => `Gain ${f.might} Might. Your attacks hit harder all fight.` },
  keepers_resolve: { name: "Keeper's Resolve", cost: 1, type: 'power', rarity: 'uncommon', icon: '⬢', target: 'self',
    fx: { guard: 3 }, up: { guard: 4 },
    text: (f) => `Gain ${f.guard} Guard. Block at the start of every turn.` },
  kindled_wick: { name: 'Kindled Wick', cost: 1, type: 'power', rarity: 'uncommon', icon: '🕯', target: 'self',
    fx: { burnOnAttack: 1 }, up: { burnOnAttack: 2 },
    text: (f) => `Your attacks apply ${f.burnOnAttack} Burn.` },

  // ---- rare ----
  sun_in_a_jar: { name: 'Sun in a Jar', cost: 3, type: 'attack', rarity: 'rare', icon: '☀', target: 'all',
    fx: { dmg: 19, burnAll: 3, exhaust: true }, up: { dmg: 25, burnAll: 4 },
    text: (f) => `Deal ${f.dmg} damage to ALL enemies. Apply ${f.burnAll} Burn to all. Exhaust.` },
  leviathan_tooth: { name: "Leviathan's Tooth", cost: 2, type: 'attack', rarity: 'rare', icon: '🦷', target: 'enemy',
    fx: { dmg: 23, healFromDmg: 0.5 }, up: { dmg: 30 },
    text: (f) => `Deal ${f.dmg} damage. Heal half the unblocked damage.` },
  turn_the_tide: { name: 'Turn the Tide', cost: 1, type: 'skill', rarity: 'rare', icon: '↩', target: 'self',
    fx: { blockFromIntent: 6 }, up: { blockFromIntent: 12 },
    text: (f) => `Gain Block equal to the largest enemy intent, +${f.blockFromIntent}.` },
  ninth_bell: { name: 'The Ninth Bell', cost: 2, type: 'power', rarity: 'rare', icon: '🔔', target: 'self',
    fx: { energyPerTurn: 1 }, up: { cost: 1 },
    text: () => `Gain 1 extra Flame every turn.` },
  perfect_lens: { name: 'Perfect Lens', cost: 1, type: 'power', rarity: 'rare', icon: '🔍', target: 'self',
    fx: { exposedBonus: 4 }, up: { exposedBonus: 6 },
    text: (f) => `Your attacks deal ${f.exposedBonus} extra damage to Exposed enemies.` },
  storm_choir: { name: 'Storm Choir', cost: 2, type: 'attack', rarity: 'rare', icon: '🎵', target: 'all',
    fx: { dmg: 7, hits: 2, weakAll: 1 }, up: { dmg: 9 },
    text: (f) => `Deal ${f.dmg} damage to ALL enemies ${f.hits} times. Apply ${f.weakAll} Weak to all.` },

  prism_split: { name: 'Prism Split', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🔷', target: 'enemy',
    fx: { dmg: 6, arc: 6, draw: 1 }, up: { dmg: 8, arc: 8 },
    text: (f) => `Deal ${f.dmg} damage. Arc ${f.arc} to another enemy. Draw ${f.draw} card.` },
  undertow: { name: 'Undertow', cost: 1, type: 'skill', rarity: 'common', icon: '🌀', target: 'enemy',
    fx: { exposed: 2, weak: 2, block: 4 }, up: { exposed: 3, weak: 3, block: 6 },
    text: (f) => `Apply ${f.exposed} Exposed and ${f.weak} Weak. Gain ${f.block} Block.` },
  moth_lantern: { name: 'Moth Lantern', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🏮', target: 'self',
    fx: { block: 8, energyNext: 1 }, up: { block: 11 },
    text: (f) => `Gain ${f.block} Block. Gain ${f.energyNext} Flame next turn.` },
  cathedral_bell: { name: 'Cathedral Bell', cost: 2, type: 'power', rarity: 'rare', icon: '⛪', target: 'self',
    fx: { guard: 3, might: 1, draw: 1 }, up: { guard: 4, might: 2 },
    text: (f) => `Gain ${f.guard} Guard and ${f.might} Might. Draw ${f.draw} card.` },

  // ---- status (foisted on you) ----
  soggy_page: { name: 'Soggy Page', cost: 99, type: 'status', rarity: 'status', icon: '📄', target: 'none',
    fx: { unplayable: true }, up: {},
    text: () => `Unplayable. It drips on the other cards.` },
};

export const STARTER_DECK = [
  'wick_strike', 'wick_strike', 'wick_strike', 'wick_strike',
  'glass_guard', 'glass_guard', 'glass_guard', 'glass_guard',
  'flare', 'deep_breath',
];

export function cardDef(id, upgraded = false) {
  const base = CARDS[id];
  if (!base) throw new Error(`unknown card ${id}`);
  const fx = { ...base.fx, ...(upgraded ? base.up : {}) };
  const cost = upgraded && base.up.cost !== undefined ? base.up.cost : base.cost;
  return {
    id, name: base.name + (upgraded ? '+' : ''), cost, type: base.type,
    rarity: base.rarity, icon: base.icon, target: base.target, fx,
    text: base.text(fx), upgraded,
  };
}

export function draftPool() {
  return Object.keys(CARDS).filter((id) => ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));
}

export function rollDraft(rng, count, floor = 0) {
  const pool = draftPool();
  const rareChance = 0.06 + floor * 0.012;
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rarity = rng.weighted([['common', 62], ['uncommon', 32], ['rare', rareChance * 100]]);
    const options = pool.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (options.length) out.push(rng.pick(options));
  }
  return out;
}

export const CARD_PRICE = { common: 45, uncommon: 75, rare: 150 };

export const RELICS = {
  brass_astrolabe: { name: 'Brass Astrolabe', icon: '🧭', text: 'Draw 2 extra cards on the first turn of each fight.' },
  salt_heart:      { name: 'Salt Heart', icon: '🫀', text: '+14 max HP, and heal 14 now.' },
  ember_wick:      { name: 'Ember Wick', icon: '♨', text: 'Your Burn deals +1 damage each tick.' },
  gull_feather:    { name: 'Gull Feather', icon: '🪶', text: 'Your first attack each fight costs 0 Flame.' },
  iron_kettle:     { name: 'Iron Kettle', icon: '🫖', text: 'Heal 3 HP after every fight.' },
  storm_glass:     { name: 'Storm Glass', icon: '⏳', text: 'Half your Block carries into your next turn.' },
  ledger_of_tides: { name: 'Ledger of Tides', icon: '📒', text: 'Earn 40% more shells from fights.' },
  glass_eye:       { name: 'Glass Eye', icon: '👁', text: 'Card rewards offer 1 extra card.' },
  mothwing_cloak:  { name: 'Mothwing Cloak', icon: '🦋', text: 'Enemies start each fight with 1 Weak.' },
  ninth_key:       { name: 'The Ninth Key', icon: '🗝', text: '+1 Flame on the first turn of elite and boss fights.' },
  bell_clapper:    { name: 'Bell Clapper', icon: '🔔', text: 'Start each fight with 6 Block.' },
  drowned_crown:   { name: 'Drowned Crown', icon: '♛', text: 'Start each fight with 1 Might.' },
};

export const TONICS = {
  healing: { name: 'Healing Draught', icon: '🧪', text: 'Heal 14 HP.', price: 40 },
  fire_oil: { name: 'Fire Oil', icon: '🍶', text: 'Deal 14 damage to ALL enemies.', price: 45 },
  flame:   { name: 'Flame Tonic', icon: '🔥', text: 'Gain 2 Flame this turn.', price: 40 },
  aegis:   { name: 'Aegis Salts', icon: '🧂', text: 'Gain 16 Block.', price: 40 },
};
