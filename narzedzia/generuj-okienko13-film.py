#!/usr/bin/env python3
"""Bursztyn OS – okienko 13: filmik „Bardzo ważna informacja” (Dawid bez czapki i Mikołaj).

Dawid: WŁASNE nagrania Dawida Rosy (dyktafon), tylko przycięte i wyrównane głośnością — nigdy TTS.
Mikołaj: Piper TTS pl_PL-darkman-medium, ta sama obróbka co w scenie „Spotkanie z Mikołajem”.
Grafika: narysowany Dawid (img/wyjasnienie/dawid-bez-czapki.svg) i Mikołaj z img/spotkanie/scena.svg.
"""
import os, sys, subprocess, pathlib, json, math, random, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import cairosvg

W, H, FPS, SR = 1280, 720, 25, 44100
D = pathlib.Path(os.environ.get("FILM_DIR", "/workspace/okienko13-film"))
T = D / "tmp"; T.mkdir(parents=True, exist_ok=True)
SITE = pathlib.Path(os.environ.get("SITE", "/workspace/bursztyn-www-live"))
NAGR_1 = D / "06c0c0633972ac511d05036a30a62cebe1fdb0189dcc5ebab81e5f0740aab1d5.mp3"  # kwestia 2
NAGR_2 = D / "f2cdd6c7a4894b93d251e1303df9c33776fd8a54fa5e6e54b7454cc9a645c3ee.mp3"  # kwestia 4
ZRZUT = D / "81f53a4dbafde5de1e08214e5bafb7cacfe0afbab0ba46419e6f226f107556dc.jpg"
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else D / "okienko13-film.mp4"
POSTER = OUT.with_suffix(".jpg")

PIPER = "/workspace/piper-pkg/lib/bin/piper"
DARKMAN = "/workspace/adwent-glos/voices/pl_PL-darkman-medium.onnx"
ENV = os.environ.copy(); ENV["PYTHONPATH"] = "/workspace/piper-pkg/lib"
AF_SANTA = ("asetrate=22050*0.917,aresample=22050,atempo=1.0905,"
            "equalizer=f=160:width_type=q:width=0.7:g=3.5,equalizer=f=4000:width_type=q:width=1:g=-1.5,"
            "acompressor=threshold=-16dB:ratio=2.2:attack=20:release=200:makeup=1.5,alimiter=limit=0.95")
FONT = "/usr/share/fonts/truetype/sand-box/google/Noto Sans/NotoSans-VariableFont_wdth,wght.ttf"

def run(cmd, **kw):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, **kw)
    if p.returncode:
        raise SystemExit("blad: " + " ".join(map(str, cmd))[:300] + "\n" + (p.stderr.decode() if isinstance(p.stderr, bytes) else p.stderr)[-1500:])
    return p

def wczytaj(path):
    p = run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", SR, "-f", "f32le", "-"])
    return np.frombuffer(p.stdout, dtype=np.float32).copy()

def loudnorm(src, dst, af_przed=""):
    af = (af_przed + "," if af_przed else "") + "loudnorm=I=-16:TP=-1.5:LRA=11"
    run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ac", 1, "-ar", SR, dst])

def przytnij_cisze(a, prog=0.01):
    idx = np.where(np.abs(a) > prog)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]

# ---------- audio ----------
def mikolaj(nazwa, zdania):
    czesci, offs, pos = [], [], 0
    for i, z in enumerate(zdania):
        raw = T / f"{nazwa}-{i}.wav"
        p = subprocess.run([PIPER, "-m", DARKMAN, "--length-scale", "1.12", "--noise-scale", "0.5",
                            "--noise-w", "0.333", "-f", str(raw)], input=z, env=ENV, text=True, capture_output=True)
        if p.returncode or not raw.exists(): raise SystemExit("piper: " + p.stderr[-1500:])
        obr = T / f"{nazwa}-{i}-obr.wav"
        run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", AF_SANTA, "-ac", 1, "-ar", SR, obr])
        a = przytnij_cisze(wczytaj(obr)); offs.append(pos / SR); czesci.append(a); pos += len(a)
        if i < len(zdania) - 1: czesci.append(np.zeros(int(0.32 * SR), np.float32)); pos += int(0.32 * SR)
    razem = T / f"{nazwa}-razem.wav"
    zapisz_wav(razem, np.concatenate(czesci))
    wyn = T / f"{nazwa}.wav"; loudnorm(razem, wyn)
    return wczytaj(wyn), list(zip(zdania, offs))

def dawid(nazwa, src, koniec):
    wyn = T / f"{nazwa}.wav"
    af = (f"atrim=0:{koniec},highpass=f=80,lowpass=f=9000,afftdn=nr=10:nf=-45,"
          f"afade=t=in:d=0.02,afade=t=out:st={koniec - 0.12}:d=0.12")
    loudnorm(src, wyn, af)
    return wczytaj(wyn)

def zapisz_wav(path, a):
    import wave
    a = np.clip(a, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype(np.int16).tobytes())

KWESTIE = [
    ("m", "Hej Dawid… co się stało? Możesz mi powiedzieć, dlaczego jesteś taki zmartwiony?",
     ["Hej Dawid… co się stało?", "Możesz mi powiedzieć, dlaczego jesteś taki zmartwiony?"]),
    ("d", "Ostatnio plany trochę mi się pogorszyły, ponieważ u Grok Bota na komputerze był prawie pełny dysk.", (NAGR_1, 9.75, [("Ostatnio plany trochę mi się pogorszyły,", 0.0), ("ponieważ u Grok Bota na komputerze był prawie pełny dysk.", 2.3)])),
    ("m", "Ale… ale jak to możliwe, że u Grok Bota na komputerze był pełny dysk? Jakim cudem?!",
     ["Ale… ale jak to możliwe, że u Grok Bota na komputerze był pełny dysk?", "Jakim cudem?!"]),
    ("d", "I to ja dostałem taką informację… no co mam na to poradzić?", (NAGR_2, 7.0, [("I to ja dostałem taką informację…", 0.0), ("no co mam na to poradzić?", 3.6)])),
    ("m", "Wszystko będzie okej. Wierzę Ci, że dasz radę.", ["Wszystko będzie okej.", "Wierzę Ci, że dasz radę."]),
]
klipy = []
for i, (kto, napis, zr) in enumerate(KWESTIE):
    if kto == "m": a, czesci = mikolaj(f"mikolaj-{i}", zr)
    else: a = dawid(f"dawid-{i}", zr[0], zr[1]); czesci = zr[2]
    klipy.append([kto, napis, a, czesci])

t = 2.0; plan = []
KARTA_START = None
for i, (kto, napis, a, czesci) in enumerate(klipy):
    if i == 3:
        KARTA_START = t; t += 1.1
    plan.append({"kto": kto, "napis": napis, "start": round(t, 3), "koniec": round(t + len(a) / SR, 3),
                 "czesci": [(c, round(t + o, 3)) for c, o in czesci]})
    t += len(a) / SR + (0.75 if i == 1 else 0.6)
KARTA_KONIEC = plan[4]["start"] + 0.2
CALOSC = plan[-1]["koniec"] + 2.2
N = int(math.ceil(CALOSC * FPS))
mix = np.zeros(int(CALOSC * SR) + SR, np.float32)
obw = {"m": np.zeros(N), "d": np.zeros(N)}
for p, (kto, _, a, _c) in zip(plan, klipy):
    s = int(p["start"] * SR); mix[s:s + len(a)] += a
    for f in range(int(p["start"] * FPS), min(N, int(p["koniec"] * FPS) + 1)):
        o = a[max(0, int(f / FPS * SR) - s): max(0, int((f + 1) / FPS * SR) - s)]
        if len(o): obw[kto][f] = math.sqrt(float(np.mean(o ** 2)))
for k in obw:
    v = obw[k]; ref = np.percentile(v[v > 0], 90) if (v > 0).any() else 1
    v = np.clip(v / ref, 0, 1)
    obw[k] = np.convolve(v, [0.25, 0.5, 0.25], "same")
mix = mix[: int(CALOSC * SR)]
mix *= 0.95 / max(0.95, float(np.max(np.abs(mix))))
zapisz_wav(T / "mix.wav", mix)

# ---------- grafika ----------
def svg_png(svg, h):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_height=h))).convert("RGBA")

dsvg = (SITE / "img/wyjasnienie/dawid-bez-czapki.svg").read_text()
DAWID_H = 360
dawid_img = {}
for ok in (0, 1):
    for lv, s in enumerate([0.001, 0.4, 0.75, 1.0]):
        x = dsvg.replace('transform="scale(1 0.001)"', f'transform="scale(1 {s})"')
        if ok: x = x.replace(".wyjasnienie-powieka{opacity:0}", ".wyjasnienie-powieka{opacity:1}")
        dawid_img[(ok, lv)] = svg_png(x, DAWID_H)

ssvg = (SITE / "img/spotkanie/scena.svg").read_text().splitlines()
start = next(i for i, l in enumerate(ssvg) if "spotkanie-mikolaj-wnetrze" in l) + 2
assert 'class="spotkanie-mikolaj-postac"' in ssvg[start]
gl, linie = 0, []
for l in ssvg[start:]:
    linie.append(l); gl += l.count("<g") - l.count("</g>")
    if gl <= 0: break
grupa = "\n".join(linie)
MIK_H = 380
mik_img = {}
for ok in (0, 1):
    for otw in (0, 1, 2):
        styl = (f".spotkanie-mikolaj-powieka{{opacity:{ok}}}.spotkanie-mikolaj-usta-otw{{opacity:{1 if otw else 0}}}"
                f".spotkanie-mikolaj-usta-u{{opacity:{0 if otw else 1}}}")
        g = grupa
        if otw == 1:
            g = g.replace('cx="90" cy="128" rx="8" ry="6"', 'cx="90" cy="127" rx="7" ry="3.6"').replace('cx="90" cy="129" rx="5" ry="3"', 'cx="90" cy="128" rx="4" ry="1.6"')
        mik_img[(ok, otw)] = svg_png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 22 160 208"><style>{styl}</style>{g}</svg>', MIK_H)

random.seed(13)
gwiazdy = "".join(f'<circle cx="{random.randint(0, W)}" cy="{random.randint(0, 330)}" r="{random.choice([1, 1.3, 1.8])}" fill="#fff" opacity="{random.choice([.5, .7, .9])}"/>' for _ in range(70))
choinki = ""
for x, s in [(70, 1.0), (170, .75), (560, .6), (720, .7), (1130, .95), (1220, .7)]:
    y = 515
    choinki += (f'<g transform="translate({x} {y}) scale({s})"><path d="M0 -190 L60 -60 H30 L80 20 H-80 L-30 -60 H-60 Z" fill="#1d3b2c"/>'
                f'<path d="M0 -190 L26 -132 Q0 -122 -26 -132 Z" fill="#e8e4da"/><path d="M-12 20h24v26h-24z" fill="#3a2414"/></g>')
tlo_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">
<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a32"/><stop offset=".6" stop-color="#2a2440"/><stop offset="1" stop-color="#3b2a2a"/></linearGradient>
<radialGradient id="sw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf70" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="url(#n)"/>{gwiazdy}
<circle cx="1080" cy="105" r="44" fill="#e9e5db" opacity=".92"/><circle cx="1066" cy="94" r="9" fill="#fff" opacity=".55"/>
<path d="M0 420 Q200 360 420 410 T860 395 T1280 385 V720 H0Z" fill="#1b2738"/>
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
F_NAP, F_IMIE, F_TYT, F_POD, F_KARTA = font(44), font(30), font(64), font(32), font(30)

# karta ze zrzutem
zr = Image.open(ZRZUT).convert("RGB")
KW = 780; kh = int(zr.height * KW / zr.width)
zr = zr.resize((KW, kh), Image.LANCZOS)
pad, lab = 16, 46
karta = Image.new("RGBA", (KW + 2 * pad, kh + 2 * pad + lab + 18), (0, 0, 0, 0))
kd = ImageDraw.Draw(karta)
kd.rounded_rectangle([0, 0, karta.width - 1, karta.height - 19], 18, fill="#fff6e8", outline="#F5A623", width=4)
kd.polygon([(70, karta.height - 20), (110, karta.height - 20), (58, karta.height - 1)], fill="#fff6e8")
kd.line([(70, karta.height - 19), (58, karta.height - 2), (110, karta.height - 19)], fill="#F5A623", width=4)
kd.text((pad + 6, pad), "Wiadomość od Grok Bota", font=F_KARTA, fill="#9a5b05")
maska = Image.new("L", zr.size, 0); ImageDraw.Draw(maska).rounded_rectangle([0, 0, zr.width - 1, zr.height - 1], 10, fill=255)
karta.paste(zr, (pad, pad + lab), maska)

def zawin(tekst, f, maxw):
    slowa, linie, akt = tekst.split(), [], ""
    for s in slowa:
        prob = (akt + " " + s).strip()
        if f.getlength(prob) <= maxw: akt = prob
        else: linie.append(akt); akt = s
    linie.append(akt)
    return linie

def ease_back(x):
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

DX, MX, ZIEMIA = 270, 1010, 508
def mrugniecie(t, faza):
    return ((t + faza) % 3.7) < 0.13

def klatka(f):
    t = f / FPS
    im = tlo.copy()
    # Dawid
    e = float(obw["d"][f]); lv = 0 if e < 0.12 else 1 if e < 0.4 else 2 if e < 0.7 else 3
    dimg = dawid_img[(1 if mrugniecie(t, 0.9) else 0, lv)]
    dy = int(-2 * math.sin(t * 2.1) - 5 * e)
    im.paste(dimg, (DX - dimg.width // 2, ZIEMIA - dimg.height + 22 + dy), dimg)
    # Mikołaj
    e = float(obw["m"][f]); otw = 0 if e < 0.15 else 1 if e < 0.5 else 2
    mimg = mik_img[(1 if mrugniecie(t, 2.2) else 0, otw)]
    my = int(-2 * math.sin(t * 1.7 + 1) - 4 * e)
    p3 = plan[2]["start"]
    if p3 <= t < p3 + 0.5: my -= int(26 * math.sin((t - p3) / 0.5 * math.pi))
    im.paste(mimg, (MX - mimg.width // 2, ZIEMIA - mimg.height + 18 + my), mimg)
    # karta ze zrzutem
    if KARTA_START <= t < KARTA_KONIEC + 0.4:
        x = min(1, (t - KARTA_START) / 0.55); s = max(0.05, ease_back(x))
        alfa = 1 if t < KARTA_KONIEC else max(0, 1 - (t - KARTA_KONIEC) / 0.4)
        k = karta.resize((max(1, int(karta.width * s)), max(1, int(karta.height * s))), Image.BILINEAR)
        cx0, cy0 = DX + 40, 320; cx1, cy1 = 742, 250
        im = Image.blend(im, Image.new("RGB", (W, H), (8, 5, 3)), 0.45 * alfa * min(1, x * 2))
        cx = cx0 + (cx1 - cx0) * min(1, x * 1.2); cy = cy0 + (cy1 - cy0) * min(1, x * 1.2)
        if alfa < 1:
            a = k.split()[3].point(lambda v: int(v * alfa)); k.putalpha(a)
        im.paste(k, (int(cx - k.width / 2), int(cy - k.height / 2)), k)
    # napisy
    for p in plan:
        if p["start"] - 0.1 <= t <= p["koniec"] + 0.35:
            akt = p["czesci"][0][0]
            for c, cs in p["czesci"]:
                if t >= cs - 0.05: akt = c
            linie = zawin(akt, F_NAP, 1120)
            imie = "Mikołaj" if p["kto"] == "m" else "Dawid"
            hgt = 46 + 54 * len(linie) + 16
            nak = Image.new("RGBA", (W, H), (0, 0, 0, 0)); nd = ImageDraw.Draw(nak)
            y0 = H - 14 - hgt
            nd.rounded_rectangle([50, y0, W - 50, H - 14], 18, fill=(22, 13, 6, 215))
            nd.text((78, y0 + 8), imie, font=F_IMIE, fill="#ff9a8a" if p["kto"] == "m" else "#8fb8ff")
            for i, l in enumerate(linie):
                nd.text((W // 2, y0 + 48 + 54 * i), l, font=F_NAP, fill="#fff6e8", anchor="ma")
            im = Image.alpha_composite(im.convert("RGBA"), nak).convert("RGB")
            break
    # tytuł i wyciemnienia
    if t < 1.9:
        a = 0.62 if t < 1.3 else 0.62 * (1 - (t - 1.3) / 0.6)
        tl = Image.new("RGBA", (W, H), (10, 6, 3, int(255 * a))); td = ImageDraw.Draw(tl)
        ta = 255 if t < 1.3 else int(255 * (1 - (t - 1.3) / 0.6))
        td.text((W // 2, 270), "Okienko 13", font=F_POD, fill=(245, 166, 35, ta), anchor="mm")
        td.text((W // 2, 340), "Bardzo ważna informacja", font=F_TYT, fill=(255, 246, 232, ta), anchor="mm")
        im = Image.alpha_composite(im.convert("RGBA"), tl).convert("RGB")
    ciemn = 0
    if t < 0.4: ciemn = 1 - t / 0.4
    if t > CALOSC - 1.0: ciemn = min(1, (t - (CALOSC - 1.0)) / 1.0)
    if ciemn > 0: im = Image.blend(im, Image.new("RGB", (W, H), (0, 0, 0)), ciemn)
    return im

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
json.dump({"plan": plan, "karta": [KARTA_START, KARTA_KONIEC], "calosc": CALOSC}, open(D / "plan.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps({"plan": plan, "calosc": CALOSC}, ensure_ascii=False))
