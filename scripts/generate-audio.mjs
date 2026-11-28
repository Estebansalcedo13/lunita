// Graba la narración de cada cuento con una voz neuronal y guarda los tiempos
// de cada palabra para sincronizar el resaltado y los efectos de sonido.
//
//   npm install            (una vez)
//   npm run audio          genera sólo lo que falta o cambió
//   npm run audio -- --force                 regenera todo
//   npm run audio -- caperucita-roja         sólo ese cuento
//   VOICE=es-MX-DaliaNeural npm run audio    otra voz
//
// Resultado: audio/<slug>/<n>.mp3 + audio/<slug>/timings.json
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { LOCAL_STORIES } from '../js/seed-stories.js';
import { parseStory, normalize } from '../js/reader.js';

// Voz cálida y pausada, tipo cuento para dormir.
const VOICE = process.env.VOICE || 'es-CO-SalomeNeural';
const PROSODY = { rate: process.env.RATE || '-14%', pitch: process.env.PITCH || '-4%' };

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter(a => !a.startsWith('--'));
const ROOT = new URL('../audio/', import.meta.url);

function synth(tts, text) {
  return new Promise((resolve, reject) => {
    const { audioStream, metadataStream } = tts.toStream(text, PROSODY);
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
}

// Empareja las palabras que devuelve la voz con las del párrafo.
function align(words, bounds) {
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
  // Rellena huecos (signos sueltos, palabras no reconocidas) con el vecino.
  for (let k = 0; k < words.length; k++) {
    if (start[k] === null) start[k] = k ? end[k - 1] : 0;
    if (end[k] === null) end[k] = start[k];
  }
  return { start: start.map(r3), end: end.map(r3) };
}
const r3 = n => Math.round(n * 1000) / 1000;

const tts = new MsEdgeTTS();
await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });

for (const story of LOCAL_STORIES) {
  if (only.length && !only.includes(story.slug)) continue;
  const dir = new URL(`${story.slug}/`, ROOT);
  const timingsFile = new URL('timings.json', dir);
  const model = parseStory(story.content);
  const texts = model.paras.map(p => p.plain);
  const signature = JSON.stringify({ VOICE, PROSODY, texts });

  if (!force && existsSync(timingsFile)) {
    const prev = JSON.parse(readFileSync(timingsFile, 'utf8'));
    if (prev.signature === signature) { console.log(`✓ ${story.slug} (sin cambios)`); continue; }
  }

  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const paras = [];
  for (let i = 0; i < model.paras.length; i++) {
    const p = model.paras[i];
    let res, tries = 0;
    while (true) {
      try { res = await synth(tts, texts[i]); if (res.audio.length) break; throw new Error('audio vacío'); }
      catch (e) { if (++tries >= 3) throw e; await new Promise(r => setTimeout(r, 1500)); }
    }
    writeFileSync(new URL(`${i}.mp3`, dir), res.audio);
    paras.push({ file: `${i}.mp3`, ...align(p.words, res.bounds) });
    process.stdout.write('.');
  }
  writeFileSync(timingsFile, JSON.stringify({ voice: VOICE, signature, paras }));
  console.log(` ✓ ${story.slug} (${paras.length} párrafos)`);
}

tts.close();
console.log('Listo. Narraciones en /audio');
