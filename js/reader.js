// Motor de lectura:
//  - parseStory: convierte los párrafos (con marcas {sonido}) en palabras.
//  - ReadAlong: escucha al adulto leer (Web Speech API) y avanza por el texto.
//  - Narrator: lee el cuento en voz alta (speechSynthesis) y avanza igual.

const CUE_RE = /^\{([a-z_]+)\}([^\s{}]*)$/i;
const W = typeof window !== 'undefined' ? window : {};
const SR = W.SpeechRecognition || W.webkitSpeechRecognition || null;

export const speechSupported = !!SR;
export const ttsSupported = !!W.speechSynthesis;

export function normalize(t) {
  return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
}

export function parseStory(content = []) {
  const paras = [], words = [];
  content.forEach((raw, pi) => {
    const p = { words: [], plain: '', start: words.length, end: 0 };
    for (const tok of String(raw).split(/\s+/).filter(Boolean)) {
      const m = tok.match(CUE_RE);
      if (m) {
        const last = p.words[p.words.length - 1];
        if (last) {
          last.cue = m[1].toLowerCase();
          if (m[2]) { last.text += m[2]; p.plain += m[2]; } // puntuación tras el sonido: "{trueno}."
        }
        continue;
      }
      const w = { text: tok, norm: normalize(tok), i: words.length, p: pi, cue: null, char: p.plain ? p.plain.length + 1 : 0 };
      p.plain += (p.plain ? ' ' : '') + tok;
      words.push(w); p.words.push(w);
    }
    p.end = words.length;
    paras.push(p);
  });
  return { paras, words };
}

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]; dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

function similar(a, b) {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4) return false;
  return lev(a, b) <= (a.length >= 7 ? 2 : 1);
}

/**
 * Sigue la lectura en voz alta. Mantiene un puntero (pos) en el texto y
 * busca cada palabra reconocida en una ventana corta por delante.
 */
export class ReadAlong {
  constructor({ words, getPos, onMatch, onStatus, lang = 'es-ES' }) {
    Object.assign(this, { words, getPos, onMatch, onStatus, lang });
    this.active = false;
  }

  start() {
    if (!SR) throw new Error('SpeechRecognition no disponible');
    this.active = true;
    this._listen();
  }

  stop() {
    this.active = false;
    try { this.rec && this.rec.abort(); } catch { /* ya parado */ }
    this.onStatus('stopped');
  }

  _listen() {
    const r = new SR();
    r.lang = this.lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    const consumed = [];
    r.onresult = (e) => {
      for (let k = e.resultIndex; k < e.results.length; k++) {
        const res = e.results[k];
        const toks = res[0].transcript.split(/\s+/).map(normalize).filter(Boolean);
        let done = consumed[k] || 0;
        // En resultados provisionales la última palabra puede cambiar: la dejamos
        // para después salvo que coincida exactamente con lo esperado.
        const limit = res.isFinal ? toks.length : toks.length - 1;
        for (let j = done; j < limit; j++) this._feed(toks[j], false);
        done = Math.max(done, limit);
        if (!res.isFinal && toks.length > done && this._feed(toks[toks.length - 1], true)) done = toks.length;
        consumed[k] = done;
      }
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.active = false; this.onStatus('denied'); }
    };
    r.onend = () => {
      if (this.active) setTimeout(() => this.active && this._listen(), 120);
    };
    this.rec = r;
    try { r.start(); this.onStatus('listening'); } catch { /* ya iniciado */ }
  }

  _feed(tok, strict) {
    const pos = this.getPos();
    let checked = 0;
    for (let i = pos; i < this.words.length && checked < 6; i++) {
      const w = this.words[i];
      if (!w.norm) continue;
      checked++;
      // Palabras muy cortas ("y", "el") sólo cuentan si están justo delante.
      if (tok.length <= 2 && checked > 2) break;
      if (w.norm === tok || (!strict && similar(w.norm, tok))) { this.onMatch(i + 1); return true; }
    }
    return false;
  }
}

/** Narrador con voz del sistema. onWord(i) indica la palabra que se está diciendo. */
export class Narrator {
  constructor({ paras, words, getPos, onWord, onDone, rate = 0.9 }) {
    Object.assign(this, { paras, words, getPos, onWord, onDone, rate });
    this.active = false; this.token = 0;
  }

  // Respaldo para cuentos sin narración grabada: prefiere voces naturales/femeninas.
  static pickVoice() {
    const vs = W.speechSynthesis ? speechSynthesis.getVoices() : [];
    const es = vs.filter(v => v.lang && v.lang.toLowerCase().startsWith('es'));
    const score = v => (/natural|neural|online/i.test(v.name) ? 4 : 0) +
      (/salom|dalia|paulina|m[oó]nica|elvira|sabina|helena|paloma|google/i.test(v.name) ? 2 : 0) +
      (/419|MX|CO|US/i.test(v.lang) ? 1 : 0);
    return es.sort((a, b) => score(b) - score(a))[0] || null;
  }

  start() {
    this.active = true;
    const tok = ++this.token;
    speechSynthesis.cancel();
    const pos = this.getPos();
    const startPara = pos < this.words.length ? this.words[pos].p : this.paras.length;
    this._speak(startPara, tok);
  }

  stop() {
    this.active = false; this.token++;
    if (W.speechSynthesis) speechSynthesis.cancel();
  }

  _speak(pi, tok) {
    if (!this.active || tok !== this.token) return;
    const p = this.paras[pi];
    if (!p) { this.active = false; this.onDone(); return; }
    if (!p.words.length) { this._speak(pi + 1, tok); return; }
    const pos = this.getPos();
    const from = pos > p.start && pos < p.end ? pos : p.start;
    const offset = this.words[from].char;
    const u = new SpeechSynthesisUtterance(p.plain.slice(offset));
    u.lang = 'es-419'; u.rate = this.rate * 0.95; u.pitch = 0.95;
    const v = Narrator.pickVoice(); if (v) { u.voice = v; u.lang = v.lang; }
    u.onboundary = (e) => {
      if (tok !== this.token || (e.name && e.name !== 'word')) return;
      const ci = e.charIndex + offset;
      let idx = from;
      for (let i = from; i < p.end; i++) { if (this.words[i].char <= ci) idx = i; else break; }
      this.onWord(idx);
    };
    u.onend = () => {
      if (tok !== this.token || !this.active) return;
      this.onWord(p.end);
      setTimeout(() => this._speak(pi + 1, tok), 450);
    };
    speechSynthesis.speak(u);
  }
}

/** Carga la narración grabada (audio/<slug>/timings.json) si existe. */
export async function loadNarration(slug) {
  try {
    const r = await fetch(`audio/${encodeURIComponent(slug)}/timings.json`);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

/**
 * Narrador con voz grabada (natural). Reproduce un mp3 por párrafo y usa los
 * tiempos de cada palabra para resaltar el texto y disparar los efectos
 * justo cuando termina la palabra.
 */
export class AudioNarrator {
  constructor({ slug, data, paras, words, getPos, onWord, onDone, rate = 0.9 }) {
    Object.assign(this, { slug, data, paras, words, getPos, onWord, onDone });
    this.speed = Math.max(0.7, Math.min(1.3, rate / 0.9)); // "Normal" = velocidad grabada
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.active = false; this.token = 0; this.raf = 0;
  }

  start() {
    this.active = true;
    const tok = ++this.token;
    const pos = this.getPos();
    const startPara = pos < this.words.length ? this.words[pos].p : this.paras.length;
    this._play(startPara, tok);
  }

  stop() {
    this.active = false; this.token++;
    cancelAnimationFrame(this.raf);
    this.audio.pause();
  }

  _play(pi, tok) {
    if (!this.active || tok !== this.token) return;
    const p = this.paras[pi], t = this.data.paras[pi];
    if (!p) { this.active = false; this.onDone(); return; }
    if (!t || !p.words.length) { this.onWord(p.end); this._play(pi + 1, tok); return; }

    const a = this.audio;
    const pos = this.getPos();
    const local = pos > p.start && pos < p.end ? pos - p.start : 0;
    a.src = `audio/${encodeURIComponent(this.slug)}/${t.file}` + (local ? `#t=${Math.max(0, t.start[local] - 0.05)}` : '');
    a.playbackRate = this.speed;
    a.onloadedmetadata = () => { if (local) a.currentTime = Math.max(0, t.start[local] - 0.05); };
    a.onended = () => {
      if (tok !== this.token) return;
      cancelAnimationFrame(this.raf);
      this.onWord(p.end);
      setTimeout(() => this._play(pi + 1, tok), 700); // pausa tranquila entre párrafos
    };
    a.play().catch(() => { if (tok === this.token) { this.active = false; this.onDone(true); } });

    const tick = () => {
      if (tok !== this.token) return;
      const ct = a.currentTime;
      let k = -1;
      for (let i = local; i < t.start.length; i++) { if (t.start[i] <= ct) k = i; else break; }
      if (k >= 0) this.onWord(p.start + k + (ct >= t.end[k] ? 1 : 0));
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}
