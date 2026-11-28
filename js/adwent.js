/* Bursztyn OS – kalendarz adwentowy 2026 (Europe/Warsaw). */
(function () {
  "use strict";

  var ROK = 2026;
  var START = "2026-12-01";
  var KONIEC = "2026-12-24";
  var KLUCZ_OTWARTE = "bursztyn-adwent-2026-otwarte";
  var KLUCZ_ZROBIONE = "bursztyn-adwent-2026-zrobione";
  var KLUCZ_WYCISZ = "bursztyn-adwent-2026-mikolaj-wyciszony";
  var KLUCZ_IMIE = "bursztyn-adwent-2026-imie";
  var IMIE_ANON = "__anon__";
  var IMIE_MAX = 30;
  var CZAS_OTWARCIA = 750;
  var MIESIACE = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];

  var WYZWANIA = [
    { tytul: "Nowa tapeta",
      tresc: "Otwórz program <strong>Tapety</strong> — znajdziesz go w Menu Bursztyn i na ekranie powitalnym. Kliknij miniaturę, a potem „Ustaw tapetę”. Możesz też wczytać własny plik. Domyślna tapeta Bursztyna zostaje na liście, więc zawsze wrócisz do niej jednym kliknięciem." },
    { tytul: "Coś ze Sklepu",
      tresc: "Otwórz <strong>Sklep z aplikacjami</strong> (Menu Bursztyn albo ekran powitalny) i zainstaluj jeden program, którego jeszcze nie masz. Na dobry początek sprawdzają się <strong>VLC</strong>, <strong>LibreOffice</strong> albo <strong>GIMP</strong> — wszystkie są w Sklepie, z przyciskiem Zainstaluj, bez żadnych poleceń w terminalu." },
    { tytul: "Tryb nocny",
      tresc: "Włącz <strong>Tryb nocny</strong>. Program jest w Menu Bursztyn, a na pasku masz też przycisk. Barwy ekranu zrobią się cieplejsze — automatycznie od zachodu do wschodu słońca albo zawsze, jak wolisz. Wieczorem oczy od razu odpoczywają." },
    { tytul: "O systemie",
      tresc: "Otwórz <strong>O systemie</strong> i zerknij, co o Twoim komputerze wie Bursztyn: wersję, edycję, jądro, procesor, pamięć i dysk. Przyda się przycisk „Kopiuj informacje”, gdy kiedyś będziesz zgłaszać błąd albo po prostu chcesz mieć te dane pod ręką." },
    { tytul: "Premiera 1.6",
      tresc: "Dziś w kalendarzu wypada planowana premiera <strong>Bursztyn OS 1.6</strong>. Wejdź na stronę projektu albo — jeśli zobaczysz powiadomienie <strong>★ Nowa wersja</strong> — sprawdź, co przygotowaliśmy. Gdy nowe wydanie będzie już dostępne, poczytaj nowości i zobacz, co się zmieniło. Jeśli 1.6 masz już zainstalowane, po prostu rozglądnij się po systemie. Nic nie musisz instalować na siłę: wystarczy zajrzeć i ocenić." },
    { tytul: "Menu Bursztyn",
      tresc: "Otwórz <strong>Menu Bursztyn</strong> i przejdź się po kategoriach. Spróbuj wyszukiwarki w menu, zajrzyj do ostatnio używanych programów i — jeśli chcesz — dodaj jeden skrót do ulubionych. To dobry moment, żeby znaleźć coś, czego dawno nie otwierałeś." },
    { tytul: "Partia pasjansa",
      tresc: "W Menu Bursztyn otwórz kategorię <strong>Gry</strong> i zagraj jedną rundę pasjansa (jest i w Full, i w Lite) albo inną grę, którą masz już w systemie. Bez instalacji, bez pośpiechu — mała grudniowa przerwa przy bursztynowym pulpicie." },
    { tytul: "Zrzut ekranu",
      tresc: "Zrób zrzut swojego pulpitu. W <strong>1.6</strong> wystarczy klawisz <strong>Print</strong> (cały ekran), <strong>Alt+Print</strong> (okno) albo <strong>Super+Shift+S</strong> (fragment). Plik ląduje w folderze Obrazy/Zrzuty ekranu, a powiadomienie pozwala od razu otworzyć zrzut albo pokazać go w folderze. W <strong>1.5</strong> w edycji Full użyj programu Spectacle, a w Lite — Zrzuty ekranu." },
    { tytul: "Muzyka w Rhythmboxie",
      tresc: "Puść coś miłego. W <strong>1.6</strong> <strong>Rhythmbox</strong> jest już w Menu, w kategorii Multimedia — otwórz bibliotekę, radio internetowe albo podcast. W <strong>1.5</strong> znajdziesz Rhythmboxa w Sklepie z aplikacjami, też w kategorii Multimedia, i doinstalujesz go stamtąd jednym przyciskiem." },
    { tytul: "Centrum aktualizacji",
      tresc: "Otwórz <strong>Centrum aktualizacji</strong> i sprawdź, czy system albo programy mają coś nowego do wgrania. Nic nie musisz dziś instalować na siłę — wystarczy spojrzeć na listę i zdecydować. Regularne aktualizacje to najprostszy sposób, żeby Bursztyn był bezpieczny." },
    { tytul: "Kalendarz na pasku",
      tresc: "Kliknij <strong>zegar na pasku</strong> i otwórz kalendarz. Zobacz, jaki jest dzień, i przy okazji sprawdź, które okienka adwentu masz już za sobą. Proste, ale właśnie po to pasek jest pod ręką od rana do wieczora." },
    { tytul: "Telefon",
      tresc: "Jeśli masz telefon z Androidem, otwórz program <strong>Telefon</strong> (to przewodnik po KDE Connect) i sparuj go z komputerem — powiadomienia, pliki i sterowanie muzyką będą bliżej. Możesz też skorzystać z <strong>Ekranu telefonu (scrcpy)</strong>, żeby zobaczyć ekran telefonu na pulpicie, przez USB albo Wi‑Fi. Nie masz Androida pod ręką? Wystarczy dziś otworzyć program i zobaczyć, jak wygląda pierwszy krok." },
    { tytul: "Widżety albo notatki",
      tresc: "W <strong>1.6</strong> kliknij pulpit prawym przyciskiem i wybierz <strong>Dodaj widżety…</strong>. Postaw na przykład pogodę, kalendarz albo notatki — coś, na co będziesz zerkać każdego ranka. W <strong>1.5</strong> otwórz notatnik (<strong>Kate</strong> w edycji Full, <strong>Mousepad</strong> w Lite) i zapisz krótką listę grudniowych sprawunków." },
    { tytul: "Szukaj w systemie",
      tresc: "W <strong>1.6</strong> naciśnij <strong>Super+Spacja</strong>, żeby otworzyć wyszukiwarkę. Znajdź program, plik, ustawienie albo przelicz coś w wbudowanym kalkulatorze. W <strong>1.5</strong> otwórz Menu Bursztyn i wpisz nazwę w wyszukiwarce menu — też szybko trafisz tam, gdzie trzeba." },
    { tytul: "Czytnik e-booków",
      tresc: "Zainstaluj ze Sklepu czytnik e-booków i otwórz jedną książkę albo dokument EPUB. W <strong>1.6</strong> w kategorii <strong>Książki</strong> czeka <strong>Foliate</strong> — lekki, z zakładkami i wyszukiwaniem. W obu wersjach jest też <strong>Calibre</strong>, gdy chcesz całe biblioteczne zaplecze. Żaden z nich nie jest wgrany z góry, więc to dobre zadanie na Sklep." },
    { tytul: "Wygląd pulpitu",
      tresc: "W <strong>1.6</strong> otwórz <strong>Centrum ustawień Bursztyna</strong> i pobaw się wyglądem: tryb Jasny, Ciemny albo Mieszany, albo zmień kolor akcentu. W <strong>1.5</strong> zerknij, czy ciemny motyw Breeze nadal Ci odpowiada — a jeśli chcesz odświeżyć pulpit, wróć do programu Tapety i wybierz coś cieplejszego na grudzień." },
    { tytul: "Historia schowka",
      tresc: "W <strong>1.6</strong> skopiuj kilka rzeczy z rzędu (tekst, link, fragment notatki) i naciśnij <strong>Super+V</strong>, żeby otworzyć <strong>Historię schowka</strong>. Wrócisz do wcześniejszych skopiowanych elementów bez szukania ich od nowa. W <strong>1.5</strong> skopiuj ciekawy cytat albo listę spraw do notatnika i trzymaj je pod ręką." },
    { tytul: "Szybkie ustawienia",
      tresc: "W <strong>1.6</strong> otwórz <strong>Szybkie ustawienia</strong> z paska i sprawdź Bluetooth, profil zasilania albo Tryb gracza — wszystko w jednym miejscu, bez grzebania po menu. W każdej wersji możesz też kliknąć <strong>ikonę głośnika na pasku</strong> i ustawić wygodną głośność albo wyciszenie." },
    { tytul: "Bursztyn na USB",
      tresc: "W <strong>1.6</strong> otwórz program <strong>Bursztyn na USB</strong> (jest w Menu) i zobacz kreator rozruchowego pendrive’a z obrazu ISO — bez terminala. Zapisu na nośnik dokonuj tylko wtedy, gdy świadomie wybierzesz właściwego pendrive’a: to nadpisze jego zawartość. Nie musisz dziś niczego zapisywać; wystarczy uruchomić program i poczytać kroki. W <strong>1.5</strong> to zadanie możesz zamienić na przejrzenie instrukcji nagrywania pendrive’a na stronie <a href=\"pobierz.html\">Pobierz</a>." },
    { tytul: "Powiadomienia",
      tresc: "W <strong>1.6</strong> otwórz <strong>Powiadomienia</strong> — centrum z historią, też pod skrótem <strong>Super+N</strong> — i zobacz, co system ostatnio Ci pokazywał. W <strong>1.5</strong> zerknij na pasek: czy nie czeka wskaźnik aktualizacji albo powiadomienie <strong>★ Nowa wersja</strong>." },
    { tytul: "Sejf na hasła",
      tresc: "Otwórz <strong>KeePassXC</strong>, menedżer haseł działający offline. W <strong>1.6</strong> jest już w Menu; w <strong>1.5</strong> doinstalujesz go ze Sklepu, z kategorii Biuro. Możesz dziś tylko zobaczyć, jak wygląda zakładanie sejfu, albo od razu założyć bazę na swoje hasła. Pamiętaj: hasła zapisuj tylko w takim sejfie, nie w zwykłym pliku tekstowym." },
    { tytul: "Kopia zapasowa",
      tresc: "Zabezpiecz to, na czym Ci zależy. W <strong>1.6</strong> otwórz program <strong>Kopia zapasowa</strong> i zobacz, jak zrobić przyrostową kopię na dysk zewnętrzny. Nie musisz dziś nic kopiować, jeśli nie masz nośnika — wystarczy poznać kreator. W <strong>1.5</strong> skopiuj kilka ważnych plików na pendrive przez menedżer plików (<strong>Dolphin</strong>; w starszej Lite — <strong>Thunar</strong>)." },
    { tytul: "Krótki film z pulpitu",
      tresc: "Nagraj kilkanaście sekund pulpitu — na przykład jak otwierasz Menu Bursztyn. W <strong>1.6</strong> możesz doinstalować ze Sklepu prosty program <strong>Kooha</strong> (kategoria Wideo): cały ekran, okno albo fragment, prosto do pliku. W obu wersjach, 1.5 i 1.6, jest też <strong>OBS Studio</strong>, gdy chcesz więcej opcji. Nie musisz publikować nagrania; to ćwiczenie dla siebie." },
    { tytul: "Wigilia z Bursztynem",
      tresc: "Ustaw świąteczny nastrój i zostań przy pulpicie na chwilę dłużej. Wybierz ciepłą tapetę w programie <strong>Tapety</strong> — w <strong>1.6</strong> spróbuj którejś z nowych, na przykład <strong>Żar bursztynu</strong> albo <strong>Krople żywicy</strong>. Włącz <strong>Tryb nocny</strong>, puść w Rhythmboxie kolędę albo ulubioną płytę i, jeśli masz 1.6, postaw na pulpicie widżet z krótką notatką dla bliskich. Na koniec wróć do kalendarza, otwórz wcześniejsze okienka i odhacz to, co udało Ci się zrobić. Wesołych Świąt od slavka i całego Bursztyna!" }
  ];

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" }[c];
    });
  }

  function dataWarszawa(teraz) {
    var fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Warsaw",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    return fmt.format(teraz || new Date());
  }

  function dataPoPolsku(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? (+m[3]) + " " + MIESIACE[+m[2] - 1] + " " + m[1] : (iso || "");
  }

  function parametry() {
    var q = {};
    try { q = Object.fromEntries(new URLSearchParams(location.search)); } catch (err) {}
    return q;
  }

  function dzisiajRobocze() {
    var q = parametry();
    var p = (q.podglad || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
    return dataWarszawa();
  }

  function podgladWszystkie() {
    return (parametry().podglad || "").trim().toLowerCase() === "wszystkie";
  }

  function maxOtwartyDzien(dzis) {
    if (podgladWszystkie()) return 24;
    if (dzis < START) return 0;
    if (dzis >= KONIEC) return 24;
    if (dzis.slice(0, 7) === "2026-12") return Math.min(24, parseInt(dzis.slice(8, 10), 10));
    return 24;
  }

  function wczytajListe(klucz) {
    try {
      var surowe = JSON.parse(localStorage.getItem(klucz) || "[]");
      if (!Array.isArray(surowe)) return {};
      var out = {};
      surowe.forEach(function (n) {
        n = +n;
        if (n >= 1 && n <= 24) out[n] = true;
      });
      return out;
    } catch (err) {
      return {};
    }
  }

  function zapiszListe(klucz, mapa) {
    try {
      var lista = [];
      for (var i = 1; i <= 24; i++) if (mapa[i]) lista.push(i);
      localStorage.setItem(klucz, JSON.stringify(lista));
    } catch (err) { /* tryb prywatny albo zapełniony magazyn */ }
  }

  var siatka = document.getElementById("adwent-siatka");
  var statusEl = document.getElementById("adwent-status");
  var postepEl = document.getElementById("adwent-postep");
  var postepTekst = document.getElementById("adwent-postep-tekst");
  var postepPas = document.querySelector(".adwent-postep-pas");
  var postepWyp = document.getElementById("adwent-postep-wypelnienie");
  var dialog = document.getElementById("adwent-dialog");
  var dialogDzien = document.getElementById("adwent-dialog-dzien");
  var dialogTytul = document.getElementById("adwent-dialog-tytul");
  var dialogTresc = document.getElementById("adwent-dialog-tresc");
  var checkbox = document.getElementById("adwent-zrobione");
  if (!siatka || !statusEl) return;

  var dzis = dzisiajRobocze();
  var odblokowaneDo = maxOtwartyDzien(dzis);
  var otwarte = wczytajListe(KLUCZ_OTWARTE);
  var zrobione = wczytajListe(KLUCZ_ZROBIONE);
  var aktywnyDzien = 0;
  var przyciskZrodlo = null;

  function moznaOtworzyc(dzien) {
    return dzien >= 1 && dzien <= odblokowaneDo;
  }

  function ustawStatus() {
    var podglad = podgladWszystkie();
    var udawanaData = /^\d{4}-\d{2}-\d{2}$/.test((parametry().podglad || "").trim());
    var html = "";
    if (podglad || udawanaData) {
      html += '<p class="adwent-banner-podglad"><strong>Podgląd roboczy.</strong> ';
      html += podglad
        ? "Parametr <code>?podglad=wszystkie</code> odblokował wszystkie okienka — tak nie będzie na stronie publicznej."
        : "Kalendarz udaje datę <time datetime=\"" + escapeHtml(dzis) + "\">" + escapeHtml(dataPoPolsku(dzis)) + "</time> (strefa Europe/Warsaw).";
      html += "</p>";
    }
    if (odblokowaneDo === 0) {
      html += "<p>Startujemy <strong>1 grudnia 2026</strong>. Do tego czasu okienka zostają zamknięte — zajrzyj tu pierwszego grudnia, według czasu środkowoeuropejskiego.</p>";
      statusEl.classList.add("adwent-przed");
    } else if (dzis > KONIEC && !podglad && !udawanaData) {
      html += "<p>Adwent 2026 już się zakończył, ale wszystkie okienka zostają otwarte. Możesz wrócić do wyzwań, kiedy chcesz.</p>";
      statusEl.classList.remove("adwent-przed");
    } else {
      html += "<p>Dziś jest <time datetime=\"" + escapeHtml(dzis) + "\">" + escapeHtml(dataPoPolsku(dzis)) + "</time>. Możesz otworzyć okienka od 1 do " + odblokowaneDo + " grudnia. Zamknięte poczekają na swój dzień.</p>";
      statusEl.classList.remove("adwent-przed");
    }
    statusEl.innerHTML = html;
  }

  function ustawPostep() {
    var ileOtwartych = 0, ileZrobionych = 0;
    for (var i = 1; i <= 24; i++) {
      if (otwarte[i]) ileOtwartych++;
      if (zrobione[i]) ileZrobionych++;
    }
    if (postepEl) {
      postepEl.hidden = odblokowaneDo === 0;
      if (postepTekst) {
        postepTekst.textContent = "Otwarto " + ileOtwartych + " z 24 okienek · zrobione " + ileZrobionych + ".";
      }
      if (postepPas) postepPas.setAttribute("aria-valuenow", String(ileZrobionych));
      if (postepWyp) postepWyp.style.width = ((ileZrobionych / 24) * 100) + "%";
    }
  }

  function etykietaPrzycisku(dzien) {
    var data = "2026-12-" + (dzien < 10 ? "0" : "") + dzien;
    var czesci = [dzien + " grudnia"];
    if (zrobione[dzien]) czesci.push("zrobione");
    else if (otwarte[dzien]) czesci.push("otwarte");
    else if (moznaOtworzyc(dzien)) czesci.push("gotowe do otwarcia");
    else czesci.push("zamknięte do " + dataPoPolsku(data));
    return czesci.join(", ");
  }

  function odswiezPrzycisk(btn) {
    var dzien = +btn.getAttribute("data-dzien");
    var zamek = !moznaOtworzyc(dzien);
    btn.classList.toggle("zamkniete", zamek);
    btn.classList.toggle("otwarte", !zamek && !!otwarte[dzien]);
    btn.classList.toggle("gotowe", !zamek && !otwarte[dzien]);
    btn.classList.toggle("zrobione", !!zrobione[dzien]);
    btn.setAttribute("aria-disabled", zamek ? "true" : "false");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", etykietaPrzycisku(dzien));
    var stan = btn.querySelector(".adwent-okno-stan");
    if (stan) {
      if (zrobione[dzien]) stan.textContent = "Zrobione";
      else if (otwarte[dzien] && !zamek) stan.textContent = "Otwarte";
      else if (!zamek) stan.textContent = "Otwórz";
      else stan.textContent = "Zamknięte";
    }
  }

  var mikolaj = document.getElementById("adwent-mikolaj");
  var mikolajPowitanie = document.getElementById("adwent-mikolaj-powitanie");
  var mikolajUwaga = document.getElementById("adwent-mikolaj-uwaga");
  var mikolajFormularz = document.getElementById("adwent-mikolaj-formularz");
  var mikolajImiePole = document.getElementById("adwent-mikolaj-imie-pole");
  var mikolajBlad = document.getElementById("adwent-mikolaj-blad");
  var mikolajPrywatnosc = document.getElementById("adwent-mikolaj-prywatnosc");
  var mikolajAkcjeCzytanie = document.getElementById("adwent-mikolaj-akcje-czytanie");
  var mikolajZmienWrap = document.getElementById("adwent-mikolaj-zmien-wrap");
  var btnToJa = document.getElementById("adwent-mikolaj-to-ja");
  var btnAnon = document.getElementById("adwent-mikolaj-anon");
  var btnZmienImie = document.getElementById("adwent-mikolaj-zmien");
  var btnCzytaj = document.getElementById("adwent-mikolaj-czytaj");
  var btnWycisz = document.getElementById("adwent-mikolaj-wycisz");
  var animacjaWToku = false;
  var ustaTimer = null;
  var glosPolski = null;
  var glosySprawdzone = false;
  var mowienieDostepne = false;
  var AUDIO_BAZA = "audio/adwent/";
  var odtwarzaczIntro = null;
  var odtwarzaczDzien = null;
  var odtwarzaczPytanie = null;
  var glosyPodpiete = false;

  function zmniejszonyRuch() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (err) { return false; }
  }

  function wczytajWycisz() {
    try { return localStorage.getItem(KLUCZ_WYCISZ) === "1"; } catch (err) { return false; }
  }
  function zapiszWycisz(wartosc) {
    try { localStorage.setItem(KLUCZ_WYCISZ, wartosc ? "1" : "0"); } catch (err) { /* tryb prywatny */ }
  }

  var IMIE_WZOR = /^[A-Za-zÀ-ÖØ-öø-ÿĄąĆćĘęŁłŃńÓóŚśŹźŻż][A-Za-zÀ-ÖØ-öø-ÿĄąĆćĘęŁłŃńÓóŚśŹźŻż \-]*$/;

  function oczyscImie(s) {
    s = String(s || "").trim().replace(/\s+/g, " ");
    if (s.length > IMIE_MAX) s = s.slice(0, IMIE_MAX).trim();
    if (!s || !IMIE_WZOR.test(s)) return "";
    return s;
  }

  function wczytajImieStan() {
    try {
      var v = localStorage.getItem(KLUCZ_IMIE);
      if (v == null) return { typ: "brak", imie: null };
      if (v === IMIE_ANON) return { typ: "anon", imie: null };
      var czyste = oczyscImie(v);
      if (czyste) return { typ: "imie", imie: czyste };
      return { typ: "brak", imie: null };
    } catch (err) {
      return { typ: "brak", imie: null };
    }
  }

  function zapiszImie(wartosc) {
    try {
      if (wartosc === IMIE_ANON) localStorage.setItem(KLUCZ_IMIE, IMIE_ANON);
      else localStorage.setItem(KLUCZ_IMIE, wartosc);
    } catch (err) { /* tryb prywatny */ }
  }

  function pokazBladImienia(tekst) {
    if (!mikolajBlad) return;
    if (!tekst) {
      mikolajBlad.hidden = true;
      mikolajBlad.textContent = "";
      if (mikolajImiePole) mikolajImiePole.removeAttribute("aria-invalid");
      return;
    }
    mikolajBlad.hidden = false;
    mikolajBlad.textContent = tekst;
    if (mikolajImiePole) mikolajImiePole.setAttribute("aria-invalid", "true");
  }

  function ustawWidokImienia(pytanie) {
    var pytamy = !!pytanie;
    if (mikolajFormularz) mikolajFormularz.hidden = !pytamy;
    if (btnCzytaj) btnCzytaj.hidden = pytamy;
    if (mikolajAkcjeCzytanie) mikolajAkcjeCzytanie.hidden = false;
    if (mikolajZmienWrap) mikolajZmienWrap.hidden = pytamy;
    if (mikolajPrywatnosc) mikolajPrywatnosc.hidden = false;
  }

  function tekstPowitania(dzien, w) {
    var stan = wczytajImieStan();
    if (stan.typ === "imie") {
      return "Ho ho ho, " + stan.imie + "! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ".";
    }
    return "Ho ho ho! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ".";
  }

  function urlAudioDnia(dzien) {
    return AUDIO_BAZA + "dzien-" + (dzien < 10 ? "0" : "") + dzien + ".mp3";
  }

  function nowyOdtwarzacz(src) {
    var a = new Audio();
    a.preload = "auto";
    a.src = src;
    return a;
  }

  function zatrzymajOdtwarzacz(el) {
    if (!el) return;
    try {
      el.onended = null;
      el.onplay = null;
      el.onerror = null;
      el._grajNaPowaznie = false;
      el.pause();
      el.currentTime = 0;
    } catch (err) { /* ignoruj */ }
  }

  function zatrzymajAudio() {
    zatrzymajOdtwarzacz(odtwarzaczIntro);
    zatrzymajOdtwarzacz(odtwarzaczDzien);
    zatrzymajOdtwarzacz(odtwarzaczPytanie);
  }

  function odblokujAudio(el) {
    if (!el) return;
    el._grajNaPowaznie = false;
    try {
      var p = el.play();
      if (p && p.then) {
        p.then(function () {
          if (!el._grajNaPowaznie) {
            try { el.pause(); el.currentTime = 0; } catch (err) { /* ignoruj */ }
          }
        }).catch(function () { /* odtworzymy z gestu albo później */ });
      } else {
        try { el.pause(); el.currentTime = 0; } catch (err) { /* ignoruj */ }
      }
    } catch (err) { /* ignoruj */ }
  }

  function grajAudio(el, poKoncu) {
    if (!el) {
      if (poKoncu) poKoncu();
      return;
    }
    el._grajNaPowaznie = true;
    el.onplay = function () { ustawMowienie(true); };
    el.onended = function () {
      ustawMowienie(false);
      if (poKoncu) poKoncu();
    };
    el.onerror = function () {
      ustawMowienie(false);
      if (mikolajUwaga) {
        mikolajUwaga.textContent = "Nie udało się wczytać głosu Mikołaja.";
        mikolajUwaga.hidden = false;
        mikolajUwaga.setAttribute("data-blad-audio", "1");
      }
      if (poKoncu) poKoncu();
    };
    try {
      var p = el.play();
      if (p && p.catch) {
        p.catch(function () {
          ustawMowienie(false);
          if (poKoncu) poKoncu();
        });
      }
    } catch (err) {
      ustawMowienie(false);
      if (poKoncu) poKoncu();
    }
  }

  function znajdzGlosPolski() {
    if (typeof speechSynthesis === "undefined") return null;
    var lista = speechSynthesis.getVoices() || [];
    var pl = [];
    for (var i = 0; i < lista.length; i++) {
      var v = lista[i];
      var lang = String(v.lang || "").toLowerCase().replace("_", "-");
      var name = String(v.name || "").toLowerCase();
      if (lang === "pl" || lang.indexOf("pl-") === 0 || /polish|polsk/.test(name)) pl.push(v);
    }
    if (!pl.length) return null;
    var meski = pl.filter(function (v) {
      return /male|męsk|filip|jacek|adam|marek|przemek|michal|michał|stefan|zbigniew|przemyslaw|przemysław/i.test(v.name);
    });
    return meski[0] || pl[0];
  }

  function podlaczZmianeGlosow() {
    if (glosyPodpiete || typeof speechSynthesis === "undefined") return;
    glosyPodpiete = true;
    function poZmianie() {
      glosPolski = znajdzGlosPolski();
      mowienieDostepne = !!glosPolski;
      glosySprawdzone = true;
      aktualizujPrzyciskiMowy();
    }
    try {
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", poZmianie);
      else speechSynthesis.onvoiceschanged = poZmianie;
    } catch (err) { /* ignoruj */ }
  }

  function sprawdzMowe(cb) {
    podlaczZmianeGlosow();
    if (typeof speechSynthesis === "undefined") {
      glosPolski = null;
      mowienieDostepne = false;
      glosySprawdzone = true;
      if (cb) cb();
      return;
    }
    try { speechSynthesis.getVoices(); } catch (err) { /* ignoruj */ }
    glosPolski = znajdzGlosPolski();
    mowienieDostepne = !!glosPolski;
    glosySprawdzone = true;
    if (cb) cb();
  }

  function plaskiTekst(html) {
    var tmp = document.createElement("div");
    tmp.innerHTML = html || "";
    return String(tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
  }

  function tekstDoCzytania(dzien, w) {
    var tresc = plaskiTekst(w.tresc);
    var stan = wczytajImieStan();
    if (stan.typ === "imie") {
      return "Ho ho ho, " + stan.imie + "! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ". " + tresc;
    }
    return "Ho ho ho! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ". " + tresc;
  }

  function ustawMowienie(on) {
    if (!mikolaj) return;
    mikolaj.classList.toggle("mowi", !!on);
    if (on) {
      if (!ustaTimer) {
        ustaTimer = setInterval(function () {
          mikolaj.classList.toggle("usta-otwarte");
        }, 150);
      }
    } else {
      if (ustaTimer) { clearInterval(ustaTimer); ustaTimer = null; }
      mikolaj.classList.remove("usta-otwarte");
    }
  }

  function zatrzymajMowe() {
    try {
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    } catch (err) { /* ignoruj */ }
    zatrzymajAudio();
    ustawMowienie(false);
  }

  function aktualizujPrzyciskiMowy() {
    var wycisz = wczytajWycisz();
    if (mikolajUwaga && mikolajUwaga.getAttribute("data-blad-audio") !== "1") {
      mikolajUwaga.hidden = true;
    }
    if (btnCzytaj) {
      btnCzytaj.disabled = wycisz;
      btnCzytaj.title = wycisz ? "Najpierw włącz głos Mikołaja" : "Przeczytaj wyzwanie jeszcze raz";
    }
    if (btnWycisz) {
      btnWycisz.hidden = false;
      btnWycisz.textContent = wycisz ? "Włącz głos Mikołaja" : "Wycisz Mikołaja";
      btnWycisz.setAttribute("aria-pressed", wycisz ? "true" : "false");
    }
  }

  function wypowiedz(tekst, opcje) {
    opcje = opcje || {};
    if (!tekst || typeof speechSynthesis === "undefined" || !glosPolski) return false;
    var u = new SpeechSynthesisUtterance(tekst);
    u.lang = "pl-PL";
    u.pitch = 0.8;
    u.rate = opcje.rate != null ? opcje.rate : 0.92;
    u.voice = glosPolski;
    u.onstart = function () { ustawMowienie(true); };
    if (opcje.usta) {
      u.onboundary = function () { if (mikolaj) mikolaj.classList.toggle("usta-otwarte"); };
    }
    u.onend = function () {
      if (opcje.koniec) opcje.koniec();
      else ustawMowienie(false);
    };
    u.onerror = function () {
      if (opcje.blad) opcje.blad();
      else if (opcje.koniec) opcje.koniec();
      else ustawMowienie(false);
    };
    try { speechSynthesis.speak(u); return true; }
    catch (err) {
      if (opcje.blad) opcje.blad();
      return false;
    }
  }

  function zaczynijCzytanieZGestu(dzien, w) {
    sprawdzMowe();
    aktualizujPrzyciskiMowy();
    if (wczytajWycisz()) return;
    zatrzymajMowe();
    var stan = wczytajImieStan();
    if (stan.typ === "brak") {
      odtwarzaczPytanie = nowyOdtwarzacz(AUDIO_BAZA + "pytanie.mp3");
      grajAudio(odtwarzaczPytanie);
      return;
    }
    odtwarzaczDzien = nowyOdtwarzacz(urlAudioDnia(dzien));
    odblokujAudio(odtwarzaczDzien);

    function grajDzien() {
      if (aktywnyDzien !== dzien || wczytajWycisz()) return;
      grajAudio(odtwarzaczDzien);
    }

    function grajGenericPotemDzien() {
      if (aktywnyDzien !== dzien || wczytajWycisz()) return;
      odtwarzaczIntro = nowyOdtwarzacz(AUDIO_BAZA + "hohoho.mp3");
      grajAudio(odtwarzaczIntro, grajDzien);
    }

    if (stan.typ === "imie" && glosPolski) {
      var ok = wypowiedz("Ho ho ho, " + stan.imie + "!", {
        rate: 0.9,
        usta: true,
        koniec: grajDzien,
        blad: grajGenericPotemDzien
      });
      if (!ok) grajGenericPotemDzien();
      return;
    }
    grajGenericPotemDzien();
  }

  function czytajWyzwanie(dzien, w) {
    zaczynijCzytanieZGestu(dzien, w);
  }

  function pokazPytanieOImie(prefill) {
    if (mikolajPowitanie) mikolajPowitanie.textContent = "Ho ho ho! Jak masz na imię?";
    ustawWidokImienia(true);
    pokazBladImienia("");
    if (mikolajImiePole) mikolajImiePole.value = prefill || "";
    aktualizujPrzyciskiMowy();
    window.requestAnimationFrame(function () {
      if (mikolajImiePole) mikolajImiePole.focus();
    });
  }

  function pokazPowitanieWyzwania(dzien, w) {
    if (mikolajPowitanie) mikolajPowitanie.textContent = tekstPowitania(dzien, w);
    ustawWidokImienia(false);
    aktualizujPrzyciskiMowy();
  }

  function pokazMikolaja(dzien, w) {
    if (!mikolaj) return;
    var stan = wczytajImieStan();
    if (stan.typ === "brak") pokazPytanieOImie("");
    else pokazPowitanieWyzwania(dzien, w);
    mikolaj.hidden = false;
    mikolaj.classList.remove("widoczny");
    void mikolaj.offsetWidth;
    mikolaj.classList.add("widoczny");
  }

  function zatwierdzImie(anon) {
    var w = aktywnyDzien ? WYZWANIA[aktywnyDzien - 1] : null;
    if (anon) {
      zapiszImie(IMIE_ANON);
      pokazBladImienia("");
      if (w) {
        pokazPowitanieWyzwania(aktywnyDzien, w);
        zaczynijCzytanieZGestu(aktywnyDzien, w);
      }
      return;
    }
    var imie = oczyscImie(mikolajImiePole ? mikolajImiePole.value : "");
    if (!imie) {
      pokazBladImienia("Podaj imię literami (spacje i myślniki są w porządku, maksymalnie 30 znaków).");
      if (mikolajImiePole) mikolajImiePole.focus();
      return;
    }
    zapiszImie(imie);
    pokazBladImienia("");
    if (w) {
      pokazPowitanieWyzwania(aktywnyDzien, w);
      zaczynijCzytanieZGestu(aktywnyDzien, w);
    }
  }

  function schowajMikolaja() {
    if (!mikolaj) return;
    mikolaj.classList.remove("widoczny", "mowi", "usta-otwarte");
    mikolaj.hidden = true;
  }

  function zbudujSiatke() {
    siatka.textContent = "";
    var iskry = [
      [22, 28, "0s"], [68, 22, ".1s"], [48, 58, ".18s"], [30, 72, ".08s"], [74, 70, ".22s"]
    ];
    for (var i = 1; i <= 24; i++) {
      var li = document.createElement("li");
      var scena = document.createElement("div");
      scena.className = "adwent-okno-scena";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "adwent-okno";
      btn.setAttribute("data-dzien", String(i));
      if (i === 5) btn.classList.add("specjalne-premiera");
      if (i === 24) btn.classList.add("specjalne-wigilia");
      var znak = i === 24 ? "✻" : (i === 5 ? "★" : "");
      var wnetrze = '<span class="adwent-okno-wnetrze" aria-hidden="true">';
      for (var k = 0; k < iskry.length; k++) {
        wnetrze += '<span class="adwent-iskra" style="--x:' + iskry[k][0] + "%;--y:" + iskry[k][1] + "%;--d:" + iskry[k][2] + '"></span>';
      }
      wnetrze += "</span>";
      btn.innerHTML = wnetrze +
        '<span class="adwent-okno-skrzydlo">' +
        '<span class="adwent-okno-nr">' + i + "</span>" +
        (znak ? '<span class="adwent-okno-znak" aria-hidden="true">' + znak + "</span>" : "") +
        '<span class="adwent-okno-stan"></span></span>';
      odswiezPrzycisk(btn);
      btn.addEventListener("click", function (ev) {
        otworzOkienko(+ev.currentTarget.getAttribute("data-dzien"), ev.currentTarget, { gest: true });
      });
      scena.appendChild(btn);
      li.appendChild(scena);
      siatka.appendChild(li);
    }
  }

  function animujOtwarcie(btn, po) {
    if (!btn || zmniejszonyRuch()) {
      if (btn) btn.classList.add("skrzydlo-otwarte");
      if (po) po();
      return;
    }
    animacjaWToku = true;
    btn.classList.add("otwiera-sie");
    var skrzydlo = btn.querySelector(".adwent-okno-skrzydlo");
    var skonczono = false;
    function koniec() {
      if (skonczono) return;
      skonczono = true;
      animacjaWToku = false;
      btn.classList.remove("otwiera-sie");
      btn.classList.add("skrzydlo-otwarte");
      if (po) po();
    }
    if (skrzydlo) {
      skrzydlo.addEventListener("transitionend", function handler(ev) {
        if (ev.propertyName && ev.propertyName.indexOf("transform") === -1) return;
        skrzydlo.removeEventListener("transitionend", handler);
        koniec();
      });
    }
    setTimeout(koniec, CZAS_OTWARCIA + 160);
  }

  function wypelnijDialog(dzien, w) {
    dialogDzien.textContent = dzien + " grudnia 2026";
    dialogTytul.textContent = w.tytul;
    dialogTresc.innerHTML = w.tresc;
    checkbox.checked = !!zrobione[dzien];
    if (przyciskZrodlo) {
      odswiezPrzycisk(przyciskZrodlo);
      przyciskZrodlo.setAttribute("aria-expanded", "true");
      przyciskZrodlo.removeAttribute("aria-busy");
    }
    ustawPostep();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    pokazMikolaja(dzien, w);
    if (wczytajImieStan().typ === "brak") {
      if (mikolajImiePole) mikolajImiePole.focus();
    } else if (checkbox) {
      checkbox.focus();
    }
  }

  function otworzOkienko(dzien, zrodlo, opcje) {
    opcje = opcje || {};
    if (!moznaOtworzyc(dzien) || animacjaWToku) return;
    if (dialog && dialog.open && aktywnyDzien === dzien) return;
    var w = WYZWANIA[dzien - 1];
    if (!w || !dialog) return;
    otwarte[dzien] = true;
    zapiszListe(KLUCZ_OTWARTE, otwarte);
    aktywnyDzien = dzien;
    przyciskZrodlo = zrodlo || siatka.querySelector('[data-dzien="' + dzien + '"]');
    if (przyciskZrodlo) {
      przyciskZrodlo.setAttribute("aria-busy", "true");
      odswiezPrzycisk(przyciskZrodlo);
    }
    ustawPostep();
    if (opcje.gest) zaczynijCzytanieZGestu(dzien, w);
    animujOtwarcie(przyciskZrodlo, function () {
      wypelnijDialog(dzien, w);
    });
  }

  function zamknijDialog() {
    zatrzymajMowe();
    schowajMikolaja();
    if (przyciskZrodlo) {
      przyciskZrodlo.classList.remove("otwiera-sie", "skrzydlo-otwarte");
      przyciskZrodlo.setAttribute("aria-expanded", "false");
      przyciskZrodlo.removeAttribute("aria-busy");
      przyciskZrodlo.focus();
    }
    aktywnyDzien = 0;
    przyciskZrodlo = null;
  }

  if (dialog) {
    dialog.addEventListener("close", zamknijDialog);
    dialog.addEventListener("click", function (ev) {
      if (ev.target === dialog) dialog.close();
    });
  }
  if (checkbox) {
    checkbox.addEventListener("change", function () {
      if (!aktywnyDzien) return;
      if (checkbox.checked) zrobione[aktywnyDzien] = true;
      else delete zrobione[aktywnyDzien];
      zapiszListe(KLUCZ_ZROBIONE, zrobione);
      var btn = siatka.querySelector('[data-dzien="' + aktywnyDzien + '"]');
      if (btn) {
        var expanded = btn.getAttribute("aria-expanded");
        odswiezPrzycisk(btn);
        if (expanded === "true") btn.setAttribute("aria-expanded", "true");
      }
      ustawPostep();
    });
  }
  if (mikolajFormularz) {
    mikolajFormularz.addEventListener("submit", function (ev) {
      ev.preventDefault();
      zatwierdzImie(false);
    });
  }
  if (btnAnon) {
    btnAnon.addEventListener("click", function () {
      zatwierdzImie(true);
    });
  }
  if (btnZmienImie) {
    btnZmienImie.addEventListener("click", function () {
      var stan = wczytajImieStan();
      pokazPytanieOImie(stan.typ === "imie" ? stan.imie : "");
      if (!wczytajWycisz()) {
        zatrzymajMowe();
        odtwarzaczPytanie = nowyOdtwarzacz(AUDIO_BAZA + "pytanie.mp3");
        grajAudio(odtwarzaczPytanie);
      }
    });
  }
  if (btnCzytaj) {
    btnCzytaj.addEventListener("click", function () {
      if (!aktywnyDzien) return;
      sprawdzMowe(function () {
        czytajWyzwanie(aktywnyDzien, WYZWANIA[aktywnyDzien - 1]);
      });
    });
  }
  if (btnWycisz) {
    btnWycisz.addEventListener("click", function () {
      var nowy = !wczytajWycisz();
      zapiszWycisz(nowy);
      if (nowy) zatrzymajMowe();
      aktualizujPrzyciskiMowy();
    });
  }

  sprawdzMowe();
  ustawStatus();
  zbudujSiatke();
  ustawPostep();

  var chciany = parseInt((parametry().okienko || location.hash.replace(/^#dzien-/, "") || ""), 10);
  if (chciany >= 1 && chciany <= 24 && moznaOtworzyc(chciany)) {
    var cel = siatka.querySelector('[data-dzien="' + chciany + '"]');
    if (cel) {
      window.requestAnimationFrame(function () { otworzOkienko(chciany, cel, { gest: false }); });
    }
  }
})();
