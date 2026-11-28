// Capa de datos: Supabase si está configurado; si no, modo local (localStorage).
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { LOCAL_STORIES } from './seed-stories.js';

export const configured =
  /^https:\/\//.test(SUPABASE_URL) && !SUPABASE_URL.includes('TU-PROYECTO') &&
  !!SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith('TU_');

let sb = null;
if (configured) {
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true, autoRefreshToken: true },
    });
  } catch (e) {
    console.warn('No se pudo cargar Supabase, usando modo local', e);
  }
}
export const online = () => !!sb;

const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};

const redirectUrl = () => location.origin + location.pathname;

// ── Cuentos ──────────────────────────────────────────────────
const LIST_COLS = 'slug,title,author,summary,category,age_min,age_max,minutes,emoji,color,sort_order';

export async function getStories() {
  if (sb) {
    const { data, error } = await sb.from('stories').select(LIST_COLS).eq('published', true).order('sort_order');
    if (error) console.warn('stories:', error.message);
    if (!error && data && data.length) return data;
  }
  return LOCAL_STORIES;
}

export async function getStoryContent(slug) {
  const local = LOCAL_STORIES.find(s => s.slug === slug);
  if (sb) {
    const { data, error } = await sb.from('stories').select('content').eq('slug', slug).maybeSingle();
    if (!error && data) return data.content;
  }
  return local ? local.content : null;
}

export async function getSoundOverrides() {
  if (!sb) return {};
  const { data, error } = await sb.from('sounds').select('key,url');
  if (error || !data) return {};
  return Object.fromEntries(data.filter(r => r.url).map(r => [r.key, r.url]));
}

// ── Autenticación ────────────────────────────────────────────
function cleanAuthParams() {
  const u = new URL(location.href);
  if (u.searchParams.has('code') || u.searchParams.has('error_description')) {
    u.searchParams.delete('code'); u.searchParams.delete('error'); u.searchParams.delete('error_code'); u.searchParams.delete('error_description');
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  }
}

export async function getUser() {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  cleanAuthParams();
  return data.session ? data.session.user : null;
}

export function onAuthChange(cb) {
  if (!sb) return;
  // setTimeout: no llamar a Supabase dentro del callback (evita bloqueos).
  sb.auth.onAuthStateChange((_event, session) => setTimeout(() => cb(session ? session.user : null), 0));
}

export async function signInEmail(email) {
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectUrl() } });
  if (error) throw error;
}

export async function signInGoogle() {
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl() } });
  if (error) throw error;
}

export async function signOut() { if (sb) await sb.auth.signOut(); }

// ── Favoritos ────────────────────────────────────────────────
export async function getFavorites(user) {
  if (sb && user) {
    const { data } = await sb.from('favorites').select('story_slug');
    return new Set((data || []).map(r => r.story_slug));
  }
  return new Set(LS.get('favs', []));
}

export async function setFavorite(user, slug, on) {
  if (sb && user) {
    const q = on
      ? sb.from('favorites').upsert({ user_id: user.id, story_slug: slug })
      : sb.from('favorites').delete().eq('user_id', user.id).eq('story_slug', slug);
    const { error } = await q;
    if (error) throw error;
    return;
  }
  const s = new Set(LS.get('favs', []));
  on ? s.add(slug) : s.delete(slug);
  LS.set('favs', [...s]);
}

// ── Progreso de lectura ──────────────────────────────────────
export async function getProgress(user) {
  if (sb && user) {
    const { data } = await sb.from('reading_progress').select('story_slug,position,percent,completed,updated_at');
    return Object.fromEntries((data || []).map(r => [r.story_slug, r]));
  }
  return LS.get('progress', {});
}

export async function saveProgress(user, slug, { position, percent, completed }) {
  const row = { story_slug: slug, position, percent, completed, updated_at: new Date().toISOString() };
  if (sb && user) {
    const { error } = await sb.from('reading_progress').upsert({ ...row, user_id: user.id });
    if (error) console.warn('progreso:', error.message);
    return row;
  }
  const p = LS.get('progress', {}); p[slug] = row; LS.set('progress', p);
  return row;
}

/** Al iniciar sesión, sube lo que se hizo como invitado. */
export async function migrateGuestData(user) {
  if (!sb || !user) return;
  const favs = LS.get('favs', []);
  const prog = Object.values(LS.get('progress', {}));
  if (favs.length) await sb.from('favorites').upsert(favs.map(s => ({ user_id: user.id, story_slug: s })));
  if (prog.length) await sb.from('reading_progress').upsert(prog.map(r => ({ ...r, user_id: user.id })));
  localStorage.removeItem('favs'); localStorage.removeItem('progress');
}
