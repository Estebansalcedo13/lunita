# 🌙 Lunita · Cuentos con sonidos

App web (PWA) de cuentos infantiles interactivos: **el adulto lee en voz alta y la app
le sigue la voz**, resalta el texto y hace sonar efectos (trueno, lobo, campanas…) justo
en el momento en que se lee la palabra.

- 🎙️ **Leo yo**: reconocimiento de voz (Web Speech API) que sigue la lectura.
- 🔊 **Léemelo**: la app narra el cuento con la voz del dispositivo.
- ✨ Iconos tocables dentro del texto para lanzar los sonidos a mano.
- 💖 Favoritos, progreso ("seguir leyendo"), modo noche, tamaño de letra.
- 👤 Cuentas con Supabase (enlace mágico por correo o Google) y sincronización.
- 📴 Instalable en el móvil y funciona sin conexión.
- Sin build: HTML + CSS + JavaScript puro → se publica tal cual en GitHub Pages.

## Estructura

```
index.html              página única
css/styles.css          estilos
js/app.js               rutas y pantallas (inicio, lector, favoritos, sonidos, cuenta)
js/reader.js            seguimiento de voz y narrador
js/sounds.js            efectos de sonido sintetizados (sin archivos de audio)
js/data.js              Supabase + modo local
js/config.js            ← tus claves de Supabase
js/seed-stories.js      los cuentos incluidos
supabase/schema.sql     tablas + seguridad (RLS)
supabase/seed.sql       cuentos para cargar en Supabase (generado)
scripts/generate-seed.mjs
```

## 1. Probar en tu ordenador

Funciona sin configurar nada (modo local):

```bash
npx serve .
# o:  python -m http.server 8000
```

Abre la URL que te indique (`localhost` permite usar el micrófono).

## 2. Configurar Supabase

1. Crea un proyecto gratis en <https://supabase.com>.
2. **SQL Editor → New query** → pega y ejecuta `supabase/schema.sql`.
3. Otra query → pega y ejecuta `supabase/seed.sql` (carga los 16 cuentos).
4. **Project Settings → API**: copia *Project URL* y *anon public key* en `js/config.js`.
5. **Authentication → URL Configuration**:
   - *Site URL*: `https://TU-USUARIO.github.io/TU-REPO/`
   - *Redirect URLs*: añade esa misma URL y `http://localhost:3000/` (o el puerto que uses).
6. (Opcional) **Authentication → Providers → Google** para el botón de Google.

## 3. Publicar en GitHub Pages

```bash
git init
git add .
git commit -m "Lunita: primera versión"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

En GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
En un par de minutos estará en `https://TU-USUARIO.github.io/TU-REPO/`.

> Cada vez que cambies archivos, sube la versión `CACHE` en `sw.js` (`lunita-v2`…) para que
> los móviles con la app instalada reciban la actualización.

## Añadir cuentos

**Desde Supabase** (sin tocar código): *Table Editor → stories → Insert row*.
El campo `content` es un array JSON de párrafos:

```json
[
  "Había una vez un lobo que sopló muy fuerte {viento} y la casa salió volando.",
  "Alguien llamó a la puerta {toctoc}. ¡Era la abuelita!"
]
```

Escribe `{clave}` justo después de la palabra que debe disparar el sonido.
Claves: `trueno lluvia viento pajaros aullido rugido toctoc pasos campana magia agua
burbujas reloj boing fanfarria aplausos`.

**Desde el código**: edita `js/seed-stories.js` y ejecuta `node scripts/generate-seed.mjs`
para regenerar `supabase/seed.sql`.

## Narración con voz natural

Cada cuento incluido tiene su narración pregrabada con una voz neuronal suave
(`es-CO-SalomeNeural`, más lenta y grave de lo normal para que suene a cuento de
dormir) en `audio/<cuento>/`. El texto se resalta palabra a palabra con el audio.
Los cuentos sin grabación usan la voz del dispositivo.

Después de añadir o cambiar un cuento en `js/seed-stories.js`:

```bash
npm install          # la primera vez
npm run audio        # graba sólo lo nuevo o modificado
npm run seed         # regenera supabase/seed.sql
```

Otra voz: `VOICE=es-MX-DaliaNeural npm run audio -- --force`
(otras: es-AR-ElenaNeural, es-ES-ElviraNeural, es-US-PalomaNeural…).
Más lenta: `RATE=-20% npm run audio -- --force`.

## Iconos

`npm run icons` regenera los PNG de `icons/` (acceso directo en Android, iPhone y PC).

## Usar tus propios audios

1. Sube un mp3 al bucket **Storage → sonidos**.
2. Copia su URL pública y añade una fila en la tabla `sounds`: `key = trueno`, `url = …`.
   La app usará tu archivo en lugar del sonido sintetizado.

## Compatibilidad del micrófono

| Navegador | 🎙️ Leo yo | 🔊 Léemelo |
|---|---|---|
| Chrome Android / PC, Edge | ✅ | ✅ |
| Safari iPhone/iPad, Mac | ✅ | ✅ |
| Firefox | ❌ (usa 🔊 o los iconos) | ✅ |

El micrófono necesita HTTPS (GitHub Pages lo tiene) o `localhost`.

## Ideas para seguir

- Suscripción premium (Stripe + columna `is_free` en `stories`).
- Panel de administración para escribir cuentos con vista previa de sonidos.
- Ilustraciones por cuento (Supabase Storage) y música de fondo.
- Grabar la voz de papá/mamá para que el peque la escuche después.
