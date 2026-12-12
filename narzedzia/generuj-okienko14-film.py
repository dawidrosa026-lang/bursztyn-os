#!/usr/bin/env python3
"""Bursztyn OS – okienko 14: interaktywny filmik „Pani Mikołajowa pyta”.

Cztery krótkie klipy w stylu filmiku z okienka 13 (śnieżna noc, ruch ust zsynchronizowany z głosem,
mruganie, wypalone polskie napisy z imieniem):
  pytanie.mp4, tworca.mp4, uzytkownik.mp4, zdziwienie.mp4 (+ plakaty .jpg z pierwszej klatki / tytułu).
Pani Mikołajowa: Piper TTS pl_PL-gosia-medium (głos kobiecy), lekka obróbka (ciepło, trochę niżej).
Grafika: narysowana pani Mikołajowa z img/okienko14/pani-mikolajowa.svg; miny (zwykła / hmm / zdziwiona)
odtworzone atrybutami SVG tak jak w plikach pani-mikolajowa-hmm.svg i pani-mikolajowa-zdziwiona.svg
(cairosvg nie obsługuje transformacji z CSS). Dawid w tych klipach NIE mówi i nie jest syntetyzowany.

Użycie: SITE=/ścieżka/do/strony python3 narzedzia/generuj-okienko14-film.py
"""
import os, sys, subprocess, pathlib, json, math, random, io, re, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import cairosvg

W, H, FPS, SR = 1280, 720, 25, 44100
SITE = pathlib.Path(os.environ.get("SITE", pathlib.Path(__file__).resolve().parent.parent))
OUTD = SITE / "video" / "okienko14"; OUTD.mkdir(parents=True, exist_ok=True)
T = pathlib.Path(os.environ.get("TMP_DIR", "/workspace/okienko14-film/tmp")); T.mkdir(parents=True, exist_ok=True)
PIPER = os.environ.get("PIPER", "/workspace/piper-pkg/lib/bin/piper")
GOSIA = os.environ.get("PIPER_MODEL_GOSIA", "/workspace/piper-dl/pl_PL-gosia-medium.onnx")
ENV = os.environ.copy(); ENV["PYTHONPATH"] = "/workspace/piper-pkg/lib"
LENGTH = "1.12"
AF_PANI = ("asetrate=22050*0.96,aresample=22050,atempo=1.02,"
           "equalizer=f=220:width_type=q:width=0.8:g=2.2,equalizer=f=900:width_type=q:width=1:g=1.0,"
           "equalizer=f=3500:width_type=q:width=1:g=-1.4,"
           "acompressor=threshold=-18dB:ratio=2.2:attack=18:release=180:makeup=2,alimiter=limit=0.95")
FONT = "/usr/share/fonts/truetype/sand-box/google/Noto Sans/NotoSans-VariableFont_wdth,wght.ttf"

KLIPY = [
    {"id": "pytanie", "mina": "zwykla", "tytul": True, "skok": False,
     "zdania": ["Hejka…", "Dostałam pewną informację od elfów, że Mikołaj z kimś rozmawia, ale sama nie wiem, kto to jest.",
                "Możecie mi podpowiedzieć, czy to jest twórca, czy użytkownik?"]},
    {"id": "tworca", "mina": "zwykla", "tytul": False, "skok": False,
     "zdania": ["Twórca?", "Ten od Bursztyn OS?", "Zaraz to sprawdzę…"]},
    {"id": "uzytkownik", "mina": "hmm", "tytul": False, "skok": False,
     "zdania": ["Użytkownik?", "Hmm… coś mi tu nie pasuje.", "Elfy przysłały mi jakiś filmik, zobaczmy…"]},
    {"id": "zdziwienie", "mina": "zdziwiona", "tytul": False, "skok": True,
     "zdania": ["Co?!", "Mikołaj rozmawia z Dawidem, twórcą Bursztyn OS?", "I nic mi nie powiedział?!"]},
]
# Tekst do syntezy: wymowa „OS” po polsku jak „o-es”.
def do_syntezy(z):
    return z.replace("Bursztyn OS", "Bursztyn o es").replace("Hmm…", "Hmmm…")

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

def przytnij_cisze(a, prog=0.01):
    idx = np.where(np.abs(a) > prog)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]

def pani(nazwa, zdania):
    czesci, offs, pos = [], [], 0
    for i, z in enumerate(zdania):
        raw = T / f"{nazwa}-{i}.wav"
        p = subprocess.run([PIPER, "-m", GOSIA, "--length-scale", LENGTH, "--noise-scale", "0.5", "--noise-w", "0.7",
                            "-f", str(raw)], input=do_syntezy(z), env=ENV, text=True, capture_output=True)
        if p.returncode or not raw.exists(): raise SystemExit("piper: " + p.stderr[-1500:])
        obr = T / f"{nazwa}-{i}-obr.wav"
        run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", AF_PANI, "-ac", 1, "-ar", SR, obr])
        a = przytnij_cisze(wczytaj(obr)); offs.append(pos / SR); czesci.append(a); pos += len(a)
        if i < len(zdania) - 1:
            pauza = int(0.34 * SR); czesci.append(np.zeros(pauza, np.float32)); pos += pauza
    razem = T / f"{nazwa}-razem.wav"; zapisz_wav(razem, np.concatenate(czesci))
    wyn = T / f"{nazwa}.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", razem, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", 1, "-ar", SR, wyn])
    return wczytaj(wyn), list(zip(zdania, offs))

# ---------- grafika ----------
def svg_png(svg, h):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_height=h))).convert("RGBA")

BAZA = (SITE / "img/okienko14/pani-mikolajowa.svg").read_text()
BAZA = re.sub(r"<style>.*?</style>", "", BAZA, flags=re.S)

def wariant(mina, oczy_zamk, poziom):
    s = BAZA
    if mina == "hmm":
        s = s.replace('<path class="mikolajowa-brwi"', '<path class="mikolajowa-brwi" opacity="0"')
        s = s.replace('<g class="mikolajowa-brwi-podejrz" opacity="0">', '<g class="mikolajowa-brwi-podejrz">')
        s = s.replace('<path class="mikolajowa-usta-u"', '<path class="mikolajowa-usta-u" opacity="0"')
        s = s.replace('<path class="mikolajowa-usta-hmm" opacity="0"', '<path class="mikolajowa-usta-hmm"')
    if mina == "zdziwiona":
        s = s.replace('<path class="mikolajowa-brwi"', '<path class="mikolajowa-brwi" transform="translate(0 -8)"')
        s = s.replace('<path class="mikolajowa-usta-u"', '<path class="mikolajowa-usta-u" opacity="0"')
        if poziom == 0:
            s = s.replace('<ellipse class="mikolajowa-usta-otw" opacity="0"', '<ellipse class="mikolajowa-usta-otw" transform="translate(100 126) scale(.72 1.2) translate(-100 -126)"')
        s = s.replace('<g class="mikolajowa-spojrzenie">', '<g class="mikolajowa-spojrzenie" transform="translate(100 104) scale(1.22) translate(-100 -104)">')
        s = s.replace('rx="6.2" ry="6.2"', 'rx="7.4" ry="7.8"')
        s = s.replace('<g class="mikolajowa-ramie" transform="rotate(18)">', '<g class="mikolajowa-ramie" transform="rotate(34)">')
        s = s.replace('<g class="mikolajowa-ramie" transform="rotate(-22)">', '<g class="mikolajowa-ramie" transform="rotate(-30)">')
        # prawa dłoń otwarta (druga para dłoni w pliku)
        i = s.index("mikolajowa-reka-p")
        s = s[:i] + s[i:].replace('<g class="mikolajowa-dlon-spocz">', '<g class="mikolajowa-dlon-spocz" opacity="0">', 1).replace('<g class="mikolajowa-dlon-macha" opacity="0">', '<g class="mikolajowa-dlon-macha">', 1)
    if oczy_zamk:
        s = s.replace('<ellipse class="mikolajowa-powieka" opacity="0"', '<ellipse class="mikolajowa-powieka"')
    sk = [0.001, 0.4, 0.75, 1.0][poziom]
    s = s.replace('transform="translate(100 124) scale(1 0.001)"', f'transform="translate(100 124) scale(1 {sk})"')
    return s

PANI_H = 440
obrazy = {}
for mina in ("zwykla", "hmm", "zdziwiona"):
    for ok in (0, 1):
        for lv in range(4):
            obrazy[(mina, ok, lv)] = svg_png(wariant(mina, ok, lv), PANI_H)
if os.environ.get("TYLKO_POSTAC"):
    for mina in ("zwykla", "hmm", "zdziwiona"):
        obrazy[(mina, 0, 0)].save(T / f"postac-{mina}.png"); obrazy[(mina, 0, 2)].save(T / f"postac-{mina}-mowi.png")
    sys.exit(0)

random.seed(14)
gwiazdy = "".join(f'<circle cx="{random.randint(0, W)}" cy="{random.randint(0, 330)}" r="{random.choice([1, 1.3, 1.8])}" fill="#fff" opacity="{random.choice([.5, .7, .9])}"/>' for _ in range(70))
choinki = ""
for x, s in [(80, 1.0), (190, .75), (330, .6), (960, .65), (1110, .95), (1215, .7)]:
    choinki += (f'<g transform="translate({x} 515) scale({s})"><path d="M0 -190 L60 -60 H30 L80 20 H-80 L-30 -60 H-60 Z" fill="#1d3b2c"/>'
                f'<path d="M0 -190 L26 -132 Q0 -122 -26 -132 Z" fill="#e8e4da"/><path d="M-12 20h24v26h-24z" fill="#3a2414"/></g>')
# domek Mikołajów w tle (ciepłe okno)
domek = ('<g transform="translate(820 300)"><path d="M0 70 L95 0 L190 70 V205 H0Z" fill="#3a2418"/>'
         '<path d="M-14 78 L95 -10 L204 78" fill="none" stroke="#efe8dc" stroke-width="16" stroke-linejoin="round"/>'
         '<rect x="34" y="104" width="46" height="40" rx="4" fill="#ffcf70"/><path d="M57 104v40M34 124h46" stroke="#3a2418" stroke-width="4"/>'
         '<rect x="114" y="120" width="40" height="85" rx="4" fill="#5a3020"/><circle cx="145" cy="164" r="3" fill="#F5A623"/></g>')
tlo_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">
<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a32"/><stop offset=".6" stop-color="#2a2440"/><stop offset="1" stop-color="#3b2a2a"/></linearGradient>
<radialGradient id="sw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf70" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="url(#n)"/>{gwiazdy}
<circle cx="200" cy="105" r="44" fill="#e9e5db" opacity=".92"/><circle cx="186" cy="94" r="9" fill="#fff" opacity=".55"/>
<path d="M0 420 Q200 360 420 410 T860 395 T1280 385 V720 H0Z" fill="#1b2738"/>
{domek}
<circle cx="560" cy="450" r="330" fill="url(#sw)"/>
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
F_NAP, F_IMIE, F_TYT, F_POD = font(44), font(30), font(64), font(32)

def zawin(tekst, f, maxw):
    linie, akt = [], ""
    for s in tekst.split():
        prob = (akt + " " + s).strip()
        if f.getlength(prob) <= maxw: akt = prob
        else: linie.append(akt); akt = s
    linie.append(akt)
    return linie

PX, ZIEMIA = 560, 512
def mrugniecie(t, faza=1.3):
    return ((t + faza) % 3.6) < 0.13

def zrob_klip(k):
    a, czesci = pani(k["id"], k["zdania"])
    start = 2.0 if k["tytul"] else (0.55 if k["skok"] else 0.45)
    koniec = start + len(a) / SR
    calosc = koniec + (1.6 if k["skok"] else 1.2)
    N = int(math.ceil(calosc * FPS))
    mix = np.zeros(int(calosc * SR) + SR, np.float32)
    s0 = int(start * SR); mix[s0:s0 + len(a)] += a
    mix = mix[: int(calosc * SR)]
    zapisz_wav(T / f"{k['id']}-mix.wav", mix)
    obw = np.zeros(N)
    for f in range(int(start * FPS), min(N, int(koniec * FPS) + 1)):
        o = a[max(0, int(f / FPS * SR) - s0): max(0, int((f + 1) / FPS * SR) - s0)]
        if len(o): obw[f] = math.sqrt(float(np.mean(o ** 2)))
    ref = np.percentile(obw[obw > 0], 90) if (obw > 0).any() else 1
    obw = np.convolve(np.clip(obw / ref, 0, 1), [0.25, 0.5, 0.25], "same")
    plan = [(c, round(start + o, 3)) for c, o in czesci]
    out = OUTD / f"{k['id']}.mp4"; poster = OUTD / f"{k['id']}.jpg"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", "-i", str(T / f"{k['id']}-mix.wav"), "-c:v", "libx264", "-preset", "slow", "-crf", "25",
                            "-tune", "animation", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ac", "1",
                            "-movflags", "+faststart", "-shortest", str(out)], stdin=subprocess.PIPE)
    poster_f = int(1.0 * FPS) if k["tytul"] else 0  # plakat pytania: sama scena (bez tytułu i wyciemnienia)
    for f in range(N):
        t = f / FPS
        im = tlo.copy()
        e = float(obw[f]); lv = 0 if e < 0.12 else 1 if e < 0.4 else 2 if e < 0.7 else 3
        pimg = obrazy[(k["mina"], 1 if mrugniecie(t) else 0, lv)]
        dy = int(-2 * math.sin(t * 1.9) - 4 * e)
        if k["skok"] and 0.1 <= t < 0.6: dy -= int(30 * math.sin((t - 0.1) / 0.5 * math.pi))
        im.paste(pimg, (PX - pimg.width // 2, ZIEMIA - pimg.height + 26 + dy), pimg)
        if f == poster_f and k["tytul"]: im.save(poster, quality=82)
        if start - 0.1 <= t <= koniec + 0.35:
            akt = plan[0][0]
            for c, cs in plan:
                if t >= cs - 0.05: akt = c
            linie = zawin(akt, F_NAP, 1120)
            hgt = 46 + 54 * len(linie) + 16
            nak = Image.new("RGBA", (W, H), (0, 0, 0, 0)); nd = ImageDraw.Draw(nak)
            y0 = H - 14 - hgt
            nd.rounded_rectangle([50, y0, W - 50, H - 14], 18, fill=(22, 13, 6, 215))
            nd.text((78, y0 + 8), "Pani Mikołajowa", font=F_IMIE, fill="#ffb0c8")
            for i, l in enumerate(linie):
                nd.text((W // 2, y0 + 48 + 54 * i), l, font=F_NAP, fill="#fff6e8", anchor="ma")
            im = Image.alpha_composite(im.convert("RGBA"), nak).convert("RGB")
        if k["tytul"] and t < 1.9:
            al = 0.62 if t < 1.3 else 0.62 * (1 - (t - 1.3) / 0.6)
            tl = Image.new("RGBA", (W, H), (10, 6, 3, int(255 * al))); td = ImageDraw.Draw(tl)
            ta = 255 if t < 1.3 else int(255 * (1 - (t - 1.3) / 0.6))
            td.text((W // 2, 270), "Okienko 14", font=F_POD, fill=(245, 166, 35, ta), anchor="mm")
            td.text((W // 2, 340), "Pani Mikołajowa pyta", font=F_TYT, fill=(255, 246, 232, ta), anchor="mm")
            im = Image.alpha_composite(im.convert("RGBA"), tl).convert("RGB")
        if k["tytul"] and t < 0.4:
            im = Image.blend(im, Image.new("RGB", (W, H), (0, 0, 0)), 1 - t / 0.4)
        if f == poster_f and not k["tytul"]: im.save(poster, quality=82)
        enc.stdin.write(im.tobytes())
    enc.stdin.close()
    if enc.wait(): raise SystemExit("ffmpeg enc error")
    return {"id": k["id"], "mina": k["mina"], "mowa": [round(start, 3), round(koniec, 3)], "calosc": round(calosc, 3), "napisy": plan,
            "bajty": out.stat().st_size}

wyniki = [zrob_klip(k) for k in KLIPY if not os.environ.get("TYLKO") or k["id"] in os.environ["TYLKO"].split(",")]
(T / "plan.json").write_text(json.dumps(wyniki, ensure_ascii=False, indent=1))
print(json.dumps(wyniki, ensure_ascii=False))
