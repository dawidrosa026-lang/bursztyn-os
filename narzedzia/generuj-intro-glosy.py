#!/usr/bin/env python3
"""Bursztyn OS – głosy do filmiku wprowadzającego (audio/intro/mikolaj.mp3, elf.mp3).

Synteza: Piper TTS (silnik NIE jest dołączony do strony).
  Mikołaj: pl_PL-darkman-medium (length_scale 1.12, obniżony ~1,5 tonu, bas, mono 64 kb/s – jak w kalendarzu)
  Elf:     pl_PL-gosia-medium   (podniesiony ~4 półtony, szybszy, jasny, mono 64 kb/s)
  Ty:      pl_PL-darkman-medium (naturalna wysokość, cicho, lekkie echo – „głos w głowie” widza)
Wypisuje granice zdań (ms) do wklejenia w js/intro.js (KWESTIE).
Użycie: PIPER_MODELS_DARKMAN=... PIPER_MODELS_GOSIA=... python3 narzedzia/generuj-intro-glosy.py
"""
import json, os, pathlib, subprocess, tempfile

PIPER = os.environ.get("PIPER", "/workspace/piper-pkg/lib/bin/piper")
DARKMAN = os.environ.get("PIPER_MODELS_DARKMAN", "/workspace/adwent-glos/voices/pl_PL-darkman-medium.onnx")
GOSIA = os.environ.get("PIPER_MODELS_GOSIA", "/workspace/intro-glos/pl_PL-gosia-medium.onnx")
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio" / "intro"
ENV = os.environ.copy()
ENV["PYTHONPATH"] = "/workspace/piper-pkg/lib" + (":" + ENV["PYTHONPATH"] if ENV.get("PYTHONPATH") else "")

AF_SANTA = ("asetrate=22050*0.917,aresample=22050,atempo=1.0905,"
            "equalizer=f=160:width_type=q:width=0.7:g=3.5,equalizer=f=4000:width_type=q:width=1:g=-1.5,"
            "acompressor=threshold=-16dB:ratio=2.2:attack=20:release=200:makeup=1.5,alimiter=limit=0.95")
AF_ELF = ("asetrate=22050*1.26,aresample=22050,atempo=0.90,highpass=f=180,"
          "equalizer=f=3200:width_type=q:width=1:g=2.5,"
          "acompressor=threshold=-16dB:ratio=2.2:attack=15:release=150:makeup=1.5,alimiter=limit=0.95")

AF_TY = ("highpass=f=90,equalizer=f=250:width_type=q:width=0.8:g=1.5,"
         "acompressor=threshold=-18dB:ratio=2:attack=20:release=200:makeup=1.2,"
         "aecho=0.85:0.5:70:0.18,volume=0.9,alimiter=limit=0.9")

POSTACIE = {
    "mikolaj": dict(model=DARKMAN, length=1.12, af=AF_SANTA, gap=0.38, noise=("0.5", "0.333"), kwestie=[
        "Potrzebujemy pomocy.",
        "Coś się dzieje nie tak.",
        "Ktoś musi nam pomóc.",
        "Proszę, pomóżcie nam.",
    ]),
    "elf": dict(model=GOSIA, length=1.0, af=AF_ELF, gap=0.22, noise=("0.55", "0.4"), kwestie=[
        "Mikołaju, chyba nie wiemy, co tutaj się dzieje,",
        "trzeba wezwać o wsparcie i to natychmiast.",
    ]),
    "ty": dict(model=DARKMAN, length=1.06, af=AF_TY, gap=0.34, noise=("0.5", "0.333"), kwestie=[
        "Nie wiem, co się dzieje.",
        "Ale jakoś muszę im pomóc.",
        "I to szybko.",
    ]),
}

def run(cmd, **kw):
    r = subprocess.run(cmd, env=ENV, capture_output=True, text=True, **kw)
    if r.returncode:
        raise SystemExit(f"{cmd[0]} failed:\n{r.stderr[-1500:]}")
    return r

def dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).stdout)

OUT.mkdir(parents=True, exist_ok=True)
wynik = {}
with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)
    for nazwa, c in POSTACIE.items():
        listy, t, granice = [], 0.0, []
        sil = tmp / f"{nazwa}-sil.wav"
        run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-t", str(c["gap"]), str(sil)])
        for i, tekst in enumerate(c["kwestie"]):
            raw, ef = tmp / f"{nazwa}{i}-raw.wav", tmp / f"{nazwa}{i}.wav"
            p = subprocess.run([PIPER, "-m", c["model"], "--length-scale", str(c["length"]),
                                "--noise-scale", c["noise"][0], "--noise-w", c["noise"][1], "-f", str(raw)],
                               input=tekst, env=ENV, text=True, capture_output=True)
            if p.returncode or not raw.exists():
                raise SystemExit("piper: " + p.stderr[-1500:])
            run(["ffmpeg", "-y", "-i", str(raw), "-af", c["af"] + ",apad=pad_dur=0.04", "-ac", "1", "-ar", "22050", str(ef)])
            d = dur(ef)
            granice.append([tekst, round(t * 1000), round((t + d) * 1000)])
            listy.append(ef)
            t += d
            if i < len(c["kwestie"]) - 1:
                listy.append(sil)
                t += c["gap"]
        lst = tmp / f"{nazwa}.txt"
        lst.write_text("".join(f"file '{x}'\n" for x in listy))
        calosc = tmp / f"{nazwa}-all.wav"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(calosc)])
        mp3 = OUT / f"{nazwa}.mp3"
        run(["ffmpeg", "-y", "-i", str(calosc), "-af", "alimiter=limit=0.95", "-ac", "1", "-ar", "22050",
             "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(mp3)])
        wynik[nazwa] = dict(czas_ms=round(dur(mp3) * 1000), bajty=mp3.stat().st_size, zdania=granice)
print(json.dumps(wynik, ensure_ascii=False, indent=1))
