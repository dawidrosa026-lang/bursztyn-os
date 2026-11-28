/* Bursztyn OS – sezonowy wystrój świąteczny (Europe/Warsaw). */
(function () {
  "use strict";

  var KLUCZ = "bursztyn-swieta-wylaczone";
  var mq = null;
  try { mq = window.matchMedia("(prefers-reduced-motion: reduce)"); } catch (err) { mq = null; }

  function parametr() {
    try {
      var q = new URLSearchParams(location.search).get("swieta");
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
  function wylaczoneRecznie() {
    try { return localStorage.getItem(KLUCZ) === "1"; } catch (err) { return false; }
  }
  function zapiszWylaczenie(wyl) {
    try {
      if (wyl) localStorage.setItem(KLUCZ, "1");
      else localStorage.removeItem(KLUCZ);
    } catch (err) { /* ignoruj */ }
  }
  function maBycWlaczony() {
    var p = parametr();
    if (p === false) return false;
    if (p === true) return true;
    if (wylaczoneRecznie()) return false;
    return wSezonie();
  }

  var sniegSter = null;

  function uruchomSnieg() {
    var istniejac = document.getElementById("bursztyn-snieg") || document.getElementById("adwent-snieg");
    var plotno = istniejac;
    if (!plotno) {
      plotno = document.createElement("canvas");
      plotno.id = "bursztyn-snieg";
      plotno.className = "snieg";
      plotno.setAttribute("aria-hidden", "true");
      var dialog0 = document.getElementById("adwent-dialog");
      if (dialog0 && dialog0.parentNode) dialog0.parentNode.insertBefore(plotno, dialog0);
      else document.body.appendChild(plotno);
    } else {
      plotno.classList.add("snieg");
    }
    if (!plotno.getContext) return null;
    var ctx = plotno.getContext("2d", { alpha: true });
    if (!ctx) return null;
    var dialog = document.getElementById("adwent-dialog");
    var platki = [];
    var czapki = [];
    var raf = 0;
    var ostCzas = 0;
    var dpr = 1;
    var szer = 0;
    var wys = 0;
    var zyje = true;

    function telefon() {
      return szer <= 600 || (szer <= 900 && wys <= 900);
    }
    function limitPledow(statyczne) {
      var pole = szer * wys;
      if (statyczne) return telefon() ? 18 : 26;
      if (telefon()) return Math.min(44, Math.max(28, Math.round(pole / 10000)));
      return Math.min(70, Math.max(36, Math.round(pole / 18000)));
    }
    function nowyPlatek(rozsyp) {
      return {
        x: Math.random() * szer,
        y: rozsyp ? Math.random() * wys : -4 - Math.random() * 40,
        r: 0.9 + Math.random() * 2.3,
        vy: 16 + Math.random() * 26,
        vx: (Math.random() - 0.5) * 18,
        faz: Math.random() * Math.PI * 2,
        kol: Math.random() * 0.7 + 0.4,
        a: 0.55 + Math.random() * 0.4
      };
    }
    function wypelnijPlatki(statyczne) {
      var n = limitPledow(statyczne);
      platki = [];
      for (var i = 0; i < n; i++) platki.push(nowyPlatek(true));
    }
    function zmierzCzapki() {
      var drzwi = document.querySelectorAll("#adwent-siatka .adwent-okno");
      var stare = czapki;
      czapki = [];
      for (var i = 0; i < drzwi.length; i++) {
        var b = drzwi[i].getBoundingClientRect();
        var pop = stare[i];
        czapki.push({
          l: b.left,
          t: b.top,
          r: b.right,
          w: b.width,
          h: (pop && pop.h) || (1.5 + (i % 4) * 0.35),
          ziarno: (pop && pop.ziarno) || (i * 1.7 + 0.3)
        });
      }
      if (mq && mq.matches) rysujStatycznie();
    }
    function rysujStatycznie() {
      if (!platki.length) wypelnijPlatki(true);
      var i;
      for (i = 0; i < czapki.length; i++) {
        if (czapki[i].h < 1.5) czapki[i].h = 2.2 + (i % 5) * 0.4;
      }
      rysujKlatke(0, true);
    }
    function dopasuj() {
      if (!zyje) return;
      szer = window.innerWidth || document.documentElement.clientWidth || 320;
      wys = window.innerHeight || document.documentElement.clientHeight || 480;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      plotno.width = Math.max(1, Math.round(szer * dpr));
      plotno.height = Math.max(1, Math.round(wys * dpr));
      plotno.style.width = szer + "px";
      plotno.style.height = wys + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var stat = !!(mq && mq.matches);
      if (platki.length !== limitPledow(stat)) wypelnijPlatki(stat);
      zmierzCzapki();
      if (stat) rysujStatycznie();
    }
    function przypnij(wDialogu) {
      var cel = (wDialogu && dialog) ? dialog : (dialog && dialog.parentNode) || document.body;
      var przed = (wDialogu && dialog) ? dialog.firstChild : dialog;
      if (plotno.parentNode === cel) return;
      if (przed && przed.parentNode === cel) cel.insertBefore(plotno, przed);
      else cel.appendChild(plotno);
    }
    function rysujCzapke(c) {
      if (c.h < 0.5 || c.w < 8) return;
      if (c.t < -12 || c.t > wys + 8 || c.r < 0 || c.l > szer) return;
      ctx.beginPath();
      ctx.moveTo(c.l, c.t + 1.2);
      var n = 6;
      for (var i = 0; i <= n; i++) {
        var p = i / n;
        var x = c.l + c.w * p;
        var kop = Math.sin(p * Math.PI);
        var nier = 0.72 + 0.28 * Math.sin(c.ziarno + p * 7.2);
        ctx.lineTo(x, c.t - c.h * kop * nier);
      }
      ctx.lineTo(c.r, c.t + 1.2);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.fill();
    }
    function rysujKlatke(dt, statyczne) {
      ctx.clearRect(0, 0, szer, wys);
      var wDialogu = !!(dialog && dialog.open);
      var t = (ostCzas || 0) * 0.001;
      var wiatr = Math.sin(t * 0.35) * 8;
      var i, p, j, c, traf;
      if (!statyczne) {
        for (i = 0; i < platki.length; i++) {
          p = platki[i];
          p.faz += dt * (1.1 + p.kol * 0.5);
          p.x += (p.vx + wiatr + Math.sin(p.faz) * p.kol * 14) * dt;
          p.y += p.vy * dt;
          traf = false;
          if (!wDialogu) {
            for (j = 0; j < czapki.length; j++) {
              c = czapki[j];
              if (p.x >= c.l + 3 && p.x <= c.r - 3 && p.y >= c.t - 5 && p.y <= c.t + 7) {
                if (Math.random() < 0.45) {
                  c.h = Math.min(telefon() ? 6.5 : 9, c.h + p.r * 0.28);
                  traf = true;
                }
                break;
              }
            }
          }
          if (traf || p.y - p.r > wys + 6) {
            platki[i] = nowyPlatek(false);
            continue;
          }
          if (p.x < -10) p.x = szer + 8;
          else if (p.x > szer + 10) p.x = -8;
        }
      }
      for (i = 0; i < platki.length; i++) {
        p = platki[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + p.a.toFixed(3) + ")";
        ctx.fill();
      }
      if (!wDialogu) {
        for (i = 0; i < czapki.length; i++) rysujCzapke(czapki[i]);
      }
    }
    function klatka(ts) {
      raf = 0;
      if (!zyje || document.hidden) return;
      if (mq && mq.matches) { rysujStatycznie(); return; }
      if (!ostCzas) ostCzas = ts;
      var dt = Math.min(0.05, (ts - ostCzas) / 1000);
      ostCzas = ts;
      rysujKlatke(dt, false);
      raf = window.requestAnimationFrame(klatka);
    }
    function uruchomPetle() {
      if (!zyje || raf || document.hidden || (mq && mq.matches)) return;
      ostCzas = 0;
      raf = window.requestAnimationFrame(klatka);
    }
    function zatrzymajPetle() {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      ostCzas = 0;
    }
    function naRuch() {
      if (!zyje) return;
      dopasuj();
      if (mq && mq.matches) zatrzymajPetle();
      else uruchomPetle();
    }
    function naWidocznosc() {
      if (!zyje) return;
      if (document.hidden) zatrzymajPetle();
      else if (!(mq && mq.matches)) uruchomPetle();
    }
    function naDialog() {
      if (!zyje || !dialog) return;
      przypnij(dialog.open);
      if (!dialog.open) zmierzCzapki();
    }

    window.addEventListener("resize", dopasuj);
    window.addEventListener("scroll", zmierzCzapki, { passive: true, capture: true });
    document.addEventListener("visibilitychange", naWidocznosc);
    if (mq) {
      if (mq.addEventListener) mq.addEventListener("change", naRuch);
      else if (mq.addListener) mq.addListener(naRuch);
    }
    dopasuj();
    przypnij(!!(dialog && dialog.open));
    if (mq && mq.matches) rysujStatycznie();
    else uruchomPetle();
    if (dialog) dialog.addEventListener("toggle", naDialog);

    return {
      zatrzymaj: function () {
        zyje = false;
        zatrzymajPetle();
        window.removeEventListener("resize", dopasuj);
        window.removeEventListener("scroll", zmierzCzapki, { capture: true });
        document.removeEventListener("visibilitychange", naWidocznosc);
        if (mq) {
          if (mq.removeEventListener) mq.removeEventListener("change", naRuch);
          else if (mq.removeListener) mq.removeListener(naRuch);
        }
        if (dialog) dialog.removeEventListener("toggle", naDialog);
        if (plotno.parentNode) plotno.parentNode.removeChild(plotno);
      }
    };
  }

  function wstawGirlande() {
    var nag = document.querySelector("header.naglowek");
    if (!nag || nag.querySelector(".swieta-girlanda")) return;
    var g = document.createElement("div");
    g.className = "swieta-girlanda";
    g.setAttribute("aria-hidden", "true");
    var n = (window.innerWidth || 800) <= 600 ? 12 : 22;
    var html = "";
    for (var i = 0; i < n; i++) {
      html += '<span class="swieta-lampka" style="animation-delay:' + (i * 0.13).toFixed(2) + 's"></span>';
    }
    g.innerHTML = html;
    nag.appendChild(g);
  }
  function usunGirlande() {
    var g = document.querySelector(".swieta-girlanda");
    if (g && g.parentNode) g.parentNode.removeChild(g);
  }

  function wstawStopke(wlaczony) {
    var kontener = document.querySelector("footer.stopka .kontener");
    if (!kontener) return;
    var p = document.getElementById("swieta-akcent");
    var sezonLubParam = wSezonie() || parametr() !== null || wylaczoneRecznie();
    if (!sezonLubParam && !wlaczony) {
      if (p && p.parentNode) p.parentNode.removeChild(p);
      return;
    }
    if (!p) {
      p = document.createElement("p");
      p.id = "swieta-akcent";
      p.className = "swieta-akcent";
      var prawne = kontener.querySelector(".prawne");
      if (prawne) kontener.insertBefore(p, prawne);
      else kontener.appendChild(p);
    }
    var etykieta = wlaczony ? "Bez ozdób" : "Włącz ozdoby";
    var zdanie = wlaczony
      ? "Wesołych Świąt od Bursztyna."
      : "Ozdoby świąteczne są wyłączone.";
    p.innerHTML = zdanie + ' <button type="button" class="swieta-przelacznik" id="swieta-przelacznik">' + etykieta + "</button>";
    var btn = document.getElementById("swieta-przelacznik");
    if (btn) btn.addEventListener("click", przelacz);
  }


  var czapkaObs = null;
  var CZAPKA_SVG =
    '<svg class="swieta-czapka" viewBox="-40 -80 340 340" aria-hidden="true" focusable="false">' +
      '<g class="swieta-czapka-pochylenie" transform="rotate(-18 128 58)">' +
        '<path fill="#C31F2A" stroke="#8E1620" stroke-width="5" stroke-linejoin="round" d="' +
          'M86 60 C 92 18, 114 -22, 138 -32 C 168 -44, 208 -16, 222 24 ' +
          'C 228 44, 220 62, 204 56 C 176 46, 154 52, 128 60 C 110 64, 96 64, 86 60 Z"/>' +
        '<path fill="#9A1822" opacity=".22" d="M138 -32 C 160 -28, 188 8, 208 44 C 196 28, 168 6, 138 -32 Z"/>' +
        '<ellipse cx="128" cy="62" rx="18" ry="7" fill="#9A1822" opacity=".18"/>' +
        '<ellipse cx="128" cy="58" rx="50" ry="15" fill="#F7F3EC" stroke="#E2DBD0" stroke-width="3.5"/>' +
        '<g class="swieta-pompon-zawias" transform="translate(214 32)">' +
          '<g class="swieta-pompon">' +
            '<circle r="15" fill="#F7F3EC" stroke="#E2DBD0" stroke-width="3.5"/>' +
            '<circle cx="-4" cy="-4" r="5" fill="#fff" opacity=".85"/>' +
          '</g>' +
        '</g>' +
      '</g>' +
    '</svg>';

  function toLogoBursztynka(img) {
    var src = img.getAttribute("src") || "";
    return /logo\.(svg|png)(\?|$)/.test(src);
  }
  function zalozCzapke(img) {
    if (!toLogoBursztynka(img) || img.closest(".swieta-bursztynek")) return;
    var wrap = document.createElement("span");
    wrap.className = "swieta-bursztynek";
    var wAttr = parseInt(img.getAttribute("width"), 10) || 0;
    if (img.classList.contains("hero-logo")) wrap.classList.add("swieta-bursztynek-hero");
    else if (img.closest("a.marka")) wrap.classList.add("swieta-bursztynek-marka");
    else if (img.closest(".wydanie-gora")) wrap.classList.add("swieta-bursztynek-wydanie");
    else if (wAttr >= 90 || img.offsetWidth >= 90) wrap.classList.add("swieta-bursztynek-duzy");
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    wrap.insertAdjacentHTML("beforeend", CZAPKA_SVG);
  }
  function zalozCzapki() {
    var imgs = document.querySelectorAll('img[src*="logo.svg"], img[src*="logo.png"]');
    for (var i = 0; i < imgs.length; i++) zalozCzapke(imgs[i]);
  }
  function zdejmijCzapki() {
    var listy = document.querySelectorAll(".swieta-bursztynek");
    for (var i = 0; i < listy.length; i++) {
      var wrap = listy[i];
      var img = wrap.querySelector("img");
      if (img && wrap.parentNode) wrap.parentNode.insertBefore(img, wrap);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }
  }
  function obserwujCzapki() {
    if (czapkaObs || !window.MutationObserver) return;
    czapkaObs = new MutationObserver(function () { zalozCzapki(); });
    czapkaObs.observe(document.body, { childList: true, subtree: true });
  }
  function przestanzObserwujCzapki() {
    if (!czapkaObs) return;
    czapkaObs.disconnect();
    czapkaObs = null;
  }

  function zastosuj() {
    var on = maBycWlaczony();
    var html = document.documentElement;
    if (on) html.classList.add("swieta");
    else html.classList.remove("swieta");
    if (on) {
      wstawGirlande();
      if (!sniegSter) sniegSter = uruchomSnieg();
      zalozCzapki();
      obserwujCzapki();
    } else {
      przestanzObserwujCzapki();
      zdejmijCzapki();
      usunGirlande();
      if (sniegSter) { sniegSter.zatrzymaj(); sniegSter = null; }
    }
    wstawStopke(on);
  }
  function przelacz() {
    var on = document.documentElement.classList.contains("swieta");
    zapiszWylaczenie(on);
    zastosuj();
  }

  zastosuj();
})();
