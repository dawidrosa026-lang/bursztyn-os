#!/usr/bin/env python3
"""Generuje img/wyjasnienie/dawid-bez-czapki.svg z img/wyjasnienie/dawid.svg:
bez świątecznej czapki, bez małego kalendarza, kadr tylko postać, zakłopotana mina (bez zmiany stylu rysunku).
Użycie: python3 narzedzia/generuj-dawid-bez-czapki.py"""
import pathlib, re
KAT = pathlib.Path(__file__).resolve().parent.parent
zrodlo = (KAT / "img/wyjasnienie/dawid.svg").read_text(encoding="utf-8")

def usun_grupe(tekst, znacznik):
    """Usuwa pierwszą <g ...znacznik...>...</g> razem z zagnieżdżonymi grupami."""
    i = tekst.index(znacznik)
    start = tekst.rfind("<g", 0, i)
    glebia, pos = 0, start
    for m in re.finditer(r"<g\b|</g>", tekst[start:]):
        glebia += 1 if m.group(0) == "<g" else -1
        if glebia == 0:
            koniec = start + m.end()
            break
    return tekst[:start] + tekst[koniec:]

s = zrodlo
s = usun_grupe(s, 'class="wyjasnienie-czapka"')
s = usun_grupe(s, 'class="wyjasnienie-kalendarz"')
s = s.replace('viewBox="-40 0 360 295"', 'viewBox="0 0 200 295"', 1)
s = s.replace('class="wyjasnienie-svg" ', 'class="okienko13-dawid-svg" role="img" aria-label="Narysowany Dawid bez świątecznej czapki" ', 1)
s = s.replace('aria-hidden="true" focusable="false"', 'focusable="false"', 1)
# zakłopotana mina: brwi lekko uniesione od środka, usta spokojne (jak „zmęczone” w scenie pościgu, bez uśmiechu)
s = s.replace('<path d="M80 80c6-3 14-3 18 1" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
              '<path d="M80 83c6-1 12-4 18-5" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>', 1)
s = s.replace('<path d="M102 81c6-3 14-3 18 1" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>',
              '<path d="M102 78c6 1 12 4 18 5" fill="none" stroke="#5a2a18" stroke-width="2.2" stroke-linecap="round"/>', 1)
s = s.replace('d="M-13 0 C-6 6, 6 6, 13 0"', 'd="M-11 3 C-4 1, 4 1, 11 3"', 1)
(KAT / "img/wyjasnienie/dawid-bez-czapki.svg").write_text(s, encoding="utf-8")
print("ok", len(zrodlo), "->", len(s))
