/* enso_next.js - "What tends to come next", under the forecast on the Forecast page and on Your country
   (Isma, 25 Nov 2026: "both counts, worded as a possibility"; numbers and sources checked by WS7).

   Everything it states comes from data/enso_next.json, built by the data build from events.json and the ONI file;
   the page types no number and decides nothing:
     { window_months, relative: {k, n, events, followed_by: {elnino_id: lanina_id}, not_followed},
       oni: {k, n}, show, forecast_end, forecast_reaches }
   No file, or show false: nothing is printed. forecast_reaches true: only the hand-over line.
   The country line links each La Niña that followed into Event replay for the country; it states no number.
   English draft wording, pending the four-language review; the mechanism sentence is no wider than its sources. */
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>\x22]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  var SOURCES = [
    ["Jin 1997", "https://doi.org/10.1175/1520-0469(1997)054<0811:AEORPF>2.0.CO;2"],
    ["Wu, Okumura and DiNezio 2019", "https://doi.org/10.1175/JCLI-D-18-0681.1"],
    ["Iwakiri and Watanabe 2021", "https://doi.org/10.1038/s41598-021-96056-6"],
    ["Kim, Yu and Tian 2023", "https://doi.org/10.1038/s41467-023-42373-5"],
  ];
  function cite(i) { return '<a href="' + esc(SOURCES[i][1]) + '" rel="noopener">' + esc(SOURCES[i][0]) + "</a>"; }

  function valid(d) {
    var ok = function (c) { return c && Number.isInteger(c.k) && Number.isInteger(c.n) && c.n > 0 && c.k >= 0 && c.k <= c.n; };
    return !!d && d.show === true && ok(d.relative) && ok(d.oni) && Number.isInteger(d.window_months) && d.window_months > 0;
  }

  /** The block's HTML, or "" when there is nothing to say. opts.country = {id, label} adds the country line;
   *  events = data/replay/events.json (for the La Niña names), only needed with a country. */
  function html(d, opts, events) {
    if (!valid(d)) return "";
    // set as a forecast block is (main session, 26 Nov 2026): a small label, the count sentence as the lead line,
    // the mechanism and its sources as a smaller second line, the country links as a third
    var head = '<p class="en-k">What tends to come next (the past record, not a forecast)</p>';
    if (d.forecast_reaches === true)
      return head + '<p class="en-lead">The forecast now covers these months: the chance of La Niña is in the forecast above.</p>';
    var r = d.relative, o = d.oni, w = d.window_months;
    // Isma, 26 Nov 2026: a short lead, the counting rule and the sample size on the smaller line under it
    var out = head + '<p class="en-lead">A La Niña often follows a strong El Niño: ' + r.k + " of " + r.n
      + " since 1982 on the relative index ENSOscope uses, " + o.k + " of " + o.n
      + " on NOAA's ordinary index (ONI).</p>"
      + '<p class="en-how">Counted as a La Niña beginning within ' + w + " months of the El Niño's end, " + w
      + " months included, for strong or extreme El Niños. " + r.n + (r.n === 1 ? " event" : " events")
      + " is a small sample.</p>"
      + "<p class=\"en-why\">A strong El Niño drains heat from the equatorial Pacific, which helps bring the next La Niña (" + cite(0) + "); "
      + "a La Niña that follows a strong El Niño tends to last into a second year (" + cite(1) + "; " + cite(2) + "), "
      + "though most multi-year La Niña events had no strong El Niño before them (" + cite(3) + ").</p>";
    var c = opts && opts.country;
    var ids = r.followed_by ? Object.keys(r.followed_by).map(function (k) { return r.followed_by[k]; }) : [];
    var byId = {};
    ((events && events.events) || []).forEach(function (e) { byId[e.id] = e; });
    var known = ids.filter(function (id) { return byId[id]; });
    if (c && c.id && known.length) {
      out += "<p class=\"en-links\">The La Niña seasons that followed, month by month in " + esc(c.label) + ": "
        + known.map(function (id) {
          return '<a href="event_replay.html?event=' + encodeURIComponent(id) + "&amp;country=" + encodeURIComponent(c.id)
            + '">' + esc(byId[id].label) + "</a>";
        }).join(", ") + " (Event replay).</p>";
    }
    return out;
  }

  /** Fill el from the served file; hidden when there is nothing to say. */
  function render(el, d, opts, events) {
    if (!el) return;
    var h = html(d, opts, events);
    el.innerHTML = h;
    el.hidden = !h;
  }

  /** The served file, or null when it is not served (a 404): the block then prints nothing. */
  function load() {
    var v = window.ENSOSCOPE_DATA_VERSION ? "?v=" + window.ENSOSCOPE_DATA_VERSION : "";
    return fetch("data/enso_next.json" + v, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  // the Forecast page: a slot marked data-enso-next, no country line
  document.addEventListener("DOMContentLoaded", function () {
    var el = document.querySelector("[data-enso-next]");
    if (el) load().then(function (d) { render(el, d, null, null); });
  });

  window.ENSO_NEXT = { html: html, render: render, load: load };
})();
