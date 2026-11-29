/* Bursztyn OS – szkic sceny „Pościg w magazynie” na adwent.html.
   Widoczna od 2 grudnia do 6 stycznia (Europe/Warsaw), po scenie spotkania.
   ?poscig=1 pokazuje zawsze, ?poscig=0 ukrywa. Podgląd daty: ?data=2026-12-02
   albo istniejące ?podglad=2026-12-02. Bez automatycznego odtwarzania.
   Głos Dawida: własne nagranie w audio/poscig/dawid.mp3 (nie TTS). */
(function () {
  "use strict";

  var KLUCZ_CISZA = "bursztyn-poscig-wyciszony";
  var AUDIO = {
    elfy: "audio/poscig/elfy.mp3",
    dawid: "audio/poscig/dawid.mp3",
    mikolaj: "audio/poscig/mikolaj.mp3"
  };
  var CUE = {
    wejscie: 0.40,
    chaos: 2.20,
    poscig: 3.80,
    elfyMowia: 4.40,
    dawidMowi: 9.40,
    strofowanie: 14.10,
    odsuniecie: 19.50,
    zalamanie: 21.10,
    koniec: 24.00
  };
  var NAPISY = [
    { od: 4.40, do: 5.55, mowca: "Elfy", t: "Wracaj tu!" },
    { od: 5.77, do: 8.95, mowca: "Elfy", t: "Nie uciekniesz od nas, i tak cię dorwiemy!" },
    { od: 9.44, do: 10.48, mowca: "Dawid", t: "Nie, nie!" },
    { od: 10.92, do: 11.90, mowca: "Dawid", t: "Zostawcie mnie!" },
    { od: 12.16, do: 13.74, mowca: "Dawid", t: "Czego ode mnie chcecie?" },
    { od: 14.10, do: 16.84, mowca: "Mikołaj", t: "Elfy, natychmiast zostawcie go!" },
    { od: 17.12, do: 19.13, mowca: "Mikołaj", t: "Nic on wam nie zrobił!" }
  ];
  var ETAPY = ["wejscie", "chaos", "poscig", "dawid", "strofowanie", "odsuniecie", "zalamanie", "koniec"];
  var GEST_KLASY = ["gest-wzrusza", "gest-biegnie", "gest-zalamany", "gest-zmeczony", "usta-1", "usta-2", "usta-3", "usta-otwarte"];
  var MINA_KLASY = ["poscig-mina-zdziw", "poscig-mina-iryt", "poscig-mina-zmeczen"];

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

  function parametrTekst(nazwa) {
    try {
      var q = new URLSearchParams(location.search).get(nazwa);
      if (q == null) return null;
      q = String(q).trim();
      return q === "" ? null : q;
    } catch (err) { return null; }
  }

  function dataWarszawa() {
    var iso = parametrTekst("data");
    if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    iso = parametrTekst("podglad");
    if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Warsaw",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(new Date());
    } catch (err) { /* spadamy */ }
    return "";
  }

  function wSezoniePoscigu() {
    var iso = dataWarszawa();
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return false;
    var miesiac = parseInt(m[2], 10), dzien = parseInt(m[3], 10);
    if (miesiac === 12 && dzien >= 2) return true;
    if (miesiac === 1 && dzien <= 6) return true;
    return false;
  }

  function maBycWidoczny() {
    var p = parametr("poscig");
    if (p === false) return false;
    if (p === true) return true;
    return wSezoniePoscigu();
  }

  var root = document.getElementById("poscig");
  if (!root) return;
  if (!maBycWidoczny()) { root.hidden = true; return; }
  root.hidden = false;

  var scena = document.getElementById("poscig-scena");
  var tloEl = document.getElementById("poscig-tlo");
  var dawidEl = document.getElementById("poscig-dawid");
  var napisyEl = document.getElementById("poscig-napisy");
  var btnPlay = document.getElementById("poscig-odtworz");
  var btnCisza = document.getElementById("poscig-wycisz");
  var postep = root.querySelector(".poscig-postep i");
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
  var wtyczkaDawida = false;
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
    if (t >= CUE.zalamanie) return "zmeczony";
    if (t >= CUE.strofowanie) return "wzrusza";
    if (t >= CUE.poscig) return "biegnie";
    if (t >= CUE.chaos) return "wzrusza";
    return null;
  }

  function celPoz(g, t) {
    var p = kopiujKat(REST);
    var ruch = !zmniejszonyRuch();
    if (!g) {
      if (grajace && ruch && t >= CUE.wejscie && t < CUE.chaos) {
        var s = Math.sin(t * 8);
        p.l.ramie += s * 8;
        p.p.ramie -= s * 8;
      }
      return p;
    }
    if (g === "wzrusza") {
      p.l = { ramie: 68, lokiec: 50, dlon: -16 };
      p.p = { ramie: -68, lokiec: -50, dlon: 16 };
      return p;
    }
    if (g === "biegnie") {
      var w = ruch ? Math.sin(t * 16) * 22 : 0;
      p.l = { ramie: 55 + w, lokiec: 35, dlon: 5 };
      p.p = { ramie: -55 - w, lokiec: -35, dlon: -5 };
      return p;
    }
    if (g === "zalamany" || g === "zmeczony") {
      p.l = { ramie: 32, lokiec: 28, dlon: 6 };
      p.p = { ramie: -24, lokiec: -22, dlon: -4 };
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

  function minaDlaCzasu(t) {
    if (t >= CUE.zalamanie) return "zmeczen";
    if (t >= CUE.dawidMowi) return "iryt";
    if (t >= CUE.chaos) return "zdziw";
    return "";
  }

  var ostMina = "";
  function ustawMine(nazwa) {
    if (nazwa === ostMina) return;
    var i;
    for (i = 0; i < MINA_KLASY.length; i++) dawidEl.classList.remove(MINA_KLASY[i]);
    if (nazwa) dawidEl.classList.add("poscig-mina-" + nazwa);
    ostMina = nazwa || "";
  }

  function etapDla(t) {
    if (t >= CUE.koniec) return "koniec";
    if (t >= CUE.zalamanie) return "zalamanie";
    if (t >= CUE.odsuniecie) return "odsuniecie";
    if (t >= CUE.strofowanie) return "strofowanie";
    if (t >= CUE.dawidMowi) return "dawid";
    if (t >= CUE.poscig) return "poscig";
    if (t >= CUE.chaos) return "chaos";
    if (t >= CUE.wejscie) return "wejscie";
    return "start";
  }

  function ustawEtap(nazwa, t) {
    if (t >= CUE.poscig) scena.classList.add("sa-bieg");
    else scena.classList.remove("sa-bieg");
    if (!grajace && t >= CUE.poscig + 0.95) scena.classList.add("sa-bieg-stop");
    else scena.classList.remove("sa-bieg-stop");
    if (nazwa === ostEtap) return;
    var i;
    for (i = 0; i < ETAPY.length; i++) scena.classList.remove("jest-" + ETAPY[i]);
    if (nazwa && nazwa !== "start") scena.classList.add("jest-" + nazwa);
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
    var d = (glosy.mikolaj && isFinite(glosy.mikolaj.duration) && glosy.mikolaj.duration > 1) ? glosy.mikolaj.duration : 5.094;
    return Math.max(CUE.koniec, CUE.strofowanie + d + 4.8);
  }

  function czasSceny() {
    if (glosy.elfy && !glosy.elfy.paused && !glosy.elfy.ended) return CUE.elfyMowia + glosy.elfy.currentTime;
    if (glosy.dawid && !glosy.dawid.paused && !glosy.dawid.ended) return CUE.dawidMowi + glosy.dawid.currentTime;
    if (glosy.mikolaj && !glosy.mikolaj.paused && !glosy.mikolaj.ended) return CUE.strofowanie + glosy.mikolaj.currentTime;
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

  function odpal(nazwa) {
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
      if (t >= CUE.elfyMowia) odpal("elfy");
      if (t >= CUE.dawidMowi) odpal("dawid");
      if (t >= CUE.strofowanie) odpal("mikolaj");
    }
    ustawEtap(etapDla(t), t);
    ustawNapis(napisDla(t));
    var g = gestDlaCzasu(t);
    ustawGest(g);
    ustawMine(minaDlaCzasu(t));
    zastosujStawy(celPoz(g, t), !grajace);

    var miki = tloEl.querySelectorAll(".poscig-mikolaj");
    var sm = (t >= CUE.strofowanie && t < CUE.odsuniecie) ? silaUst(glosy.mikolaj) : 0;
    if (!grajace && t >= CUE.strofowanie && t < CUE.odsuniecie && sm < 0.2) sm = 0.75;
    var mi;
    for (mi = 0; mi < miki.length; mi++) {
      if (t >= CUE.dawidMowi) miki[mi].classList.add("zly");
      else miki[mi].classList.remove("zly");
      if (t >= CUE.strofowanie && t < CUE.odsuniecie) miki[mi].classList.add("wskazuje");
      else miki[mi].classList.remove("wskazuje");
      ustawUstaKlasy(miki[mi], sm);
    }

    var elfy = tloEl.querySelectorAll(".poscig-elf");
    var se = (t >= CUE.elfyMowia && t < CUE.dawidMowi) ? silaUst(glosy.elfy) : 0;
    if (!grajace && t >= CUE.elfyMowia && t < CUE.dawidMowi && se < 0.2) se = 0.7;
    var i;
    for (i = 0; i < elfy.length; i++) ustawUstaKlasy(elfy[i], se);

    var sd = 0;
    var wDaw = (t >= CUE.dawidMowi && t < CUE.strofowanie);
    if (wDaw && !wtyczkaDawida) sd = silaUst(glosy.dawid);
    if (!grajace && !zmniejszonyRuch() && sd < 0.2 && wDaw) sd = 0.55;
    ustawUstaDawida(zmniejszonyRuch() ? 0 : sd, false);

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
      var miki = tloEl.querySelectorAll(".poscig-mikolaj");
      var mi;
      for (mi = 0; mi < miki.length; mi++) miki[mi].classList.add("mruga");
      setTimeout(function () {
        dawidEl.classList.remove("mruga");
        var n = tloEl.querySelectorAll(".poscig-mikolaj");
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
    ustawEtap("koniec", czasZatrz);
    ustawNapis(null);
    if (postep) postep.style.width = "100%";
    ustawGest("zmeczony");
    ustawMine("zmeczen");
    zastosujStawy(celPoz("zmeczony", CUE.zalamanie), true);
    ustawUstaDawida(0, true);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (mrugaTimer) { clearTimeout(mrugaTimer); mrugaTimer = 0; }
  }

  function wyczyscStan() {
    czasZatrz = 0;
    resetujSciezki();
    ustawEtap("start", 0);
    ustawNapis(null);
    if (postep) postep.style.width = "0%";
    ustawGest(null);
    ustawMine("");
    zastosujStawy(celPoz(null, 0), true);
    ustawUstaDawida(0, true);
    var miki = tloEl.querySelectorAll(".poscig-mikolaj");
    var mi;
    for (mi = 0; mi < miki.length; mi++) miki[mi].classList.remove("zly", "wskazuje", "usta-otwarte", "mruga");
    var elfy = tloEl.querySelectorAll(".poscig-elf");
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


  function svgEl(name, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name), k;
    for (k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function przygotujMineDawida() {
    var glowa = dawidEl.querySelector(".wyjasnienie-glowa");
    if (!glowa) return;
    var kids = glowa.children, brwi = [], i, p;
    for (i = 0; i < kids.length; i++) {
      p = kids[i];
      if (p.tagName && p.tagName.toLowerCase() === "path" && (p.getAttribute("stroke") || "") === "#5a2a18") brwi.push(p);
    }
    if (brwi.length >= 2) {
      var wrap = svgEl("g", { "class": "poscig-brwi-spokoj" });
      brwi[0].parentNode.insertBefore(wrap, brwi[0]);
      wrap.appendChild(brwi[0]);
      wrap.appendChild(brwi[1]);
    }
    function para(cls, d1, d2) {
      var g = svgEl("g", { "class": cls });
      g.appendChild(svgEl("path", { d: d1, fill: "none", stroke: "#5a2a18", "stroke-width": "2.3", "stroke-linecap": "round" }));
      g.appendChild(svgEl("path", { d: d2, fill: "none", stroke: "#5a2a18", "stroke-width": "2.3", "stroke-linecap": "round" }));
      glowa.appendChild(g);
    }
    para("poscig-brwi-zdziw", "M78 75c8-8 16-8 22 0", "M100 75c8-8 16-8 22 0");
    para("poscig-brwi-iryt", "M78 78c7 0 14 5 20 9", "M102 87c6-4 14-8 20-9");
    para("poscig-brwi-zmeczen", "M80 84c8-1 16-1 22 0", "M102 84c8-1 16-1 22 0");
    glowa.appendChild(svgEl("ellipse", { "class": "poscig-powieka-zmeczen", cx: "90", cy: "86.5", rx: "6.5", ry: "4.2", fill: "#f7d3b0" }));
    glowa.appendChild(svgEl("ellipse", { "class": "poscig-powieka-zmeczen", cx: "110", cy: "86.5", rx: "6.5", ry: "4.2", fill: "#f7d3b0" }));
    var ustaG = dawidEl.querySelector(".wyjasnienie-usta g");
    if (ustaG) {
      ustaG.appendChild(svgEl("ellipse", { "class": "poscig-usta-zdziw", cx: "0", cy: "3.2", rx: "5.2", ry: "4.6", fill: "#8a2a32", stroke: "#a14a3a", "stroke-width": "1.2" }));
      ustaG.appendChild(svgEl("path", { "class": "poscig-usta-iryt", d: "M-11 1 C-4 4, 4 3, 11 0", fill: "none", stroke: "#a14a3a", "stroke-width": "2.4", "stroke-linecap": "round" }));
      ustaG.appendChild(svgEl("path", { "class": "poscig-usta-zmeczen", d: "M-11 2 C-4 4, 4 4, 11 2", fill: "none", stroke: "#a14a3a", "stroke-width": "2.3", "stroke-linecap": "round" }));
    }
  }

  function przygotujDawida(svgTekst) {
    dawidEl.innerHTML = svgTekst;
    var kal = dawidEl.querySelector(".wyjasnienie-kalendarz");
    if (kal) kal.setAttribute("display", "none");
    var svg = dawidEl.querySelector("svg");
    if (svg) {
      svg.setAttribute("viewBox", "0 0 200 295");
      svg.classList.add("poscig-dawid-svg");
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

  Promise.all([
    wczytajSvg("img/poscig/scena.svg"),
    wczytajSvg("img/wyjasnienie/dawid.svg")
  ]).then(function (pliki) {
    tloEl.innerHTML = pliki[0];
    przygotujDawida(pliki[1]);
    glosy.elfy = nowyGlos(AUDIO.elfy);
    glosy.dawid = nowyGlos(AUDIO.dawid);
    glosy.mikolaj = nowyGlos(AUDIO.mikolaj);
    return sprawdzJednaWtyczke(AUDIO.dawid).then(function (pusta) { wtyczkaDawida = pusta; });
  }).then(function () {
    gotowe = true;
    scena.classList.add("gotowe");
    wyczyscStan();
  }).catch(function () {
    napisyEl.textContent = "Nie udało się wczytać sceny.";
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && grajace) pause();
  });

  window.bursztynPoscig = {
    pokazKlatke: function (t) {
      if (grajace) pause();
      if (typeof t !== "number") t = 0;
      if (t < 0) t = 0;
      czasZatrz = t;
      klatka();
    },
    czas: function () { return czasSceny(); },
    wtyczkaDawida: function () { return wtyczkaDawida; },
    gotowe: function () { return gotowe; }
  };
})();
