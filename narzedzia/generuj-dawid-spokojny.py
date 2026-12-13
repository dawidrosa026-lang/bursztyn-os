#!/usr/bin/env python3
"""Generuje img/okienko15/dawid-spokojny.svg i dawid-spokojny-usmiech.svg z img/wyjasnienie/dawid-bez-czapki.svg:
ten sam narysowany Dawid bez czapki (ten sam strój), spokojny — ręce opuszczone, rozluźnione brwi,
zwykły kolor skóry, bez znaku złości i pary. Pierwsza wersja: usta spokojne (prosta linia),
druga: delikatny, lekki uśmiech. Kadr jak w dawid-zszokowany.svg / dawid-wsciekly.svg (viewBox -30 0 260 295).
Użycie: python3 narzedzia/generuj-dawid-spokojny.py"""
import pathlib
KAT = pathlib.Path(__file__).resolve().parent.parent
bazowy = (KAT / "img/wyjasnienie/dawid-bez-czapki.svg").read_text(encoding="utf-8")

def zam(s, stary, nowy):
    assert s.count(stary) == 1, stary[:80]
    return s.replace(stary, nowy, 1)

s = bazowy
s = zam(s, 'viewBox="0 0 200 295"', 'viewBox="-30 0 260 295"')
s = zam(s, 'class="okienko13-dawid-svg" role="img" aria-label="Narysowany Dawid bez świątecznej czapki"',
        'class="okienko15-dawid-svg" role="img" aria-label="Narysowany Dawid spokojny, z opuszczonymi rękami"')
# rozluźnione, spokojne brwi (łagodne łuki) zamiast zakłopotanych
s = zam(s, '<path d="M80 83c6-1 12-4 18-5" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
        '<path d="M80 80c6-3 14-3 18 1" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>')
s = zam(s, '<path d="M102 78c6 1 12 4 18 5" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
        '<path d="M102 81c6-3 14-3 18 1" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>')
PROSTA = 'd="M-11 3 C-4 1, 4 1, 11 3"'
assert PROSTA in s
spokojny = s.replace(PROSTA, 'd="M-10 3 L11 3"', 1)
usmiech = s.replace(PROSTA, 'd="M-12 1 C-6 5.5, 6 5.5, 12 1"', 1)
out = KAT / "img/okienko15"
(out / "dawid-spokojny.svg").write_text(spokojny, encoding="utf-8")
(out / "dawid-spokojny-usmiech.svg").write_text(usmiech, encoding="utf-8")
print("ok")
