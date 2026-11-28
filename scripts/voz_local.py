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
REF_DIR = os.path.join(ROOT, "voz", "ref")

# Ajustes de "voz de cuento": algo más lenta y estable.
SPEED = float(os.environ.get("SPEED", "0.92"))
TEMPERATURE = float(os.environ.get("TEMPERATURE", "0.6"))


def clean_for_speech(text: str) -> str:
    """Quita símbolos que el modelo pronuncia raro (rayas de diálogo, comillas)."""
    t = text.replace("—", ", ").replace("«", "").replace("»", "")
    t = t.replace("…", "...").replace("¡", "").replace("¿", "")
    t = re.sub(r"\s*,\s*,", ",", t)
    t = re.sub(r"^\s*,\s*", "", t)
    t = re.sub(r"\s+", " ", t)
    return t.strip()


def split_sentences(text, limit=200):
    """Frases cortas (XTTS en español admite ~250 caracteres por fragmento)."""
    out = []
    for s in re.split(r"(?<=[.!?…])\s+", text):
        while len(s) > limit:  # frase muy larga: corta en la última coma posible
            cut = s.rfind(",", 0, limit)
            cut = cut if cut > 40 else s.rfind(" ", 0, limit)
            out.append(s[:cut + 1].strip()); s = s[cut + 1:].strip()
        s = s.lstrip(", ")
        if s:
            out.append(s)
    return out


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
        torch.manual_seed(1234)  # misma "interpretación" si se repite
        pieces = []
        for chunk in split_sentences(text):
            res = model.inference(
                chunk, "es", gpt_latent, spk_emb,
                temperature=TEMPERATURE, speed=SPEED, repetition_penalty=5.0,
                top_p=0.85, top_k=50, enable_text_splitting=False,
            )
            pieces += [np.asarray(res["wav"], dtype=np.float32), np.zeros(int(24000 * 0.28), dtype=np.float32)]
        tmp = out + ".tmp.wav"
        sf.write(tmp, np.concatenate(pieces), 24000)

        # MP3 con volumen uniforme y sin silencio sobrante al final
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", tmp,
            "-af", "loudnorm=I=-18:TP=-2,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
            "-ac", "1", "-ar", "24000", "-b:a", "64k", out + ".mp3",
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
