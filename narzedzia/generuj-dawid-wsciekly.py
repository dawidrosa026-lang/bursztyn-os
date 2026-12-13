#!/usr/bin/env python3
"""Generuje img/okienko15/dawid-wsciekly.svg i dawid-wsciekly-bez-pary.svg z img/okienko15/dawid-zszokowany.svg:
ten sam narysowany Dawid, ale wściekły — ostro ściągnięte brwi w kształcie V, zaczerwieniona twarz, zaciśnięte zęby,
zmrużone oczy, zaciśnięte pięści przy bokach, czerwony znak złości na skroni i (w pierwszej wersji) kłębki pary z uszu.
Bez zmiany stylu rysunku. Użycie: python3 narzedzia/generuj-dawid-wsciekly.py"""
import pathlib
KAT = pathlib.Path(__file__).resolve().parent.parent
bazowy = (KAT / "img/okienko15/dawid-zszokowany.svg").read_text(encoding="utf-8")

def zam(s, stary, nowy, ile=1):
    assert stary in s, stary[:80]
    return s.replace(stary, nowy, ile)

s = bazowy
s = zam(s, 'aria-label="Narysowany Dawid w szoku, z dłońmi uniesionymi przy głowie"',
        'aria-label="Narysowany Dawid wściekły, z zaciśniętymi pięściami"')
# ręce w dół, lekko odsunięte od tułowia (ramiona jak w spoczynku), bez obrotu dłoni
s = zam(s, '<g class="wyjasnienie-ramie" transform="rotate(128)">', '<g class="wyjasnienie-ramie" transform="rotate(24)">')
s = zam(s, '<g class="wyjasnienie-ramie" transform="rotate(-128)">', '<g class="wyjasnienie-ramie" transform="rotate(-24)">')
s = zam(s, '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(48)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(6)">')
s = zam(s, '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-48)">', '<g class="wyjasnienie-przedramie" transform="translate(0 30) rotate(-6)">')
s = zam(s, '<g class="wyjasnienie-dlon" transform="translate(0 32) rotate(180)">', '<g class="wyjasnienie-dlon" transform="translate(0 32)">', 2)
# pięści: otwarta dłoń schowana, w jej miejsce zaciśnięta pięść (kostki i kciuk)
s = zam(s, '.wyjasnienie-dlon-macha,.wyjasnienie-dlon-wskaz,.wyjasnienie-dlon-spocz,.wyjasnienie-dlon-palec{opacity:0}',
        '.wyjasnienie-dlon-macha,.wyjasnienie-dlon-wskaz,.wyjasnienie-dlon-spocz,.wyjasnienie-dlon-otwarta,.wyjasnienie-dlon-palec{opacity:0}')
PIESC = ('<g class="okienko15-piesc">\n'
         '            <rect x="-11" y="-2" width="22" height="19" rx="8" fill="#f3c7a0" stroke="#d9a37c" stroke-width="1"/>\n'
         '            <path d="M-5.5 1v6M0 0v7M5.5 1v6" stroke="#d9a37c" stroke-width="1.2" stroke-linecap="round"/>\n'
         '            <path d="M-10 12q10 5 20 0" stroke="#d9a37c" stroke-width="1.1" fill="none" stroke-linecap="round"/>\n'
         '            <ellipse cx="-8.5" cy="7" rx="4" ry="5.5" fill="#f3c7a0" stroke="#d9a37c" stroke-width="1"/>\n'
         '          </g>\n          ')
s = zam(s, '<g class="wyjasnienie-dlon-spocz">', PIESC + '<g class="wyjasnienie-dlon-spocz">', 2)
# zaczerwieniona twarz
s = zam(s, '<ellipse cx="100" cy="86" rx="40" ry="38" fill="#f7d3b0"/>', '<ellipse cx="100" cy="86" rx="40" ry="38" fill="#f4bda2"/>')
s = zam(s, '<ellipse cx="76" cy="100" rx="8" ry="5" fill="#e8948a" opacity=".5"/>', '<ellipse cx="76" cy="100" rx="9" ry="5.5" fill="#e04a3a" opacity=".62"/>')
s = zam(s, '<ellipse cx="124" cy="100" rx="8" ry="5" fill="#e8948a" opacity=".5"/>', '<ellipse cx="124" cy="100" rx="9" ry="5.5" fill="#e04a3a" opacity=".62"/>')
# brwi: ostre V (zewnętrzne końce wysoko, wewnętrzne nisko, nad oczami)
s = zam(s, '<path d="M79 71c5-6 13-8 19-5" fill="none" stroke="#5a2a18" stroke-width="2.4" stroke-linecap="round"/>',
        '<path d="M78 72 L98 83" fill="none" stroke="#4a2212" stroke-width="3.4" stroke-linecap="round"/>')
s = zam(s, '<path d="M102 66c6-3 14-1 19 5" fill="none" stroke="#5a2a18" stroke-width="2.4" stroke-linecap="round"/>',
        '<path d="M102 83 L122 72" fill="none" stroke="#4a2212" stroke-width="3.4" stroke-linecap="round"/>')
# oczy: z powrotem zwykłe, ale zmrużone (bez białek szoku)
i0 = s.index('    <ellipse cx="90" cy="88" rx="9.6" ry="10.4"')
i1 = s.index('    <g class="wyjasnienie-spojrzenie"')
s = s[:i0] + s[i1:]
s = zam(s, '<g class="wyjasnienie-spojrzenie" transform="translate(102.5 88) scale(.62 .58) translate(-100 -90)">', '<g class="wyjasnienie-spojrzenie">')
s = zam(s, '<ellipse class="wyjasnienie-powieka" cx="90" cy="88" rx="10.6" ry="11.4" fill="#f7d3b0"/>', '<ellipse class="wyjasnienie-powieka" cx="90" cy="90" rx="6.4" ry="6.4" fill="#f4bda2"/>')
s = zam(s, '<ellipse class="wyjasnienie-powieka" cx="110" cy="88" rx="10.6" ry="11.4" fill="#f7d3b0"/>', '<ellipse class="wyjasnienie-powieka" cx="110" cy="90" rx="6.4" ry="6.4" fill="#f4bda2"/>')
# zmrużenie: górna część oczu przykryta skórą (skośnie, zgodnie z brwiami)
s = zam(s, '    <ellipse cx="76" cy="100" rx="9" ry="5.5" fill="#e04a3a" opacity=".62"/>',
        '    <path d="M83 84 L97 90 L97 78 L83 78 Z" fill="#f4bda2"/>\n'
        '    <path d="M103 90 L117 84 L117 78 L103 78 Z" fill="#f4bda2"/>\n'
        '    <path d="M83 84.5 L97 90.5" stroke="#5a2a18" stroke-width="1.4" stroke-linecap="round"/>\n'
        '    <path d="M103 90.5 L117 84.5" stroke="#5a2a18" stroke-width="1.4" stroke-linecap="round"/>\n'
        '    <ellipse cx="76" cy="100" rx="9" ry="5.5" fill="#e04a3a" opacity=".62"/>')
# usta: zaciśnięte zęby (grymas) zamiast „o”
s = zam(s, '<ellipse class="okienko15-usta-o" cx="0" cy="6" rx="6.4" ry="8" fill="#8a2a32" stroke="#a14a3a" stroke-width="1.4"/>\n'
        '        <ellipse class="okienko15-usta-o" cx="0" cy="10.5" rx="3.4" ry="2.2" fill="#d96b6b"/>',
        '<g class="okienko15-usta-zeby">\n'
        '          <path d="M-14 2 Q0 6 14 2 L13 10 Q0 13 -13 10 Z" fill="#fffaf0" stroke="#7a2a2a" stroke-width="1.4" stroke-linejoin="round"/>\n'
        '          <path d="M-13.4 6.3 Q0 9 13.4 6.3" stroke="#7a2a2a" stroke-width="1"/>\n'
        '          <path d="M-7 3.6v6M0 4.3v6.4M7 3.6v6" stroke="#c9b9a4" stroke-width="1"/>\n'
        '        </g>')
# znak złości na skroni (czerwony krzyżyk z łukami) + para z uszu
ZNAK = ('  <g class="okienko15-znak-zlosci" fill="none" stroke="#e8322a" stroke-width="2.6" stroke-linecap="round">\n'
        '    <path d="M118 40 Q124 36 130 40"/><path d="M118 52 Q124 56 130 52"/>\n'
        '    <path d="M114 42 Q110 46 114 50"/><path d="M134 42 Q138 46 134 50"/>\n'
        '  </g>\n')
PARA = ('  <g class="okienko15-para" fill="#f4f4f8" opacity=".85">\n'
        '    <circle cx="44" cy="76" r="7"/><circle cx="36" cy="66" r="9"/><circle cx="42" cy="54" r="6.5"/>\n'
        '    <circle cx="156" cy="76" r="7"/><circle cx="164" cy="66" r="9"/><circle cx="158" cy="54" r="6.5"/>\n'
        '  </g>\n')
s = zam(s, '  <!-- cień postaci -->', ZNAK + PARA + '  <!-- cień postaci -->')
out = KAT / "img/okienko15"
(out / "dawid-wsciekly.svg").write_text(s, encoding="utf-8")
(out / "dawid-wsciekly-bez-pary.svg").write_text(s.replace(PARA, "", 1), encoding="utf-8")
print("ok")
