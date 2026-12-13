#!/usr/bin/env python3
"""Bursztyn OS – okienko 15: filmik „Kto dał pani ten filmik?” (Dawid w szoku i pani Mikołajowa).

Dawid: WŁASNE nagrania Dawida Rosy (dyktafon), tylko przycięte i wyrównane głośnością — nigdy TTS.
Pani Mikołajowa: Piper TTS pl_PL-gosia-medium, ta sama obróbka co w okienku 14.
Grafika: narysowany Dawid w szoku (img/okienko15/dawid-zszokowany.svg, z narzedzia/generuj-dawid-zszokowany.py),
potem wściekły (img/okienko15/dawid-wsciekly.svg, z narzedzia/generuj-dawid-wsciekly.py) — zmienia minę, gdy słyszy, że filmik dały elfy;
po „Spokojnie, Dawidzie” spokojny (img/okienko15/dawid-spokojny*.svg, z narzedzia/generuj-dawid-spokojny.py), z delikatnym uśmiechem;
i narysowana pani Mikołajowa (img/okienko14/pani-mikolajowa.svg, mina zwykła). Bez twarzy z nagrań.
Wyjście: video/okienko15/film.mp4 + film.jpg.

Użycie: SITE=/ścieżka/do/strony FILM_DIR=/workspace/okienko15-film python3 narzedzia/generuj-okienko15-film.py
"""
import os, sys, subprocess, pathlib, json, math, random, io, re, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import cairosvg

W, H, FPS, SR = 1280, 720, 25, 44100
SITE = pathlib.Path(os.environ.get("SITE", pathlib.Path(__file__).resolve().parent.parent))
D = pathlib.Path(os.environ.get("FILM_DIR", "/workspace/okienko15-film"))
T = D / "tmp"; T.mkdir(parents=True, exist_ok=True)
OUTD = SITE / "video" / "okienko15"; OUTD.mkdir(parents=True, exist_ok=True)
OUT = OUTD / "film.mp4"; POSTER = OUTD / "film.jpg"
NAGR_1 = D / "nagr-a-0828.mp3"   # kwestia 1: „Wow, wow, wow, czekajcie… kto dał pani ten filmik?”
NAGR_2 = D / "nagr-b-864f.mp3"   # kwestia 3: „No nie… no super, elfy. Wiedziałem, że one coś tak knują.”
PIPER = os.environ.get("PIPER", "/workspace/piper-pkg/lib/bin/piper")
GOSIA = os.environ.get("PIPER_MODEL_GOSIA", "/workspace/piper-dl/pl_PL-gosia-medium.onnx")
ENV = os.environ.copy(); ENV["PYTHONPATH"] = "/workspace/piper-pkg/lib"
AF_PANI = ("asetrate=22050*0.96,aresample=22050,atempo=1.02,"
           "equalizer=f=220:width_type=q:width=0.8:g=2.2,equalizer=f=900:width_type=q:width=1:g=1.0,"
           "equalizer=f=3500:width_type=q:width=1:g=-1.4,"
           "acompressor=threshold=-18dB:ratio=2.2:attack=18:release=180:makeup=2,alimiter=limit=0.95")
FONT = "/usr/share/fonts/truetype/sand-box/google/Noto Sans/NotoSans-VariableFont_wdth,wght.ttf"

def do_syntezy(z):  # „OS” po polsku jak „o-es”
    return z.replace("Bursztyn OS", "Bursztyn o es")

def run(cmd, **kw):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, **kw)
    if p.returncode:
        raise SystemExit("blad: " + " ".join(map(str, cmd))[:300] + "\n" + (p.stderr.decode() if isinstance(p.stderr, bytes) else p.stderr)[-1500:])
    return p

def wczytaj(path):
    p = run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", SR, "-f", "f32le", "-"])
    return np.frombuffer(p.stdout, dtype=np.float32).copy()

def zapisz_wav(path, a):
    a = np.clip(a, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype(np.int16).tobytes())

def loudnorm(src, dst, af_przed=""):
    af = (af_przed + "," if af_przed else "") + "loudnorm=I=-16:TP=-1.5:LRA=11"
    run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ac", 1, "-ar", SR, dst])

def przytnij_cisze(a, prog=0.01):
    idx = np.where(np.abs(a) > prog)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]

# ---------- audio ----------
def pani(nazwa, zdania):
    czesci, offs, pos = [], [], 0
    for i, z in enumerate(zdania):
        raw = T / f"{nazwa}-{i}.wav"
        p = subprocess.run([PIPER, "-m", GOSIA, "--length-scale", "1.12", "--noise-scale", "0.5", "--noise-w", "0.7",
                            "-f", str(raw)], input=do_syntezy(z), env=ENV, text=True, capture_output=True)
        if p.returncode or not raw.exists(): raise SystemExit("piper: " + p.stderr[-1500:])
        obr = T / f"{nazwa}-{i}-obr.wav"
        run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", AF_PANI, "-ac", 1, "-ar", SR, obr])
        a = przytnij_cisze(wczytaj(obr)); offs.append(pos / SR); czesci.append(a); pos += len(a)
        if i < len(zdania) - 1:
            pauza = int(0.34 * SR); czesci.append(np.zeros(pauza, np.float32)); pos += pauza
    razem = T / f"{nazwa}-razem.wav"; zapisz_wav(razem, np.concatenate(czesci))
    wyn = T / f"{nazwa}.wav"; loudnorm(razem, wyn)
    return wczytaj(wyn), list(zip(zdania, offs))

def glosnosc(path):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr)[-1])

def dawid(nazwa, src, koniec, cel=-16.7):
    """Własne nagranie Dawida: przycięcie końcówki, filtry, wyrównanie do głośności pani Mikołajowej (ok. -16 LUFS).
    loudnorm na krótkim nagraniu potrafi niedociągnąć, więc dociągamy zmierzoną głośność łagodnym wzmocnieniem + limiter."""
    wst = T / f"{nazwa}-wst.wav"
    af = (f"atrim=0:{koniec},highpass=f=80,lowpass=f=9000,afftdn=nr=10:nf=-45,"
          f"afade=t=in:d=0.02,afade=t=out:st={koniec - 0.12}:d=0.12")
    loudnorm(src, wst, af)
    wyn = T / f"{nazwa}.wav"
    g = cel - glosnosc(wst)
    run(["ffmpeg", "-v", "error", "-y", "-i", wst, "-af", f"volume={g:.2f}dB,alimiter=limit=0.85:attack=3:release=60", "-ac", 1, "-ar", SR, wyn])
    return wczytaj(wyn)

# kwestie: (kto, pełny tekst, dane). Dawid: (plik, koniec_w_s, [(napis, początek_w_s_w_nagraniu)]) — czasy z transkrypcji whisper
# i obwiedni głośności nagrania; Pani: lista zdań (każde = osobny napis).
KWESTIE = [
    ("d", "Wow, wow, wow, czekajcie… kto dał pani ten filmik?",
     (NAGR_1, 4.85, [("Wow, wow, wow, czekajcie…", 0.0), ("kto dał pani ten filmik?", 1.9)])),
    ("p", "Ach, to? Elfy mi go przyniosły dziś rano. Powiedziały, że to bardzo ważne i że muszę go koniecznie obejrzeć.",
     ["Ach, to?", "Elfy mi go przyniosły dziś rano.", "Powiedziały, że to bardzo ważne i że muszę go koniecznie obejrzeć."]),
    ("d", "No nie… no super, elfy. Wiedziałem, że one coś tak knują.",
     (NAGR_2, 6.75, [("No nie… no super, elfy.", 0.0), ("Wiedziałem, że one coś tak knują.", 2.1)])),
    ("p", "Spokojnie, Dawidzie, nie gniewam się. Ale teraz chciałabym Cię lepiej poznać… i dowiedzieć się, czym jest ten cały Bursztyn OS.",
     ["Spokojnie, Dawidzie, nie gniewam się.", "Ale teraz chciałabym Cię lepiej poznać…", "i dowiedzieć się, czym jest ten cały Bursztyn OS."]),
]
klipy = []
for i, (kto, napis, zr) in enumerate(KWESTIE):
    if kto == "p": a, czesci = pani(f"pani-{i}", zr)
    else: a = dawid(f"dawid-{i}", zr[0], zr[1]); czesci = zr[2]
    klipy.append([kto, napis, a, czesci])

t = 2.0; plan = []
for i, (kto, napis, a, czesci) in enumerate(klipy):
    plan.append({"kto": kto, "napis": napis, "start": round(t, 3), "koniec": round(t + len(a) / SR, 3),
                 "czesci": [(c, round(t + o, 3)) for c, o in czesci]})
    t += len(a) / SR + (0.8 if i == 0 else 0.65)
CALOSC = plan[-1]["koniec"] + 2.4
N = int(math.ceil(CALOSC * FPS))
mix = np.zeros(int(CALOSC * SR) + SR, np.float32)
obw = {"p": np.zeros(N), "d": np.zeros(N)}
for p, (kto, _, a, _c) in zip(plan, klipy):
    s = int(p["start"] * SR); mix[s:s + len(a)] += a
    for f in range(int(p["start"] * FPS), min(N, int(p["koniec"] * FPS) + 1)):
        o = a[max(0, int(f / FPS * SR) - s): max(0, int((f + 1) / FPS * SR) - s)]
        if len(o): obw[kto][f] = math.sqrt(float(np.mean(o ** 2)))
for k in obw:
    v = obw[k]; ref = np.percentile(v[v > 0], 90) if (v > 0).any() else 1
    obw[k] = np.convolve(np.clip(v / ref, 0, 1), [0.25, 0.5, 0.25], "same")
mix = mix[: int(CALOSC * SR)]
mix *= 0.95 / max(0.95, float(np.max(np.abs(mix))))
zapisz_wav(T / "mix.wav", mix)

# ---------- grafika ----------
def svg_png(svg, h):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_height=h))).convert("RGBA")

# Dawid w szoku: poziom 0 = nieruchome „o”, 1..3 = mowa (jamka o rosnącej wysokości)
dsvg = (SITE / "img/okienko15/dawid-zszokowany.svg").read_text()
DAWID_H = 420
dawid_img = {}
for ok in (0, 1):
    for lv in range(4):
        x = dsvg
        if lv > 0:
            x = x.replace('class="okienko15-usta-o"', 'class="okienko15-usta-o" opacity="0"')
            x = x.replace('transform="scale(1 0.001)"', f'transform="scale(0.9 {[0, 0.55, 0.85, 1.15][lv]})"')
        if ok: x = x.replace(".wyjasnienie-powieka{opacity:0}", ".wyjasnienie-powieka{opacity:1}")
        dawid_img[(ok, lv)] = svg_png(x, DAWID_H)

# Dawid wściekły (po tym, jak usłyszał, że filmik dały elfy): z parą z uszu oraz bez pary (lekko ochłonął).
# Poziom 0 = zaciśnięte zęby, 1..3 = mowa.
wsciekly_img = {}
for war, plik in (("para", "dawid-wsciekly.svg"), ("bez", "dawid-wsciekly-bez-pary.svg")):
    wsvg = (SITE / "img/okienko15" / plik).read_text()
    for ok in (0, 1):
        for lv in range(4):
            x = wsvg
            if lv > 0:
                x = x.replace('<g class="okienko15-usta-zeby">', '<g class="okienko15-usta-zeby" opacity="0">')
                x = x.replace('transform="scale(1 0.001)"', f'transform="scale(1.15 {[0, 0.5, 0.8, 1.1][lv]})"')
            if ok: x = x.replace(".wyjasnienie-powieka{opacity:0}", ".wyjasnienie-powieka{opacity:1}")
            wsciekly_img[(war, ok, lv)] = svg_png(x, DAWID_H)

# Dawid spokojny (po „Spokojnie, Dawidzie”): usta spokojne, a od „Ale teraz chciałabym…” delikatny uśmiech.
# Poziom 0 = usta zamknięte, 1..3 = mowa.
spokojny_img = {}
for war, plik, usta in (("spokojny", "dawid-spokojny.svg", 'd="M-10 3 L11 3"'), ("usmiech", "dawid-spokojny-usmiech.svg", 'd="M-12 1 C-6 5.5, 6 5.5, 12 1"')):
    ssvg = (SITE / "img/okienko15" / plik).read_text()
    for ok in (0, 1):
        for lv in range(4):
            x = ssvg
            if lv > 0:
                x = x.replace('<path class="wyjasnienie-usta-u" ' + usta, '<path class="wyjasnienie-usta-u" opacity="0" ' + usta)
                x = x.replace('transform="scale(1 0.001)"', f'transform="scale(1 {[0, 0.4, 0.75, 1.0][lv]})"')
            if ok: x = x.replace(".wyjasnienie-powieka{opacity:0}", ".wyjasnienie-powieka{opacity:1}")
            spokojny_img[(war, ok, lv)] = svg_png(x, DAWID_H)

BAZA = (SITE / "img/okienko14/pani-mikolajowa.svg").read_text()
BAZA = re.sub(r"<style>.*?</style>", "", BAZA, flags=re.S)
PANI_H = 440
pani_img = {}
for ok in (0, 1):
    for lv in range(4):
        s = BAZA
        if ok: s = s.replace('<ellipse class="mikolajowa-powieka" opacity="0"', '<ellipse class="mikolajowa-powieka"')
        s = s.replace('transform="translate(100 124) scale(1 0.001)"', f'transform="translate(100 124) scale(1 {[0.001, 0.4, 0.75, 1.0][lv]})"')
        pani_img[(ok, lv)] = svg_png(s, PANI_H)

random.seed(15)
gwiazdy = "".join(f'<circle cx="{random.randint(0, W)}" cy="{random.randint(0, 330)}" r="{random.choice([1, 1.3, 1.8])}" fill="#fff" opacity="{random.choice([.5, .7, .9])}"/>' for _ in range(70))
choinki = ""
for x, s in [(60, .9), (150, .65), (735, .6), (1150, .8), (1235, .6)]:
    choinki += (f'<g transform="translate({x} 515) scale({s})"><path d="M0 -190 L60 -60 H30 L80 20 H-80 L-30 -60 H-60 Z" fill="#1d3b2c"/>'
                f'<path d="M0 -190 L26 -132 Q0 -122 -26 -132 Z" fill="#e8e4da"/><path d="M-12 20h24v26h-24z" fill="#3a2414"/></g>')
# domek Mikołajów między postaciami (ciepłe okno)
domek = ('<g transform="translate(500 292)"><path d="M0 70 L95 0 L190 70 V205 H0Z" fill="#3a2418"/>'
         '<path d="M-14 78 L95 -10 L204 78" fill="none" stroke="#efe8dc" stroke-width="16" stroke-linejoin="round"/>'
         '<rect x="34" y="104" width="46" height="40" rx="4" fill="#ffcf70"/><path d="M57 104v40M34 124h46" stroke="#3a2418" stroke-width="4"/>'
         '<rect x="114" y="120" width="40" height="85" rx="4" fill="#5a3020"/><circle cx="145" cy="164" r="3" fill="#F5A623"/></g>')
tlo_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">
<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a32"/><stop offset=".6" stop-color="#2a2440"/><stop offset="1" stop-color="#3b2a2a"/></linearGradient>
<radialGradient id="sw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf70" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="url(#n)"/>{gwiazdy}
<circle cx="1090" cy="105" r="44" fill="#e9e5db" opacity=".92"/><circle cx="1076" cy="94" r="9" fill="#fff" opacity=".55"/>
<path d="M0 420 Q200 360 420 410 T860 395 T1280 385 V720 H0Z" fill="#1b2738"/>
{domek}
<circle cx="640" cy="450" r="330" fill="url(#sw)"/>
{choinki}
<path d="M0 515 Q320 488 640 506 T1280 502 V720 H0Z" fill="#efe8dc"/>
<path d="M0 565 Q400 550 800 566 T1280 562 V720 H0Z" fill="#ddd4c6"/>
</svg>'''
tlo = svg_png(tlo_svg, H).convert("RGB")

def font(px, bold=True):
    f = ImageFont.truetype(FONT, px)
    try: f.set_variation_by_name("Bold" if bold else "Regular")
    except Exception: pass
    return f
F_NAP, F_IMIE, F_TYT, F_POD, F_WYKR = font(44), font(30), font(64), font(32), font(120)

def zawin(tekst, f, maxw):
    linie, akt = [], ""
    for s in tekst.split():
        prob = (akt + " " + s).strip()
        if f.getlength(prob) <= maxw: akt = prob
        else: linie.append(akt); akt = s
    linie.append(akt)
    return linie

DX, PX, ZIEMIA = 300, 985, 510
def mrugniecie(t, faza, okres=3.7):
    return ((t + faza) % okres) < 0.13

def klatka(f):
    t = f / FPS
    im = tlo.copy()
    p1, p3, p4 = plan[0]["start"], plan[2]["start"], plan[3]["start"]
    # Zmiana miny: szok -> wściekłość tuż po „Elfy mi go przyniosły dziś rano” (ok. 3,4 s od początku kwestii 2);
    # od kwestii 4 („Spokojnie, Dawidzie, nie gniewam się”) wściekły, ale bez pary — lekko ochłonął.
    ZMIANA = plan[1]["start"] + 3.45
    e = float(obw["d"][f]); lv = 0 if e < 0.12 else 1 if e < 0.4 else 2 if e < 0.7 else 3
    zamk = 1 if mrugniecie(t, 0.9, 4.6) else 0
    if t < ZMIANA: dimg = dawid_img[(zamk, lv)]
    elif t < p4 - 0.1: dimg = wsciekly_img[("para", zamk, lv)]
    else: dimg = wsciekly_img[("bez", zamk, lv)]
    # Po „Spokojnie, Dawidzie” (ok. 1,5 s od początku kwestii 4) — przejście do spokojnego Dawida, płynne przenikanie 0,45 s.
    USPOK = p4 + 1.55; PRZENIK = 0.45
    spok = None; alfa = 0.0
    if t >= USPOK:
        war = "usmiech" if t >= plan[3]["czesci"][1][1] - 0.05 else "spokojny"
        spok = spokojny_img[(war, zamk, lv)]
        alfa = min(1.0, (t - USPOK) / PRZENIK)
    dy = int(-2 * math.sin(t * 2.3) - 5 * e); dx = 0
    if p1 - 0.05 <= t < p1 + 0.55: dy -= int(34 * math.sin((t - p1 + 0.05) / 0.6 * math.pi))
    if ZMIANA <= t < ZMIANA + 0.45: dy -= int(22 * math.sin((t - ZMIANA) / 0.45 * math.pi))  # szarpnięcie przy zmianie miny
    if ZMIANA + 0.3 <= t < p3: dx = int(2.5 * math.sin(t * 34))                              # lekkie trzęsienie ze złości
    if p3 <= t < plan[2]["koniec"] + 0.3: dx = int(7 * math.sin(t * 46))                       # mocne trzęsienie przy „No nie… no super, elfy”
    if t >= USPOK: dx = 0                                                                      # po „Spokojnie, Dawidzie” już bez trzęsienia
    if spok is not None and alfa > 0:
        dimg = spok if alfa >= 1 else Image.blend(dimg, spok, alfa)
    im.paste(dimg, (DX + dx - dimg.width // 2, ZIEMIA - dimg.height + 20 + dy), dimg)
    # Pani Mikołajowa
    e = float(obw["p"][f]); lv = 0 if e < 0.12 else 1 if e < 0.4 else 2 if e < 0.7 else 3
    pimg = pani_img[(1 if mrugniecie(t, 2.2) else 0, lv)]
    py = int(-2 * math.sin(t * 1.8 + 1) - 4 * e)
    im.paste(pimg, (PX - pimg.width // 2, ZIEMIA - pimg.height + 26 + py), pimg)
    # para z uszu pulsuje (rysowana w SVG); czerwony błysk przy zmianie miny
    if ZMIANA <= t < ZMIANA + 0.35:
        im = Image.blend(im, Image.new("RGB", (W, H), (200, 40, 30)), 0.22 * (1 - (t - ZMIANA) / 0.35))
    # wykrzyknik nad Dawidem na początku (szok)
    if p1 - 0.05 <= t < p1 + 1.3:
        x = (t - p1 + 0.05) / 1.35; al = int(255 * (1 if x < 0.7 else (1 - x) / 0.3))
        sc = 0.55 + 0.45 * min(1, x / 0.15)
        wk = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wd = ImageDraw.Draw(wk)
        cx, cy = DX + 20, 128
        for ang in (-50, -25, 0, 25, 50):
            a0 = math.radians(ang - 90)
            wd.line([(cx + 105 * sc * math.cos(a0) - 70, cy + 105 * sc * math.sin(a0) + 70), (cx + 135 * sc * math.cos(a0) - 70, cy + 135 * sc * math.sin(a0) + 70)], fill=(255, 207, 112, al), width=6)
        wd.text((cx + 70, cy - 10), "!", font=F_WYKR, fill=(255, 207, 112, al), anchor="mm")
        im = Image.alpha_composite(im.convert("RGBA"), wk).convert("RGB")
    # napisy
    for p in plan:
        if p["start"] - 0.1 <= t <= p["koniec"] + 0.35:
            akt = p["czesci"][0][0]
            for c, cs in p["czesci"]:
                if t >= cs - 0.05: akt = c
            linie = zawin(akt, F_NAP, 1120)
            imie = "Pani Mikołajowa" if p["kto"] == "p" else "Dawid"
            hgt = 46 + 54 * len(linie) + 16
            nak = Image.new("RGBA", (W, H), (0, 0, 0, 0)); nd = ImageDraw.Draw(nak)
            y0 = H - 14 - hgt
            nd.rounded_rectangle([50, y0, W - 50, H - 14], 18, fill=(22, 13, 6, 215))
            nd.text((78, y0 + 8), imie, font=F_IMIE, fill="#ffb0c8" if p["kto"] == "p" else "#8fb8ff")
            for i, l in enumerate(linie):
                nd.text((W // 2, y0 + 48 + 54 * i), l, font=F_NAP, fill="#fff6e8", anchor="ma")
            im = Image.alpha_composite(im.convert("RGBA"), nak).convert("RGB")
            break
    # tytuł i wyciemnienia
    if t < 1.9:
        a = 0.62 if t < 1.3 else 0.62 * (1 - (t - 1.3) / 0.6)
        tl = Image.new("RGBA", (W, H), (10, 6, 3, int(255 * a))); td = ImageDraw.Draw(tl)
        ta = 255 if t < 1.3 else int(255 * (1 - (t - 1.3) / 0.6))
        td.text((W // 2, 270), "Okienko 15", font=F_POD, fill=(245, 166, 35, ta), anchor="mm")
        td.text((W // 2, 340), "Kto dał pani ten filmik?", font=F_TYT, fill=(255, 246, 232, ta), anchor="mm")
        im = Image.alpha_composite(im.convert("RGBA"), tl).convert("RGB")
    ciemn = 0
    if t < 0.4: ciemn = 1 - t / 0.4
    if t > CALOSC - 1.0: ciemn = min(1, (t - (CALOSC - 1.0)) / 1.0)
    if ciemn > 0: im = Image.blend(im, Image.new("RGB", (W, H), (0, 0, 0)), ciemn)
    return im

if os.environ.get("KLATKI"):  # tryb podglądu: zapisz wybrane klatki (czasy w s, po przecinku) i wyjdź
    for ts in os.environ["KLATKI"].split(","):
        klatka(int(float(ts) * FPS)).save(T / f"kl-{ts}.png")
    sys.exit(0)

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-i", str(T / "mix.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-tune", "animation",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ac", "1", "-movflags", "+faststart", "-shortest", str(OUT)],
                       stdin=subprocess.PIPE)
poster_f = int(1.0 * FPS)
for f in range(N):
    im = klatka(f)
    if f == poster_f: im.save(POSTER, quality=84)
    enc.stdin.write(im.tobytes())
enc.stdin.close()
if enc.wait(): raise SystemExit("ffmpeg enc error")
json.dump({"plan": plan, "calosc": CALOSC}, open(D / "plan.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps({"plan": plan, "calosc": CALOSC}, ensure_ascii=False))
