/* Bursztyn OS – licznik do otwarcia kalendarza adwentowego
   (1 grudnia 2026 00:00, strefa Europe/Warsaw, niezależnie od strefy gościa).
   Podgląd: ?licznik=koniec pokazuje stan zerowy (na stronie startowej: przycisk
   „Otwórz kalendarz adwentowy”; na adwent.html licznik jest ukrywany, bo kalendarz
   jest już na tej stronie). */
(function () {
  "use strict";

  var STREFA = "Europe/Warsaw";
  var CEL_ROK = 2026;
  var CEL_MIESIAC = 12;
  var CEL_DZIEN = 1;
  var UKRYJ_PO_ROK = 2026;
  var UKRYJ_PO_MIESIAC = 12;
  var UKRYJ_PO_DZIEN = 25; /* od 25 grudnia 00:00 Warsaw przycisk na stronie startowej też znika */

  var root = document.getElementById("licznik-adwent");
  if (!root) return;

  var miejsce = root.getAttribute("data-licznik-miejsce") || "start";
  var timer = 0;
  var ostMinuta = null;
  var ostWartosci = { d: null, h: null, m: null, s: null };
  var ogloszenieEl = null;

  function zmniejszonyRuch() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return false;
    }
  }

  function parametrLicznika() {
    try {
      return (new URLSearchParams(location.search).get("licznik") || "").trim().toLowerCase();
    } catch (e) {
      return "";
    }
  }

  function czesciStrefy(ms) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: STREFA,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    var mapa = {};
    fmt.formatToParts(new Date(ms)).forEach(function (p) {
      if (p.type !== "literal") mapa[p.type] = p.value;
    });
    return {
      year: +mapa.year,
      month: +mapa.month,
      day: +mapa.day,
      hour: +mapa.hour,
      minute: +mapa.minute,
      second: +mapa.second
    };
  }

  /* Ściana zegarowa w Europe/Warsaw → chwila uniwersalna. */
  function instantZeSciany(rok, miesiac, dzien, godz, min, sek) {
    var celSciana = Date.UTC(rok, miesiac - 1, dzien, godz, min, sek);
    function przesuniecie(t) {
      var p = czesciStrefy(t);
      var jakoUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
      return jakoUtc - t;
    }
    var t = celSciana - przesuniecie(celSciana);
    t = celSciana - przesuniecie(t);
    return t;
  }

  var CEL = instantZeSciany(CEL_ROK, CEL_MIESIAC, CEL_DZIEN, 0, 0, 0);
  var UKRYJ_PO = instantZeSciany(UKRYJ_PO_ROK, UKRYJ_PO_MIESIAC, UKRYJ_PO_DZIEN, 0, 0, 0);

  function odmiana(n, jeden, dwa, piec) {
    n = Math.abs(Math.floor(n));
    if (n === 1) return jeden;
    var m10 = n % 10, m100 = n % 100;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return dwa;
    return piec;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function polacz(czesci) {
    if (czesci.length <= 1) return czesci[0] || "";
    if (czesci.length === 2) return czesci[0] + " i " + czesci[1];
    return czesci.slice(0, -1).join(", ") + " i " + czesci[czesci.length - 1];
  }

  function tekstOgloszenia(d, h, m) {
    if (d <= 0 && h <= 0 && m <= 0) {
      return "Do otwarcia kalendarza adwentowego pozostało mniej niż minuta.";
    }
    var czesci = [];
    if (d > 0) czesci.push(d + " " + odmiana(d, "dzień", "dni", "dni"));
    if (h > 0) czesci.push(h + " " + odmiana(h, "godzina", "godziny", "godzin"));
    if (m > 0 || czesci.length === 0) {
      czesci.push(m + " " + odmiana(m, "minuta", "minuty", "minut"));
    }
    return "Do otwarcia kalendarza adwentowego pozostało " + polacz(czesci) + ".";
  }

  function pozostalo(teraz) {
    var ms = CEL - teraz;
    if (ms < 0) ms = 0;
    var sek = Math.floor(ms / 1000);
    return {
      ms: ms,
      d: Math.floor(sek / 86400),
      h: Math.floor((sek % 86400) / 3600),
      m: Math.floor((sek % 3600) / 60),
      s: sek % 60,
      koniec: ms <= 0
    };
  }

  function podgladKoniec() {
    var p = parametrLicznika();
    return p === "koniec" || p === "0" || p === "zero";
  }

  function stan(teraz) {
    if (podgladKoniec()) {
      return { d: 0, h: 0, m: 0, s: 0, ms: 0, koniec: true, ukryj: miejsce === "adwent" };
    }
    var p = pozostalo(teraz);
    if (p.koniec) {
      /* Po starcie: na adwent.html ukrywamy, na stronie startowej zamieniamy
         na przycisk aż do 25 grudnia 00:00 Warsaw, potem ukrywamy. */
      var poAdwencie = teraz >= UKRYJ_PO;
      return {
        d: 0, h: 0, m: 0, s: 0, ms: 0, koniec: true,
        ukryj: miejsce === "adwent" || poAdwencie
      };
    }
    return { d: p.d, h: p.h, m: p.m, s: p.s, ms: p.ms, koniec: false, ukryj: false };
  }

  function tiknij(el) {
    if (!el || zmniejszonyRuch()) return;
    el.classList.remove("licznik-tik");
    void el.offsetWidth;
    el.classList.add("licznik-tik");
  }

  function zbudujOdliczanie() {
    root.innerHTML =
      '<div class="licznik-girlanda" aria-hidden="true">' +
        '<span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>' +
      "</div>" +
      '<h2 class="licznik-tytul" id="licznik-tytul">Kalendarz adwentowy</h2>' +
      '<p class="licznik-lead" id="licznik-lead">Do otwarcia pozostało</p>' +
      '<div class="licznik-jednostki" aria-hidden="true">' +
        jednostka("d", "dni") +
        jednostka("h", "godzin") +
        jednostka("m", "minut") +
        jednostka("s", "sekund") +
      "</div>" +
      '<p class="licznik-ogloszenie wizualnie-ukryte" aria-live="polite" aria-atomic="true" id="licznik-ogloszenie"></p>' +
      '<p class="licznik-dopisek" id="licznik-dopisek">Pierwsze okienko otworzy się o północy 1 grudnia 2026, czasu środkowoeuropejskiego.</p>';
    ogloszenieEl = document.getElementById("licznik-ogloszenie");
  }

  function jednostka(klucz, etykieta) {
    return '<div class="licznik-j" data-jed="' + klucz + '">' +
      '<span class="licznik-liczba" data-liczba="' + klucz + '">0</span>' +
      '<span class="licznik-etykieta" data-etykieta="' + klucz + '">' + etykieta + "</span>" +
      "</div>";
  }

  function zbudujPrzycisk() {
    root.innerHTML =
      '<div class="licznik-girlanda" aria-hidden="true">' +
        '<span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>' +
      "</div>" +
      '<h2 class="licznik-tytul" id="licznik-tytul">Kalendarz adwentowy</h2>' +
      '<p class="licznik-lead">Jest już otwarty</p>' +
      '<p class="licznik-koniec-akcja"><a class="przycisk licznik-otworz" href="adwent.html">Otwórz kalendarz adwentowy</a></p>' +
      '<p class="licznik-ogloszenie wizualnie-ukryte" aria-live="polite" aria-atomic="true" id="licznik-ogloszenie">Kalendarz adwentowy jest już otwarty.</p>';
    ogloszenieEl = document.getElementById("licznik-ogloszenie");
    ostMinuta = "koniec";
    ostWartosci = { d: 0, h: 0, m: 0, s: 0 };
  }

  function ustawJednostke(klucz, wartosc, etykieta, animuj) {
    var liczba = root.querySelector('[data-liczba="' + klucz + '"]');
    var et = root.querySelector('[data-etykieta="' + klucz + '"]');
    if (!liczba || !et) return;
    var tekst = klucz === "d" ? String(wartosc) : pad2(wartosc);
    var zmieniona = liczba.textContent !== tekst;
    liczba.textContent = tekst;
    et.textContent = etykieta;
    if (animuj && zmieniona) tiknij(liczba);
  }

  function odswiezDopisek(st) {
    var lead = document.getElementById("licznik-lead");
    var dop = document.getElementById("licznik-dopisek");
    if (!lead || !dop) return;
    if (st.ms > 0 && st.ms < 3600000) {
      lead.textContent = "Zostały ostatnie chwile";
      dop.textContent = "Pierwsze okienko otworzy się o północy, czasu środkowoeuropejskiego.";
    } else if (st.ms > 0 && st.ms < 86400000) {
      lead.textContent = "Już prawie — do otwarcia pozostało";
      dop.textContent = "Pierwsze okienko otworzy się o północy 1 grudnia 2026, czasu środkowoeuropejskiego.";
    } else {
      lead.textContent = "Do otwarcia pozostało";
      dop.textContent = "Pierwsze okienko otworzy się o północy 1 grudnia 2026, czasu środkowoeuropejskiego.";
    }
  }

  function pokaz(st, pierwszy) {
    if (st.ukryj) {
      root.hidden = true;
      root.setAttribute("hidden", "");
      root.classList.remove("licznik-widoczny", "licznik-stan-koniec");
      if (timer) { clearTimeout(timer); timer = 0; }
      return;
    }
    root.hidden = false;
    root.removeAttribute("hidden");
    root.classList.add("licznik-widoczny");

    if (st.koniec) {
      if (!root.classList.contains("licznik-stan-koniec")) {
        root.classList.add("licznik-stan-koniec");
        zbudujPrzycisk();
      }
      return;
    }

    if (root.classList.contains("licznik-stan-koniec") || !root.querySelector("[data-liczba]")) {
      root.classList.remove("licznik-stan-koniec");
      zbudujOdliczanie();
      ostWartosci = { d: null, h: null, m: null, s: null };
      ostMinuta = null;
    }

    ustawJednostke("d", st.d, odmiana(st.d, "dzień", "dni", "dni"), !pierwszy);
    ustawJednostke("h", st.h, odmiana(st.h, "godzina", "godziny", "godzin"), !pierwszy);
    ustawJednostke("m", st.m, odmiana(st.m, "minuta", "minuty", "minut"), !pierwszy);
    ustawJednostke("s", st.s, odmiana(st.s, "sekunda", "sekundy", "sekund"), !pierwszy);
    odswiezDopisek(st);

    var kluczMin = st.d + ":" + st.h + ":" + st.m;
    if (ogloszenieEl && kluczMin !== ostMinuta) {
      ogloszenieEl.textContent = tekstOgloszenia(st.d, st.h, st.m);
      ostMinuta = kluczMin;
    }
    ostWartosci = { d: st.d, h: st.h, m: st.m, s: st.s };
  }

  function krok(pierwszy) {
    zatrzymaj();
    var st = stan(Date.now());
    pokaz(st, !!pierwszy);
    if (st.ukryj) return;
    var doNastepnej = st.koniec ? 30000 : Math.max(200, 1000 - (Date.now() % 1000));
    timer = setTimeout(function () { krok(false); }, doNastepnej);
  }

  function zatrzymaj() {
    if (timer) { clearTimeout(timer); timer = 0; }
  }

  function naWidocznosc() {
    if (document.hidden) zatrzymaj();
    else krok(false);
  }

  document.addEventListener("visibilitychange", naWidocznosc);
  krok(true);

})();
