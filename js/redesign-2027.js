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
    nowosci: { panel: $("#pasek-panel-nowosci"), btn: $("#pasek-nowosci") },
    asystent: { panel: $("#pasek-panel-asystent"), btn: $("#pasek-asystent") }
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
    else if (nazwa === "asystent") { var ai = $("#asystent-input"); if (ai) ai.focus(); }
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
  $$("#pasek-panel-menu a[data-strona], .pasek-skroty a[href]").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    var cel = a.getAttribute("data-strona") || href;
    if (cel === PLIK && !href.includes("#")) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  /* ---------- Wyszukiwarka ---------- */
  var STRONY = [
    { plik: "index.html", nazwa: "Strona główna" },
    { plik: "pobierz.html", nazwa: "Pobierz" },
    { plik: "zapowiedz-1-7.html", nazwa: "Zapowiedź 1.7" },
    { plik: "poradniki.html", nazwa: "Poradniki" },
    { plik: "galeria.html", nazwa: "Galeria zrzutów" },
    { plik: "porownanie.html", nazwa: "Full czy Lite" },
    { plik: "zglos-blad.html", nazwa: "Zgłaszanie błędów" },
    { plik: "faq.html", nazwa: "FAQ" },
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

  /* ---------- Asystent Bursztyn (lokalny pomocnik, zero API / zero sieci) ---------- */
  var BAZA_ASYSTENTA = [
    {
      tytul: "Nagranie pendrive’a",
      slowa: ["pendrive", "usb", "nagrac", "nagranie", "rufus", "etcher", "balena", "iso", "rozruch", "boot", "bursztyn na usb", "zapisac", "wgrac"],
      odp: "Na Windowsie użyj programu Rufus lub balenaEtcher i wskaż pobrany plik ISO. Jeśli już masz Bursztyn OS (od 1.6), otwórz z menu wbudowane narzędzie „Bursztyn na USB” — samo wykrywa tylko wymienne pendrive’y i chroni dysk systemowy.",
      linki: [{ tekst: "Czytaj więcej: Poradnik pendrive", href: "poradniki.html#pendrive" }, { tekst: "Sprawdź SHA-256", href: "pobierz.html#sprawdz" }]
    },
    {
      tytul: "Dual boot i Windows",
      slowa: ["windows", "dual", "boot", "obok", "usunie", "wykasuje", "dane", "partycja", "grub", "linux", "kubuntu", "zastap", "instalacja", "zainstalowac"],
      odp: "Instalacja nie musi usuwać Windowsa ani innego Linuxa. Instalator ma opcje „Zainstaluj obok” oraz „Zastąp partycję”, a menu startowe GRUB po instalacji pokazuje oba systemy. Przed instalacją i tak warto zrobić kopię zapasową ważnych plików.",
      linki: [{ tekst: "Czytaj więcej: Dual boot krok po kroku", href: "poradniki.html#dual-boot" }, { tekst: "FAQ: Czy usunie Windowsa?", href: "faq.html#faq-windows" }]
    },
    {
      tytul: "Full czy Lite i wymagania",
      slowa: ["full", "lite", "pelna", "ktora", "edycja", "wybrac", "roznica", "porownanie", "ram", "pamiec", "wymagania", "stary", "slaby", "laptop", "komputer", "vaio", "rozmiar", "gb"],
      odp: "Pełna (Full) ma aplikacje KDE (Dolphin, Konsole, Kate) i instalator Calamares — polecamy ją od ok. 4 GB RAM (ISO 1.6.1 ok. 2,0 GB). Lite ma lekkie aplikacje GTK, wyłączone animacje okien i mniejszy obraz ISO (1.6.1 ok. 1,3 GB). Obie działają na 64-bitowych laptopach, m.in. na testowym Sony VAIO (Core i3 2. gen., 3,8 GB RAM).",
      linki: [{ tekst: "Czytaj więcej: Full czy Lite", href: "porownanie.html" }, { tekst: "FAQ: Stary laptop", href: "faq.html#faq-stary-laptop" }]
    },
    {
      tytul: "Zapowiedź Bursztyn OS 1.7",
      slowa: ["1.7", "17", "nowa wersja", "kiedy", "premiera", "data", "zapowiedz", "pasek", "przypnij", "podglad", "schowek", "super+v", "sprzatanie", "dysk", "co nowego"],
      odp: "Bursztyn OS 1.7 jest w trakcie testów i pojawi się wkrótce (nie ma jeszcze ustalonej daty wydania). Wprowadza jeden dolny pasek zadań, „Przypnij do paska” z menu, podgląd okien po najechaniu, historię schowka pod Super+V, okno „Co nowego w 1.7” i nową aplikację „Sprzątanie” do zwalniania miejsca na dysku.",
      linki: [{ tekst: "Czytaj więcej: Zapowiedź 1.7", href: "zapowiedz-1-7.html" }, { tekst: "FAQ: Co z wersją 1.7?", href: "faq.html#faq-17" }]
    },
    {
      tytul: "Aktualizacje i Poprawki Bursztyn",
      slowa: ["aktualizacja", "aktualizacje", "aktualizowac", "update", "poprawki", "1.6.1", "nowa wersja", "centrum aktualizacji", "deb"],
      odp: "System sam sprawdza aktualizacje codziennie. Zwykłe aktualizacje zainstalujesz jednym kliknięciem w Centrum aktualizacji, poprawki między małymi wersjami przez „Poprawki Bursztyn” w menu, a o dużym wydaniu poinformuje przycisk „★ Nowa wersja” — wszystko bez terminala.",
      linki: [{ tekst: "Czytaj więcej: Pierwsze kroki", href: "poradniki.html#pierwsze-kroki" }, { tekst: "FAQ: Jak aktualizować?", href: "faq.html#faq-aktualizacje" }]
    },
    {
      tytul: "Czy potrzebny jest terminal?",
      slowa: ["terminal", "konsola", "komendy", "polecenia", "trudny", "poczatkujacy", "klik", "graficznie"],
      odp: "Nie — po instalacji nie trzeba używać terminala. Instalator, Sklep z aplikacjami, Centrum ustawień, aktualizacje, Poprawki Bursztyn, Bursztyn na USB i nowe Sprzątanie działają w zwykłych oknach.",
      linki: [{ tekst: "Czytaj więcej: FAQ o terminalu", href: "faq.html#faq-terminal" }, { tekst: "Pierwsze kroki po instalacji", href: "poradniki.html#pierwsze-kroki" }]
    },
    {
      tytul: "Gry, Steam i Tryb gracza",
      slowa: ["gry", "gra", "grac", "steam", "minecraft", "roblox", "sober", "lutris", "heroic", "prism", "tryb gracza", "proton"],
      odp: "Gry i launchery (m.in. przez Sklep z aplikacjami oraz Flatpak / Flathub) działają w Bursztyn OS. Wbudowany Tryb gracza automatycznie wyłącza efekty okien i powiadomienia po uruchomieniu gier pełnoekranowych (m.in. Steam, Heroic, Lutris, Bottles, Prism, Minecraft, Sober).",
      linki: [{ tekst: "Czytaj więcej: FAQ o grach", href: "faq.html#faq-gry" }, { tekst: "Pierwsze kroki: Tryb gracza", href: "poradniki.html#pierwsze-kroki" }]
    },
    {
      tytul: "Czy Bursztyn OS jest za darmo?",
      slowa: ["darmo", "darmowy", "cena", "koszt", "platny", "licencja", "pieniadze", "kupic", "free"],
      odp: "Tak, Bursztyn OS jest całkowicie darmowy. Bazuje na wolnym oprogramowaniu Debiana 13 (trixie) oraz własnych motywach i narzędziach projektu.",
      linki: [{ tekst: "Czytaj więcej: FAQ", href: "faq.html#faq-darmo" }]
    },
    {
      tytul: "Skąd pobrać Bursztyn OS?",
      slowa: ["pobrac", "pobierz", "download", "link", "skad", "sha", "sha256", "suma", "kontrolna", "github releases"],
      odp: "Oficjalne obrazy ISO (Pełna i Lite) pobierzesz wyłącznie ze strony Pobierz (pliki pochodzą z GitHub Releases projektu). Do każdego obrazu podajemy sumę kontrolną SHA-256.",
      linki: [{ tekst: "Przejdź do Pobierz", href: "pobierz.html" }, { tekst: "FAQ: Skąd pobrać?", href: "faq.html#faq-pobieranie" }]
    },
    {
      tytul: "Zgłaszanie błędów i pomysłów",
      slowa: ["blad", "bledy", "bug", "problem", "nie dziala", "zepsulo", "zglosic", "zglos", "issues", "github", "pomysl", "propozycja", "kontakt"],
      odp: "Błędy i pomysły zgłaszaj przez GitHub Issues — mamy gotowe polskie formularze. Podaj wersję, edycję (Pełna/Lite), kroki do odtworzenia i (opcjonalnie) dane sprzętu skopiowane z aplikacji „O systemie”.",
      linki: [{ tekst: "Czytaj więcej: Zgłaszanie błędów", href: "zglos-blad.html" }, { tekst: "Otwórz GitHub Issues", href: "https://github.com/dawidrosa026-lang/bursztyn-os/issues/new/choose" }]
    },
    {
      tytul: "Telefon, tryb nocny i Sklep",
      slowa: ["telefon", "android", "kde connect", "scrcpy", "tryb nocny", "oczy", "sklep", "aplikacje", "flatpak", "flathub", "centrum", "ustawienia", "pierwsze kroki"],
      odp: "Po instalacji zajrzyj do Centrum ustawień (wygląd, Tryb nocny, efekty), Sklepu z aplikacjami (ponad 40 programów i Flatpak/Flathub) oraz narzędzi do telefonu z Androidem: KDE Connect (powiadomienia i pliki) i podglądu ekranu scrcpy.",
      linki: [{ tekst: "Czytaj więcej: Pierwsze kroki", href: "poradniki.html#pierwsze-kroki" }]
    },
    {
      tytul: "Galeria zrzutów ekranu",
      slowa: ["galeria", "zrzuty", "zrzut", "screeny", "wyglada", "wyglad", "obrazki", "zdjecia", "pulpit"],
      odp: "Wszystkie zrzuty ekranu — z wersji Pełnej, Lite oraz testowej 1.7 — zebraliśmy w Galerii z podpisami i powiększeniem.",
      linki: [{ tekst: "Otwórz Galerię zrzutów", href: "galeria.html" }]
    }
  ];

  function znajdzOdpowiedzAsystenta(pytanie) {
    var q = bezOgonkow(pytanie).replace(/[^a-z0-9.+\s]/g, " ").trim();
    if (!q) return null;
    var slowa = q.split(/\s+/).filter(function (s) { return s.length >= 2; });
    var najlepszy = null, maxWynik = 0;
    BAZA_ASYSTENTA.forEach(function (poz) {
      var wynik = 0;
      poz.slowa.forEach(function (kw) {
        if (q.indexOf(kw) !== -1) wynik += kw.indexOf(" ") !== -1 ? 5 : 3;
        slowa.forEach(function (w) {
          if (kw === w) wynik += 3;
          else if (w.length >= 4 && (kw.indexOf(w) === 0 || w.indexOf(kw) === 0)) wynik += 2;
        });
      });
      if (wynik > maxWynik) { maxWynik = wynik; najlepszy = poz; }
    });
    return maxWynik >= 2 ? najlepszy : null;
  }

  var asystentForm = $("#asystent-form");
  var asystentRozmowa = $("#asystent-rozmowa");
  var asystentInput = $("#asystent-input");
  function dodajDymek(kto, tekst, linki) {
    if (!asystentRozmowa) return;
    var d = document.createElement("div");
    d.className = "asystent-dymek " + kto;
    var p = document.createElement("p");
    p.textContent = tekst;
    d.appendChild(p);
    if (linki && linki.length) {
      var zr = document.createElement("div");
      zr.className = "asystent-zrodlo";
      linki.forEach(function (l) {
        var a = document.createElement("a");
        a.href = l.href;
        a.textContent = l.tekst + " →";
        if (/^https?:/.test(l.href)) { a.target = "_blank"; a.rel = "noopener"; }
        zr.appendChild(a);
      });
      d.appendChild(zr);
    }
    asystentRozmowa.appendChild(d);
    asystentRozmowa.scrollTop = asystentRozmowa.scrollHeight;
  }
  function zapytajAsystenta(tresc) {
    var q = String(tresc || "").trim();
    if (!q) return;
    dodajDymek("ty", q);
    var traf = znajdzOdpowiedzAsystenta(q);
    if (traf) {
      dodajDymek("bot", traf.odp, traf.linki);
    } else {
      dodajDymek(
        "bot",
        "Nie znalazłem pewnej odpowiedzi na to pytanie w naszych poradnikach. Sprawdź najczęstsze pytania albo zapytaj przez GitHub Issues.",
        [
          { tekst: "Najczęstsze pytania (FAQ)", href: "faq.html" },
          { tekst: "Zgłoś problem / zapytaj na GitHubie", href: "zglos-blad.html" }
        ]
      );
    }
  }
  if (asystentForm && asystentInput) {
    asystentForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = asystentInput.value;
      asystentInput.value = "";
      zapytajAsystenta(v);
      asystentInput.focus();
    });
    $$(".asystent-chip").forEach(function (btn) {
      btn.addEventListener("click", function () { zapytajAsystenta(btn.textContent); });
    });
  }

  /* ---------- Filtry galerii (galeria.html) ---------- */
  var filtry = $$(".galeria-filtry .filtr-btn");
  if (filtry.length) {
    var kartyGal = $$("#galeria-siatka .zrzut");
    var licznikGal = $("#galeria-licznik");
    function filtrujGalerie(kat) {
      var ile = 0;
      kartyGal.forEach(function (el) {
        var pasuje = kat === "wszystkie" || el.getAttribute("data-kat") === kat;
        el.hidden = !pasuje;
        if (pasuje) ile++;
      });
      if (licznikGal) licznikGal.textContent = "Wyświetlono zrzutów: " + ile;
    }
    filtry.forEach(function (b) {
      b.addEventListener("click", function () {
        filtry.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        filtrujGalerie(b.getAttribute("data-filtr") || "wszystkie");
      });
    });
  }
})();
