// Efectos de sonido sintetizados con Web Audio (sin archivos).
// Si en Supabase la tabla `sounds` tiene una URL para una clave, se usa ese
// archivo en lugar del sonido sintetizado.

export const SOUNDS = [
  { key: 'trueno',    name: 'Trueno',    emoji: '⛈️', color: '#6c7ae0' },
  { key: 'lluvia',    name: 'Lluvia',    emoji: '🌧️', color: '#5aa9e6' },
  { key: 'viento',    name: 'Viento',    emoji: '🌬️', color: '#7fc8de' },
  { key: 'pajaros',   name: 'Pájaros',   emoji: '🐦', color: '#7cc26b' },
  { key: 'aullido',   name: 'Aullido',   emoji: '🐺', color: '#8a8fb0' },
  { key: 'rugido',    name: 'Rugido',    emoji: '🦁', color: '#f0a24b' },
  { key: 'toctoc',    name: 'Toc toc',   emoji: '🚪', color: '#c48a5a' },
  { key: 'pasos',     name: 'Pasos',     emoji: '👣', color: '#b59a7a' },
  { key: 'campana',   name: 'Campana',   emoji: '🔔', color: '#e9b83a' },
  { key: 'magia',     name: 'Magia',     emoji: '✨', color: '#b98af0' },
  { key: 'agua',      name: 'Chapuzón',  emoji: '💦', color: '#3fb8d0' },
  { key: 'burbujas',  name: 'Burbujas',  emoji: '🫧', color: '#6fd0de' },
  { key: 'reloj',     name: 'Reloj',     emoji: '⏰', color: '#e8846b' },
  { key: 'boing',     name: '¡Boing!',   emoji: '🤸', color: '#f57fb0' },
  { key: 'fanfarria', name: 'Fanfarria', emoji: '🎺', color: '#f2994a' },
  { key: 'aplausos',  name: 'Aplausos',  emoji: '👏', color: '#ef6f6c' },
];

let ctx = null, master = null, noise = null;
let overrides = {};
export function setSoundOverrides(map) { overrides = map || {}; }

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Llamar en un gesto del usuario (click) para desbloquear el audio en móviles. */
export function unlockAudio() { try { ac(); } catch { /* sin audio */ } }

function noiseBuf() {
  if (noise) return noise;
  const c = ac(), len = c.sampleRate * 4;
  noise = c.createBuffer(1, len, c.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}

// Envolvente: sube a `peak` en `a` s, mantiene `hold` s, cae hasta t+dur.
function env(g, t, a, peak, dur, hold = 0) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  if (hold > 0) g.gain.setValueAtTime(peak, t + a + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}

function noiseSrc(t, dur, type, freq, q = 1) {
  const c = ac();
  const s = c.createBufferSource();
  s.buffer = noiseBuf(); s.loop = true;
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  const g = c.createGain(); g.gain.value = 0;
  s.connect(f).connect(g).connect(master);
  s.start(t, Math.random() * 3); s.stop(t + dur + 0.05);
  return { s, f, g };
}

function tone(t, dur, type, freq, peak = 0.3, a = 0.01, hold = 0) {
  const c = ac();
  const o = c.createOscillator();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  const g = c.createGain();
  env(g, t, a, peak, dur, hold);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.05);
  return { o, g };
}

function lfo(t, dur, rate, depth, target) {
  const c = ac();
  const o = c.createOscillator(); o.frequency.value = rate;
  const g = c.createGain(); g.gain.value = depth;
  o.connect(g).connect(target);
  o.start(t); o.stop(t + dur + 0.05);
  return g;
}

function distCurve(k) {
  const n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
  return curve;
}

function trumpet(t, d, f) {
  const c = ac();
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
  const fl = c.createBiquadFilter(); fl.type = 'lowpass';
  fl.frequency.setValueAtTime(f * 1.5, t); fl.frequency.linearRampToValueAtTime(f * 5, t + 0.05);
  const g = c.createGain(); env(g, t, 0.02, 0.16, d + 0.05, d * 0.6);
  o.connect(fl).connect(g).connect(master);
  o.start(t); o.stop(t + d + 0.1);
  lfo(t, d, 6, f * 0.01, o.frequency);
}

const FX = {
  trueno(t) {
    const n = noiseSrc(t, 3.2, 'lowpass', 2200, 0.7);
    n.f.frequency.exponentialRampToValueAtTime(120, t + 2.5);
    n.g.gain.setValueAtTime(0.0001, t);
    n.g.gain.exponentialRampToValueAtTime(1, t + 0.03);
    n.g.gain.exponentialRampToValueAtTime(0.3, t + 0.4);
    n.g.gain.linearRampToValueAtTime(0.6, t + 0.7);
    n.g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    const r = noiseSrc(t + 0.15, 3, 'lowpass', 90, 1);
    env(r.g, t + 0.15, 0.3, 1.4, 3);
  },
  lluvia(t) {
    const n = noiseSrc(t, 4.5, 'bandpass', 2600, 0.6);
    env(n.g, t, 0.8, 0.45, 4.5, 2.6);
    for (let i = 0; i < 45; i++) tone(t + 0.3 + Math.random() * 3.6, 0.03, 'sine', 2000 + Math.random() * 3000, 0.05, 0.002);
  },
  viento(t) {
    const n = noiseSrc(t, 4, 'bandpass', 300, 5);
    const f = n.f.frequency;
    f.linearRampToValueAtTime(900, t + 1.2); f.linearRampToValueAtTime(450, t + 2.4);
    f.linearRampToValueAtTime(1100, t + 3.2); f.linearRampToValueAtTime(300, t + 4);
    env(n.g, t, 1, 2.2, 4, 2);
  },
  pajaros(t) {
    for (let k = 0; k < 3; k++) {
      const base = t + k * 0.55, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const tt = base + i * 0.11;
        const { o } = tone(tt, 0.09, 'sine', 2600, 0.18, 0.005);
        o.frequency.exponentialRampToValueAtTime(4200 + Math.random() * 800, tt + 0.07);
      }
    }
  },
  aullido(t) {
    const { o } = tone(t, 2.6, 'triangle', 380, 0.35, 0.4, 1.4);
    o.frequency.exponentialRampToValueAtTime(720, t + 0.8);
    o.frequency.setValueAtTime(720, t + 1.6);
    o.frequency.exponentialRampToValueAtTime(420, t + 2.6);
    lfo(t, 2.6, 5.5, 12, o.frequency);
  },
  rugido(t) {
    const c = ac();
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(120, t + 0.3);
    o.frequency.exponentialRampToValueAtTime(55, t + 1.6);
    const ws = c.createWaveShaper(); ws.curve = distCurve(30);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
    const g = c.createGain(); env(g, t, 0.15, 0.45, 1.7, 0.5);
    o.connect(ws).connect(f).connect(g).connect(master);
    o.start(t); o.stop(t + 1.8);
    lfo(t, 1.7, 28, 40, o.frequency);
    const n = noiseSrc(t, 1.7, 'bandpass', 500, 1.5);
    env(n.g, t, 0.15, 0.6, 1.7, 0.5);
  },
  toctoc(t) {
    [0, 0.22, 0.44].forEach(d => {
      const tt = t + d;
      const n = noiseSrc(tt, 0.12, 'lowpass', 900, 1); env(n.g, tt, 0.003, 0.9, 0.12);
      const { o } = tone(tt, 0.12, 'sine', 160, 0.6, 0.003);
      o.frequency.exponentialRampToValueAtTime(70, tt + 0.1);
    });
  },
  pasos(t) {
    for (let i = 0; i < 6; i++) {
      const tt = t + i * 0.36;
      const n = noiseSrc(tt, 0.14, 'lowpass', 500 + (i % 2) * 150, 1); env(n.g, tt, 0.005, 1, 0.14);
      tone(tt, 0.1, 'sine', 90, 0.4, 0.003);
    }
  },
  campana(t) {
    [[1, 0.3], [2.76, 0.16], [5.4, 0.09], [8.9, 0.05]].forEach(([m, a]) => tone(t, 3.5 / Math.sqrt(m), 'sine', 660 * m, a, 0.004));
    tone(t, 3.5, 'sine', 663, 0.12, 0.004);
  },
  magia(t) {
    [1046, 1318, 1568, 2093, 2637, 3136, 2637, 3520].forEach((f, i) => {
      tone(t + i * 0.07, 0.6, 'sine', f, 0.11, 0.005);
      tone(t + i * 0.07, 0.4, 'triangle', f * 2.01, 0.035, 0.005);
    });
    const n = noiseSrc(t, 1.3, 'highpass', 7000, 1); env(n.g, t, 0.25, 0.08, 1.3);
  },
  agua(t) {
    const n = noiseSrc(t, 0.9, 'bandpass', 1800, 0.8);
    n.f.frequency.exponentialRampToValueAtTime(450, t + 0.8);
    env(n.g, t, 0.01, 1, 0.9);
    FX.burbujas(t + 0.2, 6);
  },
  burbujas(t, count = 12) {
    for (let i = 0; i < count; i++) {
      const tt = t + Math.random() * 1.5, f = 300 + Math.random() * 500;
      const { o } = tone(tt, 0.08, 'sine', f, 0.2, 0.005);
      o.frequency.exponentialRampToValueAtTime(f * 2.5, tt + 0.07);
    }
  },
  reloj(t) {
    for (let i = 0; i < 8; i++) {
      const tt = t + i * 0.5;
      tone(tt, 0.04, 'square', i % 2 ? 1500 : 2100, 0.07, 0.001);
      const n = noiseSrc(tt, 0.03, 'highpass', 3000, 1); env(n.g, tt, 0.001, 0.3, 0.03);
    }
  },
  boing(t) {
    const { o } = tone(t, 0.8, 'sine', 120, 0.4, 0.005);
    o.frequency.exponentialRampToValueAtTime(520, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.75);
    const g = lfo(t, 0.8, 18, 40, o.frequency);
    g.gain.setValueAtTime(40, t); g.gain.linearRampToValueAtTime(0, t + 0.8);
  },
  fanfarria(t) {
    let tt = t;
    [[523, 0.16], [659, 0.16], [784, 0.16], [1046, 0.75]].forEach(([f, d]) => {
      trumpet(tt, d, f); trumpet(tt, d, f * 1.5);
      tt += d;
    });
  },
  aplausos(t) {
    for (let i = 0; i < 70; i++) {
      const tt = t + Math.pow(Math.random(), 0.8) * 2.4;
      const n = noiseSrc(tt, 0.05, 'bandpass', 1200 + Math.random() * 1500, 0.8);
      env(n.g, tt, 0.002, 0.35 * (1 - (tt - t) / 2.6) + 0.05, 0.05);
    }
  },
};

export function playSound(key) {
  if (overrides[key]) {
    const a = new Audio(overrides[key]);
    a.play().catch(() => FX[key] && FX[key](ac().currentTime + 0.02));
    return;
  }
  const fx = FX[key];
  if (!fx) return;
  try { fx(ac().currentTime + 0.02); } catch (e) { console.warn('Sonido', key, e); }
}
