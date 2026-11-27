"""Transcrição local (offline, gratuita) com tempo por palavra — usada pelo sincronizar.mjs para alinhar legendas.

uso: venv\\Scripts\\python -I transcrever.py <audio.wav> <saida.json> [modelo=base] [arquivo-com-texto-de-referencia]
Saída: [{"w": "palavra", "s": inicio_s, "e": fim_s, "p": prob}, ...]
"""
import json
import sys

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

audio, saida = sys.argv[1], sys.argv[2]
modelo = sys.argv[3] if len(sys.argv) > 3 else "base"
prompt = None
if len(sys.argv) > 4:
    with open(sys.argv[4], encoding="utf-8") as f:
        prompt = f.read()[:800]  # presença do roteiro liga as hotwords (nomes próprios da marca)

# Lê o WAV com soundfile (o decodificador PyAV do faster-whisper é incompatível com o av 19) e reamostra para 16 kHz.
x, sr = sf.read(audio, dtype="float32", always_2d=True)
x = x.mean(axis=1)
if sr != 16000:
    n = int(len(x) * 16000 / sr)
    x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)

# nomes próprios que o reconhecedor deve grafar certo (marca, personagens): um por linha em vozes/hotwords.txt
import os
_hw = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hotwords.txt")
HOTWORDS = " ".join(l.strip() for l in open(_hw, encoding="utf-8") if l.strip()) if os.path.exists(_hw) else None

m = WhisperModel(modelo, device="cpu", compute_type="int8")
# Sem initial_prompt: com o roteiro como prompt o Whisper pulou os primeiros 13 s do ep. 03. Nomes próprios ficam a cargo do
# alinhamento (que aceita grafias aproximadas); só termos curtos vão como "hotwords".
segs, _ = m.transcribe(x, language="pt", word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False, hotwords=HOTWORDS if prompt else None)
palavras = []
for s in segs:
    for w in s.words or []:
        palavras.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
with open(saida, "w", encoding="utf-8") as f:
    json.dump(palavras, f, ensure_ascii=False)
print(f"{len(palavras)} palavras transcritas ({modelo})")
