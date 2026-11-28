#!/usr/bin/env python3
"""Bursztyn OS – głosy do sceny „Spotkanie z Mikołajem” (audio/spotkanie/).

Synteza: Piper TTS (silnik NIE jest dołączony do strony).
  Mikołaj: pl_PL-darkman-medium (length_scale 1.12, obniżony ~1,5 tonu, bas – jak w intro/kalendarzu)
  Elfy:    pl_PL-gosia-medium (podniesione ~4 półtony, jasna barwa) + dwa lekko przesunięte
           wysokością i opóźnione głosy (chór elfów).
  Głos Dawida NIE jest tu syntetyzowany. Skrypt tylko odnawia ciche wtyczki
  audio/spotkanie/dawid-1.mp3 („Ej, co jest?”) i dawid.mp3 (wejście do warsztatu),
  żeby później wrzucić własne nagrania. Nie nadpisuje tych plików, jeśli mają już
  słyszalny dźwięk (RMS powyżej progu).

Użycie: python3 narzedzia/generuj-spotkanie-glosy.py
"""
import json, os, pathlib, subprocess, tempfile, wave, struct, math

PIPER = os.environ.get("PIPER", "/workspace/piper-pkg/lib/bin/piper")
DARKMAN = os.environ.get("PIPER_MODELS_DARKMAN", "/workspace/adwent-glos/voices/pl_PL-darkman-medium.onnx")
GOSIA = os.environ.get("PIPER_MODELS_GOSIA", "/workspace/intro-glos/pl_PL-gosia-medium.onnx")
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio" / "spotkanie"
ENV = os.environ.copy()
ENV["PYTHONPATH"] = "/workspace/piper-pkg/lib" + (":" + ENV["PYTHONPATH"] if ENV.get("PYTHONPATH") else "")

AF_SANTA = ("asetrate=22050*0.917,aresample=22050,atempo=1.0905,"
            "equalizer=f=160:width_type=q:width=0.7:g=3.5,equalizer=f=4000:width_type=q:width=1:g=-1.5,"
            "acompressor=threshold=-16dB:ratio=2.2:attack=20:release=200:makeup=1.5,alimiter=limit=0.95")
AF_ELF = ("asetrate=22050*1.26,aresample=22050,atempo=0.90,highpass=f=180,"
          "equalizer=f=3200:width_type=q:width=1:g=2.5,"
          "acompressor=threshold=-16dB:ratio=2.2:attack=15:release=150:makeup=1.5,alimiter=limit=0.95")

# Silent slot lengths for Dawid's unrecorded lines (subtitles only; never TTS).
DAWID1_CISZA_S = 2.2
DAWID_CISZA_S = 7.2
# If a real recording was dropped in, don't clobber it.
DAWID_RMS_PROG = 200  # 16-bit PCM average; silence is ~0

MIKOLAJ_KWESTIE = [
    "Odblokujcie te drzwi, elfy, bo mamy gościa,",
    "bo ktoś chce nam pomóc.",
]
ELFY_KWESTIE = [
    "Mikołaju, ktoś chce tutaj wejść.",
    "Nie pozwól nam go wpuścić.",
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


def wav_rms(path):
    with wave.open(str(path), "rb") as w:
        n, ch, sw = w.getnframes(), w.getnchannels(), w.getsampwidth()
        data = w.readframes(n)
    if sw != 2 or n == 0:
        return 0.0
    samples = struct.unpack("<" + "h" * (len(data) // 2), data)
    acc = 0.0
    for s in samples:
        acc += s * s
    return math.sqrt(acc / len(samples))


def stitch(parts, gap, tmp, name, af_final="alimiter=limit=0.95"):
    listy, t, granice = [], 0.0, []
    sil = tmp / f"{name}-sil.wav"
    run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-t", str(gap), str(sil)])
    for i, (tekst, wav) in enumerate(parts):
        d = dur(wav)
        granice.append({"t": tekst, "od": round(t, 3), "do": round(t + d, 3)})
        listy.append(wav)
        t += d
        if i < len(parts) - 1:
            listy.append(sil)
            t += gap
    lst = tmp / f"{name}.txt"
    lst.write_text("".join(f"file '{x}'\n" for x in listy))
    calosc = tmp / f"{name}-all.wav"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(calosc)])
    return calosc, granice, t


OUT.mkdir(parents=True, exist_ok=True)
wynik = {}

with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)

    # --- Mikołaj ---
    santa_parts = []
    for i, tekst in enumerate(MIKOLAJ_KWESTIE):
        raw, ef = tmp / f"m{i}-raw.wav", tmp / f"m{i}.wav"
        piper(DARKMAN, 1.12, ("0.5", "0.333"), tekst, raw)
        run(["ffmpeg", "-y", "-i", str(raw), "-af", AF_SANTA + ",apad=pad_dur=0.04",
             "-ac", "1", "-ar", "22050", str(ef)])
        santa_parts.append((tekst, ef))
    santa_wav, santa_gr, santa_t = stitch(santa_parts, 0.34, tmp, "mikolaj")
    mp3_m = OUT / "mikolaj.mp3"
    run(["ffmpeg", "-y", "-i", str(santa_wav), "-af", "alimiter=limit=0.95",
         "-ac", "1", "-ar", "22050", "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(mp3_m)])
    wynik["mikolaj"] = {"plik": "mikolaj.mp3", "czas_s": round(dur(mp3_m), 3), "zdania": santa_gr}

    # --- Elfy (jeden take, potem chór: 2 lekko przesunięte kopie) ---
    elf_parts = []
    for i, tekst in enumerate(ELFY_KWESTIE):
        raw, ef = tmp / f"e{i}-raw.wav", tmp / f"e{i}.wav"
        piper(GOSIA, 1.0, ("0.55", "0.4"), tekst, raw)
        run(["ffmpeg", "-y", "-i", str(raw), "-af", AF_ELF + ",apad=pad_dur=0.04",
             "-ac", "1", "-ar", "22050", str(ef)])
        elf_parts.append((tekst, ef))
    elf_wav, elf_gr, elf_t = stitch(elf_parts, 0.26, tmp, "elfy")
    # chorus: main + up ~1.5 st (delay 45 ms) + down ~1.2 st (delay 80 ms)
    # 2^(1.5/12)=1.0905, 2^(-1.2/12)=0.933
    chorus = tmp / "elfy-chor.wav"
    run([
        "ffmpeg", "-y",
        "-i", str(elf_wav),
        "-filter_complex",
        "[0:a]asplit=3[a][b][c];"
        "[b]asetrate=22050*1.0905,aresample=22050,atempo=0.917,adelay=45|45,volume=0.48[b2];"
        "[c]asetrate=22050*0.933,aresample=22050,atempo=1.072,adelay=80|80,volume=0.42[c2];"
        "[a][b2][c2]amix=inputs=3:normalize=0:dropout_transition=0,"
        "acompressor=threshold=-14dB:ratio=2:attack=15:release=150:makeup=2,alimiter=limit=0.95[out]",
        "-map", "[out]", "-ac", "1", "-ar", "22050", str(chorus),
    ])
    mp3_e = OUT / "elfy.mp3"
    run(["ffmpeg", "-y", "-i", str(chorus), "-af", "alimiter=limit=0.95",
         "-ac", "1", "-ar", "22050", "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(mp3_e)])
    wynik["elfy"] = {"plik": "elfy.mp3", "czas_s": round(dur(mp3_e), 3), "zdania": elf_gr, "chor": True}

    # --- ciche stukanie do drzwi (SFX, nie głos) ---
    knock = tmp / "knock.wav"
    run([
        "ffmpeg", "-y", "-f", "lavfi",
        "-i", "sine=frequency=155:sample_rate=22050:duration=0.09,aeval=val(0)*exp(-t*28)",
        "-f", "lavfi",
        "-i", "sine=frequency=210:sample_rate=22050:duration=0.07,aeval=val(0)*exp(-t*32)",
        "-filter_complex",
        "[0]lowpass=f=500,volume=0.9[a];[1]lowpass=f=700,adelay=280|280,volume=0.7[b];"
        "[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.8,apad=pad_dur=0.35[out]",
        "-map", "[out]", "-ac", "1", "-ar", "22050", str(knock),
    ])
    # two groups of knocks
    knock2 = tmp / "knock2.wav"
    run(["ffmpeg", "-y", "-i", str(knock), "-i", str(knock),
         "-filter_complex", "[1]adelay=700|700[k];[0][k]amix=inputs=2:normalize=0,alimiter=limit=0.85",
         "-ac", "1", "-ar", "22050", str(knock2)])
    mp3_k = OUT / "stukanie.mp3"
    run(["ffmpeg", "-y", "-i", str(knock2), "-ac", "1", "-ar", "22050",
         "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(mp3_k)])
    wynik["stukanie"] = {"plik": "stukanie.mp3", "czas_s": round(dur(mp3_k), 3)}

    def wtyczka_dawida(nazwa, sekundy, uwaga):
        mp3_d = OUT / nazwa
        nadpisz = True
        if mp3_d.exists():
            chk = tmp / (nazwa + "-chk.wav")
            run(["ffmpeg", "-y", "-i", str(mp3_d), "-ac", "1", "-ar", "22050", str(chk)])
            rms = wav_rms(chk)
            if rms > DAWID_RMS_PROG:
                nadpisz = False
                wynik[nazwa.replace(".mp3", "")] = {"plik": nazwa, "czas_s": round(dur(mp3_d), 3),
                                  "wtyczka": False, "uwaga": "istniejące nagranie zachowane", "rms": round(rms, 1)}
        if nadpisz:
            cisza = tmp / (nazwa + "-cisza.wav")
            run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono",
                 "-t", str(sekundy), str(cisza)])
            run(["ffmpeg", "-y", "-i", str(cisza), "-ac", "1", "-ar", "22050",
                 "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(mp3_d)])
            wynik[nazwa.replace(".mp3", "")] = {"plik": nazwa, "czas_s": round(dur(mp3_d), 3),
                              "wtyczka": True, "uwaga": uwaga}

    # --- Dawid silent slots (do not overwrite a real recording) ---
    wtyczka_dawida("dawid-1.mp3", DAWID1_CISZA_S,
                   "cicha wtyczka – własne nagranie Dawida do wstawienia później; nie TTS; kwestia „Ej, co jest?”")
    wtyczka_dawida("dawid.mp3", DAWID_CISZA_S,
                   "cicha wtyczka – własne nagranie Dawida do wstawienia później; nie TTS")

    (OUT / "kwestie.json").write_text(json.dumps(wynik, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(wynik, ensure_ascii=False, indent=2))
