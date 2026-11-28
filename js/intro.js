/* Bursztyn OS – filmik wprowadzający „Mikołaj prosi o pomoc” (sezon świąteczny, Europe/Warsaw).
   Pokazuje się raz, przy pierwszej wizycie w sezonie (html.swieta: 1 grudnia – 6 stycznia).
   Podgląd: ?swieta=1 (sezon) albo ?intro=1 (wymusza filmik mimo zapisu „widziałem”); ?intro=0 wyłącza.
   Rysunek Mikołaja, ruch ust (analiza dźwięku) i machanie ręką – jak w kalendarzu adwentowym (adwent.js). */
(function () {
  "use strict";

  var KLUCZ = "bursztyn-intro-2026";
  var CEL = "adwent.html";
  var STRONY = /(^|\/)(index\.html|aktualnosci\.html|o-projekcie\.html|pobierz\.html)?$/;

  /* Kwestie Mikołaja i elfa: [tekst, początek ms, koniec ms] w pliku dźwiękowym (patrz narzedzia/generuj-intro-glosy.py). */
  var MIKOLAJ = { plik: "audio/intro/mikolaj.mp3", zdania: [["Potrzebujemy pomocy.", 0, 2064], ["Coś się dzieje nie tak.", 2444, 4683], ["Ktoś musi nam pomóc.", 5063, 7157], ["Proszę, pomóżcie nam.", 7537, 9999]] };
  var ELF = { plik: "audio/intro/elf.mp3", zdania: [["Mikołaju, chyba nie wiemy, co tutaj się dzieje,", 0, 3629], ["trzeba wezwać o wsparcie i to natychmiast.", 3849, 6600]] };
  /* „Ty” – głos Dawida Rosy (własne nagranie autora), nie Piper. Ujęcie z pierwszej osoby, czerwone światło alarmu. Czasy w ms względem ty.mp3. */
  var TY = { plik: "audio/intro/ty.mp3", zdania: [["Nie wiem, co się dzieje.", 0, 1380], ["Ale jakoś muszę im pomóc.", 2100, 3480], ["I to szybko.", 4050, 5000]] };
  var T_MIK = 1000;                     /* start głosu Mikołaja */
  var T_ELF = T_MIK + MIKOLAJ.zdania[MIKOLAJ.zdania.length - 1][2] + 750;
  var T_TY = T_ELF + ELF.zdania[ELF.zdania.length - 1][2] + 1500;
  var T_KONIEC = T_TY + TY.zdania[TY.zdania.length - 1][2] + 1000;

  var mq = null;
  try { mq = window.matchMedia("(prefers-reduced-motion: reduce)"); } catch (err) { mq = null; }
  function zmniejszonyRuch() { return !!(mq && mq.matches); }

  function parametr() {
    try {
      var q = new URLSearchParams(location.search).get("intro");
      if (q === "1" || q === "tak" || q === "on" || q === "true") return true;
      if (q === "0" || q === "nie" || q === "off" || q === "false") return false;
    } catch (err) { /* ignoruj */ }
    return null;
  }
  function widziane() {
    try { return localStorage.getItem(KLUCZ) === "1"; } catch (err) { return null; }
  }
  function zapiszWidziane() {
    try { localStorage.setItem(KLUCZ, "1"); } catch (err) { /* ignoruj */ }
  }
  function czyPokazac() {
    var p = parametr();
    if (p === false) return false;
    if (!STRONY.test(location.pathname)) return false;
    if (p === true) return true;
    if (!document.documentElement.classList.contains("swieta")) return false;
    return widziane() === false;   /* null = brak pamięci przeglądarki: nie powtarzamy co stronę */
  }

  /* ---------- rysunki ---------- */
  var SVG_MIKOLAJ = [
    "<ellipse cx=\"90\" cy=\"218\" rx=\"48\" ry=\"8\" fill=\"rgba(0,0,0,.28)\"/>",
    "<path d=\"M62 188c-2 14-8 22-18 24 12 2 28 0 34-8l4-18-20 2z\" fill=\"#6b1520\"/>",
    "<path d=\"M118 188c2 14 8 22 18 24-12 2-28 0-34-8l-4-18 20 2z\" fill=\"#6b1520\"/>",
    "<path d=\"M44 208c8 4 22 3 28-4v-4c-12 2-22 2-28 0z\" fill=\"#3a0c12\"/>",
    "<path d=\"M136 208c-8 4-22 3-28-4v-4c12 2 22 2 28 0z\" fill=\"#3a0c12\"/>",
    "<path d=\"M48 128c-6 22-8 40-4 58 10 8 36 14 46 14s36-6 46-14c4-18 2-36-4-58-12 10-28 16-42 16s-30-6-42-16z\" fill=\"#b31f1f\"/>",
    "<path d=\"M90 144c-16 0-34-6-46-16 4 18 14 36 22 46 8 4 16 6 24 6s16-2 24-6c8-10 18-28 22-46-12 10-30 16-46 16z\" fill=\"#9a1919\"/>",
    "<rect x=\"50\" y=\"176\" width=\"80\" height=\"12\" rx=\"2\" fill=\"#2a1408\"/>",
    "<rect x=\"78\" y=\"174\" width=\"24\" height=\"16\" rx=\"3\" fill=\"#F5A623\" stroke=\"#ffe7a8\" stroke-width=\"1.5\"/>",
    "<rect x=\"84\" y=\"178\" width=\"12\" height=\"8\" rx=\"1\" fill=\"none\" stroke=\"#7a4a0a\" stroke-width=\"1.4\"/>",
    "<path d=\"M52 132c-18 8-28 26-26 40 8-6 16-8 22-6 4-12 8-24 12-34-2 0-6 0-8 0z\" fill=\"#b31f1f\"/>",
    "<ellipse cx=\"28\" cy=\"174\" rx=\"11\" ry=\"9\" fill=\"#f3c7a0\"/>",
    "<path d=\"M86 128c-18 2-32 8-40 14 2 4 8 6 14 6 10-8 18-12 26-14z\" fill=\"#fff6e8\"/>",
    "<path d=\"M94 128c18 2 32 8 40 14-2 4-8 6-14 6-10-8-18-12-26-14z\" fill=\"#fff6e8\"/>",
    "<path d=\"M50 118c6 28 18 48 40 56 22-8 34-28 40-56-8 14-24 22-40 22s-32-8-40-22z\" fill=\"#fff8f0\"/>",
    "<path d=\"M62 130c8 18 16 28 28 34 12-6 20-16 28-34-8 10-18 16-28 16s-20-6-28-16z\" fill=\"#efe4d4\"/>",
    "<ellipse cx=\"90\" cy=\"96\" rx=\"38\" ry=\"36\" fill=\"#f7d3b0\"/>",
    "<ellipse cx=\"50\" cy=\"100\" rx=\"8\" ry=\"10\" fill=\"#f3c7a0\"/>",
    "<ellipse cx=\"130\" cy=\"100\" rx=\"8\" ry=\"10\" fill=\"#f3c7a0\"/>",
    "<path d=\"M54 86c2-28 18-52 40-58 8-2 14 4 16 12 8 4 22 18 26 34-10-8-24-12-40-12-16 0-30 6-42 24z\" fill=\"#c42323\"/>",
    "<path d=\"M54 84c12-16 28-22 48-22 14 0 28 6 38 16-8-18-28-30-46-28-18 2-32 14-40 34z\" fill=\"#b31f1f\"/>",
    "<ellipse cx=\"90\" cy=\"84\" rx=\"46\" ry=\"12\" fill=\"#F5A623\"/>",
    "<ellipse cx=\"90\" cy=\"82\" rx=\"42\" ry=\"8\" fill=\"#ffd27a\"/>",
    "<g class=\"intro-mikolaj-pompon\">",
    "<circle cx=\"132\" cy=\"48\" r=\"14\" fill=\"#fff8f0\"/>",
    "<circle cx=\"128\" cy=\"44\" r=\"5\" fill=\"#fff\"/>",
    "</g>",
    "<path class=\"intro-brew\" d=\"M70 96c6 0 12-3 18-10\" fill=\"none\" stroke=\"#5a2a18\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>",
    "<path class=\"intro-brew\" d=\"M110 96c-6 0-12-3-18-10\" fill=\"none\" stroke=\"#5a2a18\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>",
    "<g class=\"intro-mikolaj-oko intro-mikolaj-oko-l\">",
    "<ellipse cx=\"80\" cy=\"100\" rx=\"5\" ry=\"6\" fill=\"#2a1408\"/>",
    "<circle cx=\"78\" cy=\"98\" r=\"1.6\" fill=\"#fff\"/>",
    "</g>",
    "<g class=\"intro-mikolaj-oko intro-mikolaj-oko-p\">",
    "<ellipse cx=\"100\" cy=\"100\" rx=\"5\" ry=\"6\" fill=\"#2a1408\"/>",
    "<circle cx=\"98\" cy=\"98\" r=\"1.6\" fill=\"#fff\"/>",
    "</g>",
    "<ellipse class=\"intro-mikolaj-powieka\" cx=\"80\" cy=\"100\" rx=\"6.2\" ry=\"6.2\" fill=\"#f7d3b0\"/>",
    "<ellipse class=\"intro-mikolaj-powieka\" cx=\"100\" cy=\"100\" rx=\"6.2\" ry=\"6.2\" fill=\"#f7d3b0\"/>",
    "<ellipse cx=\"66\" cy=\"110\" rx=\"8\" ry=\"5\" fill=\"#e8948a\" opacity=\".55\"/>",
    "<ellipse cx=\"114\" cy=\"110\" rx=\"8\" ry=\"5\" fill=\"#e8948a\" opacity=\".55\"/>",
    "<ellipse cx=\"90\" cy=\"110\" rx=\"7\" ry=\"5.5\" fill=\"#e0896a\"/>",
    "<path d=\"M90 116c-10 2-18 8-22 8 6-8 14-10 22-8z\" fill=\"#fff8f0\"/>",
    "<path d=\"M90 116c10 2 18 8 22 8-6-8-14-10-22-8z\" fill=\"#fff8f0\"/>",
    "<path class=\"intro-mikolaj-usta-u\" d=\"M79 128c6-5 16-5 22 0\" fill=\"none\" stroke=\"#a14a3a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>",
    "<ellipse class=\"intro-mikolaj-usta-otw\" cx=\"90\" cy=\"128\" rx=\"8\" ry=\"6\" fill=\"#7a2430\"/>",
    "<ellipse class=\"intro-mikolaj-usta-otw\" cx=\"90\" cy=\"129\" rx=\"5\" ry=\"3\" fill=\"#4a1218\"/>",
    "<path class=\"intro-pot\" d=\"M144 84c4 7 6 10 6 13a6 6 0 0 1-12 0c0-3 2-6 6-13z\" fill=\"#a8dcff\" stroke=\"#6ab6e8\" stroke-width=\"1\"/><g class=\"intro-mikolaj-reka-macha\">",
    "<path d=\"M128 132c18 8 28 26 26 40-8-6-16-8-22-6-4-12-8-24-12-34 2 0 6 0 8 0z\" fill=\"#b31f1f\"/>",
    "<ellipse cx=\"152\" cy=\"174\" rx=\"11\" ry=\"9\" fill=\"#f3c7a0\"/>",
    "</g>"
  ].join("");

  function elfSvg(klasa, ub, ub2, kap) {
    return '<svg class="intro-elf ' + klasa + '" viewBox="0 0 100 170" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true" style="--ub:' + ub + ';--ub2:' + ub2 + ';--kap:' + kap + '">' +
      '<ellipse cx="50" cy="166" rx="26" ry="4" fill="rgba(0,0,0,.3)"/>' +
      '<g class="intro-elf-cialo">' +
        '<g class="intro-elf-noga intro-elf-noga-l"><path d="M39 126h10v30H39z" fill="var(--ub2)"/><path d="M31 157c0-6 11-7 19-1l1 8H29c-4-1-4-5 2-7z" fill="#b31f1f" stroke="#7a1414" stroke-width="1.2" stroke-linejoin="round"/><circle cx="30" cy="158" r="2.6" fill="#F5A623"/></g>' +
        '<g class="intro-elf-noga intro-elf-noga-p"><path d="M51 126h10v30H51z" fill="var(--ub2)"/><path d="M50 156c8-6 19-5 19 1 6 2 6 6 2 7H49z" fill="#b31f1f" stroke="#7a1414" stroke-width="1.2" stroke-linejoin="round"/><circle cx="70" cy="158" r="2.6" fill="#F5A623"/></g>' +
        '<path d="M31 134c-3-22-1-38 11-46h16c12 8 14 24 11 46z" fill="var(--ub)"/>' +
        '<path d="M60 90c8 8 10 22 9 44h-9z" fill="var(--ub2)" opacity=".45"/>' +
        '<rect x="31" y="113" width="38" height="7" fill="#3a2412"/>' +
        '<rect x="44" y="111" width="12" height="11" rx="2" fill="#F5A623" stroke="#ffe7a8" stroke-width="1"/>' +
        '<path d="M35 92l5 10 5-7 5 8 5-8 5 7 5-10c-9-6-21-6-30 0z" fill="#fff6e8"/>' +
        '<g class="intro-elf-reka intro-elf-reka-l"><path d="M37 94c-11 2-18 12-18 24l8 2c1-8 4-13 11-15z" fill="var(--ub)"/><circle cx="23" cy="122" r="6.5" fill="#f3c7a0"/></g>' +
        '<g class="intro-elf-reka intro-elf-reka-p"><path d="M63 94c11 2 18 12 18 24l-8 2c-1-8-4-13-11-15z" fill="var(--ub)"/><circle cx="77" cy="122" r="6.5" fill="#f3c7a0"/></g>' +
      '</g>' +
      '<g class="intro-elf-glowa">' +
        '<path d="M29 60l-15-9 3 17 13 2z" fill="#f3c7a0"/><path d="M71 60l15-9-3 17-13 2z" fill="#f3c7a0"/>' +
        '<path d="M26 61l-8-5 1 8 7 1z" fill="#e8948a" opacity=".6"/><path d="M74 61l8-5-1 8-7 1z" fill="#e8948a" opacity=".6"/>' +
        '<ellipse cx="50" cy="63" rx="22" ry="22" fill="#f7d3b0"/>' +
        '<ellipse cx="35" cy="71" rx="5" ry="3.4" fill="#e8948a" opacity=".55"/><ellipse cx="65" cy="71" rx="5" ry="3.4" fill="#e8948a" opacity=".55"/>' +
        '<ellipse cx="41" cy="60" rx="5.4" ry="6.4" fill="#fff"/><ellipse cx="59" cy="60" rx="5.4" ry="6.4" fill="#fff"/>' +
        '<circle class="intro-elf-zrenica" cx="41.6" cy="61" r="2.6" fill="#2a1408"/><circle class="intro-elf-zrenica" cx="58.4" cy="61" r="2.6" fill="#2a1408"/>' +
        '<path d="M33 56c4-1 8-3 13-7M67 56c-4-1-8-3-13-7" fill="none" stroke="#5a2a18" stroke-width="2.4" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="68" rx="3.2" ry="2.6" fill="#e0896a"/>' +
        '<path class="intro-elf-usta-u" d="M42 77c3-3.5 13-3.5 16 0" fill="none" stroke="#a14a3a" stroke-width="2.2" stroke-linecap="round"/>' +
        '<ellipse class="intro-elf-usta-otw" cx="50" cy="78" rx="6" ry="5.4" fill="#7a2430"/><ellipse class="intro-elf-usta-otw" cx="50" cy="80" rx="3.4" ry="2.2" fill="#d96b6b"/>' +
        '<g transform="translate(0 -9)">' +
        '<path d="M26 54C26 33 40 14 64 8c13-3 25 3 26 15-8-6-18-3-19 10-1 8 1 14 3 21z" fill="var(--kap)"/>' +
        '<path d="M64 8c10 0 20 6 22 14-6-5-14-4-17 3-3 5-3 14-2 21-5-8-9-24-3-38z" fill="#000" opacity=".12"/>' +
        '<ellipse cx="50" cy="54" rx="25" ry="6.5" fill="#F5A623"/><ellipse cx="50" cy="53" rx="22" ry="4" fill="#ffd27a"/>' +
        '<g class="intro-elf-dzwonek"><circle cx="90" cy="23" r="6" fill="#F5A623" stroke="#b9780f" stroke-width="1.2"/><circle cx="88" cy="21" r="1.8" fill="#fff6d8"/></g>' +
        '</g>' +
      '</g>' +
    '</svg>';
  }

  var TLO =
    '<svg class="intro-tlo" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="it-sciana" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a0d"/><stop offset="1" stop-color="#432a15"/></linearGradient>' +
        '<linearGradient id="it-podloga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a1d"/><stop offset="1" stop-color="#2d1c0d"/></linearGradient>' +
        '<linearGradient id="it-szyba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13203f"/><stop offset="1" stop-color="#2c4673"/></linearGradient>' +
        '<radialGradient id="it-alarm"><stop offset="0" stop-color="#ff3b30" stop-opacity=".85"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="it-lampa"><stop offset="0" stop-color="#ffcf70" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="400" height="382" fill="url(#it-sciana)"/>' +
      '<g stroke="rgba(0,0,0,.22)" stroke-width="2"><path d="M50 0v382M100 0v382M150 0v382M200 0v382M250 0v382M300 0v382M350 0v382"/></g>' +
      '<rect y="382" width="400" height="118" fill="url(#it-podloga)"/>' +
      '<g stroke="rgba(0,0,0,.25)" stroke-width="2"><path d="M0 382h400M0 410h400M0 444h400M0 486h400M70 410l-30 90M170 410l-14 90M270 410l14 90M360 410l34 90"/></g>' +
      '<ellipse cx="200" cy="170" rx="210" ry="170" fill="url(#it-lampa)"/>' +
      /* okno z padającym śniegiem */
      '<rect x="20" y="62" width="104" height="116" rx="6" fill="#6b4423"/>' +
      '<rect x="28" y="70" width="88" height="100" rx="3" fill="url(#it-szyba)"/>' +
      '<circle cx="98" cy="92" r="9" fill="#fff4d0"/><circle cx="102" cy="89" r="8" fill="#17254a"/>' +
      '<g fill="#fff"><circle class="intro-platek p1" cx="40" cy="74" r="1.8"/><circle class="intro-platek p2" cx="58" cy="74" r="1.4"/><circle class="intro-platek p3" cx="76" cy="74" r="2"/><circle class="intro-platek p4" cx="92" cy="74" r="1.5"/><circle class="intro-platek p5" cx="50" cy="74" r="1.2"/><circle class="intro-platek p6" cx="106" cy="74" r="1.7"/></g>' +
      '<path d="M72 70v100M28 120h88" stroke="#6b4423" stroke-width="5"/>' +
      '<rect x="14" y="176" width="116" height="9" rx="3" fill="#7a4e28"/>' +
      '<path d="M28 170c10-8 20-8 30-2s20 6 30 0 20-4 28 2v2H28z" fill="#fff" opacity=".9"/>' +
      /* półka z zabawkami */
      '<rect x="262" y="132" width="128" height="8" rx="2" fill="#7a4e28"/><path d="M276 140v16M376 140v16" stroke="#7a4e28" stroke-width="4"/>' +
      '<g><circle cx="288" cy="118" r="11" fill="#a8683a"/><circle cx="280" cy="108" r="4.5" fill="#a8683a"/><circle cx="296" cy="108" r="4.5" fill="#a8683a"/><circle cx="288" cy="121" r="5" fill="#d9a066"/><circle cx="285" cy="116" r="1.4" fill="#2a1408"/><circle cx="291" cy="116" r="1.4" fill="#2a1408"/></g>' +
      '<g><rect x="316" y="112" width="22" height="20" rx="2" fill="#c42323"/><rect x="316" y="112" width="22" height="5" fill="#F5A623"/></g>' +
      '<g><rect x="346" y="116" width="34" height="16" rx="3" fill="#2f8f4e"/><circle cx="354" cy="134" r="4" fill="#2a1408"/><circle cx="372" cy="134" r="4" fill="#2a1408"/><rect x="368" y="106" width="8" height="10" fill="#c42323"/></g>' +
      '<g class="intro-prezent z1"><rect x="298" y="132" width="20" height="18" rx="2" fill="#F5A623"/><path d="M308 132v18M298 141h20" stroke="#c42323" stroke-width="3"/></g>' +
      '<g class="intro-prezent z2"><rect x="330" y="132" width="18" height="18" rx="2" fill="#4f8fd8"/><path d="M339 132v18M330 141h18" stroke="#fff6e8" stroke-width="3"/></g>' +
      '<g class="intro-prezent z3"><rect x="354" y="132" width="16" height="16" rx="2" fill="#c42323"/><path d="M362 132v16M354 140h16" stroke="#ffd27a" stroke-width="3"/></g>' +
      /* girlanda z mrugającymi światełkami */
      '<path d="M-4 14C60 40 120 6 200 30s140 6 204-12" fill="none" stroke="#2a1408" stroke-width="2.4"/>' +
      '<g><circle class="intro-lampka l1" cx="30" cy="29" r="4.5" fill="#F5A623"/><circle class="intro-lampka l2" cx="76" cy="26" r="4.5" fill="#fff6e8"/><circle class="intro-lampka l3" cx="122" cy="20" r="4.5" fill="#c42323"/><circle class="intro-lampka l4" cx="168" cy="26" r="4.5" fill="#F5A623"/><circle class="intro-lampka l5" cx="214" cy="34" r="4.5" fill="#d8ecd0"/><circle class="intro-lampka l6" cx="260" cy="31" r="4.5" fill="#F5A623"/><circle class="intro-lampka l7" cx="306" cy="23" r="4.5" fill="#fff6e8"/><circle class="intro-lampka l8" cx="352" cy="21" r="4.5" fill="#c42323"/></g>' +
      /* zegar, który oszalał */
      '<circle cx="166" cy="92" r="24" fill="#fff6e8" stroke="#6b4423" stroke-width="5"/>' +
      '<g class="intro-wskazowki"><path d="M166 92V76" stroke="#2a1408" stroke-width="3" stroke-linecap="round" class="intro-wskazowka-d"/><path d="M166 92h13" stroke="#2a1408" stroke-width="2.4" stroke-linecap="round" class="intro-wskazowka-k"/></g><circle cx="166" cy="92" r="2.6" fill="#c42323"/>' +
      /* lampa alarmowa */
      '<ellipse class="intro-alarm-blask" cx="228" cy="86" rx="95" ry="78" fill="url(#it-alarm)"/>' +
      '<rect x="216" y="94" width="24" height="7" rx="2" fill="#555"/><path d="M219 94c0-14 4-20 9-20s9 6 9 20z" fill="#e0281e"/><path d="M222 90c0-8 2-12 6-13" stroke="#ffc8c4" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      /* maszyna do zabawek */
      '<rect x="108" y="236" width="126" height="106" rx="8" fill="#6a6f78" stroke="#3d4047" stroke-width="3"/>' +
      '<rect x="116" y="246" width="110" height="30" rx="4" fill="#2c2f36"/>' +
      '<circle class="intro-kontrolka k1" cx="130" cy="261" r="6" fill="#e0281e"/><circle class="intro-kontrolka k2" cx="152" cy="261" r="6" fill="#F5A623"/><circle class="intro-kontrolka k3" cx="174" cy="261" r="6" fill="#e0281e"/>' +
      '<text x="212" y="270" text-anchor="end" font-family="sans-serif" font-weight="800" font-size="20" fill="#ff5a4d" class="intro-wykrz">!</text>' +
      '<g class="intro-zebatka" ><circle cx="170" cy="306" r="19" fill="#b9780f"/><circle cx="170" cy="306" r="7" fill="#2c2f36"/><path d="M170 281v10M170 321v10M145 306h10M185 306h10M152 288l7 7M181 317l7 7M188 288l-7 7M159 317l-7 7" stroke="#b9780f" stroke-width="7" stroke-linecap="round"/></g>' +
      '<rect x="204" y="206" width="16" height="32" fill="#4a4e57"/><rect x="200" y="202" width="24" height="7" rx="2" fill="#2c2f36"/>' +
      '<g fill="#cfcfcf"><circle class="intro-dym d1" cx="212" cy="198" r="9"/><circle class="intro-dym d2" cx="212" cy="198" r="8"/><circle class="intro-dym d3" cx="212" cy="198" r="10"/></g>' +
      '<g fill="#ffd27a"><circle class="intro-iskra s1" cx="118" cy="300" r="2.4"/><circle class="intro-iskra s2" cx="116" cy="312" r="2"/><circle class="intro-iskra s3" cx="226" cy="296" r="2.4"/><circle class="intro-iskra s4" cx="228" cy="314" r="2"/></g>' +
      '<rect x="100" y="342" width="142" height="16" rx="6" fill="#2c2f36"/><path class="intro-tasma" d="M108 350h126" stroke="#8a8f99" stroke-width="3" stroke-dasharray="10 10"/>' +
      '<g class="intro-zabawka t1"><rect x="124" y="328" width="16" height="14" rx="2" fill="#c42323"/></g>' +
      '<g class="intro-zabawka t2"><circle cx="190" cy="335" r="7" fill="#4f8fd8"/></g>' +
      '<g class="intro-zabawka t3"><rect x="214" y="330" width="14" height="12" rx="2" fill="#F5A623"/></g>' +
      /* pudło z rozsypanymi zabawkami */
      '<g><path d="M8 392l26-24 52 6-20 28z" fill="#a8683a" stroke="#6b4423" stroke-width="2"/><rect x="26" y="396" width="14" height="14" rx="2" fill="#4f8fd8" transform="rotate(-18 33 403)"/><circle cx="62" cy="410" r="7" fill="#c42323"/></g>' +
    '</svg>';

  /* ---------- budowa nakładki ---------- */
  var PRZEBIEGAJACE = [
    { kl: "b1", ub: "#2f8f4e", ub2: "#256f3d", kap: "#c42323" },
    { kl: "b2", ub: "#c42323", ub2: "#9a1919", kap: "#2f8f4e" },
    { kl: "b3", ub: "#2a8a8a", ub2: "#1f6a6a", kap: "#c42323" },
    { kl: "b4", ub: "#7a4aa0", ub2: "#5b3680", kap: "#2f8f4e" }
  ];
  var NAPISY_POCZ = "";

  var st = null;   /* stan bieżącego pokazu */

  function el(tag, klasa, html) {
    var e = document.createElement(tag);
    if (klasa) e.className = klasa;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function zbuduj() {
    var nakl = el("div", "intro");
    nakl.setAttribute("role", "dialog");
    nakl.setAttribute("aria-modal", "true");
    nakl.setAttribute("aria-label", "Filmik wprowadzający: Mikołaj prosi o pomoc");
    nakl.setAttribute("data-etap", "start");

    var pasek = el("div", "intro-pasek");
    pasek.innerHTML = '<span class="intro-postep" aria-hidden="true"><i></i></span>';
    var dzwiek = el("button", "intro-przycisk intro-dzwiek", "🔊 Włącz dźwięk");
    dzwiek.type = "button";
    dzwiek.hidden = true;
    var pomin = el("button", "intro-przycisk intro-pomin", "Pomiń <span aria-hidden=\"true\">✕</span>");
    pomin.type = "button";
    pomin.setAttribute("aria-label", "Pomiń filmik (Esc)");
    pasek.appendChild(dzwiek);
    pasek.appendChild(pomin);

    var scena = el("div", "intro-scena");
    scena.innerHTML = TLO;
    var i;
    for (i = 0; i < PRZEBIEGAJACE.length; i++) {
      scena.insertAdjacentHTML("beforeend", elfSvg("intro-elf-tlo " + PRZEBIEGAJACE[i].kl, PRZEBIEGAJACE[i].ub, PRZEBIEGAJACE[i].ub2, PRZEBIEGAJACE[i].kap));
    }
    scena.insertAdjacentHTML("beforeend", elfSvg("intro-elf-glowny", "#2f8f4e", "#256f3d", "#c42323"));
    scena.insertAdjacentHTML("beforeend",
      '<div class="intro-mikolaj"><svg class="intro-mikolaj-svg" viewBox="0 0 180 230" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' + SVG_MIKOLAJ + '</svg></div>');
    scena.insertAdjacentHTML("beforeend", '<div class="intro-czerwien" aria-hidden="true"></div><div class="intro-winieta" aria-hidden="true"></div>');
    var kropki = el("span", "intro-wykrzyknik", "!");
    kropki.setAttribute("aria-hidden", "true");
    scena.appendChild(kropki);

    var napisy = el("div", "intro-napisy");
    napisy.setAttribute("aria-live", "polite");
    napisy.innerHTML = '<span class="intro-mowca" hidden></span><p class="intro-tekst"></p>';

    var koniec = el("div", "intro-koniec");
    koniec.hidden = true;
    koniec.innerHTML =
      '<p class="intro-koniec-tytul">Mikołaj i elfy czekają na Twoją pomoc!</p>' +
      '<p class="intro-koniec-opis">W kalendarzu adwentowym Bursztyn OS co dzień czeka nowe wyzwanie.</p>' +
      '<div class="intro-koniec-akcje"><a class="przycisk intro-cta" href="' + CEL + '">Pomóż Mikołajowi</a>' +
      '<button type="button" class="przycisk drugi intro-zamknij">Zamknij</button></div>' +
      '<p class="intro-kredyt">Głos „Ty”: Dawid Rosa (własne nagranie). Mikołaj i elf: Piper — darkman i gosia (zbiory CC0; gosia na bazie Hi-Fi TTS, CC BY 4.0, Cori Samuel).</p>';

    nakl.appendChild(pasek);
    nakl.appendChild(scena);
    nakl.appendChild(napisy);
    nakl.appendChild(koniec);

    return {
      nakl: nakl, scena: scena, pasek: pasek, dzwiek: dzwiek, pomin: pomin, napisy: napisy,
      mowca: napisy.querySelector(".intro-mowca"), tekst: napisy.querySelector(".intro-tekst"),
      koniec: koniec, cta: koniec.querySelector(".intro-cta"), zamknij: koniec.querySelector(".intro-zamknij"),
      postep: pasek.querySelector(".intro-postep i"),
      mik: nakl.querySelector(".intro-mikolaj"), elf: nakl.querySelector(".intro-elf-glowny")
    };
  }

  /* ---------- dźwięk i ruch ust (jak w adwent.js) ---------- */
  var audioKontekst = null;
  function kontekstAudio() {
    if (audioKontekst) return audioKontekst;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioKontekst = new AC(); } catch (err) { return null; }
    return audioKontekst;
  }
  function podlaczAnalize(a) {
    if (a._anal) return a._anal;
    var ctx = kontekstAudio();
    if (!ctx) return null;
    try {
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      if (ctx.state !== "running") return null;   /* zawieszony kontekst wyciszyłby dźwięk */
      var zrodlo = ctx.createMediaElementSource(a.el);
      var anal = ctx.createAnalyser();
      anal.fftSize = 256;
      anal.smoothingTimeConstant = 0.55;
      zrodlo.connect(anal);
      anal.connect(ctx.destination);
      a._anal = anal;
      a._bufor = new Uint8Array(anal.frequencyBinCount);
      return anal;
    } catch (err) {
      return null;
    }
  }
  function nowyGlos(plik) {
    var e = new Audio();
    e.preload = "auto";
    e.src = plik;
    return { el: e, _anal: null, _bufor: null };
  }
  function graj(a) {
    try {
      a.el.currentTime = 0;
      var p = a.el.play();
      if (p && p.then) return p.then(function () { return true; }, function () { return false; });
      return Promise.resolve(true);
    } catch (err) { return Promise.resolve(false); }
  }
  function ustaOtwarte(a) {
    if (!a || !a._anal || a.el.paused) return null;
    a._anal.getByteFrequencyData(a._bufor);
    var suma = 0, n = 0, i;
    for (i = 2; i < 28 && i < a._bufor.length; i++) { suma += a._bufor[i]; n++; }
    if (!n) return false;
    var sr = suma / n;
    /* próg zależny od głośności wypowiedzi, żeby usta „klepały” w rytm sylab, a nie świeciły otwarte cały czas */
    a._szczyt = Math.max(sr, (a._szczyt || 0) * 0.985);
    return sr > Math.max(16, a._szczyt * 0.8);
  }

  /* ---------- przebieg ---------- */
  function wPrzedziale(zdania, t0, t) {
    for (var i = 0; i < zdania.length; i++) {
      if (t >= t0 + zdania[i][1] && t <= t0 + zdania[i][2]) return i;
    }
    return -1;
  }

  function ustawNapis(mowca, tekst) {
    if (!st) return;
    if (!tekst) {
      st.d.mowca.hidden = true;
      st.d.tekst.textContent = "";
      st.d.napisy.classList.remove("jest");
      return;
    }
    st.d.mowca.hidden = false;
    st.d.mowca.textContent = mowca;
    st.d.mowca.className = "intro-mowca " + (mowca === "Elf" ? "elf" : (mowca === "Ty" ? "ty" : "mikolaj"));
    st.d.tekst.textContent = tekst;
    st.d.napisy.classList.add("jest");
  }
  function etap(nazwa) {
    if (st) st.d.nakl.setAttribute("data-etap", nazwa);
  }
  function machnij() {
    if (!st || zmniejszonyRuch()) return;
    var m = st.d.mik;
    m.classList.remove("macha");
    void m.offsetWidth;
    m.classList.add("macha");
    window.setTimeout(function () { if (st && st.d.mik) st.d.mik.classList.remove("macha"); }, 1600);
  }

  function zbudujKolejke() {
    var k = [], i;
    k.push({ t: 0, f: function () { etap("start"); } });
    k.push({ t: T_MIK - 150, f: function () { etap("mikolaj"); st.d.mik.classList.add("mowi"); } });
    for (i = 0; i < MIKOLAJ.zdania.length; i++) {
      (function (z, nr) {
        k.push({ t: T_MIK + z[1], f: function () {
          ustawNapis("Mikołaj", z[0]);
          if (nr === 0 || nr === MIKOLAJ.zdania.length - 1) machnij();
        } });
      })(MIKOLAJ.zdania[i], i);
    }
    k.push({ t: T_MIK, f: function () { odtworz(st.glosM); } });
    k.push({ t: T_MIK + MIKOLAJ.zdania[MIKOLAJ.zdania.length - 1][2] + 200, f: function () {
      st.d.mik.classList.remove("mowi");
      ustawNapis("", "");
    } });
    k.push({ t: T_ELF - 150, f: function () { etap("elf"); st.d.nakl.classList.add("elf-mowi"); st.d.elf.classList.add("mowi"); } });
    for (i = 0; i < ELF.zdania.length; i++) {
      (function (z) {
        k.push({ t: T_ELF + z[1], f: function () { ustawNapis("Elf", z[0]); } });
      })(ELF.zdania[i]);
    }
    k.push({ t: T_ELF, f: function () { odtworz(st.glosE); } });
    k.push({ t: T_ELF + ELF.zdania[ELF.zdania.length - 1][2] + 200, f: function () {
      st.d.elf.classList.remove("mowi");
      ustawNapis("", "");
    } });
    k.push({ t: T_TY - 700, f: function () { etap("ty"); st.d.nakl.classList.add("ty-mysli"); } });
    for (i = 0; i < TY.zdania.length; i++) {
      (function (z) {
        k.push({ t: T_TY + z[1], f: function () { ustawNapis("Ty", z[0]); } });
      })(TY.zdania[i]);
    }
    k.push({ t: T_TY, f: function () { odtworz(st.glosT); } });
    k.push({ t: T_TY + TY.zdania[TY.zdania.length - 1][2] + 200, f: function () { ustawNapis("", ""); } });
    k.push({ t: T_KONIEC, f: function () { pokazKoniec(); } });
    k.sort(function (a, b) { return a.t - b.t; });
    return k;
  }

  function odtworz(glos) {
    if (!st || st.cisza) return;
    var s = st;
    graj(glos).then(function (ok) {
      if (st !== s) return;
      if (!ok) {
        s.cisza = true;
        s.d.dzwiek.hidden = false;
        return;
      }
      podlaczAnalize(glos);
    });
  }

  function pokazKoniec() {
    if (!st) return;
    etap("koniec");
    st.koniecPokazany = true;
    st.d.nakl.classList.add("koniec");
    st.d.napisy.hidden = true;
    st.d.koniec.hidden = false;
    st.d.dzwiek.hidden = true;
    st.d.mik.classList.remove("mowi", "usta-otwarte");
    st.d.elf.classList.remove("mowi", "usta-otwarte");
    st.d.postep.style.width = "100%";
    try { st.d.cta.focus({ preventScroll: true }); } catch (err) { /* ignoruj */ }
  }

  function ruchUst(t) {
    var d = st.d;
    var iM = wPrzedziale(MIKOLAJ.zdania, T_MIK, t);
    var iE = wPrzedziale(ELF.zdania, T_ELF, t);
    var otw;
    if (zmniejszonyRuch()) { d.mik.classList.remove("usta-otwarte"); d.elf.classList.remove("usta-otwarte"); return; }
    otw = ustaOtwarte(st.glosM);
    if (otw === null) otw = iM >= 0 && ((t % 300) < 160);
    d.mik.classList.toggle("usta-otwarte", otw);
    otw = ustaOtwarte(st.glosE);
    if (otw === null) otw = iE >= 0 && ((t % 260) < 140);
    d.elf.classList.toggle("usta-otwarte", otw);
  }

  function klatka(ts) {
    if (!st) return;
    st.raf = 0;
    if (st.pauza) return;
    var t = ts - st.t0;
    while (st.nr < st.kolejka.length && st.kolejka[st.nr].t <= t) {
      var z = st.kolejka[st.nr++];
      z.f();
      if (!st) return;
    }
    if (!st.koniecPokazany) {
      ruchUst(t);
      st.d.postep.style.width = Math.min(100, t / T_KONIEC * 100).toFixed(1) + "%";
    }
    st.raf = window.requestAnimationFrame(klatka);
  }

  function start() {
    st.nr = 0;
    st.kolejka = zbudujKolejke();
    st.koniecPokazany = false;
    st.t0 = performance.now();
    st.raf = window.requestAnimationFrame(klatka);
  }

  function zatrzymajDzwiek() {
    if (!st) return;
    [st.glosM, st.glosE, st.glosT].forEach(function (g) {
      try { g.el.pause(); g.el.currentTime = 0; } catch (err) { /* ignoruj */ }
    });
  }

  function odNowaZDzwiekiem() {
    if (!st) return;
    var s = st;
    /* tapnięcie = gest użytkownika: odblokuj oba elementy audio (iOS/Safari), potem od początku */
    var odblok = [s.glosM, s.glosE, s.glosT].map(function (g) {
      try {
        var p = g.el.play();
        if (p && p.then) return p.then(function () { g.el.pause(); g.el.currentTime = 0; return true; }, function () { return false; });
      } catch (err) { /* ignoruj */ }
      return Promise.resolve(false);
    });
    s.d.dzwiek.hidden = true;
    s.cisza = false;
    if (audioKontekst && audioKontekst.state === "suspended") { try { audioKontekst.resume(); } catch (err) { /* ignoruj */ } }
    if (s.raf) { window.cancelAnimationFrame(s.raf); s.raf = 0; }
    s.d.nakl.classList.remove("koniec", "elf-mowi", "ty-mysli");
    s.d.napisy.hidden = false;
    s.d.koniec.hidden = true;
    ustawNapis("", "");
    s.d.mik.classList.remove("mowi", "usta-otwarte", "macha");
    s.d.elf.classList.remove("mowi", "usta-otwarte");
    Promise.all(odblok).then(function () { if (st === s) start(); });
  }

  function zamknij() {
    if (!st) return;
    var s = st;
    st = null;
    if (s.raf) window.cancelAnimationFrame(s.raf);
    [s.glosM, s.glosE, s.glosT].forEach(function (g) {
      try { g.el.pause(); g.el.removeAttribute("src"); g.el.load(); } catch (err) { /* ignoruj */ }
    });
    document.removeEventListener("keydown", s.klawisz, true);
    document.removeEventListener("visibilitychange", s.widocznosc);
    function sprzatnij() {
      if (s.d.nakl.parentNode) s.d.nakl.parentNode.removeChild(s.d.nakl);
      document.documentElement.classList.remove("intro-otwarte");
      if (s.poprzedni && s.poprzedni.focus && document.contains(s.poprzedni)) {
        try { s.poprzedni.focus({ preventScroll: true }); } catch (err) { /* ignoruj */ }
      }
    }
    if (zmniejszonyRuch()) sprzatnij();
    else {
      s.d.nakl.classList.add("zamyka-sie");
      window.setTimeout(sprzatnij, 260);
    }
  }

  function klawisz(ev) {
    if (!st) return;
    if (ev.key === "Escape" || ev.key === "Esc") {
      ev.preventDefault();
      ev.stopPropagation();
      zamknij();
      return;
    }
    if (ev.key === "Tab") {
      var lista = [st.d.dzwiek, st.d.pomin, st.d.cta, st.d.zamknij].filter(function (b) {
        return b && !b.hidden && !b.closest("[hidden]");
      });
      if (!lista.length) return;
      var pierwszy = lista[0], ostatni = lista[lista.length - 1];
      var biez = document.activeElement;
      if (lista.indexOf(biez) === -1) { ev.preventDefault(); pierwszy.focus(); }
      else if (ev.shiftKey && biez === pierwszy) { ev.preventDefault(); ostatni.focus(); }
      else if (!ev.shiftKey && biez === ostatni) { ev.preventDefault(); pierwszy.focus(); }
    }
  }

  function pokaz() {
    if (st) return;
    var d = zbuduj();
    st = {
      d: d, glosM: nowyGlos(MIKOLAJ.plik), glosE: nowyGlos(ELF.plik), glosT: nowyGlos(TY.plik), cisza: false, pauza: false,
      raf: 0, t0: 0, nr: 0, kolejka: [], koniecPokazany: false, poprzedni: document.activeElement
    };
    if (zmniejszonyRuch()) d.nakl.classList.add("spokojnie");
    st.klawisz = klawisz;
    st.widocznosc = function () {
      if (!st || st.koniecPokazany) return;
      if (document.hidden) {
        st.pauza = true;
        st.tPauzy = performance.now();
        [st.glosM, st.glosE, st.glosT].forEach(function (g) { try { g.el.pause(); } catch (err) { /* ignoruj */ } });
      } else if (st.pauza) {
        st.pauza = false;
        st.t0 += performance.now() - st.tPauzy;
        var t = performance.now() - st.t0;
        if (!st.cisza) {
          if (wPrzedziale(MIKOLAJ.zdania, T_MIK, t) >= 0) { try { st.glosM.el.play(); } catch (err) { /* ignoruj */ } }
          if (wPrzedziale(ELF.zdania, T_ELF, t) >= 0) { try { st.glosE.el.play(); } catch (err) { /* ignoruj */ } }
          if (wPrzedziale(TY.zdania, T_TY, t) >= 0) { try { st.glosT.el.play(); } catch (err) { /* ignoruj */ } }
        }
        st.raf = window.requestAnimationFrame(klatka);
      }
    };
    document.addEventListener("keydown", st.klawisz, true);
    document.addEventListener("visibilitychange", st.widocznosc);
    d.pomin.addEventListener("click", zamknij);
    d.zamknij.addEventListener("click", zamknij);
    d.dzwiek.addEventListener("click", odNowaZDzwiekiem);
    d.cta.addEventListener("click", function () { zapiszWidziane(); });
    document.body.appendChild(d.nakl);
    document.documentElement.classList.add("intro-otwarte");
    zapiszWidziane();
    try { d.pomin.focus({ preventScroll: true }); } catch (err) { /* ignoruj */ }
    /* wskazówka: przeglądarki z jawnym zakazem autoplay od razu pokażą przycisk */
    try {
      if (navigator.getAutoplayPolicy && navigator.getAutoplayPolicy("mediaelement") === "disallowed") {
        st.cisza = true;
        d.dzwiek.hidden = false;
      }
    } catch (err) { /* ignoruj */ }
    window.requestAnimationFrame(function () { if (st) start(); });
  }

  function wczytajStyle(po) {
    var link = document.createElement("link");
    var zrobione = false;
    function ok() { if (zrobione) return; zrobione = true; po(); }
    link.rel = "stylesheet";
    link.href = "css/intro.css";
    link.onload = ok;
    link.onerror = function () { zrobione = true; };
    document.head.appendChild(link);
    window.setTimeout(ok, 2500);
  }

  if (czyPokazac()) wczytajStyle(pokaz);
  window.bursztynIntro = { pokaz: function () { wczytajStyle(pokaz); }, zamknij: zamknij };
})();
