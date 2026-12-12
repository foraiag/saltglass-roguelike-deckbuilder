// Original SVG portraits for the keeper and the storm-things. No assets:
// every creature is drawn from layered shapes in its own hue.
function eyes(x1, x2, y, r = 5) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="#ffe9a8"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#ffe9a8"/>
    <circle cx="${x1}" cy="${y}" r="${r * 0.45}" fill="#14100a"/><circle cx="${x2}" cy="${y}" r="${r * 0.45}" fill="#14100a"/>`;
}

const BODIES = {
  gull: (c, d) => `
    <path d="M100 78 Q30 30 8 66 Q46 74 62 96 Q40 92 26 108 Q66 116 92 104 Z" fill="${d}"/>
    <path d="M100 78 Q170 30 192 66 Q154 74 138 96 Q160 92 174 108 Q134 116 108 104 Z" fill="${d}"/>
    <ellipse cx="100" cy="112" rx="34" ry="46" fill="${c}"/>
    <circle cx="100" cy="66" r="26" fill="${c}"/>
    <path d="M88 76 L100 108 L112 76 Q100 84 88 76Z" fill="#f2a541"/>
    ${eyes(90, 110, 60, 5)}
    <path d="M78 150 l-8 22 M122 150 l8 22" stroke="#f2a541" stroke-width="5" stroke-linecap="round"/>`,
  crawler: (c, d) => `
    <path d="M30 150 Q20 84 72 62 Q100 40 128 62 Q180 84 170 150 Q100 132 30 150Z" fill="${c}"/>
    <path d="M44 118 Q100 96 156 118 M56 92 Q100 72 144 92" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="72" cy="70" r="9" fill="${d}"/><circle cx="128" cy="70" r="9" fill="${d}"/>
    ${eyes(72, 128, 70, 6)}
    <path d="M70 132 q30 14 60 0" stroke="#0d1b1e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M36 148 l-16 18 M164 148 l16 18 M66 156 l-6 20 M134 156 l6 20" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`,
  moth: (c, d) => `
    <ellipse cx="52" cy="84" rx="46" ry="30" fill="${d}" transform="rotate(-28 52 84)"/>
    <ellipse cx="148" cy="84" rx="46" ry="30" fill="${d}" transform="rotate(28 148 84)"/>
    <ellipse cx="60" cy="130" rx="34" ry="22" fill="${c}" opacity=".75" transform="rotate(24 60 130)"/>
    <ellipse cx="140" cy="130" rx="34" ry="22" fill="${c}" opacity=".75" transform="rotate(-24 140 130)"/>
    <circle cx="48" cy="80" r="10" fill="#ffe9a8" opacity=".85"/><circle cx="152" cy="80" r="10" fill="#ffe9a8" opacity=".85"/>
    <ellipse cx="100" cy="112" rx="20" ry="52" fill="${c}"/>
    <path d="M92 62 Q74 30 52 26 M108 62 Q126 30 148 26" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eyes(92, 108, 74, 5)}`,
  eel: (c, d) => `
    <path d="M100 176 Q40 150 58 108 Q74 70 118 78 Q156 86 142 48 Q134 24 108 20" fill="none" stroke="${c}" stroke-width="30" stroke-linecap="round"/>
    <path d="M100 176 Q40 150 58 108 Q74 70 118 78" fill="none" stroke="${d}" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <circle cx="106" cy="22" r="17" fill="#ffd76a"/>
    <circle cx="106" cy="22" r="26" fill="#ffd76a" opacity=".25"/>
    <circle cx="128" cy="58" r="20" fill="${c}"/>
    ${eyes(120, 138, 54, 5)}
    <path d="M116 72 q12 8 24 0" stroke="#0d1b1e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  chorister: (c, d) => `
    <path d="M100 30 Q146 52 142 112 L150 178 L50 178 L58 112 Q54 52 100 30Z" fill="${d}"/>
    <path d="M100 44 Q132 62 128 108 L132 164 L68 164 L72 108 Q68 62 100 44Z" fill="${c}"/>
    <circle cx="100" cy="84" r="26" fill="#d9e6e2"/>
    <ellipse cx="100" cy="98" rx="9" ry="13" fill="#12262b"/>
    ${eyes(90, 110, 76, 4)}
    <path d="M64 140 q36 -16 72 0" stroke="#ffe9a8" stroke-width="5" fill="none"/>
    <text x="152" y="70" font-size="30" fill="#ffe9a8">♪</text>
    <text x="34" y="104" font-size="22" fill="#ffe9a8" opacity=".8">♫</text>`,
  crab: (c, d) => `
    <ellipse cx="100" cy="118" rx="58" ry="42" fill="${c}"/>
    <path d="M52 104 Q100 78 148 104 M60 132 Q100 112 140 132" stroke="${d}" stroke-width="6" fill="none"/>
    <circle cx="34" cy="78" r="24" fill="${d}"/><circle cx="166" cy="78" r="24" fill="${d}"/>
    <path d="M22 62 L44 84 M178 62 L156 84" stroke="#eaf6f4" stroke-width="6" stroke-linecap="round"/>
    <path d="M84 82 L78 56 M116 82 L122 56" stroke="${d}" stroke-width="6" stroke-linecap="round"/>
    ${eyes(78, 122, 52, 6)}
    <path d="M52 152 l-24 16 M148 152 l24 16 M76 158 l-10 18 M124 158 l10 18" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`,
  acolyte: (c, d) => `
    <path d="M100 26 Q142 48 138 104 L146 178 L54 178 L62 104 Q58 48 100 26Z" fill="${c}"/>
    <path d="M100 26 Q126 66 100 104 Q74 66 100 26Z" fill="${d}"/>
    <circle cx="100" cy="76" r="22" fill="#cfe0ea"/>
    ${eyes(92, 108, 72, 4)}
    <path d="M88 94 q12 6 24 0" stroke="#12262b" stroke-width="4" fill="none"/>
    <circle cx="100" cy="138" r="17" fill="none" stroke="#ffe9a8" stroke-width="5"/>
    <path d="M86 138 q14 -12 28 0 q-14 12 -28 0Z" fill="#ffe9a8"/>`,
  herald: (c, d) => `
    <path d="M100 84 Q22 20 6 58 Q44 66 60 96 Q34 92 20 116 Q68 122 94 108Z" fill="${d}"/>
    <path d="M100 84 Q178 20 194 58 Q156 66 140 96 Q166 92 180 116 Q132 122 106 108Z" fill="${d}"/>
    <ellipse cx="100" cy="120" rx="36" ry="52" fill="${c}"/>
    <circle cx="100" cy="70" r="27" fill="${c}"/>
    <path d="M84 52 L100 22 L116 52 L104 58 L100 40 L96 58Z" fill="#ffd76a"/>
    ${eyes(90, 110, 68, 5)}
    <path d="M100 84 L88 116 L104 112 L94 140 L118 104 L102 106Z" fill="#ffe9a8"/>`,
  widow: (c, d) => `
    <path d="M100 18 Q138 44 134 92 Q130 128 100 140 Q70 128 66 92 Q62 44 100 18Z" fill="${c}"/>
    <path d="M66 92 Q100 112 134 92 L142 120 Q100 146 58 120Z" fill="${d}"/>
    <circle cx="100" cy="150" r="15" fill="#ffd76a"/>
    <path d="M58 70 Q22 96 30 140 M142 70 Q178 96 170 140 M66 118 Q36 146 44 178 M134 118 Q164 146 156 178" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eyes(88, 112, 78, 6)}
    <path d="M86 104 q14 10 28 0" stroke="#1c0f1e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  tide: (c, d) => `
    <path d="M8 178 Q4 84 62 52 Q52 18 96 10 Q140 4 148 44 Q196 66 192 178 Q150 158 118 178 Q84 156 52 178 Q28 164 8 178Z" fill="${c}"/>
    <path d="M26 160 Q60 128 96 152 Q132 126 174 154" stroke="${d}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M40 108 Q76 82 112 104 Q142 86 168 104" stroke="${d}" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/>
    <circle cx="76" cy="74" r="11" fill="#ffe9a8"/><circle cx="126" cy="74" r="11" fill="#ffe9a8"/>
    <circle cx="76" cy="74" r="5" fill="#0a1418"/><circle cx="126" cy="74" r="5" fill="#0a1418"/>
    <ellipse cx="101" cy="116" rx="17" ry="24" fill="#0a1418"/>
    <path d="M62 34 q10 -16 26 -12 M118 26 q16 -8 26 6" stroke="#eaf6f4" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

export function creatureArt(art, hue) {
  const c = `hsl(${hue} 42% 52%)`;
  const d = `hsl(${hue} 48% 34%)`;
  const body = (BODIES[art] || BODIES.gull)(c, d);
  return `<svg viewBox="0 0 200 190" class="creature-svg" aria-hidden="true">
    <ellipse cx="100" cy="178" rx="66" ry="10" fill="rgba(0,0,0,.35)"/>
    ${body}</svg>`;
}

export function keeperArt() {
  return `<svg viewBox="0 0 200 210" class="creature-svg" aria-hidden="true">
    <ellipse cx="100" cy="198" rx="58" ry="9" fill="rgba(0,0,0,.4)"/>
    <path d="M100 34 Q140 56 136 112 L144 192 L56 192 L64 112 Q60 56 100 34Z" fill="#274b5c"/>
    <path d="M100 34 Q140 56 136 112 L140 160 L60 160 L64 112 Q60 56 100 34Z" fill="#31657c"/>
    <circle cx="100" cy="78" r="25" fill="#e8c39a"/>
    <path d="M70 66 Q100 38 130 66 L136 58 Q100 26 64 58Z" fill="#f2a541"/>
    <circle cx="91" cy="78" r="3.5" fill="#241a10"/><circle cx="109" cy="78" r="3.5" fill="#241a10"/>
    <path d="M90 92 q10 6 20 0" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M132 116 Q158 124 160 148" stroke="#e8c39a" stroke-width="11" fill="none" stroke-linecap="round"/>
    <rect x="146" y="146" width="30" height="38" rx="6" fill="#3a2c18"/>
    <rect x="152" y="153" width="18" height="24" rx="4" fill="#ffd76a"/>
    <circle cx="161" cy="165" r="20" fill="#ffd76a" opacity=".28"/>
    <path d="M146 146 q15 -14 30 0" stroke="#3a2c18" stroke-width="5" fill="none"/>
    <path d="M68 128 q32 12 64 0" stroke="#f2a541" stroke-width="6" fill="none"/>
  </svg>`;
}
