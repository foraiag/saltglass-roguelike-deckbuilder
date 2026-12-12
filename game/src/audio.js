// Procedural WebAudio: card snaps, bell tolls, spray and coin-shells.
// No audio files, nothing loads over the network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.max(1, ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card: () => { noise(0.09, 0.05); tone(520, 0.08, 'triangle', 0.05, 760); },
  hit: () => { noise(0.14, 0.12); tone(150, 0.16, 'square', 0.07, 70); },
  block: () => { tone(320, 0.12, 'triangle', 0.1, 240); noise(0.06, 0.04); },
  hurt: () => { tone(220, 0.22, 'sawtooth', 0.08, 110); },
  heal: () => { tone(523, 0.18, 'sine', 0.09); tone(784, 0.24, 'sine', 0.09, null, 0.09); },
  bell: () => { tone(392, 0.7, 'sine', 0.14); tone(587, 0.5, 'sine', 0.07); tone(1175, 0.3, 'sine', 0.04); },
  coin: () => { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.07); },
  power: () => { tone(262, 0.3, 'triangle', 0.1, 523); tone(784, 0.35, 'sine', 0.08, null, 0.12); },
  death: () => { noise(0.4, 0.1); tone(330, 0.45, 'sine', 0.09, 82); },
  turn: () => tone(440, 0.1, 'triangle', 0.06, 554),
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, null, i * 0.13)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, null, i * 0.18)); },
};
