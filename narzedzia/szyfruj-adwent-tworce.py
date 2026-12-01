#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Szyfruje ładunek trybu twórcy kalendarza adwentowego.

To samo wyprowadzanie klucza co js/testerzy.js: PBKDF2-SHA256 (min. 600k)
i AES-256-GCM. Sól i liczba iteracji są brane z publicznego pakietu
w testy.html, żeby zapamiętany klucz z „Zapamiętaj na tym urządzeniu”
odblokowywał też tryb twórcy. IV i szyfrogram są zawsze nowe.

Hasło wyłącznie ze zmiennej środowiskowej BURSZTYN_TESTER_PASSWORD.
Nigdy nie wypisuje hasła ani treści ładunku.
"""
from __future__ import annotations

import json
import os
import re
import secrets
import sys
from base64 import b64decode, b64encode
from pathlib import Path

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

KLUCZ_BAJTY = 32
IV_BAJTY = 12
POWITANIE = (
    "Wielkie nieba... To Ty, Dawid... nie wiedziałem, że to Ty robisz całego Bursztyna... "
    "Ale dobra, mam dla Ciebie wyzwania aż do 24 grudnia i życzę Ci powodzenia!"
)
DIALOG_ZADANIE = {
    "dzien": 1,
    "pytanie": "I co z tym zadaniem, udało ci się to zrobić?",
    "odpowiedzNie": (
        "Nie, jeszcze nie... Mamy parę fikołków, bo podczas instalacji testowej 1.6 "
        "coś poszło nie tak. Chyba jutro mogę to zrobić."
    ),
    "odpowiedzTak": "Tak, zrobione.",
    "odpowiedzMikolajNie": "Spokojnie, możesz to zrobić jutro.",
    "odpowiedzMikolajTak": "Świetnie, to jedno zadanie z głowy.",
}
PAYLOAD = {
    "tryb": "tworca",
    "imie": "Dawid",
    "powitanie": POWITANIE,
    "dialogZadanie": DIALOG_ZADANIE,
}


def _haslo() -> bytes:
    wartosc = os.environ.get("BURSZTYN_TESTER_PASSWORD")
    if wartosc is None or wartosc == "":
        sys.exit("Brak zmiennej środowiskowej BURSZTYN_TESTER_PASSWORD.")
    return wartosc.encode("utf-8")


def _pakiet_testerow(testy: Path) -> dict:
    html = testy.read_text(encoding="utf-8")
    m = re.search(r'<script type="application/json" id="bursztyn-szyfr">(.*?)</script>', html)
    if not m:
        sys.exit("nie znaleziono pakietu testerów w testy.html")
    d = json.loads(m.group(1))
    if d.get("kdf") != "PBKDF2-SHA256" or int(d.get("iter", 0)) < 600000:
        sys.exit("nieoczekiwany pakiet testerów")
    return d


def szyfruj(tresc: bytes, haslo: bytes, sol: bytes, iteracje: int) -> dict:
    iv = secrets.token_bytes(IV_BAJTY)
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=KLUCZ_BAJTY, salt=sol, iterations=iteracje)
    klucz = kdf.derive(haslo)
    dane = AESGCM(klucz).encrypt(iv, tresc, None)
    return {
        "kdf": "PBKDF2-SHA256",
        "iter": iteracje,
        "sol": b64encode(sol).decode("ascii"),
        "iv": b64encode(iv).decode("ascii"),
        "dane": b64encode(dane).decode("ascii"),
    }


def deszyfruj(pakiet: dict, haslo: bytes) -> bytes:
    sol = b64decode(pakiet["sol"])
    iv = b64decode(pakiet["iv"])
    dane = b64decode(pakiet["dane"])
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=KLUCZ_BAJTY, salt=sol, iterations=int(pakiet["iter"]))
    return AESGCM(kdf.derive(haslo)).decrypt(iv, dane, None)


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    testy = root / "testy.html"
    html_path = root / "adwent.html"
    json_path = root / "data" / "adwent-tworca.json"
    tester = _pakiet_testerow(testy)
    haslo = _haslo()
    tresc = json.dumps(PAYLOAD, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    pakiet = szyfruj(tresc, haslo, b64decode(tester["sol"]), int(tester["iter"]))
    if deszyfruj(pakiet, haslo) != tresc:
        sys.exit("wewnętrzna weryfikacja deszyfrowania nie powiodła się")
    tekst = json.dumps(pakiet, ensure_ascii=True, separators=(",", ":"))
    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(tekst, encoding="utf-8")
    html = html_path.read_text(encoding="utf-8")
    new_tag = f'<script type="application/json" id="bursztyn-adwent-szyfr">{tekst}</script>'
    html2, n = re.subn(
        r'<script type="application/json" id="bursztyn-adwent-szyfr">.*?</script>',
        new_tag,
        html,
        count=1,
        flags=re.S,
    )
    if n != 1:
        sys.exit(f"nie podmieniono pakietu w adwent.html (n={n})")
    html_path.write_text(html2, encoding="utf-8")
    print(f"zapisano {json_path.name} i pakiet w adwent.html (iter={pakiet['iter']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
