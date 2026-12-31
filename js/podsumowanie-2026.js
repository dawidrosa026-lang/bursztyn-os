/* Bursztyn OS – wybór poziomej lub pionowej wersji filmu podsumowującego rok 2026. */
(function () {
  "use strict";
  var film = document.getElementById("podsumowanie-2026-film");
  if (!film) return;

  var waski = window.matchMedia("(max-width: 600px)");

  function wybierz(poczatek) {
    var pion = waski.matches;
    var adres = pion ? film.getAttribute("data-pion") : film.getAttribute("data-poziom");
    if (film.getAttribute("src") === adres) return;

    var czas = poczatek ? 0 : film.currentTime;
    var odtwarza = !poczatek && !film.paused && !film.ended;

    film.classList.toggle("podsumowanie-2026-pion", pion);
    film.setAttribute("width", pion ? "1080" : "1920");
    film.setAttribute("height", pion ? "1920" : "1080");
    film.setAttribute("poster", film.getAttribute(pion ? "data-miniatura-pion" : "data-miniatura-poziom"));
    film.setAttribute("src", adres);
    film.load();

    if (czas > 0) {
      film.addEventListener("loadedmetadata", function () {
        film.currentTime = Math.min(czas, film.duration || czas);
      }, { once: true });
    }
    if (odtwarza) {
      var wynik = film.play();
      if (wynik && wynik.catch) wynik.catch(function () {});
    }
  }

  wybierz(true);
  if (waski.addEventListener) {
    waski.addEventListener("change", function () { wybierz(false); });
  } else if (waski.addListener) {
    waski.addListener(function () { wybierz(false); });
  }
})();
