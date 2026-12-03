// Graba la narración de cada cuento y guarda los tiempos de cada palabra para
// sincronizar el resaltado y los efectos de sonido.
//
// Motores:
//   · ElevenLabs (tu voz clonada) — si .env tiene ELEVENLABS_API_KEY y ELEVENLABS_VOICE_ID
//   · Edge (voz neuronal gratuita) — en otro caso
//
//   npm run audio                         genera lo que falta o cambió
//   npm run audio -- --muestra            sólo un párrafo de prueba → voz/muestra.mp3
//   npm run audio -- --force              regenera todo
//   npm run audio -- caperucita-roja      sólo ese cuento
//   ENGINE=edge VOICE=es-MX-DaliaNeural npm run audio -- --force
//
// Resultado: audio/<slug>/<n>.mp3 + audio/<slug>/timings.json
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { LOCAL_STORIES } from '../js/seed-stories.js';
import { parseStory, normalize } from '../js/reader.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const sample = args.includes('--muestra');
const only = args.filter(a => !a.startsWith('--'));
const ROOT = new URL('../audio/', import.meta.url);
const r3 = n => Math.round(n * 1000) / 1000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const EL_KEY = process.env.ELEVENLABS_API_KEY, EL_VOICE = process.env.ELEVENLABS_VOICE_ID;
const VENV_PY = ['../.venv-voz/Scripts/python.exe', '../.venv-voz/bin/python']
  .map(p => new URL(p, import.meta.url)).find(u => existsSync(u));
const HAS_REFS = existsSync(new URL('../voz/ref/', import.meta.url));
const ENGINE = process.env.ENGINE ||
  (EL_KEY && EL_VOICE ? 'elevenlabs' : VENV_PY && HAS_REFS ? 'local' : 'edge');

// ── Motor ElevenLabs ─────────────────────────────────────────
// Voz tranquila de cuento: estable, muy parecida al original y algo más lenta.
const EL_SETTINGS = {
  stability: Number(process.env.STABILITY || 0.6),
  similarity_boost: Number(process.env.SIMILARITY || 0.9),
  style: Number(process.env.STYLE || 0.15),
  use_speaker_boost: true,
  speed: Number(process.env.SPEED || 0.9),
};
const EL_MODEL = process.env.MODEL || 'eleven_multilingual_v2';

async function elevenlabs(p, prevText, nextText) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${EL_VOICE}/with-timestamps?output_format=mp3_44100_64`;
  const body = { text: p.plain, model_id: EL_MODEL, voice_settings: EL_SETTINGS, language_code: 'es' };
  if (prevText) body.previous_text = prevText; // da continuidad a la entonación entre párrafos
  if (nextText) body.next_text = nextText;
  const res = await fetch(url, { method: 'POST', headers: { 'xi-api-key': EL_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${JSON.stringify(data.detail || data)}`);
  const a = data.alignment, cs = a.character_start_times_seconds, ce = a.character_end_times_seconds;
  // Los tiempos vienen por carácter del texto enviado: cada palabra va de su
  // primer a su último carácter.
  const start = [], end = [];
  for (const w of p.words) {
    const i0 = Math.min(w.char, cs.length - 1), i1 = Math.min(w.char + w.text.length - 1, ce.length - 1);
    start.push(r3(cs[i0])); end.push(r3(ce[i1]));
  }
  return { audio: Buffer.from(data.audio_base64, 'base64'), start, end };
}

// ── Motor Edge (gratuito) ────────────────────────────────────
const EDGE_VOICE = process.env.VOICE || 'es-CO-SalomeNeural';
const PROSODY = { rate: process.env.RATE || '-14%', pitch: process.env.PITCH || '-4%' };
let edgeTts = null;

async function edge(p) {
  if (!edgeTts) {
    const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');
    edgeTts = new MsEdgeTTS();
    await edgeTts.setMetadata(EDGE_VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  }
  const { audio, bounds } = await new Promise((resolve, reject) => {
    const { audioStream, metadataStream } = edgeTts.toStream(p.plain, PROSODY);
    const chunks = []; let meta = '';
    audioStream.on('data', d => chunks.push(d));
    metadataStream?.on('data', d => { meta += d.toString(); });
    audioStream.on('error', reject);
    audioStream.on('end', () => {
      const bounds = [];
      const re = /"Offset":\s*(\d+),\s*"Duration":\s*(\d+),[\s\S]*?"Text":\s*"((?:[^"\\]|\\.)*)"/g;
      let m;
      while ((m = re.exec(meta))) bounds.push({ start: +m[1] / 1e7, end: (+m[1] + +m[2]) / 1e7, norm: normalize(JSON.parse(`"${m[3]}"`)) });
      resolve({ audio: Buffer.concat(chunks), bounds });
    });
  });
  return { audio, ...alignBounds(p.words, bounds) };
}

// Empareja las palabras que devuelve Edge con las del párrafo.
function alignBounds(words, bounds) {
  const start = new Array(words.length).fill(null), end = new Array(words.length).fill(null);
  let j = 0;
  for (const b of bounds) {
    if (!b.norm) continue;
    for (let k = j; k < Math.min(words.length, j + 5); k++) {
      const w = words[k].norm;
      if (!w) continue;
      if (w === b.norm || w.startsWith(b.norm) || b.norm.startsWith(w)) {
        if (start[k] === null) start[k] = b.start;
        end[k] = b.end; j = k + (w === b.norm || b.norm.startsWith(w) ? 1 : 0);
        break;
      }
    }
  }
  for (let k = 0; k < words.length; k++) {
    if (start[k] === null) start[k] = k ? end[k - 1] : 0;
    if (end[k] === null) end[k] = start[k];
  }
  return { start: start.map(r3), end: end.map(r3) };
}

// ── Motor local (XTTS-v2 + Whisper, ver scripts/voz_local.py) ──
// Python procesa todos los párrafos de una vez (cargar el modelo tarda).
async function runLocal(jobs) {
  const { spawnSync } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const jobsFile = fileURLToPath(new URL('../voz/trabajos.json', import.meta.url));
  mkdirSync(new URL('../voz/', import.meta.url), { recursive: true });
  writeFileSync(jobsFile, JSON.stringify(jobs.map(j => ({ text: j.text, out: fileURLToPath(j.out) }))));
  const r = spawnSync(fileURLToPath(VENV_PY), [fileURLToPath(new URL('./voz_local.py', import.meta.url)), jobsFile], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('voz_local.py falló');
}

function localResult(p, out) {
  const words = JSON.parse(readFileSync(new URL(out.href + '.words.json'), 'utf8'));
  rmSync(new URL(out.href + '.words.json'));
  return alignBounds(p.words, words.map(w => ({ start: w.s, end: w.e, norm: normalize(w.w) })));
}

// ── Principal ────────────────────────────────────────────────
const voiceId = ENGINE === 'elevenlabs' ? `elevenlabs:${EL_VOICE}` : ENGINE === 'local' ? 'local:xtts-v2' : EDGE_VOICE;
const settings = ENGINE === 'elevenlabs' ? { EL_MODEL, EL_SETTINGS }
  : ENGINE === 'local' ? { v: 2, speed: process.env.SPEED || '1.0', temp: process.env.TEMPERATURE || '0.55' } : PROSODY;
console.log(`Motor: ${ENGINE} · voz: ${voiceId}`);

if (ENGINE === 'local') {
  const todo = []; // { story, model, tmp }
  if (sample) {
    const story = LOCAL_STORIES.find(s => s.slug === (only[0] || 'bruno-no-quiere-dormir'));
    const p = parseStory(story.content).paras[0];
    const out = new URL('../voz/muestra', import.meta.url);
    await runLocal([{ text: p.plain, out }]);
    rmSync(new URL(out.href + '.words.json'), { force: true });
    console.log('Muestra lista: voz/muestra.mp3');
    process.exit(0);
  }
  const jobs = [];
  for (const story of LOCAL_STORIES) {
    if (only.length && !only.includes(story.slug)) continue;
    const model = parseStory(story.content);
    const texts = model.paras.map(p => p.plain);
    const signature = JSON.stringify({ voiceId, settings, texts });
    const timingsFile = new URL(`${story.slug}/timings.json`, ROOT);
    if (!force && existsSync(timingsFile) && JSON.parse(readFileSync(timingsFile, 'utf8')).signature === signature) {
      console.log(`✓ ${story.slug} (sin cambios)`); continue;
    }
    const tmp = new URL(`${story.slug}.tmp/`, ROOT);
    if (force) rmSync(tmp, { recursive: true, force: true }); // si no, se reanuda lo ya grabado
    mkdirSync(tmp, { recursive: true });
    model.paras.forEach((p, i) => jobs.push({ text: p.plain, out: new URL(`${i}`, tmp) }));
    todo.push({ story, model, tmp, signature });
  }
  // --finalizar: no graba nada, sólo publica los cuentos que ya están completos.
  const finalizeOnly = args.includes('--finalizar');
  if (jobs.length && !finalizeOnly) await runLocal(jobs);
  const { renameSync } = await import('node:fs');
  for (const { story, model, tmp, signature } of todo) {
    const ready = model.paras.every((_, i) => existsSync(new URL(`${i}.words.json`, tmp)));
    if (!ready) { console.log(`… ${story.slug} (incompleto, se queda pendiente)`); continue; }
    const paras = model.paras.map((p, i) => ({ file: `${i}.mp3`, ...localResult(p, new URL(`${i}`, tmp)) }));
    writeFileSync(new URL('timings.json', tmp), JSON.stringify({ voice: voiceId, signature, paras }));
    const dir = new URL(`${story.slug}/`, ROOT);
    rmSync(dir, { recursive: true, force: true });
    renameSync(tmp, dir);
    console.log(`✓ ${story.slug}`);
  }
  console.log('Listo. Narraciones en /audio');
  process.exit(0);
}

async function synth(p, prev, next) {
  for (let tries = 1; ; tries++) {
    try {
      const r = ENGINE === 'elevenlabs' ? await elevenlabs(p, prev, next) : await edge(p);
      if (!r.audio.length) throw new Error('audio vacío');
      return r;
    } catch (e) {
      if (tries >= 3 || /\b(401|402|403|422)\b/.test(e.message)) throw e; // errores de cuenta/cuota: no reintentar
      await sleep(2000 * tries);
    }
  }
}

if (sample) {
  const story = LOCAL_STORIES.find(s => s.slug === (only[0] || 'bruno-no-quiere-dormir'));
  const p = parseStory(story.content).paras[0];
  const r = await synth(p);
  mkdirSync(new URL('../voz/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../voz/muestra.mp3', import.meta.url), r.audio);
  console.log('Muestra lista: voz/muestra.mp3');
  edgeTts?.close();
  process.exit(0);
}

for (const story of LOCAL_STORIES) {
  if (only.length && !only.includes(story.slug)) continue;
  const dir = new URL(`${story.slug}/`, ROOT);
  const timingsFile = new URL('timings.json', dir);
  const model = parseStory(story.content);
  const texts = model.paras.map(p => p.plain);
  const signature = JSON.stringify({ voiceId, settings, texts });

  if (!force && existsSync(timingsFile)) {
    const prev = JSON.parse(readFileSync(timingsFile, 'utf8'));
    if (prev.signature === signature) { console.log(`✓ ${story.slug} (sin cambios)`); continue; }
  }

  // Se graba en una carpeta temporal: si algo falla, el audio anterior queda intacto.
  const tmp = new URL(`${story.slug}.tmp/`, ROOT);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const paras = [];
  for (let i = 0; i < model.paras.length; i++) {
    const r = await synth(model.paras[i], texts[i - 1], texts[i + 1]);
    writeFileSync(new URL(`${i}.mp3`, tmp), r.audio);
    paras.push({ file: `${i}.mp3`, start: r.start, end: r.end });
    process.stdout.write('.');
  }
  writeFileSync(new URL('timings.json', tmp), JSON.stringify({ voice: voiceId, signature, paras }));
  rmSync(dir, { recursive: true, force: true });
  (await import('node:fs')).renameSync(tmp, dir);
  console.log(` ✓ ${story.slug} (${paras.length} párrafos)`);
}

edgeTts?.close();
console.log('Listo. Narraciones en /audio');
