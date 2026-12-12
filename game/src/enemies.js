// Storm-things that climb the lighthouse. Each has a readable move pattern;
// the intent bubble always shows the next move before it lands.
export const ENEMIES = {
  gullwraith: { name: 'Gullwraith', hp: 30, art: 'gull', hue: 205,
    moves: [
      { label: 'Peck', dmg: 7 },
      { label: 'Screech', weakPlayer: 1, might: 1 },
      { label: 'Dive', dmg: 11 },
      { label: 'Peck', dmg: 7 },
    ] },
  brine_crawler: { name: 'Brine Crawler', hp: 38, art: 'crawler', hue: 160,
    moves: [
      { label: 'Slap', dmg: 8 },
      { label: 'Shell Up', block: 10 },
      { label: 'Slap', dmg: 8 },
      { label: 'Crush', dmg: 13 },
    ] },
  moth_of_hours: { name: 'Moth of Hours', hp: 32, art: 'moth', hue: 275,
    moves: [
      { label: 'Dust', weakPlayer: 2 },
      { label: 'Bite', dmg: 5, hits: 2 },
      { label: 'Grow', might: 2 },
      { label: 'Bite', dmg: 5, hits: 2 },
    ] },
  lantern_eel: { name: 'Lantern Eel', hp: 44, art: 'eel', hue: 45,
    moves: [
      { label: 'Shock', dmg: 9 },
      { label: 'Coil', block: 8, might: 1 },
      { label: 'Arc Bite', dmg: 4, hits: 3 },
      { label: 'Shock', dmg: 9 },
    ] },
  drowned_chorister: { name: 'Drowned Chorister', hp: 40, art: 'chorister', hue: 190,
    moves: [
      { label: 'Hymn', mightAll: 1 },
      { label: 'Dissonant Note', dmg: 10 },
      { label: 'Soggy Verse', pages: 1, dmg: 5 },
      { label: 'Dissonant Note', dmg: 10 },
    ] },
  glass_crab: { name: 'Glass Crab', hp: 48, art: 'crab', hue: 175, startBlock: 12,
    moves: [
      { label: 'Pinch', dmg: 12 },
      { label: 'Refract', block: 14 },
      { label: 'Pinch', dmg: 12 },
      { label: 'Shatterclaw', dmg: 8, hits: 2 },
    ] },
  tide_acolyte: { name: 'Tide Acolyte', hp: 36, art: 'acolyte', hue: 220,
    moves: [
      { label: 'Hex', exposedPlayer: 2 },
      { label: 'Bolt', dmg: 9 },
      { label: 'Mend', heal: 10 },
      { label: 'Bolt', dmg: 9 },
    ] },
  storm_herald: { name: 'Storm Herald', hp: 80, art: 'herald', hue: 250, elite: true,
    moves: [
      { label: 'Thunderclap', dmg: 15 },
      { label: 'Gather', might: 2, block: 10 },
      { label: 'Forked Bolt', dmg: 6, hits: 2 },
      { label: 'Screech', weakPlayer: 2, dmg: 6 },
      { label: 'Thunderclap', dmg: 15 },
    ] },
  bell_widow: { name: 'Bell Widow', hp: 76, art: 'widow', hue: 320, elite: true,
    moves: [
      { label: 'Toll', dmg: 12, pages: 1 },
      { label: 'Veil', block: 16 },
      { label: 'Peal', dmg: 5, hits: 3 },
      { label: 'Toll', dmg: 12, pages: 1 },
    ] },
  hollow_tide: { name: 'The Hollow Tide', hp: 128, art: 'tide', hue: 210, boss: true,
    moves: [
      { label: 'Undertow', dmg: 14 },
      { label: 'Rising Water', might: 2 },
      { label: 'Drown the Page', pages: 2, dmg: 7 },
      { label: 'Breaker', dmg: 21 },
      { label: 'Undertow', dmg: 14 },
      { label: 'Cold Embrace', weakPlayer: 2, exposedPlayer: 2 },
    ] },
};

export function intentOf(enemy) {
  const move = enemy.def.moves[enemy.moveIndex % enemy.def.moves.length];
  const might = enemy.status.might || 0;
  const weakMult = enemy.status.weak > 0 ? 0.75 : 1;
  const perHit = move.dmg ? Math.floor((move.dmg + might) * weakMult) : 0;
  const parts = [];
  if (move.dmg) parts.push({ icon: '⚔', text: move.hits > 1 ? `${perHit}×${move.hits}` : `${perHit}` });
  if (move.block) parts.push({ icon: '🛡', text: `${move.block}` });
  if (move.might || move.mightAll) parts.push({ icon: '▲', text: `+${move.might || move.mightAll} Might` });
  if (move.weakPlayer) parts.push({ icon: '≋', text: `${move.weakPlayer} Weak` });
  if (move.exposedPlayer) parts.push({ icon: '◎', text: `${move.exposedPlayer} Exposed` });
  if (move.pages) parts.push({ icon: '📄', text: `+${move.pages} Page` });
  if (move.heal) parts.push({ icon: '✚', text: `Heal ${move.heal}` });
  return { move, perHit, parts, label: move.label };
}

export function encounterFor(rng, kind, floor) {
  if (kind === 'boss') return ['hollow_tide'];
  if (kind === 'elite') return [rng.pick(['storm_herald', 'bell_widow'])];
  const early = [['gullwraith'], ['brine_crawler'], ['moth_of_hours'], ['gullwraith', 'moth_of_hours']];
  const mid = [['lantern_eel'], ['drowned_chorister', 'gullwraith'], ['glass_crab'], ['tide_acolyte', 'brine_crawler'], ['moth_of_hours', 'moth_of_hours']];
  const late = [['glass_crab', 'tide_acolyte'], ['lantern_eel', 'drowned_chorister'], ['brine_crawler', 'brine_crawler'], ['glass_crab', 'moth_of_hours']];
  const table = floor <= 1 ? early : floor <= 4 ? mid : late;
  return rng.pick(table).slice();
}

export function scaleHp(base, floor, kind) {
  if (kind === 'boss') return base;
  const mult = 1 + floor * (kind === 'elite' ? 0.02 : 0.035);
  return Math.round(base * mult);
}
