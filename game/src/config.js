// Saltglass — keeper of the drowned light. Tuning constants in one place.
export const GAME_TITLE = 'SALTGLASS';
export const GAME_SUBTITLE = 'Keeper of the Drowned Light';
export const PLAYER_MAX_HP = 80;
export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const MAP_ROWS = 8; // rows 0..7, then the boss room
export const START_SHELLS = 55;
export const TONIC_SLOTS = 3;

export const NODE_KINDS = {
  battle:   { icon: '⚔', label: 'Battle',   blurb: 'Storm-things nest here.' },
  elite:    { icon: '☠', label: 'Elite',    blurb: 'A named horror. It guards a relic.' },
  rest:     { icon: '☕', label: 'Rest',     blurb: 'Mend, or hone a card by lamplight.' },
  shop:     { icon: '◉', label: 'Shop',     blurb: 'The moth-merchant trades in shells.' },
  event:    { icon: '?', label: 'Event',    blurb: 'Something glitters in the spray.' },
  treasure: { icon: '✦', label: 'Treasure', blurb: 'A drowned reliquary, unguarded.' },
  boss:     { icon: '♛', label: 'The Hollow Tide', blurb: 'It has come to put out the light.' },
};

export const STATUS_INFO = {
  burn:    { icon: '♨', name: 'Burn',    text: 'Takes this much damage at turn start, then Burn falls by 1.' },
  exposed: { icon: '◎', name: 'Exposed', text: 'Takes 50% more damage from attacks.' },
  weak:    { icon: '≋', name: 'Weak',    text: 'Deals 25% less attack damage.' },
  might:   { icon: '▲', name: 'Might',   text: 'Attacks deal this much more damage.' },
  guard:   { icon: '⬢', name: 'Guard',   text: 'Gains this much Block at turn start.' },
};
