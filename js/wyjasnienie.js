/* Bursztyn OS – wyjaśnienie kalendarza adwentowego (głos Dawida, własna postać).
   Widoczne w sezonie świątecznym (1 grudnia – 6 stycznia, Europe/Warsaw) albo z ?swieta=1 / ?wyjasnienie=1.
   ?wyjasnienie=0 ukrywa blok. Nie automatycznego odtwarzania; przycisk „Odtwórz” i „Wycisz”. */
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
  var szczyt = 0;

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
      anal.smoothingTimeConstant = 0.55;
      zrodlo.connect(anal);
      anal.connect(ctx.destination);
      audio._anal = anal;
      audio._bufor = new Uint8Array(anal.frequencyBinCount);
      return anal;
    } catch (err) {
      return null;
    }
  }

  function ustaOtwarte() {
    if (!audio._anal || audio.paused || audio.muted || audio.volume === 0) return false;
    audio._anal.getByteFrequencyData(audio._bufor);
    var suma = 0, n = 0, i;
    for (i = 2; i < 28 && i < audio._bufor.length; i++) { suma += audio._bufor[i]; n++; }
    if (!n) return false;
    var sr = suma / n;
    szczyt = Math.max(sr, szczyt * 0.985);
    return sr > Math.max(16, szczyt * 0.8);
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
    if (wyciszony) postac.classList.remove("usta-otwarte");
  }

  function zakonczRuch() {
    postac.classList.remove("mowi", "usta-otwarte", "mruga");
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (mrugaTimer) { clearTimeout(mrugaTimer); mrugaTimer = 0; }
  }

  function klatka() {
    if (audio.paused) { raf = 0; return; }
    if (postep && audio.duration) {
      postep.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + "%";
    }
    ustawNapis(napisDlaCzasu(audio.currentTime));
    if (!zmniejszonyRuch()) {
      postac.classList.toggle("usta-otwarte", ustaOtwarte());
    } else {
      postac.classList.remove("usta-otwarte");
    }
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
