"""
Clonación de voz LOCAL (gratis, sin internet tras la primera descarga).

  - XTTS-v2 genera la narración con tu voz a partir de voz/ref/*.wav
  - faster-whisper mide en qué momento se dice cada palabra

Lo llama scripts/generate-audio.mjs (ENGINE=local). Uso directo:
  .venv-voz/Scripts/python scripts/voz_local.py trabajos.json

trabajos.json = [{"text": "...", "out": "ruta/sin/extension"}, ...]
Por cada trabajo escribe <out>.mp3 y <out>.words.json

Licencia del modelo XTTS-v2: Coqui Public Model License (sólo uso no comercial).
"""
import json, os, re, subprocess, sys, glob, time

os.environ.setdefault("COQUI_TOS_AGREED", "1")  # uso no comercial aceptado por el usuario

import torch
import numpy as np
import soundfile as sf
import torchaudio


# torchaudio>=2.9 lee audio con torchcodec, que en Windows necesita las DLL de
# FFmpeg. Nuestras referencias son WAV, así que basta con soundfile.
def _load_with_soundfile(path, *args, **kwargs):
    data, sr = sf.read(str(path), dtype="float32", always_2d=True)
    return torch.from_numpy(data.T.copy()), sr


torchaudio.load = _load_with_soundfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_DIR = os.environ.get("REF_DIR") or next((d for d in (os.path.join(ROOT, "voz", "ref_dr"), os.path.join(ROOT, "voz", "ref")) if os.path.isdir(d)))

# Ajustes de "voz de cuento": algo más lenta y estable.
SPEED = float(os.environ.get("SPEED", "1.0"))
TEMPERATURE = float(os.environ.get("TEMPERATURE", "0.55"))
REP_PENALTY = float(os.environ.get("REP", "5.0"))

# Acabado tipo estudio para voz de cuento (POLISH=0 lo desactiva):
#  quita retumbe grave · calidez en 200 Hz · menos aspereza en 3-4 kHz y en las
#  "s" · limpieza suave del siseo metálico de XTTS · compresión ligera.
POLISH = "" if os.environ.get("POLISH") == "0" else (
    "highpass=f=85,"
    "afftdn=nr=6:nf=-48:tn=1,"                         # siseo de fondo (suave: más fuerte "granea" la voz)
    "equalizer=f=200:t=q:w=1:g=1.5,"                   # calidez
    "equalizer=f=400:t=q:w=1.2:g=-3,"                  # quita "caja" de la habitación
    "equalizer=f=3500:t=q:w=1.4:g=-2,"                 # aspereza
    "deesser=i=0.35:m=0.5:f=0.5,"                      # eses
    "lowpass=f=10000,"
    "agate=threshold=0.01:ratio=1.6:attack=4:release=140:range=0.3,"  # apaga colas de eco
    "acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180:makeup=1.5,"
)


def clean_for_speech(text: str) -> str:
    """Quita símbolos que el modelo pronuncia raro (rayas de diálogo, comillas)."""
    t = text.replace("—", ", ").replace("«", "").replace("»", "")
    t = t.replace("…", "...").replace("¡", "").replace("¿", "")
    t = re.sub(r"\s*,\s*,", ",", t)
    t = re.sub(r"^\s*,\s*", "", t)
    t = re.sub(r"([:;.!?])\s*,", r"\1", t)  # "dijo: —Mamá" → "dijo: Mamá"
    t = re.sub(r"\s+", " ", t)
    return t.strip()


def dereverb(x, sr, t60=None, strength=None, floor=0.12):
    """
    Quita eco de habitación por supresión espectral de la reverberación tardía
    (método de Lebart): la energía que llega ~50 ms después y decae según el T60
    se estima como "eco" y se resta de cada bin del espectrograma.
    """
    from scipy.signal import stft, istft
    t60 = t60 or float(os.environ.get("T60", "0.45"))
    strength = strength if strength is not None else float(os.environ.get("DEREVERB", "1.0"))
    if strength <= 0:
        return x
    nper, hop = 512, 128
    f, t, Z = stft(x, sr, nperseg=nper, noverlap=nper - hop)
    P = np.abs(Z) ** 2
    delay = max(1, int(0.05 * sr / hop))                 # 50 ms: frontera reverberación temprana/tardía
    decay = np.exp(-6.9 * (delay * hop / sr) / t60)       # caída de energía en ese tiempo
    late = np.zeros_like(P)
    late[:, delay:] = decay * P[:, :-delay]
    # suavizado temporal de la estimación (la cola es lenta)
    for k in range(1, late.shape[1]):
        late[:, k] = np.maximum(late[:, k], 0.6 * late[:, k - 1])
    gain = np.clip(1 - strength * late / (P + 1e-10), floor, 1.0)
    # suaviza la ganancia para no crear "ruido musical"
    from scipy.ndimage import uniform_filter
    gain = uniform_filter(gain, size=(3, 3))
    _, y = istft(Z * gain, sr, nperseg=nper, noverlap=nper - hop)
    y = y[: len(x)].astype(np.float32)
    return y * (np.max(np.abs(x)) / (np.max(np.abs(y)) + 1e-9))


def split_chunks(text, limit=220):
    """
    Fragmentos LARGOS (XTTS admite ~250 caracteres en español). Las frases
    cortas sueltas ("tic, tac.") hacen que el modelo alucine y distorsione,
    así que se agrupan frases hasta acercarse al límite.
    """
    sentences = []
    for s in re.split(r"(?<=[.!?…])\s+", text):
        while len(s) > limit:  # frase muy larga: corta en la última coma posible
            cut = s.rfind(",", 0, limit)
            cut = cut if cut > 60 else s.rfind(" ", 0, limit)
            sentences.append(s[:cut + 1].strip()); s = s[cut + 1:].strip()
        s = s.lstrip(", ")
        if s:
            sentences.append(s)
    chunks = []
    for s in sentences:
        if chunks and len(chunks[-1]) + 1 + len(s) <= limit:
            chunks[-1] += " " + s
        else:
            chunks.append(s)
    # Un último fragmento muy corto se reparte con el anterior si cabe.
    if len(chunks) > 1 and len(chunks[-1]) < 40 and len(chunks[-2]) + len(chunks[-1]) < 250:
        last = chunks.pop()
        chunks[-1] += " " + last
    return chunks


def _words(t):
    t = re.sub(r"[̀-ͯ]", "", __import__("unicodedata").normalize("NFD", t.lower()))
    return re.findall(r"[a-z0-9]+", t)


def quality(model_whisper, wav24, expected):
    """
    Nota de 0 a 1: cuántas palabras esperadas entiende Whisper (sin pistas)
    y si la duración es razonable. Detecta balbuceos, repeticiones y ruidos.
    """
    from scipy.signal import resample_poly
    audio16 = resample_poly(wav24, 2, 3).astype(np.float32)
    segs, _ = model_whisper.transcribe(audio16, language="es", beam_size=1, vad_filter=False)
    got = _words(" ".join(s.text for s in segs))
    exp = _words(expected)
    if not exp:
        return 1.0, 1.0
    pool = list(got); hit = 0
    for w in exp:
        if w in pool:
            pool.remove(w); hit += 1
    recall = hit / len(exp)
    extra = max(0, len(got) - len(exp)) / len(exp)        # palabras de más = repeticiones
    dur = len(wav24) / 24000
    ratio = dur / max(1.0, len(expected) * 0.085 / SPEED)   # ~0.085 s por carácter
    score = recall - extra * 0.5 - (0.3 if ratio > 1.45 or ratio < 0.55 else 0)
    return score, ratio


def synth_chunk(model, gpt_latent, spk_emb, whisper, chunk, tries=4):
    """Genera un fragmento y lo repite (otra semilla) si suena mal."""
    best = None
    for attempt in range(tries):
        torch.manual_seed(1234 + attempt * 7919)
        res = model.inference(
            chunk, "es", gpt_latent, spk_emb,
            temperature=TEMPERATURE, speed=SPEED, repetition_penalty=REP_PENALTY,
            top_p=0.85, top_k=50, enable_text_splitting=False,
        )
        wav = np.asarray(res["wav"], dtype=np.float32)
        score, ratio = quality(whisper, wav, chunk)
        if best is None or score > best[0]:
            best = (score, wav, attempt + 1, ratio)
        if score >= 0.88 and 0.55 <= ratio <= 1.45:
            break
    score, wav, n, ratio = best
    flag = "" if score >= 0.8 else "  ⚠ revisar"
    print(f"[qa] nota {score:.2f} · duración x{ratio:.2f} · intentos {n}{flag} · {chunk[:50]}…", flush=True)
    return wav


def decode_16k(path):
    """Audio mono 16 kHz float32 vía ffmpeg (faster-whisper + av reciente fallan al abrir archivos)."""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def load_xtts(device):
    from TTS.api import TTS
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
    model = tts.synthesizer.tts_model
    refs = sorted(glob.glob(os.path.join(REF_DIR, "*.wav")))
    if not refs:
        sys.exit("No hay grabaciones de referencia en voz/ref/")
    gpt_latent, spk_emb = model.get_conditioning_latents(audio_path=refs, gpt_cond_len=30, max_ref_length=60)
    return model, gpt_latent, spk_emb


def main():
    jobs = json.load(open(sys.argv[1], encoding="utf-8"))
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[voz] dispositivo: {device} · {len(jobs)} párrafos", flush=True)

    model, gpt_latent, spk_emb = load_xtts(device)

    from faster_whisper import WhisperModel
    whisper = WhisperModel(os.environ.get("WHISPER", "small"), device="cpu", compute_type="int8")

    t0 = time.time()
    for n, job in enumerate(jobs, 1):
        out = job["out"]
        os.makedirs(os.path.dirname(out), exist_ok=True)
        if os.path.exists(out + ".mp3") and os.path.exists(out + ".words.json"):
            continue  # ya hecho en una ejecución anterior: se reanuda
        text = clean_for_speech(job["text"])
        pieces = []
        for chunk in split_chunks(text):
            pieces += [synth_chunk(model, gpt_latent, spk_emb, whisper, chunk),
                       np.zeros(int(24000 * 0.3), dtype=np.float32)]
        tmp = out + ".tmp.wav"
        full = np.concatenate(pieces)
        full = dereverb(full, 24000, strength=float(os.environ.get("DEREVERB_OUT", "0.6")))  # eco residual, suave
        sf.write(tmp, full, 24000)

        # MP3 con acabado de estudio, volumen uniforme y sin silencio sobrante al final
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", tmp,
            "-af", POLISH + "loudnorm=I=-18:TP=-2:LRA=7,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
            "-ac", "1", "-ar", "24000", "-b:a", "96k", out + ".mp3",
        ], check=True)
        os.remove(tmp)

        # Tiempos de cada palabra (sobre el mp3 final)
        segs, _ = whisper.transcribe(decode_16k(out + ".mp3"), language="es", word_timestamps=True,
                                     initial_prompt=text, vad_filter=False, beam_size=5)
        words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)}
                 for s in segs for w in (s.words or [])]
        json.dump(words, open(out + ".words.json", "w", encoding="utf-8"), ensure_ascii=False)

        el = time.time() - t0
        print(f"[voz] {n}/{len(jobs)} · {el/60:.1f} min · faltan ~{el/n*(len(jobs)-n)/60:.0f} min", flush=True)


if __name__ == "__main__":
    main()
