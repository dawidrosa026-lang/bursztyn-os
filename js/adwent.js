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
  var KLUCZ_ROLA = "bursztyn-adwent-2026-rola";
  var KLUCZ_ZADANIE = "bursztyn-adwent-2026-tworca-zadanie";
  var LS_TESTER_KLUCZ = "bursztyn-tester-k";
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
      tresc: "W <strong>1.6</strong> kliknij pulpit prawym przyciskiem i wybierz <strong>Dodaj widżety…</strong>. Postaw na przykład pogodę, kalendarz albo notatki — coś, na co będziesz zerkać każdego ranka. W <strong>1.5</strong> otwórz notatnik (<strong>Kate</strong> w edycji Full, <strong>Mousepad</strong> w Lite) i zapisz krótką listę grudniowych sprawunków.",
      /* Okienko 13: scena „Bardzo ważna informacja” — Dawid (bez czapki) do Mikołaja. Bez Mikołaja w balonie; pod wiadomością filmik (głos Dawida z jego nagrań, nie TTS). */
      scena: {
        tytul: "Bardzo ważna informacja",
        adresat: "Wiadomość dla Mikołaja",
        obraz: "img/wyjasnienie/dawid-bez-czapki.svg",
        alt: "Narysowany Dawid bez świątecznej czapki",
        akapity: [
          "Mikołaju, jakby to można powiedzieć… sprawy się pokomplikowały i nie wiem, jak mam Ci to powiedzieć…",
          "Przez ostatnie dni nie robiłem żadnych zadań ani jeszcze nie mam zainstalowanego Bursztyna…",
          "Na chwilę obecną jestem na Kubuntu."
        ],
        /* Filmik pod wiadomością: głos Dawida to jego własne nagrania (nie TTS); Mikołaj – Piper TTS jak w innych scenach. */
        film: {
          src: "video/okienko13/film.mp4",
          plakat: "video/okienko13/film.jpg",
          opis: "Filmik: rozmowa Dawida z Mikołajem (z napisami)",
          podpis: "Rozmowa z Mikołajem. Głos Dawida: jego własne nagranie. Głos Mikołaja: synteza Piper TTS."
        }
      } },
    { tytul: "Szukaj w systemie",
      tresc: "W <strong>1.6</strong> naciśnij <strong>Super+Spacja</strong>, żeby otworzyć wyszukiwarkę. Znajdź program, plik, ustawienie albo przelicz coś w wbudowanym kalkulatorze. W <strong>1.5</strong> otwórz Menu Bursztyn i wpisz nazwę w wyszukiwarce menu — też szybko trafisz tam, gdzie trzeba.",
      /* Okienko 14: „Pani Mikołajowa pyta” — interaktywny filmik: pytanie → wybór (Twórca/Użytkownik) → odpowiedź → filmik od elfów (z okienka 13) → zdziwienie.
         Głos pani Mikołajowej: Piper TTS pl_PL-gosia-medium (patrz video/okienko14/ZRODLO.txt). Dawid nie jest syntetyzowany. */
      scena: {
        typ: "film-interaktywny",
        tytul: "Pani Mikołajowa pyta",
        opis: "Interaktywny filmik: pani Mikołajowa pyta, a Ty wybierasz odpowiedź",
        klipy: {
          pytanie: { src: "video/okienko14/pytanie.mp4", plakat: "video/okienko14/pytanie.jpg",
            tekst: "Pani Mikołajowa: Hejka… Dostałam pewną informację od elfów, że Mikołaj z kimś rozmawia, ale sama nie wiem, kto to jest. Możecie mi podpowiedzieć, czy to jest twórca, czy użytkownik?" },
          tworca: { src: "video/okienko14/tworca.mp4", plakat: "video/okienko14/tworca.jpg",
            tekst: "Pani Mikołajowa: Twórca? Ten od Bursztyn OS? Zaraz to sprawdzę…" },
          uzytkownik: { src: "video/okienko14/uzytkownik.mp4", plakat: "video/okienko14/uzytkownik.jpg",
            tekst: "Pani Mikołajowa: Użytkownik? Hmm… coś mi tu nie pasuje. Elfy przysłały mi jakiś filmik, zobaczmy…" },
          elfy: { src: "video/okienko13/film.mp4", plakat: "video/okienko13/film.jpg",
            tekst: "Filmik od elfów: rozmowa Dawida z Mikołajem (z napisami)." },
          zdziwienie: { src: "video/okienko14/zdziwienie.mp4", plakat: "video/okienko14/zdziwienie.jpg",
            tekst: "Pani Mikołajowa: Co?! Mikołaj rozmawia z Dawidem, twórcą Bursztyn OS? I nic mi nie powiedział?!" }
        },
        odpowiedzi: [
          { id: "tworca", etykieta: "Twórca" },
          { id: "uzytkownik", etykieta: "Użytkownik" }
        ],
        podpis: "Interaktywny filmik. Głos pani Mikołajowej: synteza Piper TTS. Filmik od elfów to rozmowa z okienka 13."
      } },
    { tytul: "Czytnik e-booków",
      tresc: "Zainstaluj ze Sklepu czytnik e-booków i otwórz jedną książkę albo dokument EPUB. W <strong>1.6</strong> w kategorii <strong>Książki</strong> czeka <strong>Foliate</strong> — lekki, z zakładkami i wyszukiwaniem. W obu wersjach jest też <strong>Calibre</strong>, gdy chcesz całe biblioteczne zaplecze. Żaden z nich nie jest wgrany z góry, więc to dobre zadanie na Sklep.",
      /* Okienko 15: „Kto dał pani ten filmik?” — Dawid w szoku, że pani Mikołajowa obejrzała filmik od elfów. Pod tekstem filmik
         (głos Dawida: jego własne nagrania, nie TTS; pani Mikołajowa: Piper TTS, patrz video/okienko15/ZRODLO.txt). */
      scena: {
        tytul: "Kto dał pani ten filmik?",
        adresat: "Dawid i pani Mikołajowa",
        obraz: "img/okienko15/dawid-zszokowany.svg",
        alt: "Narysowany Dawid w szoku, z dłońmi uniesionymi przy głowie",
        szer: 260,
        wys: 295,
        akapity: [
          "Dawid trafia na panią Mikołajową… i jest w szoku.",
          "Skąd ona ma filmik z jego rozmową z Mikołajem?"
        ],
        film: {
          src: "video/okienko15/film.mp4",
          plakat: "video/okienko15/film.jpg",
          opis: "Filmik: Dawid w szoku i pani Mikołajowa (z napisami)",
          podpis: "Dawid i pani Mikołajowa. Głos Dawida: jego własne nagranie. Głos pani Mikołajowej: synteza Piper TTS."
        }
      } },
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
  var mikolajWybor = document.getElementById("adwent-mikolaj-wybor");
  var mikolajHasloForm = document.getElementById("adwent-mikolaj-haslo-form");
  var mikolajHasloPole = document.getElementById("adwent-mikolaj-haslo-pole");
  var mikolajHasloBlad = document.getElementById("adwent-mikolaj-haslo-blad");
  var mikolajOdznaka = document.getElementById("adwent-mikolaj-odznaka");
  var mikolajOdznakaUwaga = document.getElementById("adwent-mikolaj-odznaka-uwaga");
  var btnToJa = document.getElementById("adwent-mikolaj-to-ja");
  var btnAnon = document.getElementById("adwent-mikolaj-anon");
  var btnZmienImie = document.getElementById("adwent-mikolaj-zmien");
  var btnZmienRole = document.getElementById("adwent-mikolaj-zmien-role");
  var btnTworca = document.getElementById("adwent-mikolaj-tworca");
  var btnUzytkownik = document.getElementById("adwent-mikolaj-uzytkownik");
  var btnHasloOk = document.getElementById("adwent-mikolaj-haslo-ok");
  var btnHasloWstecz = document.getElementById("adwent-mikolaj-haslo-wstecz");
  var btnWyloguj = document.getElementById("adwent-mikolaj-wyloguj");
  var mikolajMhmAkcje = document.getElementById("adwent-mikolaj-mhm-akcje");
  var btnMhmDalej = document.getElementById("adwent-mikolaj-mhm-dalej");
  var btnCzytaj = document.getElementById("adwent-mikolaj-czytaj");
  var btnWycisz = document.getElementById("adwent-mikolaj-wycisz");
  var mikolajRozmowa = document.getElementById("adwent-mikolaj-rozmowa");
  var mikolajPytanie = document.getElementById("adwent-mikolaj-pytanie");
  var mikolajOdpowiedzTy = document.getElementById("adwent-mikolaj-odpowiedz-ty");
  var mikolajStatusWysylki = document.getElementById("adwent-mikolaj-status-wysylki");
  var mikolajOdpowiedzMikolaj = document.getElementById("adwent-mikolaj-odpowiedz-mikolaj");
  var mikolajPeczec = document.getElementById("adwent-mikolaj-peczec");
  var mikolajWybory = document.getElementById("adwent-mikolaj-wybory");
  var btnOdpNie = document.getElementById("adwent-mikolaj-odp-nie");
  var btnOdpTak = document.getElementById("adwent-mikolaj-odp-tak");
  var zadanieDalejAkcje = document.getElementById("adwent-mikolaj-zadanie-dalej-akcje");
  var btnZadanieDalej = document.getElementById("adwent-mikolaj-zadanie-dalej");
  var mikolajKoperta = document.getElementById("adwent-mikolaj-koperta");
  var animacjaWToku = false;
  var ustaTimer = null;
  var ustaRaf = null;
  var audioKontekst = null;
  var machanieTimer = null;
  var mrugniecieTimer = null;
  var glosPolski = null;
  var glosySprawdzone = false;
  var mowienieDostepne = false;
  var AUDIO_BAZA = "audio/adwent/";
  var odtwarzaczIntro = null;
  var odtwarzaczDzien = null;
  var odtwarzaczPytanie = null;
  var odtwarzaczKrotki = null;
  var glosyPodpiete = false;
  var pakietTworcy = null;
  var sesjaTworcy = false;
  var payloadTworcy = null;
  var mhmOczekuje = false;
  var TEKST_MHM_UZYTKOWNIKA = "Mhm... Czyli można tak łatwo powiedzieć, że mam do czynienia z normalnym użytkownikiem? No dobra, niech to będzie.";
  var pendingKluczTworcy = null;
  var etapZadania = null;
  var zadanieWysylkaTimer = null;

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

  function tekstPowitania(dzien, w) {
    if (sesjaTworcy && payloadTworcy && payloadTworcy.powitanie) {
      return payloadTworcy.powitanie;
    }
    var stan = wczytajImieStan();
    if (stan.typ === "imie") {
      return "Ho ho ho, " + stan.imie + "! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ".";
    }
    return "Ho ho ho! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ".";
  }

  function b64doBuf(s) {
    var bin = atob(s);
    var u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u.buffer;
  }
  function bufDoB64(buf) {
    var u = new Uint8Array(buf);
    var s = "";
    for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
    return btoa(s);
  }
  function wczytajPakietTworcy() {
    var el = document.getElementById("bursztyn-adwent-szyfr");
    if (!el) return null;
    try {
      var d = JSON.parse(el.textContent);
      if (d.kdf !== "PBKDF2-SHA256" || !d.sol || !d.iv || !d.dane) return null;
      if ((d.iter | 0) < 600000) return null;
      return d;
    } catch (err) {
      return null;
    }
  }
  function parsujDialogZadanie(o) {
    var d = o && o.dialogZadanie;
    if (!d || typeof d !== "object") return null;
    var dzien = d.dzien | 0;
    if (dzien < 1 || dzien > 24) return null;
    if (typeof d.pytanie !== "string" || !d.pytanie) return null;
    if (typeof d.odpowiedzNie !== "string" || !d.odpowiedzNie) return null;
    if (typeof d.odpowiedzMikolajNie !== "string" || !d.odpowiedzMikolajNie) return null;
    return {
      dzien: dzien,
      pytanie: d.pytanie,
      odpowiedzNie: d.odpowiedzNie,
      odpowiedzMikolajNie: d.odpowiedzMikolajNie,
      odpowiedzTak: (typeof d.odpowiedzTak === "string" && d.odpowiedzTak) ? d.odpowiedzTak : "Tak, zrobione.",
      odpowiedzMikolajTak: (typeof d.odpowiedzMikolajTak === "string" && d.odpowiedzMikolajTak) ? d.odpowiedzMikolajTak : "Świetnie, to jedno zadanie z głowy."
    };
  }
  function parsujPayloadTworcy(tekst) {
    try {
      var o = JSON.parse(tekst);
      if (!o || o.tryb !== "tworca") return null;
      if (typeof o.powitanie !== "string" || !o.powitanie) return null;
      if (typeof o.imie !== "string" || !o.imie) return null;
      var out = { tryb: "tworca", imie: o.imie, powitanie: o.powitanie };
      var dialog = parsujDialogZadanie(o);
      if (dialog) out.dialogZadanie = dialog;
      return out;
    } catch (err) {
      return null;
    }
  }
  function wczytajRolePreferencje() {
    try {
      var v = localStorage.getItem(KLUCZ_ROLA);
      if (v === "uzytkownik" || v === "tworca") return v;
    } catch (err) { /* tryb prywatny */ }
    return "brak";
  }
  function zapiszRolePreferencje(rola) {
    try {
      if (!rola) localStorage.removeItem(KLUCZ_ROLA);
      else localStorage.setItem(KLUCZ_ROLA, rola);
    } catch (err) { /* tryb prywatny */ }
  }
  function wyprowadzKlucz(haslo, sol, iter) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(haslo), "PBKDF2", false, ["deriveKey"])
      .then(function (material) {
        return crypto.subtle.deriveKey(
          { name: "PBKDF2", salt: sol, iterations: iter, hash: "SHA-256" },
          material,
          { name: "AES-GCM", length: 256 },
          true,
          ["decrypt"]
        );
      });
  }
  function odszyfrujKluczem(klucz, iv, dane) {
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, klucz, dane)
      .then(function (buf) { return new TextDecoder("utf-8").decode(buf); });
  }
  function zapiszKluczTestera(solB64, iter, klucz) {
    return crypto.subtle.exportKey("raw", klucz).then(function (surowy) {
      try {
        localStorage.setItem(LS_TESTER_KLUCZ, JSON.stringify({ sol: solB64, iter: iter, klucz: bufDoB64(surowy) }));
      } catch (e) { /* brak pamięci / tryb prywatny */ }
    });
  }
  function wczytajZapisanyKlucz(solB64, iter) {
    try {
      var s = localStorage.getItem(LS_TESTER_KLUCZ);
      if (!s) return Promise.resolve(null);
      var o = JSON.parse(s);
      if (!o || o.sol !== solB64 || o.iter !== iter || !o.klucz) return Promise.resolve(null);
      return crypto.subtle.importKey("raw", b64doBuf(o.klucz), { name: "AES-GCM" }, false, ["decrypt"]);
    } catch (e) {
      return Promise.resolve(null);
    }
  }
  function usunKluczTestera() {
    try { localStorage.removeItem(LS_TESTER_KLUCZ); } catch (e) {}
  }
  function sprobujKluczZapisany() {
    if (payloadTworcy) return Promise.resolve(payloadTworcy);
    if (!pakietTworcy) pakietTworcy = wczytajPakietTworcy();
    if (!pakietTworcy || typeof crypto === "undefined" || !crypto.subtle) return Promise.resolve(null);
    if (pendingKluczTworcy) return pendingKluczTworcy;
    var solB64 = pakietTworcy.sol;
    var iter = pakietTworcy.iter;
    var iv = b64doBuf(pakietTworcy.iv);
    var dane = b64doBuf(pakietTworcy.dane);
    pendingKluczTworcy = wczytajZapisanyKlucz(solB64, iter).then(function (klucz) {
      if (!klucz) return null;
      return odszyfrujKluczem(klucz, iv, dane).then(function (tekst) {
        return parsujPayloadTworcy(tekst);
      }, function () {
        return null;
      });
    }).then(function (p) {
      pendingKluczTworcy = null;
      return p;
    }, function () {
      pendingKluczTworcy = null;
      return null;
    });
    return pendingKluczTworcy;
  }
  function odblokujHaslemTworcy(haslo) {
    if (!pakietTworcy) pakietTworcy = wczytajPakietTworcy();
    if (!pakietTworcy || typeof crypto === "undefined" || !crypto.subtle) {
      return Promise.reject(new Error("brak pakietu"));
    }
    var sol = b64doBuf(pakietTworcy.sol);
    var iv = b64doBuf(pakietTworcy.iv);
    var dane = b64doBuf(pakietTworcy.dane);
    return wyprowadzKlucz(haslo, sol, pakietTworcy.iter).then(function (klucz) {
      return odszyfrujKluczem(klucz, iv, dane).then(function (tekst) {
        var p = parsujPayloadTworcy(tekst);
        if (!p) throw new Error("payload");
        return zapiszKluczTestera(pakietTworcy.sol, pakietTworcy.iter, klucz).then(function () { return p; }, function () { return p; });
      });
    });
  }
  function zwrotTworcy(imie) {
    if (imie === "Dawid") return "Dawidzie";
    return imie;
  }
  function ustawOdznakeTworcy(payload) {
    if (!mikolajOdznakaUwaga) return;
    var imie = payload && payload.imie ? payload.imie : "";
    mikolajOdznakaUwaga.textContent = imie ? ("Witaj, " + zwrotTworcy(imie) + ".") : "";
  }
  function wejsdzDoTrybuTworcy(payload) {
    sesjaTworcy = true;
    payloadTworcy = payload;
    zapiszRolePreferencje("tworca");
    if (payload && payload.imie) zapiszImie(payload.imie);
    ustawOdznakeTworcy(payload);
  }
  function wyczyscSesjeTworcy() {
    sesjaTworcy = false;
    payloadTworcy = null;
    schowajRozmoweZadania();
  }

  function dialogZadaniaDlaDnia(dzien) {
    if (!sesjaTworcy || !payloadTworcy || !payloadTworcy.dialogZadanie) return null;
    var d = payloadTworcy.dialogZadanie;
    if (d.dzien !== dzien) return null;
    return d;
  }
  function wczytajOdpowiedzZadania(dzien) {
    try {
      var o = JSON.parse(localStorage.getItem(KLUCZ_ZADANIE) || "{}");
      var v = o && o[String(dzien)];
      if (v === "nie" || v === "tak") return v;
    } catch (err) { /* tryb prywatny */ }
    return null;
  }
  function zapiszOdpowiedzZadania(dzien, wybor) {
    try {
      var o = {};
      try { o = JSON.parse(localStorage.getItem(KLUCZ_ZADANIE) || "{}") || {}; }
      catch (e1) { o = {}; }
      if (wybor) o[String(dzien)] = wybor;
      else delete o[String(dzien)];
      localStorage.setItem(KLUCZ_ZADANIE, JSON.stringify(o));
    } catch (err) { /* tryb prywatny */ }
  }
  function schowajRozmoweZadania() {
    etapZadania = null;
    if (zadanieWysylkaTimer) { clearTimeout(zadanieWysylkaTimer); zadanieWysylkaTimer = null; }
    if (mikolajRozmowa) mikolajRozmowa.hidden = true;
    if (zadanieDalejAkcje) zadanieDalejAkcje.hidden = true;
    if (mikolajKoperta) {
      mikolajKoperta.hidden = true;
      mikolajKoperta.classList.remove("leci");
    }
    if (mikolaj) mikolaj.classList.remove("wysyla");
    if (mikolajPytanie) mikolajPytanie.textContent = "";
    if (mikolajOdpowiedzTy) { mikolajOdpowiedzTy.hidden = true; mikolajOdpowiedzTy.textContent = ""; }
    if (mikolajOdpowiedzMikolaj) { mikolajOdpowiedzMikolaj.hidden = true; mikolajOdpowiedzMikolaj.textContent = ""; }
    if (mikolajStatusWysylki) mikolajStatusWysylki.hidden = true;
    if (mikolajPeczec) { mikolajPeczec.hidden = true; mikolajPeczec.textContent = ""; mikolajPeczec.classList.remove("zrobione"); }
    if (mikolajWybory) mikolajWybory.hidden = true;
  }
  function audioZadania(wybor) {
    if (wybor === "pytanie") return "tworca-zadanie-pytanie.mp3";
    if (wybor === "nie" || wybor === "po-nie") return "tworca-zadanie-spokojnie.mp3";
    if (wybor === "tak" || wybor === "po-tak") return "tworca-zadanie-brawo.mp3";
    return null;
  }
  function grajKwestieZadania(wybor) {
    if (wczytajWycisz()) return;
    var nazwa = audioZadania(wybor);
    if (!nazwa) return;
    zatrzymajMowe();
    grajKrotki(nazwa);
  }
  function przygotujPytanieZadania(d) {
    if (mikolajPytanie) mikolajPytanie.textContent = d.pytanie;
    if (mikolajOdpowiedzTy) { mikolajOdpowiedzTy.hidden = true; mikolajOdpowiedzTy.textContent = ""; }
    if (mikolajOdpowiedzMikolaj) { mikolajOdpowiedzMikolaj.hidden = true; mikolajOdpowiedzMikolaj.textContent = ""; }
    if (mikolajStatusWysylki) mikolajStatusWysylki.hidden = true;
    if (mikolajPeczec) { mikolajPeczec.hidden = true; mikolajPeczec.textContent = ""; mikolajPeczec.classList.remove("zrobione"); }
    if (btnOdpNie) btnOdpNie.textContent = d.odpowiedzNie;
    if (btnOdpTak) btnOdpTak.textContent = d.odpowiedzTak;
    if (mikolajWybory) mikolajWybory.hidden = false;
    if (mikolajRozmowa) mikolajRozmowa.hidden = false;
    if (mikolajPowitanie) mikolajPowitanie.hidden = true;
    if (zadanieDalejAkcje) zadanieDalejAkcje.hidden = true;
  }
  function pokazPytanieZadania(dzien, opcje) {
    opcje = opcje || {};
    var d = dialogZadaniaDlaDnia(dzien);
    if (!d) return;
    etapZadania = "pytanie";
    przygotujPytanieZadania(d);
    aktualizujPrzyciskiMowy();
    window.requestAnimationFrame(function () {
      if (btnOdpNie) btnOdpNie.focus();
    });
    if (opcje.glos !== false) grajKwestieZadania("pytanie");
  }
  function pokazZakonczoneZadanie(dzien, wybor, opcje) {
    opcje = opcje || {};
    var d = dialogZadaniaDlaDnia(dzien);
    if (!d || (wybor !== "nie" && wybor !== "tak")) return;
    etapZadania = wybor === "tak" ? "po-tak" : "po-nie";
    if (mikolajPytanie) mikolajPytanie.textContent = d.pytanie;
    if (mikolajOdpowiedzTy) {
      mikolajOdpowiedzTy.textContent = wybor === "tak" ? d.odpowiedzTak : d.odpowiedzNie;
      mikolajOdpowiedzTy.hidden = false;
    }
    if (mikolajStatusWysylki) mikolajStatusWysylki.hidden = false;
    if (mikolajOdpowiedzMikolaj) {
      mikolajOdpowiedzMikolaj.textContent = wybor === "tak" ? d.odpowiedzMikolajTak : d.odpowiedzMikolajNie;
      mikolajOdpowiedzMikolaj.hidden = false;
    }
    if (mikolajPeczec) {
      mikolajPeczec.textContent = wybor === "tak" ? "Zrobione" : "Do jutra";
      mikolajPeczec.classList.toggle("zrobione", wybor === "tak");
      mikolajPeczec.hidden = false;
    }
    if (mikolajWybory) mikolajWybory.hidden = true;
    if (mikolajRozmowa) mikolajRozmowa.hidden = false;
    if (mikolajPowitanie) mikolajPowitanie.hidden = true;
    if (zadanieDalejAkcje) zadanieDalejAkcje.hidden = true;
    aktualizujPrzyciskiMowy();
    if (opcje.glos) grajKwestieZadania(wybor);
    if (opcje.gest !== false) {
      mrugnijMikolaja();
      if (wybor === "nie") zamachajMikolajem();
    }
  }
  function poPowitaniuTworcyDoZadania(dzien) {
    if (!dialogZadaniaDlaDnia(dzien)) return;
    if (wczytajOdpowiedzZadania(dzien)) return;
    if (etapZadania && etapZadania !== "powitanie") return;
    pokazPytanieZadania(dzien);
  }
  function rozpocznijDialogZadaniaPoPowitaniu(dzien) {
    var d = dialogZadaniaDlaDnia(dzien);
    if (!d) {
      schowajRozmoweZadania();
      if (mikolajPowitanie) mikolajPowitanie.hidden = false;
      aktualizujPrzyciskiMowy();
      return;
    }
    var wybor = wczytajOdpowiedzZadania(dzien);
    if (wybor) {
      pokazZakonczoneZadanie(dzien, wybor, { glos: false, gest: false });
      return;
    }
    etapZadania = "powitanie";
    if (mikolajPowitanie) mikolajPowitanie.hidden = false;
    if (mikolajRozmowa) mikolajRozmowa.hidden = true;
    if (zadanieDalejAkcje) zadanieDalejAkcje.hidden = false;
    aktualizujPrzyciskiMowy();
    window.requestAnimationFrame(function () {
      if (btnZadanieDalej && zadanieDalejAkcje && !zadanieDalejAkcje.hidden) btnZadanieDalej.focus();
    });
  }
  function ustawZrobioneDnia(dzien, wartosc) {
    if (wartosc) zrobione[dzien] = true;
    else delete zrobione[dzien];
    zapiszListe(KLUCZ_ZROBIONE, zrobione);
    if (checkbox && aktywnyDzien === dzien) checkbox.checked = !!wartosc;
    var btn = siatka.querySelector('[data-dzien="' + dzien + '"]');
    if (btn) {
      var expanded = btn.getAttribute("aria-expanded");
      odswiezPrzycisk(btn);
      if (expanded === "true") btn.setAttribute("aria-expanded", "true");
    }
    ustawPostep();
  }
  function zakonczWysylkeZadania(dzien, wybor) {
    zadanieWysylkaTimer = null;
    if (aktywnyDzien !== dzien) return;
    if (mikolajKoperta) {
      mikolajKoperta.hidden = true;
      mikolajKoperta.classList.remove("leci");
    }
    if (mikolaj) mikolaj.classList.remove("wysyla");
    pokazZakonczoneZadanie(dzien, wybor, { glos: true, gest: true });
  }
  function wyslijOdpowiedzZadania(wybor) {
    var dzien = aktywnyDzien;
    var d = dialogZadaniaDlaDnia(dzien);
    if (!d || (wybor !== "nie" && wybor !== "tak")) return;
    if (etapZadania !== "pytanie") return;
    etapZadania = "wysylanie";
    zapiszOdpowiedzZadania(dzien, wybor);
    if (wybor === "tak") ustawZrobioneDnia(dzien, true);
    else if (zrobione[dzien]) ustawZrobioneDnia(dzien, false);
    zatrzymajMowe();
    if (mikolajWybory) mikolajWybory.hidden = true;
    if (mikolajOdpowiedzTy) {
      mikolajOdpowiedzTy.textContent = wybor === "tak" ? d.odpowiedzTak : d.odpowiedzNie;
      mikolajOdpowiedzTy.hidden = false;
    }
    if (mikolajStatusWysylki) mikolajStatusWysylki.hidden = true;
    if (zmniejszonyRuch()) {
      zakonczWysylkeZadania(dzien, wybor);
      return;
    }
    if (mikolaj) mikolaj.classList.add("wysyla");
    if (mikolajKoperta) {
      mikolajKoperta.hidden = false;
      mikolajKoperta.classList.remove("leci");
      void mikolajKoperta.offsetWidth;
      mikolajKoperta.classList.add("leci");
    }
    if (zadanieWysylkaTimer) clearTimeout(zadanieWysylkaTimer);
    zadanieWysylkaTimer = setTimeout(function () {
      zakonczWysylkeZadania(dzien, wybor);
    }, 820);
  }
  function ustawWidok(widok) {
    var wybor = widok === "wybor";
    var haslo = widok === "haslo";
    var imie = widok === "imie";
    var mhm = widok === "mhm";
    var powitanie = widok === "powitanie" || widok === "powitanie-tworca";
    var tworca = widok === "powitanie-tworca";
    if (mikolajWybor) mikolajWybor.hidden = !wybor;
    if (mikolajHasloForm) mikolajHasloForm.hidden = !haslo;
    if (mikolajMhmAkcje) mikolajMhmAkcje.hidden = !mhm;
    if (mikolajFormularz) mikolajFormularz.hidden = !imie;
    if (mikolajOdznaka) mikolajOdznaka.hidden = !tworca;
    if (btnCzytaj) btnCzytaj.hidden = !powitanie;
    if (mikolajAkcjeCzytanie) mikolajAkcjeCzytanie.hidden = false;
    if (btnZmienRole) btnZmienRole.hidden = wybor || haslo || mhm;
    if (btnZmienImie) btnZmienImie.hidden = tworca || wybor || haslo || mhm;
    if (mikolajZmienWrap) mikolajZmienWrap.hidden = wybor || haslo || mhm;
    if (mikolajPrywatnosc) mikolajPrywatnosc.hidden = !(imie || (powitanie && !tworca));
    if (mikolajPowitanie) mikolajPowitanie.hidden = false;
    if (!tworca) schowajRozmoweZadania();
    aktualizujPrzyciskiMowy();
  }
  function pokazWyborRoli() {
    if (mikolajPowitanie) mikolajPowitanie.textContent = "Hmm, z kim mam tutaj do czynienia?";
    ustawWidok("wybor");
    window.requestAnimationFrame(function () {
      if (btnTworca) btnTworca.focus();
    });
  }
  function pokazHasloTworcy() {
    if (mikolajPowitanie) mikolajPowitanie.textContent = "Hasło twórcy, proszę.";
    if (mikolajHasloBlad) { mikolajHasloBlad.hidden = true; mikolajHasloBlad.textContent = ""; }
    if (mikolajHasloPole) {
      mikolajHasloPole.value = "";
      mikolajHasloPole.removeAttribute("aria-invalid");
    }
    ustawWidok("haslo");
    window.requestAnimationFrame(function () {
      if (mikolajHasloPole) mikolajHasloPole.focus();
    });
  }
  function escapeHtmlPowitania(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function htmlZPodkresleniem(tekst, frazy) {
    var znaczniki = [];
    for (var f = 0; f < frazy.length; f++) {
      var i = tekst.indexOf(frazy[f]);
      if (i >= 0) znaczniki.push({ i: i, t: frazy[f] });
    }
    if (!znaczniki.length) return null;
    znaczniki.sort(function (a, b) { return a.i - b.i; });
    var html = "";
    var pos = 0;
    for (var k = 0; k < znaczniki.length; k++) {
      var z = znaczniki[k];
      if (z.i < pos) continue;
      html += escapeHtmlPowitania(tekst.slice(pos, z.i));
      html += '<em class="adwent-mikolaj-to-ty">' + escapeHtmlPowitania(z.t) + "</em>";
      pos = z.i + z.t.length;
    }
    html += escapeHtmlPowitania(tekst.slice(pos));
    return html;
  }
  function htmlPowitaniaTworcy(tekst) {
    return htmlZPodkresleniem(tekst, ["To Ty, Dawid", "24 grudnia"]);
  }
  function pokazMhmUzytkownika() {
    mhmOczekuje = true;
    if (mikolajPowitanie) {
      var html = htmlZPodkresleniem(TEKST_MHM_UZYTKOWNIKA, ["normalnym użytkownikiem"]);
      if (html) mikolajPowitanie.innerHTML = html;
      else mikolajPowitanie.textContent = TEKST_MHM_UZYTKOWNIKA;
    }
    ustawWidok("mhm");
    window.requestAnimationFrame(function () {
      if (btnMhmDalej) btnMhmDalej.focus();
    });
  }
  function poMhmUzytkownika() {
    if (!mhmOczekuje) return;
    mhmOczekuje = false;
    zatrzymajMowe();
    var w = aktywnyDzien ? WYZWANIA[aktywnyDzien - 1] : null;
    var stan = wczytajImieStan();
    if (stan.typ === "brak") {
      pokazPytanieOImie("");
      if (!wczytajWycisz()) {
        odtwarzaczPytanie = nowyOdtwarzacz(AUDIO_BAZA + "pytanie.mp3");
        grajAudio(odtwarzaczPytanie);
      }
    } else if (w) {
      pokazPowitanieWyzwania(aktywnyDzien, w);
      if (!wczytajWycisz()) zaczynijCzytanieZGestu(aktywnyDzien, w);
    }
  }
  function pokazPowitanieTworcy(dzien, w) {
    if (mikolajPowitanie) {
      mikolajPowitanie.hidden = false;
      var tekst = tekstPowitania(dzien, w);
      var html = htmlPowitaniaTworcy(tekst);
      if (html) mikolajPowitanie.innerHTML = html;
      else mikolajPowitanie.textContent = tekst;
    }
    ustawWidok("powitanie-tworca");
    rozpocznijDialogZadaniaPoPowitaniu(dzien);
  }
  function grajKrotki(nazwa, poKoncu) {
    odtwarzaczKrotki = nowyOdtwarzacz(AUDIO_BAZA + nazwa);
    grajAudio(odtwarzaczKrotki, poKoncu);
  }
  function grajPowitanieTworcyPotemDzien(dzien) {
    if (!dzien) return;
    if (dialogZadaniaDlaDnia(dzien) && wczytajOdpowiedzZadania(dzien)) return;
    odtwarzaczDzien = nowyOdtwarzacz(urlAudioDnia(dzien));
    odblokujAudio(odtwarzaczDzien);
    grajKrotki("tworca-powitanie.mp3", function () {
      if (aktywnyDzien !== dzien || wczytajWycisz()) return;
      if (etapZadania && etapZadania !== "powitanie") return;
      grajAudio(odtwarzaczDzien, function () {
        if (aktywnyDzien !== dzien || wczytajWycisz()) return;
        poPowitaniuTworcyDoZadania(dzien);
      });
    });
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
    zatrzymajOdtwarzacz(odtwarzaczKrotki);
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
    podlaczAnalizeUst(el);
    if (audioKontekst && audioKontekst.resume) audioKontekst.resume();
    el.onplay = function () { ustawMowienie(true, el); };
    el.onpause = function () {
      if (!el._grajNaPowaznie || el.ended) return;
      /* odblokowanie / zatrzymanie */
    };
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
    if (sesjaTworcy && payloadTworcy && payloadTworcy.powitanie) {
      return payloadTworcy.powitanie + " " + tresc;
    }
    var stan = wczytajImieStan();
    if (stan.typ === "imie") {
      return "Ho ho ho, " + stan.imie + "! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ". " + tresc;
    }
    return "Ho ho ho! Oto Twoje wyzwanie na " + dzien + " grudnia: " + w.tytul + ". " + tresc;
  }

  function kontekstAudioMowy() {
    if (audioKontekst) return audioKontekst;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioKontekst = new AC(); } catch (err) { return null; }
    return audioKontekst;
  }
  function podlaczAnalizeUst(el) {
    if (!el) return null;
    if (el._analizaUst) return el._analizaUst;
    var ctx = kontekstAudioMowy();
    if (!ctx) return null;
    try {
      if (ctx.resume) ctx.resume();
      var zrodlo = ctx.createMediaElementSource(el);
      var anal = ctx.createAnalyser();
      anal.fftSize = 256;
      anal.smoothingTimeConstant = 0.55;
      zrodlo.connect(anal);
      anal.connect(ctx.destination);
      el._analizaUst = anal;
      el._ustaBufor = new Uint8Array(anal.frequencyBinCount);
      return anal;
    } catch (err) {
      return null;
    }
  }
  function zatrzymajPetleUst() {
    if (ustaRaf) { cancelAnimationFrame(ustaRaf); ustaRaf = null; }
    if (ustaTimer) { clearInterval(ustaTimer); ustaTimer = null; }
  }
  function petlaUstZAnaliza(el) {
    zatrzymajPetleUst();
    var anal = el && el._analizaUst;
    var buf = el && el._ustaBufor;
    function klatka() {
      if (!mikolaj || !mikolaj.classList.contains("mowi")) {
        ustaRaf = null;
        return;
      }
      var otwarte = false;
      if (anal && buf) {
        anal.getByteFrequencyData(buf);
        var suma = 0, n = 0;
        for (var i = 2; i < 28 && i < buf.length; i++) { suma += buf[i]; n++; }
        otwarte = n > 0 && (suma / n) > 16;
      } else {
        otwarte = (Date.now() % 280) < 150;
      }
      mikolaj.classList.toggle("usta-otwarte", otwarte);
      ustaRaf = window.requestAnimationFrame(klatka);
    }
    ustaRaf = window.requestAnimationFrame(klatka);
  }
  function ustawMowienie(on, el) {
    if (!mikolaj) return;
    if (zmniejszonyRuch()) {
      zatrzymajPetleUst();
      mikolaj.classList.remove("mowi", "usta-otwarte");
      return;
    }
    mikolaj.classList.toggle("mowi", !!on);
    if (on) {
      if (el && podlaczAnalizeUst(el)) {
        petlaUstZAnaliza(el);
      } else if (!ustaTimer && !ustaRaf) {
        ustaTimer = setInterval(function () {
          mikolaj.classList.toggle("usta-otwarte");
        }, 150);
      }
    } else {
      zatrzymajPetleUst();
      mikolaj.classList.remove("usta-otwarte");
    }
  }
  function mrugnijMikolaja() {
    if (!mikolaj || zmniejszonyRuch()) return;
    mikolaj.classList.add("mruga");
    window.setTimeout(function () {
      if (mikolaj) mikolaj.classList.remove("mruga");
    }, 140);
  }
  function zamachajMikolajem() {
    if (!mikolaj) return;
    if (machanieTimer) { clearTimeout(machanieTimer); machanieTimer = null; }
    if (mrugniecieTimer) { clearTimeout(mrugniecieTimer); mrugniecieTimer = null; }
    mikolaj.classList.remove("macha", "mruga");
    if (zmniejszonyRuch()) return;
    void mikolaj.offsetWidth;
    machanieTimer = setTimeout(function () {
      if (!mikolaj || mikolaj.hidden) { machanieTimer = null; return; }
      mikolaj.classList.add("macha");
      machanieTimer = setTimeout(function () {
        if (mikolaj) mikolaj.classList.remove("macha");
        machanieTimer = null;
      }, 1550);
    }, 280);
    mrugniecieTimer = setTimeout(function () {
      mrugniecieTimer = null;
      mrugnijMikolaja();
    }, 950);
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
      var tytulCzytaj = "Przeczytaj wyzwanie jeszcze raz";
      if (etapZadania === "pytanie") tytulCzytaj = "Przeczytaj pytanie jeszcze raz";
      else if (etapZadania === "po-nie" || etapZadania === "po-tak") tytulCzytaj = "Przeczytaj odpowiedź Mikołaja jeszcze raz";
      btnCzytaj.title = wycisz ? "Najpierw włącz głos Mikołaja" : tytulCzytaj;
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
    pakietTworcy = wczytajPakietTworcy();
  sprawdzMowe();
    aktualizujPrzyciskiMowy();
    if (wczytajWycisz()) return;
    zatrzymajMowe();

    if (sesjaTworcy && payloadTworcy) {
      grajPowitanieTworcyPotemDzien(dzien);
      return;
    }

    var rola = wczytajRolePreferencje();
    if (rola === "brak") {
      grajKrotki("kim.mp3");
      return;
    }
    if (rola === "tworca") {
      odtwarzaczDzien = nowyOdtwarzacz(urlAudioDnia(dzien));
      odblokujAudio(odtwarzaczDzien);
      sprobujKluczZapisany().then(function (p) {
        if (aktywnyDzien !== dzien) return;
        if (!p) return;
        wejsdzDoTrybuTworcy(p);
        if (!wczytajWycisz()) grajPowitanieTworcyPotemDzien(dzien);
        if (dialog && dialog.open) pokazPowitanieTworcy(dzien, w);
      });
      return;
    }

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
    if (dialogZadaniaDlaDnia(dzien) && etapZadania) {
      if (etapZadania === "pytanie") { grajKwestieZadania("pytanie"); return; }
      if (etapZadania === "po-nie") { grajKwestieZadania("nie"); return; }
      if (etapZadania === "po-tak") { grajKwestieZadania("tak"); return; }
    }
    zaczynijCzytanieZGestu(dzien, w);
  }

  function pokazPytanieOImie(prefill) {
    if (sesjaTworcy && payloadTworcy) {
      var w = aktywnyDzien ? WYZWANIA[aktywnyDzien - 1] : null;
      if (w) pokazPowitanieTworcy(aktywnyDzien, w);
      return;
    }
    if (mikolajPowitanie) mikolajPowitanie.textContent = "Ho ho ho! Jak masz na imię?";
    ustawWidok("imie");
    pokazBladImienia("");
    if (mikolajImiePole) mikolajImiePole.value = prefill || "";
    window.requestAnimationFrame(function () {
      if (mikolajImiePole) mikolajImiePole.focus();
    });
  }

  function pokazPowitanieWyzwania(dzien, w) {
    if (mikolajPowitanie) mikolajPowitanie.textContent = tekstPowitania(dzien, w);
    ustawWidok("powitanie");
  }

  function pokazMikolaja(dzien, w) {
    if (!mikolaj) return;
    if (sesjaTworcy && payloadTworcy) {
      pokazPowitanieTworcy(dzien, w);
    } else {
      var rola = wczytajRolePreferencje();
      if (rola === "uzytkownik") {
        var stan = wczytajImieStan();
        if (stan.typ === "brak") pokazPytanieOImie("");
        else pokazPowitanieWyzwania(dzien, w);
      } else if (rola === "tworca") {
        pokazHasloTworcy();
        sprobujKluczZapisany().then(function (p) {
          if (aktywnyDzien !== dzien) return;
          if (p) {
            wejsdzDoTrybuTworcy(p);
            pokazPowitanieTworcy(dzien, w);
          } else {
            pokazHasloTworcy();
          }
        });
      } else {
        pokazWyborRoli();
      }
    }
    mikolaj.hidden = false;
    mikolaj.classList.remove("widoczny");
    void mikolaj.offsetWidth;
    mikolaj.classList.add("widoczny");
    zamachajMikolajem();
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
    schowajRozmoweZadania();
    if (mikolajPowitanie) mikolajPowitanie.hidden = false;
    mikolaj.classList.remove("widoczny", "mowi", "usta-otwarte", "macha", "mruga", "wysyla");
    if (machanieTimer) { clearTimeout(machanieTimer); machanieTimer = null; }
    if (mrugniecieTimer) { clearTimeout(mrugniecieTimer); mrugniecieTimer = null; }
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
      if (i === 13) btn.classList.add("specjalne-wazna");
      var znak = i === 24 ? "✻" : (i === 5 ? "★" : (i === 13 ? "!" : ""));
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

  function htmlFilmuInteraktywnego(w) {
    var s = w.scena;
    var k = s.klipy.pytanie;
    var html = '<figure class="okienko14-film">' +
      '<div class="okienko14-odtwarzacz" data-etap="start">' +
      '<video playsinline preload="none" width="1280" height="720" poster="' + escapeHtml(k.plakat) + '" aria-label="' + escapeHtml(s.opis) + '">' +
      '<source src="' + escapeHtml(k.src) + '" type="video/mp4"></video>' +
      '<button type="button" class="okienko14-start" aria-label="Odtwórz filmik"><span class="okienko14-start-ikona" aria-hidden="true">▶</span><span class="okienko14-start-tekst">Odtwórz</span></button>' +
      '<div class="okienko14-wybor" role="group" aria-label="Kto rozmawia z Mikołajem?" hidden><p class="okienko14-wybor-pytanie">Kto rozmawia z Mikołajem?</p><div class="okienko14-wybor-przyciski">';
    for (var i = 0; i < s.odpowiedzi.length; i++) {
      html += '<button type="button" class="przycisk okienko14-odp" data-wybor="' + escapeHtml(s.odpowiedzi[i].id) + '">' + escapeHtml(s.odpowiedzi[i].etykieta) + "</button>";
    }
    html += "</div></div>" +
      '<p class="okienko14-etykieta" hidden>Filmik od elfów</p>' +
      '<button type="button" class="przycisk drugi maly okienko14-pomin" hidden>Pomiń</button>' +
      '<div class="okienko14-koniec" hidden><button type="button" class="przycisk okienko14-jeszcze">↻ Obejrzyj jeszcze raz</button></div>' +
      "</div>" +
      '<p class="okienko14-tekst wizualnie-ukryte" aria-live="polite"></p>' +
      '<figcaption>' + escapeHtml(s.podpis) + "</figcaption></figure>";
    html += '<div class="okienko13-wyzwanie"><h3>Wyzwanie na dziś: ' + escapeHtml(w.tytul) + "</h3><p>" + w.tresc + "</p></div>";
    return html;
  }

  function podlaczFilmInteraktywny(w) {
    var s = w.scena;
    var box = dialogTresc.querySelector(".okienko14-odtwarzacz");
    if (!box) return;
    var wideo = box.querySelector("video");
    var start = box.querySelector(".okienko14-start");
    var wybor = box.querySelector(".okienko14-wybor");
    var etykieta = box.querySelector(".okienko14-etykieta");
    var pomin = box.querySelector(".okienko14-pomin");
    var koniec = box.querySelector(".okienko14-koniec");
    var jeszcze = box.querySelector(".okienko14-jeszcze");
    var tekst = dialogTresc.querySelector(".okienko14-tekst");
    var etap = "start";

    function ustaw(nowy) {
      etap = nowy;
      box.setAttribute("data-etap", nowy);
      wybor.hidden = nowy !== "wybor";
      etykieta.hidden = nowy !== "elfy";
      pomin.hidden = nowy !== "elfy";
      koniec.hidden = nowy !== "koniec";
      start.hidden = nowy !== "start" && nowy !== "wstrzymane";
      wideo.controls = nowy !== "start" && nowy !== "wybor" && nowy !== "koniec" && nowy !== "wstrzymane";
    }
    function graj(klucz) {
      var k = s.klipy[klucz];
      var fokusWOdtwarzaczu = box.contains(document.activeElement);
      ustaw(klucz);
      if (fokusWOdtwarzaczu) { try { wideo.focus({ preventScroll: true }); } catch (e) {} }
      wideo.setAttribute("poster", k.plakat);
      wideo.src = k.src;
      wideo.setAttribute("data-klip", klucz);
      tekst.textContent = k.tekst;
      var p;
      try { p = wideo.play(); } catch (e) { p = null; }
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          // Przeglądarka nie pozwoliła odtworzyć z dźwiękiem: pokaż duży przycisk odtwarzania.
          if (wideo.getAttribute("data-klip") === klucz && wideo.paused) { etapPoStarcie = klucz; ustaw("wstrzymane"); }
        });
      }
    }
    var etapPoStarcie = "pytanie";
    start.addEventListener("click", function () {
      if (etap === "wstrzymane") {
        ustaw(etapPoStarcie);
        var p = wideo.play();
        if (p && p.catch) p.catch(function () { ustaw("wstrzymane"); });
      } else {
        graj("pytanie");
      }
    });
    wideo.addEventListener("play", function () { zatrzymajMowe(); });
    wideo.addEventListener("ended", function () {
      var k = wideo.getAttribute("data-klip");
      if (k === "pytanie") {
        ustaw("wybor");
        tekst.textContent = "Wybierz odpowiedź: Twórca albo Użytkownik.";
        var pierwszy = wybor.querySelector("button");
        if (pierwszy) pierwszy.focus({ preventScroll: true });
      } else if (k === "tworca" || k === "uzytkownik") {
        graj("elfy");
      } else if (k === "elfy") {
        graj("zdziwienie");
      } else if (k === "zdziwienie") {
        ustaw("koniec");
        jeszcze.focus({ preventScroll: true });
      }
    });
    var odp = wybor.querySelectorAll(".okienko14-odp");
    for (var i = 0; i < odp.length; i++) {
      odp[i].addEventListener("click", function (ev) { graj(ev.currentTarget.getAttribute("data-wybor")); });
    }
    pomin.addEventListener("click", function () { graj("zdziwienie"); });
    jeszcze.addEventListener("click", function () { graj("pytanie"); });
    ustaw("start");
  }

  function htmlSceny(w) {
    var s = w.scena;
    if (s.typ === "film-interaktywny") return htmlFilmuInteraktywnego(w);
    var html = '<figure class="okienko13-scena">' +
      '<div class="okienko13-postac"><img src="' + escapeHtml(s.obraz) + '" alt="' + escapeHtml(s.alt) + '" width="' + (s.szer || 200) + '" height="' + (s.wys || 295) + '" decoding="async"></div>' +
      '<blockquote class="okienko13-wiadomosc"><p class="okienko13-adresat">' + escapeHtml(s.adresat) + "</p>";
    for (var i = 0; i < s.akapity.length; i++) html += "<p>" + escapeHtml(s.akapity[i]) + "</p>";
    html += "</blockquote></figure>";
    if (s.film) {
      html += '<figure class="okienko13-film">' +
        '<video controls playsinline preload="none" width="1280" height="720" poster="' + escapeHtml(s.film.plakat) + '" aria-label="' + escapeHtml(s.film.opis) + '">' +
        '<source src="' + escapeHtml(s.film.src) + '" type="video/mp4">' +
        "</video>" +
        '<figcaption>' + escapeHtml(s.film.podpis) + "</figcaption></figure>";
    }
    html +=
      '<div class="okienko13-wyzwanie"><h3>Wyzwanie na dziś: ' + escapeHtml(w.tytul) + "</h3><p>" + w.tresc + "</p></div>";
    return html;
  }

  function wypelnijDialog(dzien, w) {
    dialogDzien.textContent = dzien + " grudnia 2026";
    dialogTytul.textContent = w.scena ? w.scena.tytul : w.tytul;
    dialogTresc.innerHTML = w.scena ? htmlSceny(w) : w.tresc;
    var film = dialogTresc.querySelector(".okienko13-film video");
    if (film) film.addEventListener("play", function () { zatrzymajMowe(); });
    if (w.scena && w.scena.typ === "film-interaktywny") podlaczFilmInteraktywny(w);
    dialog.classList.toggle("adwent-dialog-scena", !!w.scena);
    checkbox.checked = !!zrobione[dzien];
    if (przyciskZrodlo) {
      odswiezPrzycisk(przyciskZrodlo);
      przyciskZrodlo.setAttribute("aria-expanded", "true");
      przyciskZrodlo.removeAttribute("aria-busy");
    }
    ustawPostep();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    if (!w.scena) pokazMikolaja(dzien, w);
    var rolaFokus = wczytajRolePreferencje();
    if (w.scena) {
      if (checkbox) checkbox.focus({ preventScroll: true });
      dialog.scrollTop = 0;
    } else if (sesjaTworcy && payloadTworcy) {
      if (btnZadanieDalej && zadanieDalejAkcje && !zadanieDalejAkcje.hidden) btnZadanieDalej.focus();
      else if (btnOdpNie && mikolajWybory && !mikolajWybory.hidden) btnOdpNie.focus();
      else if (checkbox) checkbox.focus();
    } else if (rolaFokus === "brak") {
      if (btnTworca) btnTworca.focus();
    } else if (rolaFokus === "tworca") {
      if (mikolajHasloPole) mikolajHasloPole.focus();
    } else if (wczytajImieStan().typ === "brak") {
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
    if (opcje.gest && !w.scena) zaczynijCzytanieZGestu(dzien, w);
    animujOtwarcie(przyciskZrodlo, function () {
      wypelnijDialog(dzien, w);
    });
  }

  function zamknijDialog() {
    mhmOczekuje = false;
    var filmy = dialogTresc ? dialogTresc.querySelectorAll("video") : [];
    for (var fi = 0; fi < filmy.length; fi++) { try { filmy[fi].pause(); } catch (e) {} }
    zatrzymajMowe();
    schowajMikolaja();
    if (dialog) dialog.classList.remove("adwent-dialog-scena");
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
  function klikUzytkownik() {
    wyczyscSesjeTworcy();
    zapiszRolePreferencje("uzytkownik");
    pokazMhmUzytkownika();
    if (!wczytajWycisz()) {
      zatrzymajMowe();
      grajKrotki("uzytkownik.mp3", function () {
        if (!mhmOczekuje) return;
        poMhmUzytkownika();
      });
    }
  }
  function klikTworca() {
    zapiszRolePreferencje("tworca");
    sprobujKluczZapisany().then(function (p) {
      if (p) {
        wejsdzDoTrybuTworcy(p);
        var w = aktywnyDzien ? WYZWANIA[aktywnyDzien - 1] : null;
        if (w) pokazPowitanieTworcy(aktywnyDzien, w);
        if (!wczytajWycisz() && aktywnyDzien) grajPowitanieTworcyPotemDzien(aktywnyDzien);
        return;
      }
      pokazHasloTworcy();
    });
  }
  function zlaProbaHasla() {
    zapiszRolePreferencje(null);
    if (mikolajHasloPole) mikolajHasloPole.value = "";
    if (mikolajPowitanie) mikolajPowitanie.textContent = "Ho ho ho, nieładnie się podszywać!";
    if (mikolajHasloForm) mikolajHasloForm.hidden = true;
    if (mikolajWybor) mikolajWybor.hidden = true;
    if (!wczytajWycisz()) {
      zatrzymajMowe();
      grajKrotki("podszycie.mp3", function () {
        pokazWyborRoli();
      });
    } else {
      pokazWyborRoli();
    }
  }
  function zatwierdzHasloTworcy(ev) {
    if (ev) ev.preventDefault();
    if (mikolajHasloBlad) { mikolajHasloBlad.hidden = true; mikolajHasloBlad.textContent = ""; }
    var haslo = mikolajHasloPole ? mikolajHasloPole.value : "";
    if (mikolajHasloPole) mikolajHasloPole.value = "";
    if (!haslo) {
      if (mikolajHasloBlad) {
        mikolajHasloBlad.hidden = false;
        mikolajHasloBlad.textContent = "Podaj hasło twórcy.";
      }
      if (mikolajHasloPole) {
        mikolajHasloPole.setAttribute("aria-invalid", "true");
        mikolajHasloPole.focus();
      }
      return;
    }
    if (btnHasloOk) btnHasloOk.disabled = true;
    odblokujHaslemTworcy(haslo)
      .then(function (p) {
        haslo = "";
        wejsdzDoTrybuTworcy(p);
        var w = aktywnyDzien ? WYZWANIA[aktywnyDzien - 1] : null;
        if (w) pokazPowitanieTworcy(aktywnyDzien, w);
        if (!wczytajWycisz() && aktywnyDzien) grajPowitanieTworcyPotemDzien(aktywnyDzien);
      })
      .catch(function () {
        haslo = "";
        zlaProbaHasla();
      })
      .then(function () {
        if (btnHasloOk) btnHasloOk.disabled = false;
      });
  }
  function zmienRole() {
    mhmOczekuje = false;
    wyczyscSesjeTworcy();
    zapiszRolePreferencje(null);
    pokazWyborRoli();
    if (!wczytajWycisz()) {
      zatrzymajMowe();
      grajKrotki("kim.mp3");
    }
  }
  function wylogujTworce() {
    wyczyscSesjeTworcy();
    zapiszRolePreferencje(null);
    usunKluczTestera();
    pokazWyborRoli();
    if (!wczytajWycisz()) {
      zatrzymajMowe();
      grajKrotki("kim.mp3");
    }
  }

  if (btnTworca) btnTworca.addEventListener("click", klikTworca);
  if (btnUzytkownik) btnUzytkownik.addEventListener("click", klikUzytkownik);
  if (btnMhmDalej) btnMhmDalej.addEventListener("click", poMhmUzytkownika);
  if (mikolajHasloForm) mikolajHasloForm.addEventListener("submit", zatwierdzHasloTworcy);
  if (btnHasloWstecz) {
    btnHasloWstecz.addEventListener("click", function () {
      zapiszRolePreferencje(null);
      if (mikolajHasloPole) mikolajHasloPole.value = "";
      pokazWyborRoli();
    });
  }
  if (btnZmienRole) btnZmienRole.addEventListener("click", zmienRole);
  if (btnWyloguj) btnWyloguj.addEventListener("click", wylogujTworce);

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
  if (btnZadanieDalej) {
    btnZadanieDalej.addEventListener("click", function () {
      if (!aktywnyDzien) return;
      pokazPytanieZadania(aktywnyDzien);
    });
  }
  if (btnOdpNie) {
    btnOdpNie.addEventListener("click", function () { wyslijOdpowiedzZadania("nie"); });
  }
  if (btnOdpTak) {
    btnOdpTak.addEventListener("click", function () { wyslijOdpowiedzZadania("tak"); });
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


  pakietTworcy = wczytajPakietTworcy();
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
