// ─────────────────────────────────────────────────────────────
//  Configuración de Supabase
//  Copia estos valores desde: Supabase → Project Settings → API
//  (La "anon key" es pública por diseño: la seguridad la dan las
//   políticas RLS de supabase/schema.sql.)
//
//  Si los dejas tal cual, la app funciona en "modo local" con los
//  cuentos de js/seed-stories.js y guarda todo en el navegador.
// ─────────────────────────────────────────────────────────────
export const SUPABASE_URL = 'https://TU-PROYECTO.supabase.co';
export const SUPABASE_ANON_KEY = 'TU_ANON_KEY';
