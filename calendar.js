// sound bath calendar: reads events.json, shows sessions from today onwards
(function () {
  var list = document.querySelector("[data-calendar]"), next = document.querySelector("[data-next]");
  var past = document.querySelector("[data-past]"), pastWrap = document.querySelector("[data-past-wrap]");
  if (!list && !next) return;
  var events = [];
  var L = {
    en: { book: "book", ask: "reserve", next: "next sound bath", sound: "sound bath" },
    de: { book: "buchen", ask: "reservieren", next: "nächstes klangbad", sound: "klangbad" }
  };
  function lang() { return document.documentElement.lang === "de" ? "de" : "en"; }
  var TITLES = { "sound bath": "klangbad", "ambient listening session": "ambient-listening-session" };
  function title(e) { return lang() === "de" && TITLES[String(e.title).toLowerCase()] ? TITLES[String(e.title).toLowerCase()] : e.title; }
  function when(e) { return new Date(e.date + "T" + (e.time || "00:00")); }
  function fmt(d, opts) { return d.toLocaleDateString(lang() === "de" ? "de-CH" : "en-GB", opts); }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render() {
    var t = L[lang()];
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var up = events.filter(function (e) { return when(e) >= today; }).sort(function (a, b) { return when(a) - when(b); });
    if (list && up.length) {
      list.innerHTML = up.map(function (e) {
        var d = when(e);
        var href = e.book || "#book";
        var ext = e.book ? ' target="_blank" rel="noopener"' : "";
        return '<li class="cal-item">' +
          '<span class="cal-date"><b>' + fmt(d, { day: "numeric" }) + '</b><i>' + fmt(d, { month: "short" }) + '</i></span>' +
          '<span class="cal-what"><span class="cal-title">' + esc(title(e)) + '</span>' +
          '<span class="cal-meta">' + fmt(d, { weekday: "long" }) + (e.time ? ' · ' + esc(e.time) : "") + ' · ' + esc(e.place) + (e.city ? ', ' + esc(e.city) : "") + '</span></span>' +
          '<a class="btn cal-btn" href="' + esc(href) + '"' + ext + '>' + (e.book ? t.book : t.ask) + '</a></li>';
      }).join("");
    }
    if (past) {
      var gone = events.filter(function (e) { return when(e) < today; }).sort(function (a, b) { return when(b) - when(a); });
      past.innerHTML = gone.map(function (e) {
        var d = when(e);
        return '<li class="cal-item">' +
          '<span class="cal-date"><b>' + fmt(d, { day: "numeric" }) + '</b><i>' + fmt(d, { month: "short" }) + ' ' + d.getFullYear() + '</i></span>' +
          '<span class="cal-what"><span class="cal-title">' + esc(title(e)) + '</span>' +
          '<span class="cal-meta">' + esc(e.place) + (e.city ? ', ' + esc(e.city) : "") + '</span></span></li>';
      }).join("");
      if (pastWrap) pastWrap.hidden = !gone.length;
    }
    if (next && up.length) {
      var e = up[0], d = when(e);
      next.textContent = t.next + ": " + fmt(d, { weekday: "short", day: "numeric", month: "short" }) + (e.time ? " · " + e.time : "") + " · " + e.place;
      next.hidden = false;
    }
  }
  fetch("events.json", { cache: "no-store" }).then(function (r) { return r.json(); })
    .then(function (data) { events = data || []; render(); }).catch(function () {});
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
