// Genera supabase/seed.sql a partir de js/seed-stories.js
// Uso:  node scripts/generate-seed.mjs
import { writeFileSync } from 'node:fs';
import { LOCAL_STORIES } from '../js/seed-stories.js';

const q = v => (v === null || v === undefined) ? 'null' : `'${String(v).replace(/'/g, "''")}'`;

const rows = LOCAL_STORIES.map(s => `(
  ${q(s.slug)}, ${q(s.title)}, ${q(s.author)}, ${q(s.summary)}, ${q(s.category)},
  ${s.age_min}, ${s.age_max}, ${s.minutes}, ${q(s.emoji)}, ${q(s.color)}, ${s.sort_order},
  ${q(JSON.stringify(s.content))}::jsonb
)`).join(',\n');

const sql = `-- Generado por scripts/generate-seed.mjs — no editar a mano.
insert into public.stories
  (slug, title, author, summary, category, age_min, age_max, minutes, emoji, color, sort_order, content)
values
${rows}
on conflict (slug) do update set
  title = excluded.title, author = excluded.author, summary = excluded.summary,
  category = excluded.category, age_min = excluded.age_min, age_max = excluded.age_max,
  minutes = excluded.minutes, emoji = excluded.emoji, color = excluded.color,
  sort_order = excluded.sort_order, content = excluded.content;
`;

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql, 'utf8');
console.log(`seed.sql generado con ${LOCAL_STORIES.length} cuentos`);
