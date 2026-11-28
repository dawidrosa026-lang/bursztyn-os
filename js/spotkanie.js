/* Bursztyn OS – scena „Spotkanie z Mikołajem” na adwent.html.
   Widoczna w sezonie (1 grudnia – 6 stycznia, Europe/Warsaw) albo z ?swieta=1 / ?spotkanie=1.
   ?spotkanie=0 ukrywa blok. Bez automatycznego odtwarzania.
   Głos Dawida: tylko własne nagrania w audio/spotkanie/dawid-1.mp3 i dawid.mp3 (na razie ciche wtyczki). */
(function () {
  "use strict";

  var KLUCZ_CISZA = "bursztyn-spotkanie-wyciszony";
  var AUDIO = {
    elfy: "audio/spotkanie/elfy.mp3",
    mikolaj: "audio/spotkanie/mikolaj.mp3",
    dawid1: "audio/spotkanie/dawid-1.mp3",
    dawid: "audio/spotkanie/dawid.mp3",
    stukanie: "audio/spotkanie/stukanie.mp3"
  };
  var CUE = {
    podejscie: 0,
    wysilek: 0.70,
    stukanie: 0.85,
    dawidEj: 2.40,
    elfyWskakuja: 4.70,
    elfyMowia: 4.80,
    mikolajWchodzi: 10.05,
    mikolajMowi: 10.30,
    odsuniecie: 17.40,
    drzwi: 17.80,
    dawidWejscie: 18.90,
    dawidDzienDobry: 23.20,
    koniec: 26.70
  };
  var NAPISY = [
    { od: 2.40, do: 4.55, mowca: "Dawid", t: "Ej, co jest?" },
    { od: 4.80, do: 7.41, mowca: "Elfy", t: "Mikołaju, ktoś chce tutaj wejść." },
    { od: 7.67, do: 9.74, mowca: "Elfy", t: "Nie pozwól nam go wpuścić." },
    { od: 10.30, do: 14.37, mowca: "Mikołaj", t: "Odblokujcie te drzwi, elfy, bo mamy gościa," },
    { od: 14.71, do: 17.20, mowca: "Mikołaj", t: "bo ktoś chce nam pomóc." },
    { od: 18.90, do: 23.20, mowca: "Dawid", t: "Oj jejku, długo się tak męczyłem z tymi drzwiami…" },
    { od: 23.20, do: 26.16, mowca: "Dawid", t: "O, dzień dobry, Mikołaju!" }
  ];
  var ETAPY = ["podejscie", "wysilek", "zdziwienie", "blokada", "mikolaj", "otwarte", "wejscie", "powitanie", "koniec"];
  var GEST_KLASY = ["gest-macha", "gest-klamka", "gest-pcha", "gest-zmachany", "gest-wzrusza", "usta-1", "usta-2", "usta-3", "usta-otwarte"];

  function parametr(nazwa) {
    try {
      var q = new URLSearchParams(location.search).get(nazwa);
      if (q == null || q === "") return null;
      q = String(q).toLowerCase();
      if (q === "1" || q === "tak" || q === "on" || q === "true") return true;
      if (q === "0" || q === "nie" || q === "off" || q === "false") return false;
    } catch (err) { /* ignoruj */ }
    return null;
  }

  function wSezonie() {
    try {
      var czesci = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date());
      var mapa = {}, i;
      for (i = 0; i < czesci.length; i++) mapa[czesci[i].type] = czesci[i].value;
      var m = parseInt(mapa.month, 10), d = parseInt(mapa.day, 10);
      if (m === 12 && d >= 1) return true;
      if (m === 1 && d <= 6) return true;
    } catch (err) { /* ignoruj */ }
    return false;
  }

  function maBycWidoczny() {
    var p = parametr("spotkanie");
    if (p === false) return false;
    if (p === true) return true;
    if (parametr("swieta") === true) return true;
    if (parametr("swieta") === false) return false;
    return wSezonie();
  }

  var root = document.getElementById("spotkanie");
  if (!root) return;
  if (!maBycWidoczny()) { root.hidden = true; return; }
  root.hidden = false;

  var scena = document.getElementById("spotkanie-scena");
  var tloEl = document.getElementById("spotkanie-tlo");
  var dawidEl = document.getElementById("spotkanie-dawid");
  var napisyEl = document.getElementById("spotkanie-napisy");
  var zaslepka = document.getElementById("spotkanie-zaslepka");
  var btnPlay = document.getElementById("spotkanie-odtworz");
  var btnCisza = document.getElementById("spotkanie-wycisz");
  var postep = root.querySelector(".spotkanie-postep i");
  if (!scena || !tloEl || !dawidEl || !napisyEl || !btnPlay || !btnCisza) return;

  function zmniejszonyRuch() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }
  function czytajCisze() {
    try { return localStorage.getItem(KLUCZ_CISZA) === "1"; } catch (e) { return false; }
  }
  function zapiszCisze(on) {
    try {
      if (on) localStorage.setItem(KLUCZ_CISZA, "1");
      else localStorage.removeItem(KLUCZ_CISZA);
    } catch (e) { /* ignoruj */ }
  }

  var wyciszony = czytajCisze();
  var glosy = {};
  var wtyczkaDawida = true;
  var wtyczkaDawida1 = true;
  var audioKontekst = null;
  var grajace = false;
  var t0 = 0;
  var czasZatrz = 0;
  var raf = 0;
  var ostNapis = "";
  var ostEtap = "";
  var ostGest = "";
  var ostPoziomUst = -1;
  var mrugaTimer = 0;
  var gotowe = false;

  function nowyGlos(src) {
    var a = new Audio(src);
    a.preload = "auto";
    a.setAttribute("playsinline", "");
    a.muted = wyciszony;
    a._grane = false;
    return a;
  }

  function kontekstAudio() {
    if (audioKontekst) return audioKontekst;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioKontekst = new AC(); } catch (err) { return null; }
    return audioKontekst;
  }

  function podlaczAnalize(audio) {
    if (audio._anal) return audio._anal;
    var ctx = kontekstAudio();
    if (!ctx) return null;
    try {
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      if (ctx.state !== "running") return null;
      var zrodlo = ctx.createMediaElementSource(audio);
      var anal = ctx.createAnalyser();
      anal.fftSize = 256;
      anal.smoothingTimeConstant = 0.42;
      zrodlo.connect(anal);
      anal.connect(ctx.destination);
      audio._anal = anal;
      audio._bufor = new Uint8Array(anal.frequencyBinCount);
      audio._td = new Uint8Array(anal.fftSize);
      return anal;
    } catch (err) { return null; }
  }

  function silaUst(audio) {
    if (!audio || !audio._anal || audio.paused || audio.muted || audio.volume === 0) return 0;
    var peak = 0, i, d, sr = 0, n = 0;
    if (audio._td) {
      audio._anal.getByteTimeDomainData(audio._td);
      for (i = 0; i < audio._td.length; i++) {
        d = audio._td[i] - 128;
        if (d < 0) d = -d;
        if (d > peak) peak = d;
      }
    }
    audio._anal.getByteFrequencyData(audio._bufor);
    for (i = 2; i < 28 && i < audio._bufor.length; i++) { sr += audio._bufor[i]; n++; }
    var freq = n ? sr / n : 0;
    var sila = Math.max(peak, freq * 0.5);
    var prog = 7;
    if (sila <= prog) return 0;
    var o = (sila - prog) / 26;
    if (o < 0) o = 0;
    if (o > 1) o = 1;
    return o;
  }

  var L_RAMIE = 30, L_PRZED = 32;
  var stawy = { l: {}, p: {} };
  var REST = { l: { ramie: 20, lokiec: 10, dlon: 0 }, p: { ramie: -20, lokiec: -10, dlon: 0 } };
  var katTeraz = { l: { ramie: 20, lokiec: 10, dlon: 0 }, p: { ramie: -20, lokiec: -10, dlon: 0 } };

  function podlaczStawy() {
    stawy.l.ramie = dawidEl.querySelector(".wyjasnienie-reka-l .wyjasnienie-ramie");
    stawy.l.przed = dawidEl.querySelector(".wyjasnienie-reka-l .wyjasnienie-przedramie");
    stawy.l.dlon = dawidEl.querySelector(".wyjasnienie-reka-l .wyjasnienie-dlon");
    stawy.p.ramie = dawidEl.querySelector(".wyjasnienie-reka-p .wyjasnienie-ramie");
    stawy.p.przed = dawidEl.querySelector(".wyjasnienie-reka-p .wyjasnienie-przedramie");
    stawy.p.dlon = dawidEl.querySelector(".wyjasnienie-reka-p .wyjasnienie-dlon");
  }

  function kopiujKat(src) {
    return { l: { ramie: src.l.ramie, lokiec: src.l.lokiec, dlon: src.l.dlon }, p: { ramie: src.p.ramie, lokiec: src.p.lokiec, dlon: src.p.dlon } };
  }

  function gestDlaCzasu(t) {
    if (t >= CUE.dawidDzienDobry) return "macha";
    if (t >= CUE.dawidWejscie) return "zmachany";
    if (t >= CUE.dawidEj) return "wzrusza";
    if (t >= CUE.wysilek + 0.7) return "pcha";
    if (t >= CUE.wysilek) return "klamka";
    return null;
  }

  function celPoz(g, t) {
    var p = kopiujKat(REST);
    var ruch = !zmniejszonyRuch();
    if (!g) {
      if (grajace && ruch && t < CUE.wysilek) {
        var s = Math.sin(t * 8);
        p.l.ramie += s * 8;
        p.p.ramie -= s * 8;
      }
      return p;
    }
    if (g === "klamka") {
      p.p = { ramie: -78, lokiec: -22, dlon: -8 };
      return p;
    }
    if (g === "pcha") {
      var w = ruch ? Math.sin(t * 16) * 8 : 0;
      p.p = { ramie: -58 + w, lokiec: -28, dlon: 0 };
      p.l = { ramie: 48 + w * 0.6, lokiec: 26, dlon: 0 };
      return p;
    }
    if (g === "wzrusza") {
      p.l = { ramie: 68, lokiec: 50, dlon: -16 };
      p.p = { ramie: -68, lokiec: -50, dlon: 16 };
      return p;
    }
    if (g === "zmachany") {
      p.l = { ramie: 32, lokiec: 42, dlon: 8 };
      p.p = { ramie: -26, lokiec: -38, dlon: -8 };
      return p;
    }
    if (g === "macha") {
      var w2 = ruch ? Math.sin(t * 14) * 14 : 0;
      p.l = { ramie: 150 + w2, lokiec: 20, dlon: -8 };
      return p;
    }
    return p;
  }

  function zastosujStawy(cel, natychmiast) {
    if (!stawy.l.ramie || !stawy.p.ramie) return;
    var k = (natychmiast || zmniejszonyRuch()) ? 1 : 0.32;
    var strony = ["l", "p"], i, s, c, t;
    for (i = 0; i < 2; i++) {
      s = strony[i];
      c = katTeraz[s];
      t = cel[s];
      c.ramie += (t.ramie - c.ramie) * k;
      c.lokiec += (t.lokiec - c.lokiec) * k;
      c.dlon += (t.dlon - c.dlon) * k;
      stawy[s].ramie.setAttribute("transform", "rotate(" + c.ramie.toFixed(2) + ")");
      stawy[s].przed.setAttribute("transform", "translate(0 " + L_RAMIE + ") rotate(" + c.lokiec.toFixed(2) + ")");
      stawy[s].dlon.setAttribute("transform", "translate(0 " + L_PRZED + ") rotate(" + c.dlon.toFixed(2) + ")");
    }
  }

  var ustaJamka = null, ustaUsmiech = null, otwarcieTeraz = 0;

  function ustawUstaDawida(cel, natychmiast) {
    if (typeof cel !== "number" || cel < 0) cel = 0;
    if (cel > 1) cel = 1;
    var k = natychmiast ? 1 : 0.42;
    otwarcieTeraz += (cel - otwarcieTeraz) * k;
    if (otwarcieTeraz < 0.003) otwarcieTeraz = 0;
    if (ustaJamka) {
      var sy = otwarcieTeraz < 0.001 ? 0.001 : otwarcieTeraz;
      ustaJamka.setAttribute("transform", "scale(1 " + sy.toFixed(3) + ")");
    }
    if (ustaUsmiech) {
      var op = 1 - Math.min(1, otwarcieTeraz / 0.28);
      ustaUsmiech.setAttribute("opacity", op.toFixed(2));
    }
    var poz = 0;
    if (otwarcieTeraz >= 0.72) poz = 3;
    else if (otwarcieTeraz >= 0.42) poz = 2;
    else if (otwarcieTeraz >= 0.16) poz = 1;
    if (poz !== ostPoziomUst) {
      ostPoziomUst = poz;
      dawidEl.classList.remove("usta-1", "usta-2", "usta-3", "usta-otwarte");
      if (poz >= 1) dawidEl.classList.add("usta-" + poz, "usta-otwarte");
    }
  }

  function ustawUstaKlasy(el, sila) {
    if (!el) return;
    if (sila > 0.18) el.classList.add("usta-otwarte");
    else el.classList.remove("usta-otwarte");
  }

  function ustawGest(g) {
    if (g === ostGest) return;
    var i;
    for (i = 0; i < GEST_KLASY.length; i++) dawidEl.classList.remove(GEST_KLASY[i]);
    if (g) dawidEl.classList.add("gest-" + g);
    ostGest = g || "";
  }

  function etapDla(t) {
    if (t >= CUE.koniec) return "koniec";
    if (t >= CUE.dawidDzienDobry) return "powitanie";
    if (t >= CUE.dawidWejscie) return "wejscie";
    if (t >= CUE.drzwi) return "otwarte";
    if (t >= CUE.mikolajWchodzi) return "mikolaj";
    if (t >= CUE.elfyWskakuja) return "blokada";
    if (t >= CUE.dawidEj) return "zdziwienie";
    if (t >= CUE.wysilek) return "wysilek";
    if (t >= 0) return "podejscie";
    return "start";
  }


  function ustawEtap(nazwa) {
    if (nazwa === ostEtap) return;
    var i, cls = "etap-start";
    for (i = 0; i < ETAPY.length; i++) {
      scena.classList.remove("jest-" + ETAPY[i]);
      if (ETAPY[i] === nazwa) cls = "jest-" + nazwa;
    }
    if (nazwa && nazwa !== "start") scena.classList.add(cls);
    ostEtap = nazwa;
  }

  function napisDla(t) {
    var i, n;
    for (i = 0; i < NAPISY.length; i++) {
      n = NAPISY[i];
      if (t >= n.od && t <= n.do) return n;
    }
    return null;
  }

  function ustawNapis(n) {
    var klucz = n ? n.mowca + "|" + n.t : "";
    if (klucz === ostNapis) return;
    ostNapis = klucz;
    if (!n) { napisyEl.textContent = ""; return; }
    napisyEl.innerHTML = '<span class="mowca">' + n.mowca + "</span>" + n.t;
  }

  function koniecCzasu() {
    var d = (glosy.dawid && isFinite(glosy.dawid.duration) && glosy.dawid.duration > 1) ? glosy.dawid.duration : 7.26;
    return Math.max(CUE.koniec, CUE.dawidWejscie + d + 0.55);
  }

  function czasSceny() {
    if (glosy.elfy && !glosy.elfy.paused && !glosy.elfy.ended) return CUE.elfyMowia + glosy.elfy.currentTime;
    if (glosy.mikolaj && !glosy.mikolaj.paused && !glosy.mikolaj.ended) return CUE.mikolajMowi + glosy.mikolaj.currentTime;
    if (glosy.dawid1 && !glosy.dawid1.paused && !glosy.dawid1.ended) return CUE.dawidEj + glosy.dawid1.currentTime;
    if (glosy.dawid && !glosy.dawid.paused && !glosy.dawid.ended) return CUE.dawidWejscie + glosy.dawid.currentTime;
    if (glosy.stukanie && !glosy.stukanie.paused && !glosy.stukanie.ended) return CUE.stukanie + glosy.stukanie.currentTime;
    if (grajace) return performance.now() / 1000 - t0;
    return czasZatrz;
  }

  function ustawCiszePrzycisk() {
    btnCisza.textContent = wyciszony ? "Włącz dźwięk" : "Wycisz";
    btnCisza.setAttribute("aria-pressed", wyciszony ? "true" : "false");
  }

  function zastosujCisze() {
    var k;
    for (k in glosy) if (glosy[k]) glosy[k].muted = wyciszony;
    ustawCiszePrzycisk();
  }

  function odpal(nazwa, cue) {
    var a = glosy[nazwa];
    if (!a || a._grane) return;
    a._grane = true;
    try { a.currentTime = 0; } catch (e) { /* ignoruj */ }
    podlaczAnalize(a);
    var p = a.play();
    if (p && p.catch) p.catch(function () { /* autoplay zablokowany */ });
  }

  function pauzujWszystko() {
    var k;
    for (k in glosy) {
      if (glosy[k]) try { glosy[k].pause(); } catch (e) { /* ignoruj */ }
    }
  }

  function klatka() {
    var t = czasSceny();
    var koniec = koniecCzasu();
    if (t < 0) t = 0;
    if (grajace) {
      if (t >= CUE.stukanie) odpal("stukanie", CUE.stukanie);
      if (t >= CUE.dawidEj) odpal("dawid1", CUE.dawidEj);
      if (t >= CUE.elfyMowia) odpal("elfy", CUE.elfyMowia);
      if (t >= CUE.mikolajMowi) odpal("mikolaj", CUE.mikolajMowi);
      if (t >= CUE.dawidWejscie) odpal("dawid", CUE.dawidWejscie);
    }
    ustawEtap(etapDla(t));
    ustawNapis(napisDla(t));
    var g = gestDlaCzasu(t);
    ustawGest(g);
    zastosujStawy(celPoz(g, t), !grajace);

    var miki = tloEl.querySelectorAll(".spotkanie-mikolaj");
    var sm = (t >= CUE.mikolajMowi && t < CUE.odsuniecie) ? silaUst(glosy.mikolaj) : 0;
    if (!grajace && t >= CUE.mikolajMowi && t < CUE.odsuniecie && sm < 0.2) sm = 0.7;
    var mi;
    for (mi = 0; mi < miki.length; mi++) {
      if (t >= CUE.mikolajMowi && t < CUE.odsuniecie) miki[mi].classList.add("macha");
      else miki[mi].classList.remove("macha");
      ustawUstaKlasy(miki[mi], sm);
    }
    var elfy = tloEl.querySelectorAll(".spotkanie-elf");
    var se = (t >= CUE.elfyMowia && t < CUE.mikolajWchodzi) ? silaUst(glosy.elfy) : 0;
    if (!grajace && t >= CUE.elfyMowia && t < CUE.mikolajWchodzi && se < 0.2) se = 0.7;
    var i;
    for (i = 0; i < elfy.length; i++) ustawUstaKlasy(elfy[i], se);

    var sd = 0;
    var wEj = (t >= CUE.dawidEj && t < CUE.elfyMowia);
    var wWej = (t >= CUE.dawidWejscie && t < koniec);
    if (wEj && !wtyczkaDawida1) sd = silaUst(glosy.dawid1);
    else if (wWej && !wtyczkaDawida) sd = silaUst(glosy.dawid);
    if (!grajace && zmniejszonyRuch() === false) {
      if (wEj && wtyczkaDawida1 && sd < 0.2) sd = 0.55;
      if (wWej && wtyczkaDawida && sd < 0.2) sd = 0.55;
    }
    ustawUstaDawida(zmniejszonyRuch() ? 0 : sd, false);

    var slot1 = wtyczkaDawida1 && wEj;
    var slot2 = wtyczkaDawida && t >= CUE.dawidWejscie && t < koniec - 0.4;
    if (zaslepka) zaslepka.hidden = !(slot1 || slot2);

    if (postep) postep.style.width = Math.min(100, (t / koniec) * 100) + "%";

    if (grajace && t >= koniec) {
      zakoncz();
      return;
    }
    if (grajace) raf = requestAnimationFrame(klatka);
    else raf = 0;
  }

  function zaplanujMrugniecie() {
    if (mrugaTimer) clearTimeout(mrugaTimer);
    if (!grajace || zmniejszonyRuch()) return;
    mrugaTimer = setTimeout(function () {
      mrugaTimer = 0;
      if (!grajace) return;
      dawidEl.classList.add("mruga");
      var miki = tloEl.querySelectorAll(".spotkanie-mikolaj");
      var mi;
      for (mi = 0; mi < miki.length; mi++) miki[mi].classList.add("mruga");
      setTimeout(function () {
        dawidEl.classList.remove("mruga");
        var n = tloEl.querySelectorAll(".spotkanie-mikolaj");
        var j;
        for (j = 0; j < n.length; j++) n[j].classList.remove("mruga");
      }, 140);
      zaplanujMrugniecie();
    }, 2200 + Math.random() * 2800);
  }

  function startPlay() {
    var ctx = kontekstAudio();
    if (ctx && ctx.state === "suspended" && ctx.resume) {
      try {
        var r = ctx.resume();
        if (r && r.then) { r.then(grajOdTeraz).catch(grajOdTeraz); return; }
      } catch (err) { /* spadamy */ }
    }
    grajOdTeraz();
  }

  function grajOdTeraz() {
    var t = czasZatrz;
    if (t >= koniecCzasu() - 0.05) t = 0;
    if (t <= 0.05) resetujSciezki();
    t0 = performance.now() / 1000 - t;
    grajace = true;
    btnPlay.textContent = "Zatrzymaj";
    klatka();
    zaplanujMrugniecie();
  }

  function resetujSciezki() {
    var k;
    for (k in glosy) {
      if (!glosy[k]) continue;
      glosy[k]._grane = false;
      try { glosy[k].pause(); glosy[k].currentTime = 0; } catch (e) { /* ignoruj */ }
    }
  }

  function pause() {
    czasZatrz = czasSceny();
    grajace = false;
    pauzujWszystko();
    btnPlay.textContent = "Odtwórz";
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (mrugaTimer) { clearTimeout(mrugaTimer); mrugaTimer = 0; }
  }

  function zakoncz() {
    czasZatrz = koniecCzasu();
    grajace = false;
    pauzujWszystko();
    btnPlay.textContent = "Odtwórz";
    ustawEtap("koniec");
    ustawNapis(null);
    if (zaslepka) zaslepka.hidden = true;
    if (postep) postep.style.width = "100%";
    ustawGest("macha");
    zastosujStawy(celPoz("macha", CUE.dawidDzienDobry), true);
    ustawUstaDawida(0, true);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (mrugaTimer) { clearTimeout(mrugaTimer); mrugaTimer = 0; }
  }

  function wyczyscStan() {
    czasZatrz = 0;
    resetujSciezki();
    ustawEtap("start");
    ustawNapis(null);
    if (zaslepka) zaslepka.hidden = true;
    if (postep) postep.style.width = "0%";
    ustawGest(null);
    zastosujStawy(celPoz(null, 0), true);
    ustawUstaDawida(0, true);
    var miki = tloEl.querySelectorAll(".spotkanie-mikolaj");
    var mi;
    for (mi = 0; mi < miki.length; mi++) miki[mi].classList.remove("macha", "usta-otwarte", "mruga");
    var elfy = tloEl.querySelectorAll(".spotkanie-elf");
    var i;
    for (i = 0; i < elfy.length; i++) elfy[i].classList.remove("usta-otwarte");
  }

  btnPlay.addEventListener("click", function () {
    if (!gotowe) return;
    if (grajace) pause();
    else startPlay();
  });
  btnCisza.addEventListener("click", function () {
    wyciszony = !wyciszony;
    zapiszCisze(wyciszony);
    zastosujCisze();
  });
  ustawCiszePrzycisk();

  function wczytajSvg(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(url);
      return r.text();
    });
  }

  function przygotujDawida(svgTekst) {
    dawidEl.innerHTML = svgTekst;
    var kal = dawidEl.querySelector(".wyjasnienie-kalendarz");
    if (kal) kal.setAttribute("display", "none");
    var svg = dawidEl.querySelector("svg");
    if (svg) {
      svg.setAttribute("viewBox", "0 0 200 295");
      svg.classList.add("spotkanie-dawid-svg");
    }
    dawidEl.setAttribute("aria-hidden", "true");
    podlaczStawy();
    ustaJamka = dawidEl.querySelector(".wyjasnienie-usta-jamka");
    ustaUsmiech = dawidEl.querySelector(".wyjasnienie-usta-u");
    zastosujStawy(celPoz(null, 0), true);
  }

  function szczytBufora(buf) {
    var ctx = kontekstAudio();
    if (!ctx) return Promise.resolve(0);
    return ctx.decodeAudioData(buf.slice(0)).then(function (decoded) {
      var ch = decoded.getChannelData(0);
      var peak = 0, i, a;
      var krok = Math.max(1, Math.floor(ch.length / 8000));
      for (i = 0; i < ch.length; i += krok) {
        a = ch[i];
        if (a < 0) a = -a;
        if (a > peak) peak = a;
      }
      return peak;
    });
  }

  function sprawdzJednaWtyczke(src) {
    return fetch(src, { cache: "no-cache" }).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      return szczytBufora(buf).then(function (peak) { return peak < 0.02; });
    }).catch(function () { return true; });
  }

  function sprawdzWtyczkeDawida() {
    return Promise.all([
      sprawdzJednaWtyczke(AUDIO.dawid),
      sprawdzJednaWtyczke(AUDIO.dawid1)
    ]).then(function (wyniki) {
      wtyczkaDawida = wyniki[0];
      wtyczkaDawida1 = wyniki[1];
    }).catch(function () {
      wtyczkaDawida = true;
      wtyczkaDawida1 = true;
    });
  }

  Promise.all([
    wczytajSvg("img/spotkanie/scena.svg"),
    wczytajSvg("img/wyjasnienie/dawid.svg")
  ]).then(function (pliki) {
    tloEl.innerHTML = pliki[0];
    przygotujDawida(pliki[1]);
    glosy.elfy = nowyGlos(AUDIO.elfy);
    glosy.mikolaj = nowyGlos(AUDIO.mikolaj);
    glosy.dawid1 = nowyGlos(AUDIO.dawid1);
    glosy.dawid = nowyGlos(AUDIO.dawid);
    glosy.stukanie = nowyGlos(AUDIO.stukanie);
    return sprawdzWtyczkeDawida();
  }).then(function () {
    gotowe = true;
    scena.classList.add("gotowe");
    wyczyscStan();
  }).catch(function (err) {
    napisyEl.textContent = "Nie udało się wczytać sceny.";
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && grajace) pause();
  });

  window.bursztynSpotkanie = {
    pokazKlatke: function (t) {
      if (grajace) pause();
      if (typeof t !== "number") t = 0;
      if (t < 0) t = 0;
      czasZatrz = t;
      klatka();
    },
    czas: function () { return czasSceny(); },
    wtyczkaDawida: function () { return wtyczkaDawida; },
    wtyczkaDawida1: function () { return wtyczkaDawida1; },
    gotowe: function () { return gotowe; }
  };
})();
