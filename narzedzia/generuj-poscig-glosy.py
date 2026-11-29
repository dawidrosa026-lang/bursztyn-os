#!/usr/bin/env python3
"""Bursztyn OS – głosy do szkicu „Pościg w warsztacie” (audio/poscig/).

Synteza: Piper TTS (silnik NIE jest dołączony do strony).
  Mikołaj: pl_PL-darkman-medium, zwykła obróbka plus głośniejsze, stanowcze
           strofowanie (length_scale 1.02, mocniejszy bas i kompresor).
  Elfy:    pl_PL-gosia-medium + chór (dwa przesunięte i opóźnione głosy).
  Głos Dawida NIE jest tu syntetyzowany i NIGDY nie jest nadpisywany
  (audio/poscig/dawid.mp3 to własne nagranie).

Użycie: python3 narzedzia/generuj-poscig-glosy.py
"""
import json, os, pathlib, shutil, subprocess, tempfile, wave, struct, math

PIPER = os.environ.get("PIPER", "/workspace/piper-pkg/lib/bin/piper")
DARKMAN = os.environ.get("PIPER_MODELS_DARKMAN", "/workspace/adwent-glos/voices/pl_PL-darkman-medium.onnx")
GOSIA = os.environ.get("PIPER_MODELS_GOSIA", "/workspace/intro-glos/pl_PL-gosia-medium.onnx")
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio" / "poscig"
ENV = os.environ.copy()
ENV["PYTHONPATH"] = "/workspace/piper-pkg/lib" + (":" + ENV["PYTHONPATH"] if ENV.get("PYTHONPATH") else "")

AF_SANTA = (
    "asetrate=22050*0.917,aresample=22050,atempo=1.0905,"
    "equalizer=f=140:width_type=q:width=0.7:g=5.0,"
    "equalizer=f=2800:width_type=q:width=1:g=2.0,"
    "equalizer=f=4000:width_type=q:width=1:g=-1.0,"
    "acompressor=threshold=-18dB:ratio=3.2:attack=12:release=160:makeup=4.5,"
    "volume=3.5dB,alimiter=limit=0.97"
)
AF_ELF = (
    "asetrate=22050*1.26,aresample=22050,atempo=0.90,highpass=f=180,"
    "equalizer=f=3200:width_type=q:width=1:g=2.5,"
    "acompressor=threshold=-16dB:ratio=2.2:attack=15:release=150:makeup=1.5,"
    "alimiter=limit=0.95"
)

MIKOLAJ_KWESTIE = [
    "Elfy, natychmiast zostawcie go!",
    "Nic on wam nie zrobił!",
]
ELFY_KWESTIE = [
    "Wracaj tu!",
    "Nie uciekniesz od nas, i tak cię dorwiemy!",
]


def run(cmd, **kw):
    r = subprocess.run(cmd, env=ENV, capture_output=True, text=True, **kw)
    if r.returncode:
        raise SystemExit(f"{cmd[0]} failed:\n{(r.stderr or r.stdout)[-2000:]}")
    return r


def dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).stdout)


def piper(model, length, noise, tekst, raw):
    p = subprocess.run(
        [PIPER, "-m", model, "--length-scale", str(length),
         "--noise-scale", noise[0], "--noise-w", noise[1], "-f", str(raw)],
        input=tekst, env=ENV, text=True, capture_output=True,
    )
    if p.returncode or not raw.exists():
        raise SystemExit("piper: " + (p.stderr or p.stdout)[-2000:])


def meas(path):
    r = run(["ffmpeg", "-y", "-hide_banner", "-i", str(path),
             "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    e = r.stderr
    s, e2 = e.rfind("{"), e.rfind("}")
    return json.loads(e[s:e2 + 1])


def reloud(src, dest, I, TP="-1.2"):
    m = meas(src)
    af = (
        f"loudnorm=I={I}:TP={TP}:LRA=11:"
        f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
        f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:"
        f"offset={m['target_offset']}:linear=true,alimiter=limit=0.95,"
        "aformat=sample_fmts=fltp:channel_layouts=mono:sample_rates=22050"
    )
    tmp = dest.with_suffix(".ln.wav")
    run(["ffmpeg", "-y", "-hide_banner", "-i", str(src), "-af", af, "-c:a", "pcm_s16le", str(tmp)])
    run(["ffmpeg", "-y", "-hide_banner", "-i", str(tmp), "-ac", "1", "-ar", "22050",
         "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(dest)])
    tmp.unlink(missing_ok=True)
    return meas(dest)


def ffmpeg_wav(src, dest, af):
    run(["ffmpeg", "-y", "-hide_banner", "-f", "s16le", "-ar", "22050", "-ac", "1",
         "-i", str(src), "-af", af, "-c:a", "pcm_s16le", str(dest)])


def cisza(dest, sek):
    run(["ffmpeg", "-y", "-hide_banner", "-f", "lavfi", "-i", f"anullsrc=r=22050:cl=mono",
         "-t", f"{sek:.3f}", "-c:a", "pcm_s16le", str(dest)])


def sklej(czesci, dest, pauza=0.22):
    with tempfile.TemporaryDirectory() as td:
        td = pathlib.Path(td)
        lista = td / "l.txt"
        linie = []
        for i, c in enumerate(czesci):
            linie.append(f"file '{c}'")
            if i < len(czesci) - 1 and pauza > 0:
                z = td / f"z{i}.wav"
                cisza(z, pauza)
                linie.append(f"file '{z}'")
        lista.write_text("\n".join(linie) + "\n")
        run(["ffmpeg", "-y", "-hide_banner", "-f", "concat", "-safe", "0", "-i", str(lista),
             "-c", "pcm_s16le", str(dest)])


def zdania_czasow(czesci, pauza=0.22):
    out, t = [], 0.0
    for i, c in enumerate(czesci):
        d = dur(c)
        out.append({"t": c._tekst, "od": round(t, 3), "do": round(t + d, 3)})
        t += d
        if i < len(czesci) - 1:
            t += pauza
    return out


def elf_chor(src_wav, dest_wav):
    with tempfile.TemporaryDirectory() as td:
        td = pathlib.Path(td)
        a = td / "a.wav"
        b = td / "b.wav"
        run(["ffmpeg", "-y", "-hide_banner", "-i", str(src_wav),
             "-af", "asetrate=22050*1.0905,aresample=22050,adelay=45|45,volume=0.48",
             "-c:a", "pcm_s16le", str(a)])
        run(["ffmpeg", "-y", "-hide_banner", "-i", str(src_wav),
             "-af", "asetrate=22050*0.933,aresample=22050,adelay=80|80,volume=0.42",
             "-c:a", "pcm_s16le", str(b)])
        run(["ffmpeg", "-y", "-hide_banner", "-i", str(src_wav), "-i", str(a), "-i", str(b),
             "-filter_complex", "amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.95",
             "-c:a", "pcm_s16le", str(dest_wav)])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        td = pathlib.Path(td)
        # Santa
        santa_czesci = []
        for i, tekst in enumerate(MIKOLAJ_KWESTIE):
            raw = td / f"s{i}.raw"
            wav = td / f"s{i}.wav"
            piper(DARKMAN, 1.02, ("0.55", "0.65"), tekst, raw)
            ffmpeg_wav(raw, wav, AF_SANTA)
            wav._tekst = tekst
            santa_czesci.append(wav)
        scaly = td / "santa.wav"
        sklej(santa_czesci, scaly)
        reloud(scaly, OUT / "mikolaj.mp3", -13)
        # Elves
        elf_czesci = []
        for i, tekst in enumerate(ELFY_KWESTIE):
            raw = td / f"e{i}.raw"
            jedna = td / f"e{i}.wav"
            chor = td / f"e{i}c.wav"
            piper(GOSIA, 1.0, ("0.667", "0.8"), tekst, raw)
            ffmpeg_wav(raw, jedna, AF_ELF)
            elf_chor(jedna, chor)
            chor._tekst = tekst
            elf_czesci.append(chor)
        ecaly = td / "elfy.wav"
        sklej(elf_czesci, ecaly)
        reloud(ecaly, OUT / "elfy.mp3", -14)

        meta = {
            "mikolaj": {
                "plik": "mikolaj.mp3",
                "czas_s": round(dur(OUT / "mikolaj.mp3"), 3),
                "zdania": zdania_czasow(santa_czesci),
                "uwaga": "głośniej, bardziej stanowczo niż w spotkaniu",
            },
            "elfy": {
                "plik": "elfy.mp3",
                "czas_s": round(dur(OUT / "elfy.mp3"), 3),
                "zdania": zdania_czasow(elf_czesci),
                "chor": True,
            },
        }
        dawid = OUT / "dawid.mp3"
        if dawid.exists():
            meta["dawid"] = {
                "plik": "dawid.mp3",
                "czas_s": round(dur(dawid), 3),
                "wtyczka": False,
                "uwaga": "własne nagranie Dawida, nie TTS; skrypt nie nadpisuje tego pliku",
            }
        (OUT / "kwestie.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
        print("OK", {k: meta[k]["czas_s"] for k in meta})


if __name__ == "__main__":
    main()
