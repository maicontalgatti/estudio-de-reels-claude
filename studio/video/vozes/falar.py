"""Motor de voz local do estúdio (Piper + Kokoro). Gratuito, offline, sem API.

Uso (chamado por scripts/audio/vozes.mjs — não precisa rodar à mão):
  venv/Scripts/python.exe falar.py <pedido.json>

pedido.json = {"motor": "piper"|"kokoro", "modelo": "...", "voz": "pf_dora", "velocidade": 1.0,
               "itens": [{"texto": "...", "saida": "caminho.wav"}, ...]}
Carrega o modelo uma vez e sintetiza todos os itens (WAV mono 16 bits na taxa nativa do modelo).
"""
import json
import os
import sys
import wave

AQUI = os.path.dirname(os.path.abspath(__file__))


def salvar(caminho, amostras, sr):
    import numpy as np

    pcm = (np.clip(amostras, -1, 1) * 32767).astype("<i2")
    with wave.open(caminho, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def main():
    pedido = json.load(open(sys.argv[1], encoding="utf-8"))
    motor = pedido["motor"]
    vel = float(pedido.get("velocidade", 1.0))
    if motor == "piper":
        from piper import PiperVoice, SynthesisConfig

        voz = PiperVoice.load(os.path.join(AQUI, pedido["modelo"]))
        cfg = SynthesisConfig(length_scale=1.0 / vel, noise_scale=pedido.get("noise", 0.5), noise_w_scale=pedido.get("noise_w", 0.333))
        for item in pedido["itens"]:
            with wave.open(item["saida"], "wb") as w:
                voz.synthesize_wav(item["texto"], w, syn_config=cfg)
    elif motor == "kokoro":
        from kokoro_onnx import Kokoro

        k = Kokoro(os.path.join(AQUI, "kokoro", "kokoro-v1.0.onnx"), os.path.join(AQUI, "kokoro", "voices-v1.0.bin"))
        for item in pedido["itens"]:
            amostras, sr = k.create(item["texto"], voice=pedido["voz"], speed=vel, lang=pedido.get("lang", "pt-br"))
            salvar(item["saida"], amostras, sr)
    else:
        raise SystemExit(f"motor desconhecido: {motor}")
    print(f"ok {len(pedido['itens'])} itens")


if __name__ == "__main__":
    main()
