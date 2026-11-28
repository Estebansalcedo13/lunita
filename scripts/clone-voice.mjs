// Crea en ElevenLabs una voz clonada a partir de tus grabaciones y guarda su id en .env
//   npm run clone -- "Grabación.m4a" [otra-grabacion.m4a ...]
// Requiere ELEVENLABS_API_KEY en .env. Sólo clona voces propias o con permiso.
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { basename, extname } from 'node:path';

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('Falta ELEVENLABS_API_KEY en el archivo .env'); process.exit(1); }
const files = process.argv.slice(2);
if (!files.length) { console.error('Uso: npm run clone -- "Grabación.m4a"'); process.exit(1); }

const MIME = { '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.webm': 'audio/webm' };
const form = new FormData();
form.append('name', process.env.VOICE_NAME || 'Lunita - voz de papá');
form.append('description', 'Voz propia para narrar cuentos infantiles de Lunita');
form.append('remove_background_noise', 'true');
for (const f of files) {
  if (!existsSync(f)) { console.error('No existe:', f); process.exit(1); }
  form.append('files', new Blob([readFileSync(f)], { type: MIME[extname(f).toLowerCase()] || 'application/octet-stream' }), basename(f));
}

const res = await fetch('https://api.elevenlabs.io/v1/voices/add', { method: 'POST', headers: { 'xi-api-key': KEY }, body: form });
const data = await res.json().catch(() => ({}));
if (!res.ok) { console.error('ElevenLabs respondió', res.status, JSON.stringify(data.detail || data)); process.exit(1); }

appendFileSync('.env', `\nELEVENLABS_VOICE_ID=${data.voice_id}\n`);
console.log('Voz clonada ✓  id guardado en .env');
console.log('Prueba:   npm run audio -- --muestra');
