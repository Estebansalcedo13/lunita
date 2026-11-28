import * as db from './data.js';
import { SOUNDS, playSound, unlockAudio, setSoundOverrides } from './sounds.js';
import { parseStory, ReadAlong, Narrator, AudioNarrator, loadNarration, speechSupported, ttsSupported } from './reader.js';

const $app = document.getElementById('app');
const $tabbar = document.getElementById('tabbar');

const state = {
  stories: [],
  favs: new Set(),
  progress: {},
  user: null,
  category: 'Todos',
  query: '',
  fontSize: Number(localStorage.getItem('fontSize')) || 22,
  rate: Number(localStorage.getItem('ttsRate')) || 0.9,
};
let cleanup = null;

// ── Utilidades ───────────────────────────────────────────────
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const soundInfo = k => SOUNDS.find(s => s.key === k) || { emoji: '🎵', name: k };

function toast(msg, ms = 2800) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms);
}

function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const bits = ['⭐', '✨', '🌟', '💖', '🎈', '🌙'];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('span');
    s.textContent = bits[i % bits.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.8 + 's';
    s.style.fontSize = 18 + Math.random() * 22 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}

if (localStorage.getItem('night') === '1') document.body.classList.add('night');

// ── Arranque ─────────────────────────────────────────────────
async function loadUserData() {
  [state.favs, state.progress] = await Promise.all([db.getFavorites(state.user), db.getProgress(state.user)]);
}

async function init() {
  $app.innerHTML = `<div class="loading"><div class="moon">🌙</div><p>Cargando cuentos…</p></div>`;
  state.user = await db.getUser();
  const [stories, overrides] = await Promise.all([db.getStories(), db.getSoundOverrides()]);
  state.stories = stories;
  setSoundOverrides(overrides);
  await loadUserData();

  db.onAuthChange(async user => {
    if ((user?.id || null) === (state.user?.id || null)) return;
    const wasGuest = !state.user;
    state.user = user;
    if (user && wasGuest) { await db.migrateGuestData(user); toast('¡Sesión iniciada! ✨'); }
    await loadUserData();
    render();
  });

  window.addEventListener('hashchange', render);
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

// ── Router ───────────────────────────────────────────────────
function render() {
  if (cleanup) { cleanup(); cleanup = null; }
  const [view, param] = (location.hash.slice(1) || '/').split('/').filter(Boolean);
  const reading = view === 'cuento';
  document.body.classList.toggle('reading', reading);
  $tabbar.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.tab === (view || 'inicio')));
  window.scrollTo(0, 0);
  if (reading) return renderReader(decodeURIComponent(param || ''));
  if (view === 'favoritos') return renderFavs();
  if (view === 'sonidos') return renderSounds();
  if (view === 'cuenta') return renderAccount();
  renderHome();
}

// ── Clicks globales ──────────────────────────────────────────
document.addEventListener('click', e => {
  unlockAudio();
  const fav = e.target.closest('[data-fav]');
  if (fav) { e.preventDefault(); e.stopPropagation(); toggleFav(fav.dataset.fav); return; }
  const snd = e.target.closest('[data-sound]');
  if (snd) { playSound(snd.dataset.sound); bounce(snd); }
});

function bounce(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

async function toggleFav(slug) {
  const on = !state.favs.has(slug);
  on ? state.favs.add(slug) : state.favs.delete(slug);
  document.querySelectorAll(`[data-fav="${CSS.escape(slug)}"]`).forEach(b => { b.classList.toggle('on', on); bounce(b); });
  if (on) toast('Guardado en favoritos 💖', 1600);
  try { await db.setFavorite(state.user, slug, on); }
  catch (err) { toast('No se pudo guardar: ' + err.message); }
}

// ── Tarjetas ─────────────────────────────────────────────────
function card(s) {
  const p = state.progress[s.slug];
  return `
  <a class="card" href="#/cuento/${encodeURIComponent(s.slug)}" style="--c:${esc(s.color)}">
    <div class="cover">
      <span class="emoji">${esc(s.emoji)}</span>
      ${p?.completed ? '<span class="badge">✓ Leído</span>' : ''}
      <button class="fav ${state.favs.has(s.slug) ? 'on' : ''}" data-fav="${esc(s.slug)}" aria-label="Favorito">♥</button>
    </div>
    <div class="meta">
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.minutes)} min · ${esc(s.age_min)}–${esc(s.age_max)} años</p>
    </div>
  </a>`;
}

function rowCard(s) {
  const pct = state.progress[s.slug]?.percent || 0;
  return `
  <a class="row-card" href="#/cuento/${encodeURIComponent(s.slug)}" style="--c:${esc(s.color)}">
    <span class="emoji">${esc(s.emoji)}</span>
    <div><b>${esc(s.title)}</b><div class="mini-bar"><i style="width:${pct}%"></i></div></div>
  </a>`;
}

// ── Inicio ───────────────────────────────────────────────────
function renderHome() {
  const cats = ['Todos', ...new Set(state.stories.map(s => s.category))];
  const cont = state.stories
    .filter(s => { const p = state.progress[s.slug]; return p && !p.completed && p.position > 0; })
    .sort((a, b) => (state.progress[b.slug].updated_at || '').localeCompare(state.progress[a.slug].updated_at || ''));

  $app.innerHTML = `
  <div class="wrap">
    <header class="topbar">
      <div class="logo"><span>🌙</span> Lunita</div>
      <a class="avatar" href="#/cuenta" aria-label="Cuenta">${state.user ? esc((state.user.email || '?')[0].toUpperCase()) : '👤'}</a>
    </header>
    <section class="hero">
      <div class="hero-deco" aria-hidden="true">✦ ✧ ⋆ ✦</div>
      <h1>¿Qué cuento leemos hoy?</h1>
      <p>Lee en voz alta y la historia cobra vida con sonidos mágicos.</p>
      <label class="search"><span>🔎</span><input id="q" type="search" placeholder="Buscar un cuento…" value="${esc(state.query)}" autocomplete="off"></label>
    </section>
    ${cont.length ? `<h2 class="section-title">Seguir leyendo</h2><div class="row">${cont.map(rowCard).join('')}</div>` : ''}
    <div class="chips">${cats.map(c => `<button class="chip ${c === state.category ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="grid" id="grid"></div>
    ${db.configured ? '' : `<p class="note">Modo local · configura Supabase en <code>js/config.js</code> para cuentas y sincronización.</p>`}
  </div>`;

  const grid = $app.querySelector('#grid');
  const paint = () => {
    const q = fold(state.query);
    const list = state.stories.filter(s =>
      (state.category === 'Todos' || s.category === state.category) &&
      (!q || fold(`${s.title} ${s.summary} ${s.category}`).includes(q)));
    grid.innerHTML = list.length ? list.map(card).join('') : `<p class="empty">No encontramos ese cuento 🙈</p>`;
  };
  paint();
  $app.querySelector('#q').addEventListener('input', e => { state.query = e.target.value; paint(); });
  $app.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
    state.category = b.dataset.cat;
    $app.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
    paint();
  }));
}

// ── Favoritos ────────────────────────────────────────────────
function renderFavs() {
  const list = state.stories.filter(s => state.favs.has(s.slug));
  $app.innerHTML = `
  <div class="wrap">
    <h1 class="page-title">Mis favoritos</h1>
    ${list.length
      ? `<div class="grid">${list.map(card).join('')}</div>`
      : `<div class="empty-state"><div class="big">💖</div><p>Toca el corazón de un cuento para guardarlo aquí.</p><a class="btn primary" href="#/">Ver cuentos</a></div>`}
  </div>`;
}

// ── Tablero de sonidos ───────────────────────────────────────
function renderSounds() {
  $app.innerHTML = `
  <div class="wrap">
    <h1 class="page-title">Sonidos mágicos</h1>
    <p class="lead">Toca para escuchar. ¡Estos sonidos se esconden dentro de los cuentos!</p>
    <div class="board">${SOUNDS.map(s => `
      <button class="pad" data-sound="${s.key}" style="--c:${s.color}"><span>${s.emoji}</span>${esc(s.name)}</button>`).join('')}
    </div>
  </div>`;
}

// ── Cuenta y ajustes ─────────────────────────────────────────
function renderAccount() {
  const done = Object.values(state.progress).filter(p => p.completed).length;
  let authBlock;
  if (!db.configured) {
    authBlock = `<div class="panel"><h2>Modo local</h2><p>Tus favoritos y progreso se guardan en este dispositivo. Para tener cuentas y sincronizar entre dispositivos, configura Supabase en <code>js/config.js</code> (ver README).</p></div>`;
  } else if (state.user) {
    authBlock = `<div class="panel">
      <div class="profile"><div class="avatar big">${esc((state.user.email || '?')[0].toUpperCase())}</div>
      <div><b>${esc(state.user.email || 'Usuario')}</b><p class="muted">Tu progreso se sincroniza en todos tus dispositivos.</p></div></div>
      <button class="btn ghost" id="logout">Cerrar sesión</button></div>`;
  } else {
    authBlock = `<div class="panel">
      <h2>Crea tu cuenta gratis</h2>
      <p class="muted">Guarda favoritos y progreso en todos tus dispositivos. Te enviaremos un enlace mágico, sin contraseñas.</p>
      <form id="login" class="login">
        <input type="email" name="email" required placeholder="tu@correo.com" autocomplete="email">
        <button class="btn primary" type="submit">Enviar enlace ✨</button>
      </form>
      <div class="or">o</div>
      <button class="btn ghost" id="google">Continuar con Google</button></div>`;
  }

  $app.innerHTML = `
  <div class="wrap">
    <h1 class="page-title">Cuenta</h1>
    ${authBlock}
    <div class="stats">
      <div><b>${done}</b><span>cuentos leídos</span></div>
      <div><b>${state.favs.size}</b><span>favoritos</span></div>
      <div><b>${state.stories.length}</b><span>en la biblioteca</span></div>
    </div>
    <div class="panel">
      <h2>Ajustes de lectura</h2>
      <label class="setting">Tamaño de letra <input type="range" id="fs" min="16" max="34" value="${state.fontSize}"></label>
      <label class="setting">Velocidad del narrador
        <select id="rate">${[[0.75, 'Lenta'], [0.9, 'Normal'], [1.05, 'Rápida']].map(([v, l]) => `<option value="${v}" ${v === state.rate ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </label>
      <label class="setting">Modo noche <input type="checkbox" id="night" ${document.body.classList.contains('night') ? 'checked' : ''}></label>
    </div>
    <div class="panel muted small">
      <b>¿Cómo funciona?</b> En cada cuento toca 🎙️ y lee en voz alta: la app sigue tu voz y hace sonar los efectos en el momento justo.
      También puedes tocar 🔊 para que la app lo lea, o tocar los iconos dentro del texto.
      El micrófono funciona mejor en Chrome (Android/PC) y Safari (iPhone).
    </div>
  </div>`;

  $app.querySelector('#logout')?.addEventListener('click', async () => { await db.signOut(); toast('Sesión cerrada'); });
  $app.querySelector('#google')?.addEventListener('click', () => db.signInGoogle().catch(e => toast(e.message)));
  $app.querySelector('#login')?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try { await db.signInEmail(e.target.email.value.trim()); toast('📬 Revisa tu correo y abre el enlace', 5000); }
    catch (err) { toast('Error: ' + err.message, 5000); }
    btn.disabled = false;
  });
  $app.querySelector('#fs').addEventListener('input', e => { state.fontSize = +e.target.value; localStorage.setItem('fontSize', state.fontSize); });
  $app.querySelector('#rate').addEventListener('change', e => { state.rate = +e.target.value; localStorage.setItem('ttsRate', state.rate); });
  $app.querySelector('#night').addEventListener('change', e => {
    document.body.classList.toggle('night', e.target.checked);
    localStorage.setItem('night', e.target.checked ? '1' : '0');
  });
}

// ── Lector ───────────────────────────────────────────────────
async function renderReader(slug) {
  const s = state.stories.find(x => x.slug === slug);
  if (!s) { $app.innerHTML = `<div class="wrap empty-state"><div class="big">🙈</div><p>No encontramos este cuento.</p><a class="btn primary" href="#/">Volver</a></div>`; return; }

  const [content, narration] = await Promise.all([s.content || db.getStoryContent(slug), loadNarration(slug)]);
  if (location.hash.indexOf(encodeURIComponent(slug)) < 0) return; // el usuario ya navegó a otro sitio
  if (!content) { $app.innerHTML = `<div class="wrap empty-state"><p>No se pudo cargar el cuento.</p></div>`; return; }
  s.content = content;

  const model = parseStory(content);
  const total = model.words.length;
  const cueCount = model.words.filter(w => w.cue).length;
  const saved = state.progress[slug];

  $app.innerHTML = `
  <header class="reader-top">
    <a href="#/" class="icon-btn" aria-label="Volver">←</a>
    <div class="reader-title">${esc(s.title)}</div>
    <button class="icon-btn" data-act="smaller" aria-label="Letra más pequeña">A−</button>
    <button class="icon-btn" data-act="bigger" aria-label="Letra más grande">A+</button>
    <button class="icon-btn" data-act="night" aria-label="Modo noche">🌙</button>
    <button class="icon-btn fav ${state.favs.has(slug) ? 'on' : ''}" data-fav="${esc(slug)}" aria-label="Favorito">♥</button>
  </header>
  <div class="progress"><i id="bar"></i></div>
  <article class="story" id="story" style="--fs:${state.fontSize}px">
    <div class="story-hero" style="--c:${esc(s.color)}">
      <div class="emoji">${esc(s.emoji)}</div>
      <h1>${esc(s.title)}</h1>
      <p class="by">${esc(s.author || '')} · ${esc(s.minutes)} min</p>
      <p class="hint">${cueCount} sonidos mágicos escondidos ✨</p>
      ${saved && !saved.completed && saved.position > 0 ? `<button class="btn primary small" data-act="resume">Continuar donde lo dejaste</button>` : ''}
    </div>
    ${model.paras.map(p => `<p>${p.words.map(w =>
      `<span class="w${w.cue ? ' has-cue' : ''}" data-i="${w.i}">${esc(w.text)}</span>${w.cue
        ? `<button class="cue-btn" data-cue="${esc(w.cue)}" data-i="${w.i}" title="${esc(soundInfo(w.cue).name)}">${soundInfo(w.cue).emoji}</button>` : ''}`
    ).join(' ')}</p>`).join('')}
    <div class="finish-wrap"><button class="btn ghost" data-act="finish">He terminado el cuento ✓</button></div>
    <div class="the-end" id="end" hidden>
      <div class="big">🌟</div>
      <h2>¡Fin!</h2>
      <p>¡Qué bien lo leyeron!</p>
      <div class="end-actions">
        <button class="btn ghost" data-act="restart">Leer otra vez</button>
        <a class="btn primary" href="#/">Más cuentos</a>
      </div>
    </div>
  </article>
  <div class="dock">
    <button class="dock-btn mic" data-act="mic" aria-label="Leer yo en voz alta">🎙️<small>Leo yo</small></button>
    <div class="status" id="status">Toca 🎙️ y lee en voz alta</div>
    <button class="dock-btn tts" data-act="tts" aria-label="Que lo lea la app">🔊<small>Léemelo</small></button>
  </div>`;

  const spans = [...$app.querySelectorAll('.w')];
  const cueBtns = Object.fromEntries([...$app.querySelectorAll('.cue-btn')].map(b => [b.dataset.i, b]));
  const $story = $app.querySelector('#story');
  const $bar = $app.querySelector('#bar');
  const $status = $app.querySelector('#status');
  const $end = $app.querySelector('#end');
  const micBtn = $app.querySelector('[data-act="mic"]');
  const ttsBtn = $app.querySelector('[data-act="tts"]');

  let pos = 0, finished = false, mode = null, saveT = null, dirty = false;
  const fired = new Set();
  let ra = null, nar = null;

  const status = t => { $status.textContent = t; };
  const idleText = () => status(finished ? '¡Cuento terminado! 🌟' : 'Toca 🎙️ y lee en voz alta');

  function paint(prev, next) {
    const a = Math.min(prev, next), b = Math.max(prev, next);
    for (let i = Math.max(0, a - 1); i <= Math.min(total - 1, b + 1); i++) {
      spans[i].classList.toggle('read', i < next);
      spans[i].classList.toggle('current', i === next && !!mode);
    }
    $bar.style.width = (total ? (next / total) * 100 : 0) + '%';
  }

  function follow() {
    const el = spans[Math.min(pos, total - 1)];
    if (!el || !mode) return;
    const r = el.getBoundingClientRect();
    if (r.top < 110 || r.bottom > innerHeight - 150) window.scrollTo({ top: scrollY + r.top - innerHeight * 0.38, behavior: 'smooth' });
  }

  function setPos(n, { fire = true } = {}) {
    n = Math.max(0, Math.min(total, n));
    if (n === pos) return;
    if (fire && n > pos) {
      for (let i = pos; i < n; i++) {
        const c = model.words[i].cue;
        if (c && !fired.has(i)) { fired.add(i); playSound(c); if (cueBtns[i]) bounce(cueBtns[i]); }
      }
    } else {
      fired.clear();
      for (let i = 0; i < n; i++) if (model.words[i].cue) fired.add(i);
    }
    const prev = pos; pos = n;
    paint(prev, n);
    follow();
    scheduleSave();
    if (pos >= total && fire) finish();
  }

  function scheduleSave() {
    dirty = true;
    clearTimeout(saveT);
    saveT = setTimeout(flushSave, 1500);
  }

  async function flushSave() {
    clearTimeout(saveT);
    if (!dirty) return;
    dirty = false;
    const prev = state.progress[slug];
    const row = { position: finished ? 0 : pos, percent: finished ? 100 : Math.round((pos / total) * 100), completed: finished || !!prev?.completed };
    state.progress[slug] = { ...prev, ...row, story_slug: slug, updated_at: new Date().toISOString() };
    await db.saveProgress(state.user, slug, row);
  }

  function stopAll() {
    if (ra) { ra.stop(); ra = null; }
    if (nar) { nar.stop(); nar = null; }
    mode = null;
    micBtn.classList.remove('active'); ttsBtn.classList.remove('active');
    spans.forEach(sp => sp.classList.remove('current'));
    idleText();
  }

  function finish() {
    if (finished) return;
    finished = true;
    stopAll();
    $end.hidden = false;
    confetti();
    if (!model.words[total - 1]?.cue) playSound('fanfarria');
    setTimeout(() => $end.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    dirty = true; flushSave();
  }

  function startMic() {
    if (!speechSupported) { toast('Tu navegador no reconoce la voz. Prueba con Chrome, o usa 🔊 y los iconos del texto.', 5000); return; }
    stopAll();
    if (finished || pos >= total) restart();
    mode = 'mic'; micBtn.classList.add('active');
    ra = new ReadAlong({
      words: model.words,
      getPos: () => pos,
      onMatch: n => setPos(n),
      onStatus: st => {
        if (st === 'listening') status('Te escucho… lee en voz alta 👂');
        if (st === 'denied') { toast('Necesito permiso para usar el micrófono 🎙️', 4000); stopAll(); }
      },
    });
    try { ra.start(); paint(pos, pos); follow(); } catch { toast('No se pudo iniciar el micrófono'); stopAll(); }
  }

  function startTts(useRecorded = !!narration) {
    if (!useRecorded && !ttsSupported) { toast('Tu navegador no puede leer en voz alta'); return; }
    stopAll();
    if (finished || pos >= total) restart();
    mode = 'tts'; ttsBtn.classList.add('active');
    status('Leyendo para ti… 🌙');
    const opts = {
      paras: model.paras, words: model.words, rate: state.rate,
      getPos: () => pos,
      onWord: i => setPos(i),
      onDone: failed => {
        if (failed) { startTts(false); return; } // sin audio grabado → voz del dispositivo
        setPos(total); finish();
      },
    };
    nar = useRecorded ? new AudioNarrator({ ...opts, slug, data: narration }) : new Narrator(opts);
    nar.start();
    paint(pos, pos); follow();
  }

  function restart() {
    finished = false; $end.hidden = true;
    setPos(0, { fire: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyFont() { $story.style.setProperty('--fs', state.fontSize + 'px'); localStorage.setItem('fontSize', state.fontSize); }

  const onClick = e => {
    const cue = e.target.closest('.cue-btn');
    if (cue) { playSound(cue.dataset.cue); bounce(cue); return; }
    const actEl = e.target.closest('[data-act]');
    if (!actEl) {
      const w = e.target.closest('.w');
      if (w) { setPos(+w.dataset.i, { fire: false }); if (mode === 'tts') startTts(); }
      return;
    }
    switch (actEl.dataset.act) {
      case 'mic': mode === 'mic' ? stopAll() : startMic(); break;
      case 'tts': mode === 'tts' ? stopAll() : startTts(); break;
      case 'smaller': state.fontSize = Math.max(16, state.fontSize - 2); applyFont(); break;
      case 'bigger': state.fontSize = Math.min(34, state.fontSize + 2); applyFont(); break;
      case 'night': {
        const on = document.body.classList.toggle('night');
        localStorage.setItem('night', on ? '1' : '0'); break;
      }
      case 'resume':
        setPos(saved.position, { fire: false });
        actEl.remove();
        spans[Math.min(pos, total - 1)]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;
      case 'finish': setPos(total, { fire: false }); finish(); break;
      case 'restart': restart(); break;
    }
  };

  const onVisibility = () => { if (document.hidden) { stopAll(); flushSave(); } };
  $app.addEventListener('click', onClick);
  document.addEventListener('visibilitychange', onVisibility);
  cleanup = () => {
    $app.removeEventListener('click', onClick);
    document.removeEventListener('visibilitychange', onVisibility);
    stopAll();
    flushSave();
  };
}

init();
