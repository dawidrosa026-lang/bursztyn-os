/* Bursztyn OS – wyjaśnienie kalendarza adwentowego (głos Dawida, własna postać).
   Widoczne w sezonie świątecznym (1 grudnia – 6 stycznia, Europe/Warsaw) albo z ?swieta=1 / ?wyjasnienie=1.
   ?wyjasnienie=0 ukrywa blok. Nie automatycznego odtwarzania; przycisk „Odtwórz” i „Wycisz”.
   Usta w rytm głośności nagrania; gesty zsynchronizowane ze skryptem. */
(function () {
  "use strict";

  var KLUCZ_CISZA = "bursztyn-wyjasnienie-wyciszony";
  var AUDIO = "audio/wyjasnienie/glos.mp3";
  var NAPISY = [
    { od: 0.08, do: 2.24, t: "Tak, dobrze słyszeliście." },
    { od: 2.60, do: 5.42, t: "Mikołaj i elfy potrzebują waszej pomocy." },
    { od: 5.78, do: 9.52, t: "Dlatego zaczynamy z kalendarzem adwentowym." },
    { od: 9.92, do: 11.44, t: "Co musicie zrobić?" },
    { od: 11.86, do: 15.92, t: "W każdym okienku jest zadanie i pamiętajcie:" },
    { od: 16.12, do: 20.00, t: "musicie to zrobić, i to uważajcie." },
    { od: 20.38, do: 26.90, t: "Jeżeli nie zrobiliście poprzedniego, to możecie to nadrobić." }
  ];
  /* Gesty wg kwestii: macha / wskazuje (kalendarz) / wzrusza / palec / uspokaja */
  var GESTY = [
    { od: 0.08, do: 2.24, gest: "macha" },
    { od: 5.78, do: 9.52, gest: "wskazuje", okienko: 1 },
    { od: 9.92, do: 11.44, gest: "wzrusza" },
    { od: 11.86, do: 14.55, gest: "wskazuje", okienkaWiele: true },
    { od: 14.55, do: 16.05, gest: "palec" },
    { od: 20.38, do: 26.90, gest: "uspokaja" }
  ];
  var GEST_KLASY = ["gest-macha", "gest-wskazuje", "gest-wzrusza", "gest-palec", "gest-uspokaja", "kalendarz-aktywny", "okienka-wiele", "usta-1", "usta-2", "usta-3", "usta-otwarte"];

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
        timeZone: "Europe/Warsaw",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).formatToParts(new Date());
      var mapa = {};
      for (var i = 0; i < czesci.length; i++) mapa[czesci[i].type] = czesci[i].value;
      var m = parseInt(mapa.month, 10);
      var d = parseInt(mapa.day, 10);
      if (m === 12 && d >= 1) return true;
      if (m === 1 && d <= 6) return true;
    } catch (err) { /* ignoruj */ }
    return false;
  }

  function maBycWidoczny() {
    var p = parametr("wyjasnienie");
    if (p === false) return false;
    if (p === true) return true;
    if (parametr("swieta") === true) return true;
    if (parametr("swieta") === false) return false;
    return wSezonie();
  }

  var root = document.getElementById("wyjasnienie");
  if (!root) return;
  if (!maBycWidoczny()) { root.hidden = true; return; }
  root.hidden = false;

  var postac = root.querySelector(".wyjasnienie-postac");
  var napisyEl = document.getElementById("wyjasnienie-napisy");
  var btnPlay = document.getElementById("wyjasnienie-odtworz");
  var btnCisza = document.getElementById("wyjasnienie-wycisz");
  var postep = root.querySelector(".wyjasnienie-postep i");
  if (!postac || !napisyEl || !btnPlay || !btnCisza) return;

  function zmniejszonyRuch() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return false;
    }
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

  var audio = new Audio(AUDIO);
  audio.preload = "auto";
  audio.setAttribute("playsinline", "");
  var wyciszony = czytajCisze();
  audio.muted = wyciszony;

  var audioKontekst = null;
  var raf = 0;
  var mrugaTimer = 0;
  var ostNapis = null;
  var ostGest = "";
  var ostOkienko = 0;
  var szczyt = 0;
  var ostPoziomUst = -1;

  var L_RAMIE = 30;
  var L_PRZED = 32;
  var stawy = {
    l: {
      ramie: postac.querySelector(".wyjasnienie-reka-l .wyjasnienie-ramie"),
      przed: postac.querySelector(".wyjasnienie-reka-l .wyjasnienie-przedramie"),
      dlon: postac.querySelector(".wyjasnienie-reka-l .wyjasnienie-dlon")
    },
    p: {
      ramie: postac.querySelector(".wyjasnienie-reka-p .wyjasnienie-ramie"),
      przed: postac.querySelector(".wyjasnienie-reka-p .wyjasnienie-przedramie"),
      dlon: postac.querySelector(".wyjasnienie-reka-p .wyjasnienie-dlon")
    }
  };
  var REST = {
    l: { ramie: 20, lokiec: 10, dlon: 0 },
    p: { ramie: -20, lokiec: -10, dlon: 0 }
  };
  var katTeraz = {
    l: { ramie: REST.l.ramie, lokiec: REST.l.lokiec, dlon: REST.l.dlon },
    p: { ramie: REST.p.ramie, lokiec: REST.p.lokiec, dlon: REST.p.dlon }
  };

  function kopiujKat(src) {
    return {
      l: { ramie: src.l.ramie, lokiec: src.l.lokiec, dlon: src.l.dlon },
      p: { ramie: src.p.ramie, lokiec: src.p.lokiec, dlon: src.p.dlon }
    };
  }

  function celPoz(g) {
    var p = kopiujKat(REST);
    var ruch = !zmniejszonyRuch();
    var t = audio.currentTime || 0;
    if (!g) {
      if (!audio.paused && ruch) {
        var s = Math.sin(t * 6.2);
        p.l.ramie += s * 6;
        p.p.ramie -= s * 6;
      }
      return p;
    }
    if (g.gest === "macha") {
      var w = ruch ? Math.sin(t * 14) * 14 : 0;
      p.l = { ramie: 150 + w, lokiec: 20, dlon: -8 };
      return p;
    }
    if (g.gest === "wskazuje") {
      var w = ruch ? Math.sin(t * 8) * 4 : 0;
      p.p = { ramie: -50 + w, lokiec: -18, dlon: -4 };
      return p;
    }
    if (g.gest === "wzrusza") {
      p.l = { ramie: 68, lokiec: 50, dlon: -16 };
      p.p = { ramie: -68, lokiec: -50, dlon: 16 };
      return p;
    }
    if (g.gest === "palec") {
      var w = ruch ? Math.sin(t * 7) * 5 : 0;
      p.l = { ramie: 160 + w, lokiec: 8, dlon: 0 };
      return p;
    }
    if (g.gest === "uspokaja") {
      p.l = { ramie: 42, lokiec: 30, dlon: -10 };
      p.p = { ramie: -34, lokiec: -22, dlon: 8 };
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


  function kontekstAudio() {
    if (audioKontekst) return audioKontekst;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioKontekst = new AC(); } catch (err) { return null; }
    return audioKontekst;
  }

  function podlaczAnalize() {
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
    } catch (err) {
      return null;
    }
  }

  /* Otwarcie ust 0–1 z amplitudy, płynna skala jamki pod nosem (bez skoków). */
  var ustaJamka = postac.querySelector(".wyjasnienie-usta-jamka");
  var ustaUsmiech = postac.querySelector(".wyjasnienie-usta-u");
  var otwarcieTeraz = 0;

  function silaUst() {
    if (!audio._anal || audio.paused || audio.muted || audio.volume === 0) return 0;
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
    szczyt = Math.max(peak, freq * 0.45, szczyt * 0.97);
    var sila = Math.max(peak, freq * 0.5);
    var prog = Math.max(7, szczyt * 0.22);
    if (sila <= prog) return 0;
    var o = (sila - prog) / 26;
    if (o < 0) o = 0;
    if (o > 1) o = 1;
    return o;
  }

  function ustawUsta(cel, natychmiast) {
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
      postac.classList.remove("usta-1", "usta-2", "usta-3", "usta-otwarte");
      if (poz >= 1) postac.classList.add("usta-" + poz, "usta-otwarte");
    }
  }

  function wyczyscGest() {
    var i;
    for (i = 0; i < GEST_KLASY.length; i++) postac.classList.remove(GEST_KLASY[i]);
    var akt = postac.querySelectorAll(".okienko-aktywne");
    for (i = 0; i < akt.length; i++) akt[i].classList.remove("okienko-aktywne");
    ostGest = "";
    ostOkienko = 0;
    ostPoziomUst = -1;
  }

  function gestDlaCzasu(t) {
    var i, g;
    for (i = 0; i < GESTY.length; i++) {
      g = GESTY[i];
      if (t >= g.od && t <= g.do) return g;
    }
    return null;
  }

  function podswietlOkienko(nr) {
    if (nr === ostOkienko) return;
    ostOkienko = nr;
    var akt = postac.querySelectorAll(".okienko-aktywne");
    var i;
    for (i = 0; i < akt.length; i++) akt[i].classList.remove("okienko-aktywne");
    if (!nr) return;
    var el = postac.querySelector('.wyjasnienie-okienko[data-nr="' + nr + '"]');
    if (el) el.classList.add("okienko-aktywne");
  }

  function ustawGest(g) {
    var nazwa = g ? g.gest : "";
    if (nazwa !== ostGest) {
      ostGest = nazwa;
      postac.classList.remove("gest-macha", "gest-wskazuje", "gest-wzrusza", "gest-palec", "gest-uspokaja", "kalendarz-aktywny", "okienka-wiele");
      if (g) {
        postac.classList.add("gest-" + g.gest);
        if (g.okienko || g.okienkaWiele) postac.classList.add("kalendarz-aktywny");
      } else {
        podswietlOkienko(0);
      }
    }
    if (!g) return;
    if (g.okienkaWiele) {
      podswietlOkienko(1 + (Math.floor((audio.currentTime - g.od) * 3) % 24));
    } else if (g.okienko) {
      podswietlOkienko(g.okienko);
    } else {
      podswietlOkienko(0);
    }
  }

  function ustawNapis(t) {
    if (t === ostNapis) return;
    ostNapis = t;
    napisyEl.textContent = t || "";
  }

  function napisDlaCzasu(t) {
    var i, n = NAPISY;
    for (i = 0; i < n.length; i++) {
      if (t >= n[i].od && t <= n[i].do) return n[i].t;
    }
    return ostNapis || "";
  }

  function odswiezCisze() {
    audio.muted = wyciszony;
    btnCisza.textContent = wyciszony ? "Włącz dźwięk" : "Wycisz";
    btnCisza.setAttribute("aria-pressed", wyciszony ? "true" : "false");
    if (wyciszony) ustawUsta(0, false);
  }

  function zakonczRuch() {
    postac.classList.remove("mowi", "mruga");
    ustawUsta(0, true);
    wyczyscGest();
    zastosujStawy(kopiujKat(REST), true);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (mrugaTimer) { clearTimeout(mrugaTimer); mrugaTimer = 0; }
  }

  function klatka() {
    if (audio.paused) { raf = 0; return; }
    if (postep && audio.duration) {
      postep.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + "%";
    }
    ustawNapis(napisDlaCzasu(audio.currentTime));
    ustawGest(gestDlaCzasu(audio.currentTime));
    zastosujStawy(celPoz(gestDlaCzasu(audio.currentTime)), false);
    if (!zmniejszonyRuch()) ustawUsta(silaUst(), false);
    else ustawUsta(0, false);
    raf = requestAnimationFrame(klatka);
  }

  function zaplanujMrugniecie() {
    if (mrugaTimer) clearTimeout(mrugaTimer);
    if (audio.paused || zmniejszonyRuch()) return;
    mrugaTimer = setTimeout(function () {
      mrugaTimer = 0;
      if (audio.paused) return;
      postac.classList.add("mruga");
      setTimeout(function () { postac.classList.remove("mruga"); }, 140);
      zaplanujMrugniecie();
    }, 2200 + Math.random() * 2800);
  }

  function startPlay() {
    podlaczAnalize();
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* autoplay zablokowany – zostaje przycisk */ });
  }
  function play() {
    var ctx = kontekstAudio();
    if (ctx && ctx.state === "suspended" && ctx.resume) {
      try {
        var r = ctx.resume();
        if (r && r.then) { r.then(startPlay).catch(startPlay); return; }
      } catch (err) { /* spadamy na startPlay */ }
    }
    startPlay();
  }

  function pause() {
    audio.pause();
  }

  audio.addEventListener("play", function () {
    btnPlay.textContent = "Zatrzymaj";
    postac.classList.add("mowi");
    if (!raf) raf = requestAnimationFrame(klatka);
    zaplanujMrugniecie();
  });
  audio.addEventListener("pause", function () {
    if (!audio.ended) {
      btnPlay.textContent = "Odtwórz";
    }
    zakonczRuch();
  });
  audio.addEventListener("ended", function () {
    btnPlay.textContent = "Odtwórz";
    if (postep) postep.style.width = "100%";
    ustawNapis(NAPISY[NAPISY.length - 1].t);
    audio.currentTime = 0;
    if (postep) postep.style.width = "0";
    zakonczRuch();
  });
  audio.addEventListener("timeupdate", function () {
    if (postep && audio.duration) {
      postep.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + "%";
    }
    ustawNapis(napisDlaCzasu(audio.currentTime));
    if (!audio.paused) ustawGest(gestDlaCzasu(audio.currentTime));
  });

  btnPlay.addEventListener("click", function () {
    if (audio.paused) play();
    else pause();
  });
  btnCisza.addEventListener("click", function () {
    wyciszony = !wyciszony;
    zapiszCisze(wyciszony);
    odswiezCisze();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && !audio.paused) pause();
  });

  odswiezCisze();
})();
