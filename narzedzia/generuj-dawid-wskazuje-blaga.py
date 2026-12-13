#!/usr/bin/env python3
"""Generuje z img/okienko15/dawid-spokojny-usmiech.svg dwie pozy narysowanego Dawida (ten sam strój, bez czapki):
  img/okienko15/dawid-wskazuje.svg — uśmiechnięty, prawa ręka wyciągnięta w bok i wskazuje ekran (pokazuje Bursztyn OS),
  img/okienko15/dawid-blagalny.svg — zakłopotany, błagalny: brwi uniesione od środka, drobny grymas, dłonie złączone
  przed sobą, kropla potu na skroni („Tylko proszę… niech pani nic nie mówi elfom”).
Użycie: python3 narzedzia/generuj-dawid-wskazuje-blaga.py"""
import pathlib
KAT = pathlib.Path(__file__).resolve().parent.parent
baza = (KAT / "img/okienko15/dawid-spokojny-usmiech.svg").read_text(encoding="utf-8")

def zam(s, stary, nowy, nr=None):
    if nr is None:
        assert s.count(stary) == 1, stary[:80]
        return s.replace(stary, nowy, 1)
    i = -1
    for _ in range(nr + 1):
        i = s.index(stary, i + 1)
    return s[:i] + nowy + s[i + len(stary):]

# --- wskazuje: prawa ręka (druga w pliku) w bok, wskazująca dłoń ---
s = baza
s = zam(s, 'aria-label="Narysowany Dawid spokojny, z opuszczonymi rękami"', 'aria-label="Narysowany Dawid uśmiechnięty, wskazujący ręką ekran"')
s = zam(s, '<g class="wyjasnienie-ramie" transform="rotate(-20)">', '<g class="wyjasnienie-ramie" transform="rotate(-100)">')
s = zam(s, '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-10)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-8)">')
i = s.index("wyjasnienie-reka-p")
t = s[i:]
t = t.replace('<g class="wyjasnienie-dlon-spocz">', '<g class="wyjasnienie-dlon-spocz" style="opacity:0">', 1)
t = t.replace('<g class="wyjasnienie-dlon-wskaz">', '<g class="wyjasnienie-dlon-wskaz" style="opacity:1">', 1)
wskazuje = s[:i] + t
# --- błagalny ---
b = baza
b = zam(b, 'aria-label="Narysowany Dawid spokojny, z opuszczonymi rękami"', 'aria-label="Narysowany Dawid zakłopotany, z dłońmi złożonymi jak do prośby"')
b = zam(b, '<g class="wyjasnienie-ramie" transform="rotate(20)">', '<g class="wyjasnienie-ramie" transform="rotate(-40)">')
b = zam(b, '<g class="wyjasnienie-ramie" transform="rotate(-20)">', '<g class="wyjasnienie-ramie" transform="rotate(40)">')
b = zam(b, '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(10)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-28)">')
b = zam(b, '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-10)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(28)">')
b = zam(b, '<path d="M80 80c6-3 14-3 18 1" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
        '<path d="M80 84c6-1 12-4 18-8" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>')
b = zam(b, '<path d="M102 81c6-3 14-3 18 1" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
        '<path d="M102 76c6 4 12 7 18 8" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>')
b = zam(b, 'd="M-12 1 C-6 5.5, 6 5.5, 12 1"', 'd="M-9 5 C-4 1.5, 4 1.5, 9 5"')
b = zam(b, '  <!-- mały kalendarz adwentowy obok postaci -->',
        '  <path class="okienko15-pot" d="M133 60c-5 9-5 13 0 15c5-2 5-6 0-15z" fill="#a8dcff" stroke="#5aa8e0" stroke-width="1"/>\n'
        '  <!-- mały kalendarz adwentowy obok postaci -->')
out = KAT / "img/okienko15"
(out / "dawid-wskazuje.svg").write_text(wskazuje, encoding="utf-8")
(out / "dawid-blagalny.svg").write_text(b, encoding="utf-8")
print("ok")
