/* Bursztyn OS – licznik do Sylwestra / Nowego Roku 2027
   (1 stycznia 2027 00:00, strefa Europe/Warsaw = 2026-12-31T23:00:00Z,
   niezależnie od strefy czasowej gościa).
   Stany:
     - przed Sylwestrem: dni / godziny / minuty / sekundy,
     - ostatnie 24 h: dopisek „Już prawie…”,
     - po północy: „Szczęśliwego Nowego Roku 2027! 🎆” + lekkie fajerwerki (canvas),
     - od 7 stycznia 2027 00:00 (Warsaw) licznik znika (wystrój świąteczny trwa do 6 stycznia).
   Podgląd (tylko do testów):
     ?sylwester=test-24h  – udaje ostatnią dobę (zostało ok. 5 h 30 min),
     ?sylwester=po        – udaje stan po północy,
     ?sylwester=koniec    – udaje 7 stycznia (licznik ukryty). */
(function () {
  "use strict";

  var root = document.getElementById("licznik-sylwester");
  if (!root) return;

  var CEL = Date.UTC(2026, 11, 31, 23, 0, 0);      /* 1.01.2027 00:00 Warsaw (UTC+1) */
  var UKRYJ_OD = Date.UTC(2027, 0, 6, 23, 0, 0);    /* 7.01.2027 00:00 Warsaw */
  var DOBA = 86400000;

  var timer = 0;
  var ostMinuta = null;
  var biezacyStan = "";
  var fajerwerki = null;

  function zmniejszonyRuch() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
      return false;
    }
  }

  function parametr() {
    try {
      return (new URLSearchParams(location.search).get("sylwester") || "").trim().toLowerCase();
    } catch (e) {
      return "";
    }
  }

  function terazSymulowany() {
    var p = parametr();
    var t = Date.now();
    if (p === "test-24h" || p === "24h") return CEL - (5 * 3600 + 30 * 60 + 12) * 1000;
    if (p === "po" || p === "nowy-rok" || p === "0") return CEL + 60 * 1000;
    if (p === "koniec") return UKRYJ_OD + 1000;
    return t;
  }

  function odmiana(n, jeden, dwa, piec) {
    n = Math.abs(Math.floor(n));
    if (n === 1) return jeden;
    var m10 = n % 10, m100 = n % 100;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return dwa;
    return piec;
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function polacz(c) {
    if (c.length <= 1) return c[0] || "";
    if (c.length === 2) return c[0] + " i " + c[1];
    return c.slice(0, -1).join(", ") + " i " + c[c.length - 1];
  }

  function tekstOgloszenia(d, h, m) {
    if (d <= 0 && h <= 0 && m <= 0) return "Do Nowego Roku pozostało mniej niż minuta.";
    var c = [];
    if (d > 0) c.push(d + " " + odmiana(d, "dzień", "dni", "dni"));
    if (h > 0) c.push(h + " " + odmiana(h, "godzina", "godziny", "godzin"));
    if (m > 0 || c.length === 0) c.push(m + " " + odmiana(m, "minuta", "minuty", "minut"));
    return "Do Sylwestra zostało " + polacz(c) + ".";
  }

  function stan(teraz) {
    if (teraz >= UKRYJ_OD) return { nazwa: "ukryj" };
    if (teraz >= CEL) return { nazwa: "po" };
    var ms = CEL - teraz;
    var sek = Math.ceil(ms / 1000);
    return {
      nazwa: ms <= DOBA ? "prawie" : "licznik",
      ms: ms,
      d: Math.floor(sek / 86400),
      h: Math.floor((sek % 86400) / 3600),
      m: Math.floor((sek % 3600) / 60),
      s: sek % 60
    };
  }

  function girlanda() {
    var s = '<div class="sylwester-girlanda" aria-hidden="true">';
    for (var i = 0; i < 9; i++) s += "<span></span>";
    return s + "</div>";
  }

  function jednostka(klucz, etykieta) {
    return '<div class="sylwester-j" data-jed="' + klucz + '">' +
      '<span class="sylwester-liczba" data-syl-liczba="' + klucz + '">0</span>' +
      '<span class="sylwester-etykieta" data-syl-etykieta="' + klucz + '">' + etykieta + "</span></div>";
  }

  var ROK_START = Date.UTC(2025, 11, 31, 23, 0, 0); /* 1.01.2026 00:00 Warsaw */

  function ustawAlt(klucz, tekst) {
    var el = root.querySelector('[data-syl-alt="' + klucz + '"]');
    if (el && el.textContent !== tekst) el.textContent = tekst;
  }

  /* Liczby z częścią ułamkową po polsku łączą się z dopełniaczem l. poj. („1,5 sekundy”).
     Liczby całkowite – zwykła odmiana. */
  function zJednostka(wartosc, tekst, jeden, dwa, piec, ulamek) {
    var calkowita = Math.abs(wartosc - Math.round(wartosc)) < 1e-9;
    return tekst + " " + (calkowita ? odmiana(Math.round(wartosc), jeden, dwa, piec) : ulamek);
  }

  function odswiezInaczej(teraz) {
    if (!root.querySelector("#sylwester-inaczej")) return;
    var ms = Math.max(0, CEL - teraz);
    var tyg = Math.floor(ms / (7 * DOBA));
    var dni = Math.floor(ms / DOBA);
    var godz = Math.floor(ms / 3600000);
    var min = Math.floor(ms / 60000);
    var sek = ms / 1000;
    ustawAlt("tyg", zJednostka(tyg, String(tyg), "tydzień", "tygodnie", "tygodni", "tygodnia"));
    ustawAlt("dni", zJednostka(dni, String(dni), "dzień", "dni", "dni", "dnia"));
    ustawAlt("godz", zJednostka(godz, String(godz), "godzina", "godziny", "godzin", "godziny"));
    ustawAlt("min", zJednostka(min, String(min), "minuta", "minuty", "minut", "minuty"));
    ustawAlt("sek", zJednostka(sek, sek.toFixed(3), "sekunda", "sekundy", "sekund", "sekundy"));
    var proc = ms / (CEL - ROK_START) * 100;
    ustawAlt("proc", proc.toFixed(4) + " %");
  }

  function zbudujLicznik() {
    root.innerHTML = girlanda() +
      '<h2 class="sylwester-tytul" id="sylwester-tytul">🎆 Licznik do Sylwestra</h2>' +
      '<p class="sylwester-lead" id="sylwester-lead">Do Sylwestra zostało…</p>' +
      '<div class="sylwester-jednostki" aria-hidden="true">' +
        jednostka("d", "dni") + jednostka("h", "godzin") +
        jednostka("m", "minut") + jednostka("s", "sekund") +
      "</div>" +
      '<div class="sylwester-inaczej" id="sylwester-inaczej">' +
        '<p class="sylwester-inaczej-tytul">Koniec roku 2026 za:</p>' +
        '<p class="sylwester-inaczej-wartosc" data-syl-alt="tyg"></p>' +
        '<p class="sylwester-inaczej-spojnik">Czyli</p>' +
        '<p class="sylwester-inaczej-wartosc" data-syl-alt="dni"></p>' +
        '<p class="sylwester-inaczej-spojnik">lub</p>' +
        '<p class="sylwester-inaczej-wartosc" data-syl-alt="godz"></p>' +
        '<p class="sylwester-inaczej-spojnik">lub</p>' +
        '<p class="sylwester-inaczej-wartosc" data-syl-alt="min"></p>' +
        '<p class="sylwester-inaczej-spojnik">lub</p>' +
        '<p class="sylwester-inaczej-wartosc sylwester-inaczej-sekundy" data-syl-alt="sek"></p>' +
        '<p class="sylwester-inaczej-tytul sylwester-inaczej-rok">Inaczej mówiąc, roku zostało jeszcze:</p>' +
        '<p class="sylwester-inaczej-wartosc sylwester-inaczej-procent" data-syl-alt="proc"></p>' +
      '</div>' +
      '<p class="sylwester-ogloszenie wizualnie-ukryte" aria-live="polite" aria-atomic="true" id="sylwester-ogloszenie"></p>' +
      '<p class="sylwester-dopisek">Nowy Rok 2027 przyjdzie o północy 1 stycznia, czasu polskiego.</p>';
    ostMinuta = null;
  }

  function zbudujPo() {
    root.innerHTML =
      '<canvas class="sylwester-fajerwerki" id="sylwester-fajerwerki" aria-hidden="true"></canvas>' +
      girlanda() +
      '<h2 class="sylwester-tytul sylwester-zyczenia" id="sylwester-tytul">Szczęśliwego Nowego Roku 2027! 🎆</h2>' +
      '<p class="sylwester-lead">Niech nowy rok przyniesie dużo radości, zdrowia i udanych projektów!</p>' +
      '<p class="sylwester-ogloszenie wizualnie-ukryte" aria-live="polite" aria-atomic="true">Szczęśliwego Nowego Roku 2027!</p>' +
      '<p class="sylwester-dopisek sylwester-akcja"><a class="przycisk drugi" href="pobierz.html">⤓ Pobierz Bursztyn OS</a></p>';
    uruchomFajerwerki();
  }

  function tiknij(el) {
    if (!el || zmniejszonyRuch()) return;
    el.classList.remove("sylwester-tik");
    void el.offsetWidth;
    el.classList.add("sylwester-tik");
  }

  function ustaw(klucz, wartosc, etykieta, animuj) {
    var l = root.querySelector('[data-syl-liczba="' + klucz + '"]');
    var e = root.querySelector('[data-syl-etykieta="' + klucz + '"]');
    if (!l || !e) return;
    var t = klucz === "d" ? String(wartosc) : pad2(wartosc);
    var zm = l.textContent !== t;
    l.textContent = t;
    e.textContent = etykieta;
    if (animuj && zm) tiknij(l);
  }

  /* ---------- fajerwerki ---------- */
  function zatrzymajFajerwerki() {
    if (fajerwerki) { fajerwerki.stop(); fajerwerki = null; }
  }

  function uruchomFajerwerki() {
    zatrzymajFajerwerki();
    var cv = document.getElementById("sylwester-fajerwerki");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    if (!ctx) return;
    var kolory = ["#F5A623", "#FFD27A", "#FFF4E0", "#FF8C42", "#FFE9B8", "#FFFFFF"];

    function rozmiar() {
      var r = cv.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: r.width, h: r.height };
    }
    var wym = rozmiar();

    if (zmniejszonyRuch()) {
      /* Bez animacji: kilka statycznych „rozbłysków”. */
      var punkty = [[0.12, 0.3], [0.88, 0.28], [0.25, 0.75], [0.78, 0.72]];
      for (var p = 0; p < punkty.length; p++) {
        var cx = punkty[p][0] * wym.w, cy = punkty[p][1] * wym.h;
        for (var k = 0; k < 14; k++) {
          var a = (k / 14) * Math.PI * 2, rr = 12 + (k % 3) * 5;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = kolory[(k + p) % kolory.length];
          ctx.globalAlpha = 0.8;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      return;
    }

    var czastki = [];
    var raf = 0;
    var dziala = true;
    var nastepnyWybuch = 0;
    var start = performance.now();
    var CZAS_ANIMACJI = 14000; /* po ok. 14 s fajerwerki wygasają */

    function wybuch() {
      var x = wym.w * (0.12 + Math.random() * 0.76);
      var y = wym.h * (0.12 + Math.random() * 0.45);
      var n = 34 + Math.floor(Math.random() * 14);
      var kolor = kolory[Math.floor(Math.random() * kolory.length)];
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
        var v = 1.2 + Math.random() * 2.2;
        czastki.push({
          x: x, y: y,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          zycie: 1, kolor: Math.random() < 0.25 ? kolory[Math.floor(Math.random() * kolory.length)] : kolor
        });
      }
    }

    function klatka(t) {
      if (!dziala) return;
      if (document.hidden) { raf = requestAnimationFrame(klatka); return; }
      wym = { w: cv.clientWidth, h: cv.clientHeight };
      ctx.clearRect(0, 0, cv.width, cv.height);
      var minelo = t - start;
      if (minelo < CZAS_ANIMACJI && t >= nastepnyWybuch) {
        wybuch();
        nastepnyWybuch = t + 650 + Math.random() * 700;
      }
      for (var i = czastki.length - 1; i >= 0; i--) {
        var c = czastki[i];
        c.x += c.vx; c.y += c.vy;
        c.vy += 0.035; c.vx *= 0.985; c.vy *= 0.985;
        c.zycie -= 0.014;
        if (c.zycie <= 0) { czastki.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, c.zycie);
        ctx.fillStyle = c.kolor;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (czastki.length === 0 && minelo >= CZAS_ANIMACJI) { dziala = false; ctx.clearRect(0, 0, cv.width, cv.height); return; }
      raf = requestAnimationFrame(klatka);
    }
    window.addEventListener("resize", rozmiar);
    raf = requestAnimationFrame(klatka);
    fajerwerki = {
      stop: function () {
        dziala = false;
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener("resize", rozmiar);
      }
    };
  }

  /* ---------- główna pętla ---------- */
  function pokaz(st, pierwszy) {
    if (st.nazwa === "ukryj") {
      zatrzymajFajerwerki();
      root.hidden = true;
      root.classList.remove("sylwester-widoczny");
      biezacyStan = "ukryj";
      return;
    }
    root.hidden = false;
    root.classList.add("sylwester-widoczny");

    if (st.nazwa === "po") {
      if (biezacyStan !== "po") {
        root.classList.remove("sylwester-stan-prawie");
        root.classList.add("sylwester-stan-po");
        zbudujPo();
        biezacyStan = "po";
      }
      return;
    }

    if (biezacyStan !== "licznik" && biezacyStan !== "prawie") {
      zatrzymajFajerwerki();
      root.classList.remove("sylwester-stan-po");
      zbudujLicznik();
    }
    biezacyStan = st.nazwa;
    root.classList.toggle("sylwester-stan-prawie", st.nazwa === "prawie");

    ustaw("d", st.d, odmiana(st.d, "dzień", "dni", "dni"), !pierwszy);
    ustaw("h", st.h, odmiana(st.h, "godzina", "godziny", "godzin"), !pierwszy);
    ustaw("m", st.m, odmiana(st.m, "minuta", "minuty", "minut"), !pierwszy);
    ustaw("s", st.s, odmiana(st.s, "sekunda", "sekundy", "sekund"), !pierwszy);

    odswiezInaczej(terazSymulowany());

    var lead = document.getElementById("sylwester-lead");
    if (lead) lead.textContent = st.nazwa === "prawie" ? "Już prawie…" : "Do Sylwestra zostało…";

    var kluczMin = st.d + ":" + st.h + ":" + st.m;
    var og = document.getElementById("sylwester-ogloszenie");
    if (og && kluczMin !== ostMinuta) {
      og.textContent = tekstOgloszenia(st.d, st.h, st.m);
      ostMinuta = kluczMin;
    }
  }

  function krok(pierwszy) {
    if (timer) { clearTimeout(timer); timer = 0; }
    var teraz = terazSymulowany();
    var st = stan(teraz);
    pokaz(st, !!pierwszy);
    if (st.nazwa === "ukryj") return;
    var p = parametr();
    var przesuniecie = teraz - Date.now(); /* dla podglądu test-24h liczymy dalej w czasie rzeczywistym */
    var doNastepnej;
    if (st.nazwa === "po") {
      doNastepnej = Math.max(1000, Math.min(60000, UKRYJ_OD - teraz));
    } else {
      doNastepnej = Math.max(150, 1000 - ((Date.now() + przesuniecie) % 1000) + 20);
      if (p === "test-24h" || p === "24h") doNastepnej = 1000;
    }
    timer = setTimeout(function () { krok(false); }, doNastepnej);
  }

  /* Sekundy z 3 miejscami po kropce dziesiętnej i procent odświeżane na żywo. */
  var zywaPetla = 0;
  function zywo() {
    zywaPetla = 0;
    if (document.hidden) return;
    if (biezacyStan === "licznik" || biezacyStan === "prawie") {
      var t = terazSymulowany();
      if (t < CEL) odswiezInaczej(t);
      zywaPetla = requestAnimationFrame(zywo);
    }
  }
  function startZywo() {
    if (!zywaPetla && !zmniejszonyRuch()) zywaPetla = requestAnimationFrame(zywo);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (timer) { clearTimeout(timer); timer = 0; } }
    else { krok(false); startZywo(); }
  });
  krok(true);
  startZywo();
})();
