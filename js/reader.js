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

  static pickVoice() {
    const vs = W.speechSynthesis ? speechSynthesis.getVoices() : [];
    const es = vs.filter(v => v.lang && v.lang.toLowerCase().startsWith('es'));
    return es.find(v => v.localService) || es[0] || null;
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
    u.lang = 'es-ES'; u.rate = this.rate;
    const v = Narrator.pickVoice(); if (v) u.voice = v;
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
