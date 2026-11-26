/* ds.js - the ENSOscope design system's components (docs/design/design_system_2026-11.md), one source for every
   page whose html element carries data-ds. A page calls these; it never builds a tile, a section head, a chip or a legend
   itself. Every number shown comes from what the page passes in, read from a served file: nothing here holds a
   number, a month or a count. */
(function () {
  "use strict";

  // the site version this file was loaded with (?v=, the same string as ENSOSCOPE_DATA_VERSION, set at each deploy),
  // for pages that do not load data_base.js
  const SELF_V = (typeof document !== "undefined" && document.currentScript
    && (/[?&]v=(\w+)/.exec(document.currentScript.src) || [])[1]) || null;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MON_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
                    "November", "December"];
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>\x22]/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\x22": "&quot;" })[c]);
  }
  // the class tokens of style.css, in the one order every legend and bar uses (La Niña left)
  const CLASS_TOKEN = { extreme_la_nina: "--ln-extreme", strong_la_nina: "--ln-strong", moderate_la_nina: "--ln-moderate",
                        neutral: "--neutral", moderate_el_nino: "--en-moderate", strong_el_nino: "--en-strong",
                        extreme_el_nino: "--en-extreme" };

  /** One month label everywhere: "Nov 2026"; the issue month marked the same way (bold, then "issued"). */
  function month(ym, issued) {
    const [y, m] = String(ym).split("-").map(Number);
    if (!y || !m || m < 1 || m > 12) return esc(ym);
    return `<span class="ds-month${issued ? " ds-issued" : ""}">${MON[m - 1]} ${y}</span>`;
  }

  /** The same month label as plain text ("Nov 2026"), for a tile value or a date line that is escaped later. */
  function monthText(ym) {
    const [y, m] = String(ym).split("-").map(Number);
    return !y || !m || m < 1 || m > 12 ? String(ym) : `${MON[m - 1]} ${y}`;
  }

  /** Text with marked numbers: parts are strings (plain) or {b: string} (the key number, bold). */
  function rich(parts) {
    return (parts || []).map(p => (p && typeof p === "object" && "b" in p ? `<b>${esc(p.b)}</b>` : esc(p))).join("");
  }

  /** The updated stamp, the same on every page: the date of the site's data version (data_base.js, set at each
   *  deploy as YYYYMMDD and a letter; the letter is internal and never shown) and the forecast issue month the page
   *  shows, both as dates a reader knows: "Updated 25 November 2026 · forecast issued November 2026". */
  function stamp(el, o) {
    if (!el) return;
    const m = /^(\d{4})(\d{2})(\d{2})/.exec(String((o && o.version) || window.ENSOSCOPE_DATA_VERSION || SELF_V || ""));
    if (!m || +m[2] < 1 || +m[2] > 12) { el.hidden = true; return; }
    const [iy, im] = String((o && o.issued) || "").split("-").map(Number);
    el.className = "ds-stamp";
    el.innerHTML = `Updated <b>${+m[3]} ${MON_LONG[+m[2] - 1]} ${m[1]}</b>`
      + (iy && im >= 1 && im <= 12 ? ` · forecast issued ${MON_LONG[im - 1]} ${iy}` : "");
    el.hidden = false;
  }

  /** The headline: kicker, one sentence with the key number bold, a smaller line under it. With h1 set the
   *  sentence is the page title itself (the Forecast page: title and headline are one statement). */
  function headline(el, o) {
    if (!el) return;
    if (!o || !o.text || !o.text.length) { el.hidden = true; return; }
    const tag = o.h1 ? "h1" : "p";
    el.className = "ds-head" + (o.h1 ? " ds-head-page" : "");
    el.innerHTML = (o.kicker ? `<p class="sec-k ds-k">${esc(o.kicker)}</p>` : "")
      + `<${tag} class="ds-head-t">${rich(o.text)}</${tag}>`
      + (o.models && o.models.length ? `<p class="ds-head-m">${esc(modelLine(o.models))}</p>` : "")
      + (o.sub ? `<p class="ds-head-s">${rich(o.sub)}</p>` : "");
    el.hidden = false;
  }

  const num = v => parseFloat(String(v).replace("\u2212", "-"));
  /** Two (or more) models' values as ONE figure (Isma, 26 Nov 2026: one bold figure per tile and headline): their
   *  range, low to high, written once ("+1.1 to +1.7", "114 to 136", "53 to 98%"), or the value when they are equal.
   *  Never a mean (no multi-model mean is published). With a normal (0, or 100 for % of normal), values on both
   *  sides of it are not a range: {disagree: true}. */
  function range(values, normal) {
    const v = (values || []).filter(x => x && x.value !== null && x.value !== undefined && x.value !== "");
    if (!v.length) return null;
    const s = v.slice().sort((a, b) => num(a.value) - num(b.value));
    const lo = String(s[0].value), hi = String(s[s.length - 1].value);
    if (normal !== undefined && normal !== null && num(lo) < normal && num(hi) > normal) return { disagree: true };
    if (lo === hi) return { text: hi };
    return { text: `${/%$/.test(lo) && /%$/.test(hi) ? lo.replace(/%$/, "") : lo} to ${hi}` };
  }
  /** The small regular line under a figure: each model and its value, always in the order given (SEAS5 first). */
  function modelLine(values, sep) {
    return (values || []).filter(Boolean).map(x => `${x.model} ${x.value}${x.note ? `, ${x.note}` : ""}`).join(sep || " · ");
  }

  /** The tile row, always four columns (two on a phone): each tile {label, value or values, unit, normal, swatch,
   *  context, what, period, source}. values = [{model, value}]: the one bold figure is their range (range()), or the
   *  words "The two models disagree"; a small line under it names each model with its value. The muted line is
   *  always what, then period, then source. A tile without a value is left out, never shown empty. Tiles in a row share one height, the muted line at the bottom. */
  function tiles(el, list) {
    if (!el) return;
    const has = v => v !== null && v !== undefined && v !== "";
    const keep = (list || []).filter(t => t && (t.values ? t.values.length && t.values.every(x => x && has(x.value)) : has(t.value)));
    el.className = "ds-tiles";
    const unit = t => (t.unit ? `<small>${esc(t.unit)}</small>` : "");
    const value = t => {
      if (!t.values) return `${t.swatch ? `<i class="ds-sw" style="background:var(${esc(t.swatch)})"></i>` : ""}${esc(t.value)}${unit(t)}`;
      const r = range(t.values, t.normal);
      // glossary: "Either side of normal" (values on both sides of normal); "The two models disagree" is kept for
      // opposite leans, which a tile does not test
      return r.disagree ? `<span class="ds-tile-w">Either side of normal</span>` : `${esc(r.text)}${unit(t)}`;
    };
    el.innerHTML = keep.map(t => `<div class="ds-tile">
        <span class="ds-tile-l">${esc(t.label)}</span>
        <span class="ds-tile-v">${value(t)}</span>
        ${t.values ? `<span class="ds-tile-m">${esc(modelLine(t.values))}</span>` : ""}
        ${t.context ? `<span class="ds-tile-c">${rich([].concat(t.context))}</span>` : ""}
        <span class="ds-tile-s">${[t.what, t.period, t.source].filter(Boolean).map(esc).join(" · ")}</span>
      </div>`).join("");
    el.hidden = !keep.length;
  }

  /** Number every section[data-ds-section] in page order, add its source tag, and build the jump chips. */
  function sections(root, chipsEl) {
    // every section keeps its number whether shown or not (a page that reveals sections later keeps them stable);
    // the chips list the ones shown now, and the page calls this again when it reveals more
    const secs = [...(root || document).querySelectorAll("section[data-ds-section]")];
    const chips = [];
    secs.forEach((s, i) => {
      const n = String(i + 1).padStart(2, "0");
      const h = s.querySelector(":scope > h2");
      if (!h) return;
      if (!s.id) s.id = "sec-" + n;
      let num = h.querySelector(".ds-num");
      if (!num) { num = document.createElement("span"); num.className = "ds-num"; h.prepend(num); }
      num.textContent = n;
      let src = h.querySelector(".ds-src");
      if (s.dataset.source) {
        if (!src) { src = document.createElement("span"); src.className = "ds-src"; h.append(src); }
        src.textContent = s.dataset.source;
      }
      const title = [...h.childNodes].filter(c => !(c.classList && (c.classList.contains("ds-num") || c.classList.contains("ds-src"))))
        .map(c => c.textContent).join("").trim();
      if (!s.hidden) chips.push(`<li><a href="#${esc(s.id)}"><b>${n}</b>${esc(title)}</a></li>`);
    });
    if (chipsEl) {
      chipsEl.className = "ds-chips";
      chipsEl.setAttribute("aria-label", "Sections of this page");
      chipsEl.innerHTML = chips.join("");
      chipsEl.hidden = !chips.length;
    }
    return secs.length;
  }

  /** The one key (legend) of every figure: a box under the plot, on the figure's left edge, items in one row that
   *  wraps. Each item is {label} plus one glyph: swatch (a CSS colour), swatchClass (a page's swatch class),
   *  marker ("circle" | "square", with colour and dash for the line through it), line ({colour, width, dash}), or a
   *  page's own marker shape (swatchClass with swatchStyle, or glyphHtml built by the page's code).
   *  A {note} item is plain muted text at the end. Returns the HTML, for pages that build their figure as text. */
  function keyHtml(items) {
    const glyph = it => {
      if (it.swatch) return `<i class="ds-sw" style="background:${esc(it.swatch)}"></i>`;
      if (it.swatchClass) return `<i class="${esc(it.swatchClass)}"${it.swatchStyle ? ` style="${esc(it.swatchStyle)}"` : ""}></i>`;
      if (it.glyphHtml) return it.glyphHtml;          // a page's own marker shape, built by its code (never data)
      if (it.marker || it.line) {
        const c = esc((it.line && it.line.colour) || it.colour || "var(--ink)");
        const w = (it.line && it.line.width) || 1.5, dash = esc((it.line && it.line.dash) || it.dash || "none");
        const mk = it.marker === "square" ? `<rect x="7" y="1" width="8" height="8" style="fill:${c}"/>`
          : it.marker === "circle" ? `<circle cx="11" cy="5" r="4" style="fill:${c}"/>` : "";
        return `<svg class="ds-glyph" width="22" height="10" viewBox="0 0 22 10" aria-hidden="true">`
          + `<line x1="0" y1="5" x2="22" y2="5" style="stroke:${c};stroke-width:${w};stroke-dasharray:${dash}"/>${mk}</svg>`;
      }
      return "";
    };
    return `<div class="ds-key" role="list">` + (items || []).filter(Boolean).map(it => (it.note
      ? `<span class="ds-key-note">${esc(it.note)}</span>`
      : `<span role="listitem">${glyph(it)}${esc(it.label)}</span>`)).join("") + `</div>`;
  }

  /** The ENSO class legend, from the classes ({key, label}), always in the served order. */
  function legendItems(classes) {
    return (classes || []).filter(c => CLASS_TOKEN[c.key]).map(c => ({ swatch: `var(${CLASS_TOKEN[c.key]})`, label: c.label }));
  }
  function legend(el, classes) {
    if (!el) return;
    const items = legendItems(classes);
    el.innerHTML = keyHtml(items);
    el.hidden = !items.length;
  }

  /* One fixed scale per variable AND kind of map (design system 2.8, Isma 26 Nov 2026), the same for every country and
     month, so a colour means the same amount everywhere. Kinds: fc (forecast, season against normal), obs (observed
     latest season against normal), elnino (median of past El Nino seasons against normal). Normal is the centre of a
     near-normal class of half-width `near` (half a step, except rain: 85 to 115, which keeps Isma's 25 to 175; CTO,
     26 Nov 2026); then m = (half - near) / step classes of one step on each side, at most the ramp's mMax (ramps.js
     RAMP_CLASS). Day counts are per month of the period: half, step and near grow with its length, m stays. Each range is the smallest round step (1, 2, 4 or 5 x 10^k, so every class edge is round) that leaves at most
     5% of the served regions of that kind beyond the ends (10% where that would leave most regions near normal);
     scripts/analysis/design/scale_check.py prints the shares and fails a kind whose maps would say nothing.
     `stated: true` (CTO, 26 Nov 2026): a kind whose drawn maps may pass the all-near limit because each all-near map
     says so in a sentence; the downloads hold the sentence (build_country_pack.MAP_TEXT for English, pack_simple.MAP_WORDS
     for the other languages), the site draws no map of such a kind. */
  const SCALES = {
    "pr_total.fc": { half: 75, centre: 100, step: 20, near: 15, unit: "% of normal" },
    "pr_total.obs": { half: 75, centre: 100, step: 20, near: 15, unit: "% of normal" },
    "pr_total.elnino": { half: 75, centre: 100, step: 20, near: 15, unit: "% of normal", stated: true },
    "tmax.fc": { half: 4.5, step: 1, near: 0.5, unit: "°C" },
    "tmax.obs": { half: 2.25, step: 0.5, near: 0.25, unit: "°C" },      // CTO 26 Nov 2026: a near-normal season shows its differences
    "tmax.elnino": { half: 1.8, step: 0.4, near: 0.2, unit: "°C" },
    "heat_days.fc": { half: 9, step: 2, near: 1, perMonth: true, unit: "days" },
    "heat_days.obs": { half: 9, step: 2, near: 1, perMonth: true, unit: "days" },
    "heat_days.elnino": { half: 4.5, step: 1, near: 0.5, perMonth: true, unit: "days" },
    "dry_days.fc": { half: 7, step: 2, near: 1, perMonth: true, unit: "days" },
    "dry_days.obs": { half: 7, step: 2, near: 1, perMonth: true, unit: "days" },
    "dry_days.elnino": { half: 3.5, step: 1, near: 0.5, perMonth: true, unit: "days" },
    "cdd.fc": { half: 7, step: 2, near: 1, perMonth: true, unit: "days" },
    "rx10day.fc": { half: 70, step: 20, near: 10, unit: "mm" },
    "night_tropical.fc": { half: 18, step: 4, near: 2, perMonth: true, unit: "days" },
    "night_equatorial.fc": { half: 18, step: 4, near: 2, perMonth: true, unit: "days" },
    "night_torrid.fc": { half: 0.18, step: 0.04, near: 0.02, perMonth: true, unit: "days" },
    "utci_strong_days.fc": { half: 18, step: 4, near: 2, perMonth: true, unit: "days" },
    "utci_vstrong_days.fc": { half: 18, step: 4, near: 2, perMonth: true, unit: "days" },
    "utci_extreme_days.fc": { half: 0.9, step: 0.2, near: 0.1, perMonth: true, unit: "days" },
  };
  /** The fixed scale of a variable for a kind of map (fc, obs, elnino; fc by default) and a period of n months:
   *  {vmax (half-range), offset (the normal), unit, step (class width), near (half-width of the near-normal class),
   *  m (classes per side)}. */
  function scale(key, months, kind) {
    const s = SCALES[`${key}.${kind || "fc"}`];
    if (!s) return null;
    const f = s.perMonth ? Math.max(1, months || 1) : 1;
    return { vmax: s.half * f, offset: s.centre || 0, unit: s.unit, step: s.step * f, near: s.near * f,
             m: Math.round((s.half - s.near) / s.step) };
  }
  /** The ramp position of the class a ramp position t (0 to 1 over the scale) falls in: 0.5 (the middle tone) near
   *  normal, else the class's own position on ramp `ramp` (ramps.js RAMP_CLASS); t unchanged without a stepped scale. */
  function stepT(t, sc, ramp) {
    const rc = window.ENSO_RAMP_CLASS && window.ENSO_RAMP_CLASS[ramp];
    if (!sc || !sc.step || !rc) return t;
    if (sc.m > rc.mMax) throw new Error(`ds.js: ${sc.m} classes a side, ramp ${ramp} allows ${rc.mMax}`);
    const v = (t - 0.5) * 2 * sc.vmax, a = Math.abs(v);
    const near = sc.near != null ? sc.near : sc.step / 2;
    if (a < near - 1e-9) return 0.5;
    const k = Math.min(sc.m, Math.floor((a - near) / sc.step + 1e-9) + 1);
    const pos = rc.t0 + (k - 1) * (0.5 - rc.t0) / (sc.m - 1);
    return v > 0 ? 0.5 + pos : 0.5 - pos;
  }

  function niceStep(raw) {                       // the 1, 2 or 5 step nearest to a fifth of the range
    const e = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 5, 10].map(m => m * e).reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a));
  }
  function fmtTick(v, step) {
    const dec = step >= 1 || Number.isInteger(step) ? 0 : step >= 0.1 ? 1 : 2;
    return Math.abs(v).toFixed(dec);
  }

  /** The one colour bar: horizontal, 300 px by 10 px, under the map on its left edge; the title with its unit above;
   *  ticks on a 1, 2 or 5 step centred on their values and both ends labelled, a true minus sign and a plus on anomalies; an end cap at
   *  each end because the scale is fixed and a value beyond it takes the end colour. o = {title, unit, vmax, offset,
   *  color(t) -> [r, g, b] for t from 0 to 1}. */
  function colorbar(el, o) {
    if (!el || !o || typeof o.color !== "function") return;
    // a plain range (o.min to o.max, a skill ramp) is drawn as a diverging one centred on its middle
    if (o.min !== undefined && o.max !== undefined) o = Object.assign({}, o, { vmax: (o.max - o.min) / 2, offset: (o.max + o.min) / 2, plain: true });
    if (!(o.vmax > 0)) return;
    const W = 300, H = 10, rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
    el.className = "ds-cb";
    // end caps: both by default; caps "lo" or "hi" where values cannot pass the other end (a correlation stops at 1)
    const caps = o.caps || "both", lo = caps === "both" || caps === "lo", hi = caps === "both" || caps === "hi";
    el.innerHTML = `<p class="ds-cb-t">${esc(o.title)}${o.unit ? ` <span>(${esc(o.unit)})</span>` : ""}</p>`
      + `<div class="ds-cb-bar">` + (lo ? `<i class="ds-cb-cap ds-cb-lo" style="border-right-color:${rgb(o.color(0))}" title="below ${esc(fmtTick(-o.vmax + (o.offset || 0), o.vmax))}"></i>` : `<i class="ds-cb-gap"></i>`)
      + `<canvas width="${W}" height="${H}"></canvas>`
      + (hi ? `<i class="ds-cb-cap ds-cb-hi" style="border-left-color:${rgb(o.color(1))}" title="above ${esc(fmtTick(o.vmax + (o.offset || 0), o.vmax))}"></i>` : `<i class="ds-cb-gap"></i>`) + `</div>`
      + `<div class="ds-cb-ticks${o.step ? " ds-cb-stepped" : ""}"></div>`;
    const cv = el.querySelector("canvas"), ctx = cv.getContext && cv.getContext("2d");
    if (ctx) for (let x = 0; x < W; x++) { ctx.fillStyle = rgb(o.color(x / (W - 1))); ctx.fillRect(x, 0, 1, H); }
    // a stepped scale (o.step): a tick on every class edge and "near normal" under the middle class; otherwise ticks on
    // the step, and both ends always labelled (the range is fixed, so the reader needs it); an inner tick closer than
    // 0.6 of a step to an end is dropped so labels never crowd
    const out = [], vals = [];
    let step = niceStep((2 * o.vmax) / 5);
    if (o.step) {
      const near = o.near != null ? o.near : o.step / 2, m = Math.round((o.vmax - near) / o.step);
      for (let j = m; j >= 0; j--) vals.push(-(near + j * o.step));
      for (let j = 0; j <= m; j++) vals.push(near + j * o.step);
      step = Math.min(near, o.step / 2);                          // the edges' decimals
    } else {
      for (let v = -Math.floor(o.vmax / step) * step; v <= o.vmax + 1e-9; v += step)
        if (o.vmax - Math.abs(v) < 1e-9 || o.vmax - Math.abs(v) >= 0.6 * step) vals.push(v);
      if (Math.abs(vals[0] + o.vmax) > 1e-9) vals.unshift(-o.vmax);
      if (Math.abs(vals[vals.length - 1] - o.vmax) > 1e-9) vals.push(o.vmax);
    }
    for (const v of vals) {
      const val = Math.abs(v) < step / 1e6 ? 0 : v;
      const pct = ((val + o.vmax) / (2 * o.vmax)) * 100;
      const txt = o.plain ? fmtTick(val + o.offset, step) : o.offset ? fmtTick(val + o.offset, step)
        : val === 0 ? "0" : `${val > 0 ? "+" : "\u2212"}${fmtTick(val, step)}`;
      out.push(`<span style="left:${pct.toFixed(2)}%">${txt}</span>`);
    }
    el.querySelector(".ds-cb-ticks").innerHTML = out.join("")
      + (o.step ? `<span class="ds-cb-near" style="left:50%">near normal</span>` : "");
    el.hidden = false;
  }

  /** A CSV link built from the rows a chart draws: header [..], rows [[..]]; the file name is given by the page. */
  function csv(el, filename, header, rows) {
    if (!el || !rows || !rows.length) return;
    const cell = v => { const s = v == null ? "" : String(v); return /[,\x22\n]/.test(s) ? `\x22${s.replace(/\x22/g, "\x22\x22")}\x22` : s; };
    const text = [header].concat(rows).map(r => r.map(cell).join(",")).join("\n") + "\n";
    const a = document.createElement("a");
    a.className = "ds-csv";
    a.textContent = "CSV";
    a.download = filename;
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    el.querySelectorAll(":scope > .ds-csv").forEach(x => x.remove());
    el.append(a);
  }

  /** The skill facts the Hindcasts and Skill frames show, per model, from the served hindcast_skill.json: the
   *  correlation of the mean forecast with the observed relative Niño 3.4 for a start month (1 to 12) and lead,
   *  the cells with useful skill (0.6 or more, glossary G7), the weakest cell, lead 6 over every start month, and
   *  the mean share of runs strong or extreme when a strong or extreme event was observed. */
  function skillFacts(skill) {
    const NAME = { seas5: "SEAS5", mf9: "Météo-France" };
    const reg = skill && skill.regions && skill.regions[0];
    return Object.keys((skill && skill.models) || {}).map(k => {
      const m = skill.models[k], c = (m.corr || {})[reg] || [], I = m.intensity || {};
      let useful = 0, cells = 0, weak = null;
      c.forEach((row, li) => (row || []).forEach((v, si) => {
        if (v === null || v === undefined) return;
        cells++; if (v >= 0.6) useful++;
        if (!weak || v < weak.v) weak = { v, lead: li + 1, start: si + 1 };
      }));
      const l6 = (c[5] || []).filter(v => v !== null && v !== undefined);
      const se = f => (I[f] && I[f].strong_extreme ? I[f].strong_extreme.mean_pct : null);
      return { model: NAME[k] || k, key: k, at: (lead, start) => (c[lead - 1] || [])[start - 1], useful, cells, weak,
               l6: l6.length ? l6.reduce((a, b) => a + b, 0) / l6.length : null, en: se("el_nino"), ln: se("la_nina") };
    });
  }

  /** The class token for an ENSO class key, for a swatch. */
  function classToken(key) { return CLASS_TOKEN[key] || null; }

  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("DOMContentLoaded", () => {
      if (!document.documentElement.hasAttribute("data-ds")) return;
      const st = document.getElementById("ds-stamp");
      if (st && st.hidden) stamp(st, {});
      const main = document.querySelector("main");
      if (main && !main.hasAttribute("data-ds-own")) sections(main, document.getElementById("ds-chips"));
    });
  }

  window.ENSO_DS = { range, modelLine, skillFacts, month, monthText, rich, stamp, headline, tiles, sections, keyHtml, legendItems, legend, scale, colorbar, csv,
                    classToken, esc, SCALES, stepT };
})();
