// BISCUIT sounds: tiny WebAudio bleeps, all optional, all guarded.
// If the browser blocks audio (autoplay policy, no device), every call is a no-op.
let ctx = null;
let muted = false;
let ambientNodes = null;

function ac() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone(freq, dur, type, vol, slideTo, delay) {
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch (e) { /* silence is also a sound */ }
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08, 520); },
  pickup() { tone(523, 0.09, 'sine', 0.12); tone(784, 0.12, 'sine', 0.12, null, 0.07); },
  combine() { tone(392, 0.1, 'triangle', 0.1); tone(587, 0.14, 'triangle', 0.1, null, 0.08); },
  bake() { tone(196, 0.35, 'sine', 0.1, 147); tone(1046, 0.2, 'sine', 0.08, null, 0.3); },
  stamp() { tone(880, 0.08, 'square', 0.05); tone(1318, 0.18, 'sine', 0.12, null, 0.06); },
  bell() { tone(1175, 0.7, 'sine', 0.14); tone(1760, 0.5, 'sine', 0.06, null, 0.02); tone(1175, 0.7, 'sine', 0.1, null, 0.45); },
  meow() { tone(620, 0.22, 'sawtooth', 0.05, 880); tone(880, 0.18, 'sawtooth', 0.04, 540, 0.2); },
  splash() { tone(300, 0.25, 'sine', 0.08, 90); },
  pop() { tone(900, 0.05, 'square', 0.06, 1400); },
  fail() { tone(220, 0.16, 'triangle', 0.08, 180); },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, null, i * 0.13));
    tone(1318, 0.5, 'sine', 0.12, null, 0.55);
  },
};

export function setMuted(m) {
  muted = !!m;
  if (muted) stopAmbient();
  return muted;
}
export function isMuted() { return muted; }

// A very quiet night pad: two slow detuned triangles through a lowpass.
export function startAmbient() {
  const c = ac();
  if (!c || ambientNodes) return;
  try {
    const g = c.createGain();
    g.gain.value = 0.0;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 420;
    const o1 = c.createOscillator(); o1.type = 'triangle'; o1.frequency.value = 130.81;
    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 196.0;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
    const lg = c.createGain(); lg.gain.value = 0.008;
    lfo.connect(lg).connect(g.gain);
    o1.connect(f); o2.connect(f); f.connect(g).connect(c.destination);
    o1.start(); o2.start(); lfo.start();
    g.gain.linearRampToValueAtTime(0.018, c.currentTime + 2.5);
    ambientNodes = { g, o1, o2, lfo };
  } catch (e) { ambientNodes = null; }
}

export function stopAmbient() {
  if (!ambientNodes) return;
  try {
    const c = ctx;
    ambientNodes.g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.4);
    const n = ambientNodes;
    setTimeout(() => { try { n.o1.stop(); n.o2.stop(); n.lfo.stop(); } catch (e) {} }, 500);
  } catch (e) { /* already quiet */ }
  ambientNodes = null;
}
