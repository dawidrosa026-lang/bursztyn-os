#!/usr/bin/env python3
"""Generuje img/okienko15/dawid-zszokowany.svg z img/wyjasnienie/dawid-bez-czapki.svg:
ten sam narysowany Dawid, ale w szoku — szeroko otwarte oczy (białka, małe źrenice), wysoko uniesione brwi,
usta w kształcie „o” i obie dłonie uniesione przy głowie (otwarte). Bez zmiany stylu rysunku.
Użycie: python3 narzedzia/generuj-dawid-zszokowany.py"""
import pathlib
KAT = pathlib.Path(__file__).resolve().parent.parent
s = (KAT / "img/wyjasnienie/dawid-bez-czapki.svg").read_text(encoding="utf-8")

def zam(stary, nowy, ile=1):
    global s
    assert stary in s, stary[:70]
    s = s.replace(stary, nowy, ile)

zam('viewBox="0 0 200 295"', 'viewBox="-30 0 260 295"')
zam('class="okienko13-dawid-svg" role="img" aria-label="Narysowany Dawid bez świątecznej czapki"',
    'class="okienko15-dawid-svg" role="img" aria-label="Narysowany Dawid w szoku, z dłońmi uniesionymi przy głowie"')
# dłonie: otwarta widoczna, spoczynkowa ukryta
zam('.wyjasnienie-dlon-macha,.wyjasnienie-dlon-wskaz,.wyjasnienie-dlon-otwarta,.wyjasnienie-dlon-palec{opacity:0}',
    '.wyjasnienie-dlon-macha,.wyjasnienie-dlon-wskaz,.wyjasnienie-dlon-spocz,.wyjasnienie-dlon-palec{opacity:0}')
# ręce w górę przy głowie (lewa i prawa, lustrzanie); dłoń obrócona palcami do góry
zam('<g class="wyjasnienie-ramie" transform="rotate(20)">', '<g class="wyjasnienie-ramie" transform="rotate(128)">')
zam('<g class="wyjasnienie-ramie" transform="rotate(-20)">', '<g class="wyjasnienie-ramie" transform="rotate(-128)">')
zam('<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(10)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(48)">')
zam('<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-10)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-48)">')
zam('<g class="wyjasnienie-dlon" transform="translate(0 32)">', '<g class="wyjasnienie-dlon" transform="translate(0 32) rotate(180)">', 2)
# brwi wysoko, łukiem
zam('<path d="M80 83c6-1 12-4 18-5" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
    '<path d="M79 71c5-6 13-8 19-5" fill="none" stroke="#5a2a18" stroke-width="2.4" stroke-linecap="round"/>')
zam('<path d="M102 78c6 1 12 4 18 5" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
    '<path d="M102 66c6-3 14-1 19 5" fill="none" stroke="#5a2a18" stroke-width="2.4" stroke-linecap="round"/>')
# oczy: białka + małe źrenice (spojrzenie w grupie wyjasnienie-spojrzenie)
zam('<g class="wyjasnienie-spojrzenie">',
    '<ellipse cx="90" cy="88" rx="9.6" ry="10.4" fill="#fffdf8" stroke="#5a2a18" stroke-width="1.3"/>\n'
    '    <ellipse cx="110" cy="88" rx="9.6" ry="10.4" fill="#fffdf8" stroke="#5a2a18" stroke-width="1.3"/>\n'
    '    <g class="wyjasnienie-spojrzenie" transform="translate(102.5 88) scale(.62 .58) translate(-100 -90)">')
zam('<ellipse class="wyjasnienie-powieka" cx="90" cy="90" rx="6.4" ry="6.4" fill="#f7d3b0"/>',
    '<ellipse class="wyjasnienie-powieka" cx="90" cy="88" rx="10.6" ry="11.4" fill="#f7d3b0"/>')
zam('<ellipse class="wyjasnienie-powieka" cx="110" cy="90" rx="6.4" ry="6.4" fill="#f7d3b0"/>',
    '<ellipse class="wyjasnienie-powieka" cx="110" cy="88" rx="10.6" ry="11.4" fill="#f7d3b0"/>')
# usta: nieruchome „o”, gdy Dawid nie mówi (w filmie znika, gdy działa jamka)
zam('<path class="wyjasnienie-usta-u" d="M-11 3 C-4 1, 4 1, 11 3" fill="none" stroke="#a14a3a" stroke-width="2.5" stroke-linecap="round"/>',
    '<ellipse class="okienko15-usta-o" cx="0" cy="6" rx="6.4" ry="8" fill="#8a2a32" stroke="#a14a3a" stroke-width="1.4"/>\n'
    '        <ellipse class="okienko15-usta-o" cx="0" cy="10.5" rx="3.4" ry="2.2" fill="#d96b6b"/>')
out = KAT / "img/okienko15"; out.mkdir(parents=True, exist_ok=True)
(out / "dawid-zszokowany.svg").write_text(s, encoding="utf-8")
print("ok ->", out / "dawid-zszokowany.svg")
