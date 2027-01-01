/* Bursztyn OS – dolny pasek nawigacji strony (redesign 2027).
   Menu z logo, „Szukaj” (po sekcjach wszystkich podstron), zegar z datą,
   przełącznik motywu jasny/ciemny i szuflada „Co nowego”. Bez bibliotek. */
(function () {
  "use strict";
  var pasek = document.getElementById("pasek-strony");
  if (!pasek) return;
  var html = document.documentElement;
  var PLIK = (location.pathname.split("/").pop() || "index.html");

  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function bezOgonkow(s) { return String(s).toLowerCase().replace(/[ąćęłńóśźż]/g, function (c) { return "acelnoszz"["ąćęłńóśźż".indexOf(c)]; }); }

  /* ---------- Motyw ---------- */
  var MOTYW_KLUCZ = "bursztyn-motyw-strony";
  var btnMotyw = $("#pasek-motyw");
  function ustawMotyw(m, zapisz) {
    if (m === "jasny") html.setAttribute("data-motyw", "jasny"); else html.removeAttribute("data-motyw");
    if (btnMotyw) {
      var jasny = m === "jasny";
      btnMotyw.setAttribute("aria-pressed", jasny ? "true" : "false");
      btnMotyw.setAttribute("aria-label", jasny ? "Włącz ciemny motyw" : "Włącz jasny motyw");
      btnMotyw.title = jasny ? "Ciemny motyw" : "Jasny motyw";
    }
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", m === "jasny" ? "#fbf4e8" : "#140d07");
    if (zapisz) { try { localStorage.setItem(MOTYW_KLUCZ, m); } catch (e) {} }
  }
  var zapisany = null;
  try { zapisany = localStorage.getItem(MOTYW_KLUCZ); } catch (e) {}
  ustawMotyw(zapisany === "jasny" ? "jasny" : "ciemny", false);
  if (btnMotyw) btnMotyw.addEventListener("click", function () {
    ustawMotyw(html.getAttribute("data-motyw") === "jasny" ? "ciemny" : "jasny", true);
  });

  /* ---------- Zegar (czas polski) ---------- */
  var zegar = $("#pasek-zegar");
  function tyk() {
    if (!zegar) return;
    var t = new Date(), g, d;
    try {
      g = new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" }).format(t);
      d = new Intl.DateTimeFormat("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Warsaw" }).format(t);
    } catch (e) {
      g = ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2);
      d = ("0" + t.getDate()).slice(-2) + "." + ("0" + (t.getMonth() + 1)).slice(-2) + "." + t.getFullYear();
    }
    $(".godz", zegar).textContent = g;
    $(".data", zegar).textContent = d;
    zegar.setAttribute("datetime", t.toISOString());
    var pelna;
    try { pelna = new Intl.DateTimeFormat("pl-PL", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Warsaw" }).format(t); } catch (e) { pelna = g + " " + d; }
    zegar.setAttribute("aria-label", pelna);
  }
  tyk();
  setInterval(tyk, 15000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tyk(); });

  /* ---------- Panele ---------- */
  var panele = {
    menu: { panel: $("#pasek-panel-menu"), btn: $("#pasek-menu") },
    szukaj: { panel: $("#pasek-panel-szukaj"), btn: $("#pasek-szukaj") },
    nowosci: { panel: $("#pasek-panel-nowosci"), btn: $("#pasek-nowosci") }
  };
  var otwarty = null;
  function zamknij(wrocFokus) {
    if (!otwarty) return;
    var p = panele[otwarty];
    p.panel.hidden = true;
    p.btn.setAttribute("aria-expanded", "false");
    if (wrocFokus) p.btn.focus();
    otwarty = null;
  }
  function otworz(nazwa) {
    if (otwarty === nazwa) { zamknij(true); return; }
    zamknij(false);
    var p = panele[nazwa];
    if (!p.panel) return;
    p.panel.hidden = false;
    p.btn.setAttribute("aria-expanded", "true");
    otwarty = nazwa;
    if (nazwa === "szukaj") { przygotujIndeks(); var i = $("#pasek-szukaj-input"); if (i) { i.focus(); i.select(); } }
    else if (nazwa === "nowosci") { wczytajNowosci(); var z = $(".pasek-zamknij", p.panel); if (z) z.focus(); }
    else { var a = $("a", p.panel); if (a) a.focus(); }
  }
  Object.keys(panele).forEach(function (n) {
    var p = panele[n];
    if (!p.btn || !p.panel) return;
    p.btn.addEventListener("click", function () { otworz(n); });
    $$(".pasek-zamknij", p.panel).forEach(function (z) { z.addEventListener("click", function () { zamknij(true); }); });
  });
  document.addEventListener("click", function (ev) {
    if (!otwarty) return;
    var p = panele[otwarty];
    if (p.panel.contains(ev.target) || p.btn.contains(ev.target)) return;
    zamknij(false);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && otwarty) { ev.preventDefault(); zamknij(true); return; }
    /* Skrót Ctrl+K / Cmd+K otwiera wyszukiwarkę */
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === "k" || ev.key === "K")) {
      ev.preventDefault(); if (otwarty !== "szukaj") otworz("szukaj"); else { var i = $("#pasek-szukaj-input"); if (i) i.focus(); }
    }
    /* Pułapka fokusu w otwartym panelu: Tab krąży po panelu i jego przycisku */
    if (ev.key === "Tab" && otwarty) {
      var p = panele[otwarty];
      var f = [p.btn].concat($$('a[href],button:not([disabled]),input,summary,[tabindex]:not([tabindex="-1"])', p.panel)).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var idx = f.indexOf(document.activeElement);
      if (ev.shiftKey && idx <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && (idx === f.length - 1 || idx === -1)) { ev.preventDefault(); f[0].focus(); }
    }
  });
  /* Strzałki w menu */
  var listaMenu = $("#pasek-panel-menu");
  if (listaMenu) listaMenu.addEventListener("keydown", function (ev) {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    var a = $$("a", listaMenu), i = a.indexOf(document.activeElement);
    if (i < 0) return;
    ev.preventDefault();
    a[(i + (ev.key === "ArrowDown" ? 1 : a.length - 1)) % a.length].focus();
  });

  /* Oznacz bieżącą stronę w menu */
  $$("#pasek-panel-menu a[data-strona]").forEach(function (a) {
    if (a.getAttribute("data-strona") === PLIK && !a.getAttribute("href").includes("#")) a.setAttribute("aria-current", "page");
  });

  /* ---------- Wyszukiwarka ---------- */
  var STRONY = [
    { plik: "index.html", nazwa: "Strona główna" },
    { plik: "pobierz.html", nazwa: "Pobierz" },
    { plik: "aktualnosci.html", nazwa: "Aktualności" },
    { plik: "o-projekcie.html", nazwa: "O projekcie" }
  ];
  var indeks = null, indeksObietnica = null;
  function tekstEl(el) {
    var k = el.cloneNode(true);
    $$("script,style,noscript,svg,canvas", k).forEach(function (x) { x.remove(); });
    return (k.textContent || "").replace(/\s+/g, " ").trim();
  }
  function wpisyZDokumentu(doc, strona) {
    var out = [], main = doc.querySelector("main") || doc.body;
    var sekcje = $$("section", main);
    if (!sekcje.length) sekcje = [main];
    sekcje.forEach(function (s, si) {
      var naglowki = $$("h1,h2,h3", s);
      var tytulSekcji = naglowki.length ? tekstEl(naglowki[0]) : strona.nazwa;
      var idSekcji = s.id || (naglowki[0] && naglowki[0].id) || "";
      var tresc = tekstEl(s);
      out.push({ strona: strona, tytul: tytulSekcji, id: idSekcji, tekst: tresc, szukaj: bezOgonkow(tytulSekcji + " " + tresc) });
      naglowki.forEach(function (h, hi) {
        if (hi === 0 && h.tagName !== "H3") return;
        var t = tekstEl(h);
        if (!t || t === tytulSekcji) return;
        var rodzic = h.closest("article,details,.karta") || h.parentElement;
        var opis = rodzic ? tekstEl(rodzic) : t;
        var id = h.id || (rodzic && rodzic.id) || idSekcji;
        out.push({ strona: strona, tytul: t, id: id, tekst: opis, sekcja: tytulSekcji, szukaj: bezOgonkow(t + " " + opis) });
      });
    });
    return out;
  }
  function przygotujIndeks() {
    if (indeksObietnica) return indeksObietnica;
    var stan = $("#pasek-szukaj-stan");
    indeks = [];
    var zadania = STRONY.map(function (s) {
      if (s.plik === PLIK) { indeks = indeks.concat(wpisyZDokumentu(document, s)); return Promise.resolve(); }
      return fetch(s.plik).then(function (r) { if (!r.ok) throw new Error(s.plik); return r.text(); }).then(function (t) {
        var doc = new DOMParser().parseFromString(t, "text/html");
        indeks = indeks.concat(wpisyZDokumentu(doc, s));
      }).catch(function () {});
    });
    indeksObietnica = Promise.all(zadania).then(function () {
      if (stan && !($("#pasek-szukaj-input") || {}).value) stan.textContent = "Wpisz słowo, np. „tapety”, „SHA-256” albo „KDE Connect”.";
      var i = $("#pasek-szukaj-input"); if (i && i.value) szukaj(i.value);
    });
    return indeksObietnica;
  }
  function fragment(tekst, q) {
    var i = bezOgonkow(tekst).indexOf(q);
    if (i < 0) return tekst.slice(0, 110);
    var start = Math.max(0, i - 40);
    return (start ? "…" : "") + tekst.slice(start, start + 120) + (start + 120 < tekst.length ? "…" : "");
  }
  function podswietlTekst(tekst, q) {
    var b = bezOgonkow(tekst), out = "", last = 0, i;
    if (!q) return esc(tekst);
    while ((i = b.indexOf(q, last)) >= 0) {
      out += esc(tekst.slice(last, i)) + "<mark>" + esc(tekst.slice(i, i + q.length)) + "</mark>";
      last = i + q.length;
    }
    return out + esc(tekst.slice(last));
  }
  function szukaj(fraza) {
    var lista = $("#pasek-wyniki"), stan = $("#pasek-szukaj-stan");
    if (!lista) return;
    var q = bezOgonkow(fraza.trim());
    lista.innerHTML = "";
    if (!q) { if (stan) stan.textContent = indeks ? "Wpisz słowo, np. „tapety”, „SHA-256” albo „KDE Connect”." : "Wczytuję…"; return; }
    if (!indeks) return;
    var slowa = q.split(/\s+/);
    var wyniki = indeks.filter(function (w) { return slowa.every(function (s) { return w.szukaj.indexOf(s) >= 0; }); });
    wyniki.forEach(function (w) {
      var t = bezOgonkow(w.tytul), pkt = 0;
      slowa.forEach(function (s) { if (t.indexOf(s) >= 0) pkt += 5; if (t.indexOf(s) === 0) pkt += 3; });
      if (w.strona.plik === PLIK) pkt += 1;
      w._pkt = pkt;
    });
    wyniki.sort(function (a, b) { return b._pkt - a._pkt; });
    var widziane = {};
    wyniki = wyniki.filter(function (w) { var k = w.strona.plik + "#" + w.id + "|" + w.tytul; if (widziane[k]) return false; widziane[k] = 1; return true; }).slice(0, 12);
    if (stan) stan.textContent = wyniki.length ? "Znaleziono: " + wyniki.length + (wyniki.length === 12 ? "+" : "") : "Nic nie znaleziono. Spróbuj innego słowa.";
    wyniki.forEach(function (w) {
      var li = document.createElement("li");
      var href = (w.strona.plik === PLIK ? "" : w.strona.plik) + (w.id ? "#" + w.id : (w.strona.plik === PLIK ? "#tresc" : ""));
      if (w.strona.plik === PLIK && !w.id) href = "#tresc";
      li.innerHTML = '<a href="' + esc(href || w.strona.plik) + '"><span class="gdzie">' + esc(w.strona.nazwa) + (w.sekcja ? " › " + esc(w.sekcja) : "") + '</span>' +
        '<span>' + podswietlTekst(w.tytul, slowa[0]) + '</span><span class="fragment">' + esc(fragment(w.tekst, slowa[0])) + "</span></a>";
      var a = $("a", li);
      a.addEventListener("click", function (ev) {
        zamknij(false);
        if (w.strona.plik === PLIK) {
          var cel = w.id ? document.getElementById(w.id) : document.getElementById("tresc");
          if (cel) {
            ev.preventDefault();
            var d = cel.closest("details"); if (d) d.open = true;
            if (cel.tagName === "DETAILS") cel.open = true;
            cel.scrollIntoView({ block: "start" });
            history.replaceState(null, "", w.id ? "#" + w.id : location.pathname);
            cel.classList.remove("pasek-podswietl"); void cel.offsetWidth; cel.classList.add("pasek-podswietl");
            if (!cel.hasAttribute("tabindex")) cel.setAttribute("tabindex", "-1");
            cel.focus({ preventScroll: true });
          }
        }
      });
      lista.appendChild(li);
    });
  }
  var pole = $("#pasek-szukaj-input");
  if (pole) {
    pole.addEventListener("input", function () { szukaj(pole.value); });
    pole.addEventListener("keydown", function (ev) {
      var a = $$("#pasek-wyniki a");
      if (ev.key === "ArrowDown" && a.length) { ev.preventDefault(); a[0].focus(); }
      else if (ev.key === "Enter" && a.length) { ev.preventDefault(); a[0].click(); }
    });
  }
  var wynikiEl = $("#pasek-wyniki");
  if (wynikiEl) wynikiEl.addEventListener("keydown", function (ev) {
    var a = $$("a", wynikiEl), i = a.indexOf(document.activeElement);
    if (i < 0) return;
    if (ev.key === "ArrowDown") { ev.preventDefault(); (a[i + 1] || a[i]).focus(); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); if (i === 0) pole.focus(); else a[i - 1].focus(); }
  });

  /* ---------- Co nowego ---------- */
  var nowosciWczytane = false;
  function dataPl(iso) {
    var M = ["stycznia","lutego","marca","kwietnia","maja","czerwca","lipca","sierpnia","września","października","listopada","grudnia"];
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? (+m[3]) + " " + M[+m[2] - 1] + " " + m[1] : (iso || "");
  }
  function wczytajNowosci() {
    if (nowosciWczytane) return;
    nowosciWczytane = true;
    var cel = $("#pasek-nowosci-lista");
    if (!cel) return;
    fetch("manifest.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("manifest"); return r.json(); }).then(function (d) {
      var h = (d.historia || []).slice(0, 5);
      var s = '<article class="pasek-nowosc wkrotce"><h3><span aria-hidden="true">✦</span> Wkrótce: Bursztyn OS 1.7</h3><p>Nowy, jeden pasek zadań na dole ekranu zamiast górnego panelu. Jeszcze nie wydana – obecnie dostępna jest wersja 1.6.1.</p></article>';
      h.forEach(function (w) {
        var zmiany = Array.isArray(w.zmiany) ? w.zmiany.join(" ") : String(w.zmiany || "");
        s += '<article class="pasek-nowosc"><h3>Bursztyn OS ' + esc(w.wersja) + (w.wersja === d.wersja ? ' <span class="znaczek gotowe">Aktualna</span>' : "") + ' <time datetime="' + esc(w.data) + '">' + esc(dataPl(w.data)) + "</time></h3><p>" + esc(zmiany) + "</p></article>";
      });
      cel.innerHTML = s;
    }).catch(function () {
      nowosciWczytane = false;
      cel.innerHTML = '<p>Nie udało się wczytać listy zmian. Zobacz <a href="aktualnosci.html">Aktualności</a>.</p>';
    });
  }

  /* Podświetlenie celu po przejściu z wyszukiwarki innej strony – nic nie trzeba robić. */
})();
