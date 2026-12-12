// The lighthouse tower: branching rows of rooms ending at the Hollow Tide.
import { MAP_ROWS } from './config.js';

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ id: `r${r}n${i}`, row: r, col: i, kind: kindFor(rng, r), next: [], visited: false });
    }
    rows.push(row);
  }
  // Guarantee the interesting rooms exist on a run.
  ensureKind(rows, 3, 'treasure', rng);
  ensureKind(rows, 5, 'elite', rng);
  ensureKind(rows, 6, 'elite', rng);
  ensureKind(rows, 7, 'rest', rng);
  ensureKind(rows, 4, 'shop', rng);
  const boss = { id: 'boss', row: MAP_ROWS, col: 0, kind: 'boss', next: [], visited: false };
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    const here = rows[r]; const above = rows[r + 1];
    for (const node of here) {
      const targets = new Set();
      const nearest = Math.round((node.col / Math.max(1, here.length - 1)) * (above.length - 1));
      targets.add(nearest);
      if (rng.chance(0.55)) targets.add(Math.max(0, Math.min(above.length - 1, nearest + rng.pick([-1, 1]))));
      node.next = [...targets].sort((a, b) => a - b).map((i) => above[i].id);
    }
    // Every room above must be reachable from somewhere below.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const nearest = Math.round((up.col / Math.max(1, above.length - 1)) * (here.length - 1));
        here[nearest].next.push(up.id);
        here[nearest].next.sort();
      }
    }
  }
  for (const node of rows[MAP_ROWS - 1]) node.next = ['boss'];
  return { rows, boss };
}

function kindFor(rng, row) {
  if (row === 0) return 'battle';
  if (row === 7) return rng.weighted([['rest', 55], ['shop', 25], ['battle', 20]]);
  return rng.weighted([
    ['battle', 46], ['event', 14], ['rest', 12], ['shop', 10],
    ['elite', row >= 3 ? 10 : 0], ['treasure', row >= 2 ? 6 : 0],
  ]);
}

function ensureKind(rows, row, kind, rng) {
  if (rows[row].some((n) => n.kind === kind)) return;
  const node = rng.pick(rows[row].filter((n) => n.kind === 'battle')) || rng.pick(rows[row]);
  node.kind = kind;
}

export function allNodes(map) {
  return [...map.rows.flat(), map.boss];
}
export function nodeById(map, id) {
  return allNodes(map).find((n) => n.id === id) || null;
}
export function reachableIds(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.next.slice() : [];
}
