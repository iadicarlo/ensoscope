/* region_forecast.js - the regional forecast for every region of one country: the map (one model, one period),
   the region-by-region table with its range column and skill, and every forecast sentence; plus the map helpers
   (ramps, cells, colour bars) the replay maps share. One copy, used by Your country (where the forecast lives,
   Isma 25 Nov 2026, "one entry, two depths") and by Event replay (its charts' forecast lines and maps).

   The caller passes its state:
     { index, docs, cmp, key, country, getJSON(path), admin() -> region features or null,
       loadAdmin() -> Promise<bool> (optional), world (country outlines, optional), regionmask (optional) }
   and the page carries the block's elements (#rp-outlook, #rp-ol-*), as Event replay did before the move. */
(function () {
  "use strict";
  let cur = null;                                  // the state last rendered: the map menus redraw it
  // the regional forecast map's ramps (rain and drought indices brown to teal, as the packs)
  const RP_OL_CMAP = { pr_total: "BrBG", dry_days: "BrBG_r", cdd: "BrBG_r", rx10day: "BrBG" };

  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MON_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September",
                    "October", "November", "December"];
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>\x22]/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function monthLong(ym) {
    const [y, m] = String(ym).split("-").map(Number);
    return m ? `${MON_LONG[m - 1]} ${y}` : String(ym);
  }
  function monthShort(ym) {
    const [y, m] = String(ym).split("-").map(Number);
    return `${MON[m - 1]} ${y}`;
  }

function b64(s) {
  const raw = atob(s), b = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
  return b;
}

function niceMax(v) {
  if (!(v > 0) || !isFinite(v)) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(v)));
  for (const st of [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10]) if (v <= st * e) return st * e;
  return 10 * e;
}

/** Round a range end to something a reader can hold in their head: 1, 2, 2.5,
 *  5 and their decades. "+/-131" is an artefact of a percentile, not a number
 *  anyone can divide by eye. */
/** Nearest 1/2/5 x 10^n at or below v: the classic axis step, so every label
 *  lands on a number and the gaps stay even. */
function niceStep(v) {
  if (!(v > 0) || !isFinite(v)) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / e;
  return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * e;
}

function fmtV(v) {
  return v >= 100 ? Math.round(v) : v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100;
}

function rampColor(name, t) {
  const cont = String(name).startsWith("cont:");
  const base = cont ? String(name).slice(5) : name;
  return window.ENSO_RAMP_COLOR(window.ENSO_ANOMALY(base, cont ? "continuous" : "region"), t);
}

function fillCell(ctx, proj, la, lo, dLat, dLon, val, cmap, vmax, b, tmap) {
  const p0 = proj([lo - dLon / 2, la + dLat / 2]);
  const p1 = proj([lo + dLon / 2, la - dLat / 2]);
  if (!p0 || !p1) return;
  if (p1[0] < b.x0 - 20 || p0[0] > b.x1 + 20 || p1[1] < b.y0 - 20 || p0[1] > b.y1 + 20) return;
  const t = (val + vmax) / (2 * vmax);
  const [R, G, B] = rampColor(cmap, tmap ? tmap(t) : t);         // tmap: the class of a stepped scale (ds.js stepT)
  ctx.fillStyle = `rgb(${R},${G},${B})`;
  ctx.fillRect(p0[0], p0[1], Math.max(1, p1[0] - p0[0]), Math.max(1, p1[1] - p0[1]));
}

/** Ramp plus a symmetric ladder of ticks: -v, -v/2, 0, +v/2, +v, with minor
 *  marks between, so a colour can be read back to a number instead of only
 *  "more" or "less". */
function paintColorbar(canvas, labelsEl, cmap, vmax, offset = 0) {
  if (!canvas) return;
  const bw = Math.max(canvas.clientWidth || 160, 40);
  canvas.width = bw;
  const h = canvas.height || 9;
  const ctx = canvas.getContext("2d");
  for (let x = 0; x < bw; x++) {
    const [R, G, B] = rampColor(cmap, x / (bw - 1));
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.fillRect(x, 0, 1, h);
  }
  // Marks drawn into the ramp at the SAME values the labels use, so a tick and
  // its number are the same place rather than two competing ladders.
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  const tstep = niceStep((2 * vmax) / 5);
  for (let v = -Math.floor(vmax / tstep) * tstep; v <= vmax + 1e-9; v += tstep) {
    const x = Math.round(((v + vmax) / (2 * vmax)) * (bw - 1));
    ctx.fillRect(Math.min(Math.max(x, 0), bw - 1), h - 3, 1, 3);
  }
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(Math.round((bw - 1) / 2), 0, 1, h);      // zero
  if (labelsEl) {
    // Ticks on a nice STEP inside the range, not at fixed fractions of it.
    // Quartering the range gave -7.5 / -3.75 / 0: the ends were round and the
    // ticks between them were not, which is the half a reader actually uses.
    // A 1/2/5 step means every label is round and they are still evenly spaced.
    const step = niceStep((2 * vmax) / 5);
    const out = [];
    for (let v = -Math.floor(vmax / step) * step; v <= vmax + 1e-9; v += step) {
      const val = Math.abs(v) < step / 1e6 ? 0 : v;
      const pct = ((val + vmax) / (2 * vmax)) * 100;
      // offset: a scale centred on a value other than zero (rain, % of normal: 100)
      const txt = offset ? fmtV(val + offset) : val === 0 ? "0"
        : `${val > 0 ? "+" : "-"}${fmtV(Math.abs(val))}`;
      out.push(`<span style="left:${pct.toFixed(2)}%">${txt}</span>`);
    }
    labelsEl.innerHTML = out.join("");
  }
}

// The season of a record year for a forecast period (obs_hi_year / obs_lo_year are in the forecast
// year's frame): "1997" for one month, "1997-98" when the period crosses a year end.
function olSeason(p, y, init) {
  if (y === null || y === undefined || !p) return "";
  const y0 = +p.months[0].slice(0, 4), y1 = +p.months[p.months.length - 1].slice(0, 4);
  const i0 = +String(init).slice(0, 4), a = y + (y0 - i0), b = y + (y1 - i0);
  return a === b ? `${a}` : `${a}-${String(b).slice(2)}`;
}

// The record wording, one source for the map hover and the chart tooltip.
function recordText(side, value, season) {
  return `${side === "hi" ? "above" : "below"} the record since 1982 (${value}${season ? ", " + season : ""})`;
}

/** A rain value past the record since 1982 for this unit and window: "hi" / "lo", else null. The
 *  number is then not printed; the record is (region_outlook.past_record, WS7 audit 30 Oct 2026). */
function olPast(row, F, v) {
  if (v === null || v === undefined) return null;
  if (row[F.obs_hi] !== null && v > row[F.obs_hi]) return "hi";
  if (row[F.obs_lo] !== null && v < row[F.obs_lo]) return "lo";
  return null;
}

/** A region's hover text on the regional forecast map: its value for this model and months, and
 *  the cell-form flags (Isma, 17 Oct 2026): beyond the record since 1982, beyond the model's past
 *  range. Dry months, "not comparable" and "no skill shown" say so instead of a number, as in the
 *  table (region_outlook.cell_text). Rain past the record prints the record, never the number, and
 *  the model's past strong El Niño seasons when it forecast them the same way. */
// A region whose rain CHIRPS covers on under a quarter of its cells shows no rain value anywhere
// (region_outlook.rain_hidden; the data carries it as no_obs "not_covered" or rain_hidden, 18 Nov 2026).
function notCovered(n, t) {
  return `not covered by CHIRPS (rain on ${n} of ${t} cells)`;
}

// The table's range column, drawn as in Fig 1 d of the paper: for each model the
// 10th to 90th percentile of its runs as a line and a mark at the value the table
// prints (the runs' average), SEAS5 a circle, Météo-France a square; filled where
// the model has useful skill there (r >= 0.6), open where its skill is weak, and no
// mark where no skill is shown or in dry months. Only published fields are used
// (anom, q10, q90, skill, r); one scale per table so rows can be compared.
// The forecast period a comparison table covers, read from its SEAS5 column header
// ("SEAS5, Nov to Apr") against the forecast index's periods, so the page names the
// period the pack built rather than one written here.
function tablePeriod(t, index) {
  if (!index || !t.columns[3]) return null;
  const months = String(t.columns[3]).split(", ").slice(1).join(", ");
  return (index.periods || []).find(p => p.id[0] === "N"
    && p.label.replace(/ \d{4}/g, "") === months) || null;
}

function ranges(key, t, st) {
  const doc = st.docs[key];
  if (!doc) return null;
  const F = {}; doc.fields.forEach((f, i) => { F[f] = i; });
  const per = tablePeriod(t, st.index);
  if (!per) return null;
  const rain = key === "pr_total", ref = rain ? 100 : 0;
  const unitOf0 = name => /^whole country$/i.test(name)
    ? doc.units_list.find(u => u.kind === "country")
    : doc.units_list.find(u => u.kind !== "country" && u.name === name);
  const unitOf = name => { const u = unitOf0(name); return u && u.no_obs === "not_covered" ? null : u; };
  const SYS = [["seas5", "--seas5", "c"], ["mf9", "--mf9", "s"]];
  const rows = t.rows.map(r => {
    const u = unitOf(String(r[0]));
    return SYS.map(([k]) => {
      const row = u && u.v[k] && u.v[k][per.id];
      if (!row || row[F.skill] !== 1 || (u.dry || []).includes(per.id)) return null;
      const lk = (u.like || {})[per.id];
      if (lk && lk[2] === false) return null;
      // rain past the record since 1982 is drawn to the record and named, never printed (WS7, 30 Oct 2026)
      const rhi = rain ? row[F.obs_hi] : null, rlo = rain ? row[F.obs_lo] : null;
      const cap = v => (rhi !== null && v > rhi) ? rhi : (rlo !== null && v < rlo) ? rlo : v;
      return { v: cap(row[F.anom]), lo: cap(row[F.q10]), hi: cap(row[F.q90]), useful: row[F.r] >= 0.6,
               past: rain ? { v: olPast(row, F, row[F.anom]), lo: olPast(row, F, row[F.q10]),
                              hi: olPast(row, F, row[F.q90]) } : {} };
    });
  });
  let lo = ref, hi = ref;
  for (const pair of rows) for (const m of pair) if (m) { lo = Math.min(lo, m.lo, m.v); hi = Math.max(hi, m.hi, m.v); }
  if (hi === lo) return null;
  const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
  const W = 170, L = 6, R = 6, x = v => L + (v - lo) / (hi - lo) * (W - L - R);
  const fmt = v => rain ? `${Math.round(v)}%` : `${v > 0 ? "+" : v < 0 ? "\u2212" : ""}${Math.abs(v).toFixed(key === "tmax" ? 1 : 0)}`;
  const say = (m, f) => m.past[f] ? `${m.past[f] === "hi" ? "above" : "below"} the record since 1982 (${fmt(m[f])})` : fmt(m[f]);
  const ticks = [ref, lo + pad, hi - pad].filter((v, i, a) => a.findIndex(w => Math.abs(w - v) < (hi - lo) * 0.28) === i);   // keep labels apart
  const head = `<svg class="rp-ol-axis" viewBox="0 0 ${W} 30" width="${W}" height="30" role="img" aria-label="Scale of the range column">`
    + ticks.map(v => { const xv = x(v), a = xv < 22 ? "start" : xv > W - 22 ? "end" : "middle";
        const xt = a === "start" ? Math.max(0, xv - 2) : a === "end" ? Math.min(W, xv + 2) : xv;
        return `<text x="${xt.toFixed(1)}" y="12" text-anchor="${a}">${fmt(v)}</text>`
          + `<line x1="${xv.toFixed(1)}" x2="${xv.toFixed(1)}" y1="16" y2="22"/>`; }).join("")
    + `<line x1="${L}" x2="${W - R}" y1="22" y2="22"/></svg>`;
  const svgRows = rows.map(pair => `<svg class="rp-ol-range" viewBox="0 0 ${W} 30" width="${W}" height="30" role="img" aria-label="`
    + pair.map((m, j) => `${j ? "Météo-France" : "SEAS5"}: ${m ? say(m, "v") + ", runs " + say(m, "lo") + " to " + say(m, "hi")
        + (m.useful ? ", useful skill" : ", weak skill") : "no skill shown"}`).join("; ") + `">`
    + `<line class="ref" x1="${x(ref).toFixed(1)}" x2="${x(ref).toFixed(1)}" y1="2" y2="28"/>`
    + pair.map((m, j) => {
        if (!m) return "";
        const y = j ? 21 : 9, c = `var(${SYS[j][1]})`, fill = m.useful ? c : "#fff";
        const line = `<line x1="${x(m.lo).toFixed(1)}" x2="${x(m.hi).toFixed(1)}" y1="${y}" y2="${y}" style="stroke:${c};stroke-width:3;stroke-opacity:${m.useful ? 1 : 0.45}"/>`;
        const cx = x(m.v);
        const mark = SYS[j][2] === "c"
          ? `<circle cx="${cx.toFixed(1)}" cy="${y}" r="4.5" style="fill:${fill};stroke:${m.useful ? "#fff" : c};stroke-width:${m.useful ? 1 : 1.5}"/>`
          : `<rect x="${(cx - 4.2).toFixed(1)}" y="${y - 4.2}" width="8.4" height="8.4" style="fill:${fill};stroke:${m.useful ? "#fff" : c};stroke-width:${m.useful ? 1 : 1.5}"/>`;
        return line + mark;
      }).join("") + `</svg>`);
  const DSk = typeof document !== "undefined" && document.documentElement && document.documentElement.hasAttribute("data-ds")
    && window.ENSO_DS ? window.ENSO_DS : null;
  if (DSk) return { head, rows: svgRows, dsKey: true, key: DSk.keyHtml([
    { marker: "circle", colour: "var(--seas5)", label: "SEAS5" },
    { marker: "square", colour: "var(--mf9)", label: "Météo-France" },
    { line: { colour: "var(--ink)", width: 3 }, label: "10th to 90th percentile of the runs" },
    { label: "filled: useful skill; open: weak skill; no mark: no skill shown" },
    { line: { colour: "var(--muted)", width: 1, dash: "3 2" }, label: rain ? "normal (100%)" : "normal" },
    { note: `${per.label}.` }]) };
  const key_ = `<span class="k"><i class="mk-c" style="background:var(--seas5)"></i>SEAS5</span>`
    + `<span class="k"><i class="mk-s" style="background:var(--mf9)"></i>Météo-France</span>`
    + `<span class="k"><i class="mk-line" style="border-color:var(--ink);border-top-width:3px"></i>10th to 90th percentile of the runs</span>`
    + `<span class="k">filled: useful skill; open: weak skill; no mark: no skill shown</span>`
    + `<span class="k"><i class="mk-dash"></i>${rain ? "normal (100%)" : "normal"}</span>`
    + `<span class="note">${esc(per.label)}.</span>`;
  return { head, rows: svgRows, key: key_ };
}

async function cells(st, countryId, key) {
  const k = `${countryId}/cells_${key}`;
  if (st.cells === undefined) st.cells = {};
  if (st.cells[k] === undefined) {
    st.cells[k] = await st.getJSON(`data/replay/forecast/${countryId}/cells_${key}.json`).catch(() => null);
  }
  return st.cells[k];
}

function tip(name, key, sys, pid, st) {
  const doc = st.docs[key];
  const unit = doc && doc.units_list.find(u => u.kind === "region" && u.name === name);
  // no forecast for this region (WS1's 50% rule): the served sentence, ahead of every other state
  if (unit && unit.no_forecast && unit.no_forecast.text) return `${name}: ${unit.no_forecast.text}`;
  if (unit && unit.no_obs === "not_covered" && unit.no_obs_cells) {
    return `${name}: ${notCovered(unit.no_obs_cells[0], unit.no_obs_cells[1])}`;
  }
  const row = unit && unit.v[sys] && unit.v[sys][pid];
  if (!row) return name;
  if ((unit.dry || []).includes(pid)) return `${name}: dry months: little rain falls then`;
  const lk = (unit.like || {})[pid];
  if (lk && lk[2] === false) return `${name}: not comparable with this season's column`;
  const F = {};
  doc.fields.forEach((f, i) => { F[f] = i; });
  if (row[F.skill] !== 1) return `${name}: no skill shown`;
  const rain = key === "pr_total", u = doc.units || "";
  const fmt = v => rain ? `${Math.round(v)}%` : `${v > 0 ? "+" : ""}${(+v).toFixed(key === "tmax" ? 1 : 0)}\u00a0${u}`;
  const p = (st.index.periods || []).find(x => x.id === pid);
  const season = y => olSeason(p, y, st.index.init);
  const past = rain ? olPast(row, F, row[F.anom]) : null;
  const rec = side => {
    const y = season(row[side === "hi" ? F.obs_hi_year : F.obs_lo_year]);
    return recordText(side, fmt(row[side === "hi" ? F.obs_hi : F.obs_lo]), y);
  };
  const out = [`${name}: ${past ? rec(past) : rain ? Math.round(row[F.anom]) + "% of normal" : fmt(row[F.anom])}`];
  // at least 9 in 10 runs of EACH model past the record on the same side (region_outlook.joint_side)
  const side = r => {
    if (!r) return null;
    const q10 = r[F.q10], q90 = r[F.q90], hi = r[F.obs_hi], lo = r[F.obs_lo];
    return (q10 !== null && hi !== null && q10 > hi) ? "hi" : (q90 !== null && lo !== null && q90 < lo) ? "lo" : null;
  };
  const sides = Object.keys(unit.v).map(k => side(unit.v[k] && unit.v[k][pid]));
  const joint = sides.length === 2 && sides[0] && sides[0] === sides[1] ? sides[0] : null;
  if (past) { /* the value already reads as the record */ }
  else if (joint === "hi") out.push(`beyond the record since 1982 (record ${fmt(row[F.obs_hi])}, ${season(row[F.obs_hi_year])})`);
  else if (joint === "lo") out.push(`beyond the record since 1982 (record ${fmt(row[F.obs_lo])}, ${season(row[F.obs_lo_year])})`);
  if (rain && F.extrap !== undefined && row[F.extrap] !== null && row[F.extrap] > 0.5)
    out.push("beyond the model's past range; treat as indicative");
  const b = F.en_bias !== undefined ? row[F.en_bias] : null;
  if (past && b !== null && (past === "hi" ? b > 0 : b < 0))
    out.push(`in past strong El Niño seasons this model forecast ${past === "hi" ? "more" : "less"} rain here than fell`);
  return out.join("; ");
}

/** The comparison the country pack prints, from comparison.json (built with the
 *  pack's own functions, so the page and the pack cannot disagree). Shown with
 *  the developing event only: it is about the coming months. */
function render(st) {
  cur = st;
  const box = document.getElementById("rp-outlook");
  if (!box) return;
  const c = st && st.cmp;
  if (!c || !st.index) {
    box.hidden = true;
    return;
  }
  const keys = Object.keys(c.tables);
  if (!keys.includes(st.key)) st.key = keys[0];
  const t = c.tables[st.key];
  // the short intro (four sentences); the method is on the Methodology page
  const introEl = document.getElementById("rp-outlook-intro");
  introEl.textContent = c.intro + " ";
  const how = document.createElement("a");
  how.href = "methodology.html#regional-forecast"; how.textContent = "How this forecast is made";
  introEl.appendChild(how);
  document.getElementById("rp-outlook-sent").innerHTML =
    c.sentences.map(x => `<li>${esc(x)}</li>`).join("");
  const tabs = document.getElementById("rp-outlook-tabs");
  tabs.innerHTML = keys.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === st.key}"`
    + `${k === st.key ? ' class="on"' : ""}>${esc(c.tables[k].title)}</button>`).join("");
  tabs.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    st.key = b.dataset.k; render(st);
  }));
  const cls = (v) => {
    const s = String(v || "");
    if (/no skill|not compar|no forecast|dry months/.test(s)) return "na";
    if (/wetter|heavier/.test(s)) return "wet";
    if (/drier|more dry days|longer dry/.test(s)) return "dry";
    if (/warmer|hotter|more heat-stress|more such/.test(s)) return "hot";
    if (/cooler|fewer heat-stress/.test(s)) return "cool";
    return "";
  };
  // The table is the country downloads' table, built for one period; the Months menu
  // drives the map only. Say which period, from the data, so it rolls forward monthly.
  const tp = tablePeriod(t, st.index);
  if (!tp) throw new Error(`regional forecast: no forecast period matches the table header "${t.columns[3]}"`);
  document.getElementById("rp-outlook-period").textContent =
    `This table covers the next ${tp.id.slice(1)} months, ${monthLong(tp.months[0])} to `
    + `${monthLong(tp.months[tp.months.length - 1])}, as in the country downloads. `
    + "The Months menu changes the map only.";
  const fc = new Set(t.columns.map((col, j) => /SEAS5|Météo-France/.test(col) ? j : -1));
  const rng = ranges(st.key, t, st);
  document.getElementById("rp-outlook-table").innerHTML =
    `<thead><tr>${t.columns.map(h => `<th>${esc(h)}</th>`).join("")}`
    + (rng ? `<th class="rp-ol-rng">${rng.head}</th>` : "") + `</tr></thead><tbody>`
    + t.rows.map((r, i) => `<tr>${r.map((v, j) => `<td class="${fc.has(j) ? cls(v) : ""}">`
      + `${esc(v === null ? "" : String(v))}</td>`).join("")}`
      + (rng ? `<td class="rp-ol-rng">${rng.rows[i]}</td>` : "") + `</tr>`).join("") + `</tbody>`;
  const rk = document.getElementById("rp-outlook-rngkey");
  if (rk) { rk.hidden = !rng; if (rng) { if (rng.dsKey) rk.className = ""; rk.innerHTML = rng.key; } }
  document.getElementById("rp-outlook-summary").textContent =
    `All regions: map and table (${c.label}, ${monthShort(c.init)} forecast)`;
  box.hidden = false;
  renderMap(st);
}

async function renderMap(st) {
  const c = st && st.cmp, idx = st && st.index;
  const per = document.getElementById("rp-ol-per"), sysSel = document.getElementById("rp-ol-sys");
  const wrap = document.getElementById("rp-ol-wrap"), cv = document.getElementById("rp-ol-canvas");
  const svgEl = document.getElementById("rp-ol-svg");
  if (!c || !idx || !per || !wrap || !window.d3) return;
  if (!per.options.length) {
    per.innerHTML = idx.periods.map(p => `<option value="${p.id}">${esc(p.label)}`
      + `${p.id[0] === "N" ? ` (next ${p.id.slice(1)} months)` : ""}</option>`).join("");
    per.value = "N6";
    per.addEventListener("change", () => renderMap(cur));
    sysSel.addEventListener("change", () => renderMap(cur));
  }
  const key = st.key, cid = st.country;
  const d = await cells(st, cid, key);
  if (!d || cur !== st || st.key !== key) return;
  const e = d.per_centre[sysSel.value] && d.per_centre[sysSel.value][per.value];
  const w = wrap.clientWidth || 300, h = wrap.clientHeight || 250;
  const svg = d3.select(svgEl).attr("width", w).attr("height", h).attr("viewBox", `0 0 ${w} ${h}`);
  svg.selectAll("*").remove();
  const dpr = window.devicePixelRatio || 1;
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  // the country's own outline from the world file when the page has it (Event replay); else its regions joined
  let feat = st.world ? st.world.features.find(f => f.properties && f.properties.name === st.regionmask) : null;
  if (!feat) {
    const sub = st.admin();
    if (sub && sub.length) feat = { type: "Feature", properties: {},
      geometry: { type: "GeometryCollection", geometries: sub.map(f => f.geometry) } };
  }
  if (!feat || !e) return;
  const proj = d3.geoEquirectangular().fitExtent([[5, 5], [w - 5, h - 5]], feat);
  const dec = (f) => { const b = b64(f.data); return i => b[i] === 0 ? null : f.lo + (b[i] - 1) / 254 * (f.hi - f.lo); };
  // Isma, 17 Oct 2026: the forecast in every cell; one model at a time here, so no dots (they mark
  // where the two models disagree); skill is in the table below, region by region
  const anom = dec(e.anom);
  const rain = key === "pr_total";
  const dryF = d.rain_based && d.dry && d.dry[per.value] ? dec(d.dry[per.value]) : null;
  const vals = [];
  for (let i = 0; i < d.lats.length; i++) {
    const v = anom(i);
    if (v !== null) vals.push(Math.abs(rain ? v - 100 : v));
  }
  vals.sort((a, b) => a - b);
  // Rain: % of normal; on the design-system pages the fixed scale of ds.js (25 to 175), the old 40 to 160 otherwise.
  // the design system's pages (html data-ds): one fixed scale per variable, the same for every country (ds.js)
  const DS = document.documentElement.hasAttribute("data-ds") && window.ENSO_DS ? window.ENSO_DS : null;
  const perRow = (d.periods || []).find(p => p.id === per.value);
  const dsScale = DS ? DS.scale(key, perRow && perRow.months ? perRow.months.length : 1) : null;
  const vmax = dsScale ? dsScale.vmax
    : rain ? 60 : Math.max(0.5, niceMax(vals.length ? vals[Math.floor(0.98 * (vals.length - 1))] : 1));
  // one ramp per variable with one middle (design system 2.8, checklist item 12): a gridded map takes the
  // continuous ramps (white middle) of the Forecast maps, the Teleconnections and Event replay
  const cmap = (DS ? "cont:" : "") + (RP_OL_CMAP[key] || "RdBu_r");
  // a stepped scale: every cell takes the colour of its class (near normal, then one class per step), as the key shows
  const rampName = window.ENSO_ANOMALY(RP_OL_CMAP[key] || "RdBu_r", "continuous");
  const tmap = dsScale && dsScale.step ? t => DS.stepT(t, dsScale, rampName) : null;
  const B = { x0: 0, x1: w, y0: 0, y1: h };
  ctx.save();
  ctx.beginPath(); d3.geoPath(proj, ctx)(feat); ctx.clip();
  for (let i = 0; i < d.lats.length; i++) {
    const v = anom(i);
    if (v === null) continue;
    const isDry = dryF && dryF(i) !== null && dryF(i) > 0.5;
    if (isDry) {                                // dry months: the hatched no-data look, no number implied
      const p0 = proj([d.lons[i] - 0.5, d.lats[i] + 0.5]), p1 = proj([d.lons[i] + 0.5, d.lats[i] - 0.5]);
      ctx.fillStyle = window.ENSO_HATCH(ctx);
      ctx.fillRect(p0[0], p0[1], Math.max(1, p1[0] - p0[0]), Math.max(1, p1[1] - p0[1]));
      continue;
    }
    fillCell(ctx, proj, d.lats[i], d.lons[i], 1, 1, rain ? v - 100 : v, cmap, vmax, B, tmap);
  }
  // regions with no forecast (WS1's 50% rule): the no-data look over the whole region, no colour implied; a whole
  // country under the rule is hatched all over
  const sub = st.admin();
  const units = (st.docs[key] || {}).units_list || [];
  const silenced = new Set(units.filter(u => u.kind === "region" && u.no_forecast && u.no_forecast.text).map(u => u.name));
  const wholeSilenced = units.some(u => u.kind === "country" && u.no_forecast && u.no_forecast.text);
  if (wholeSilenced) {
    ctx.fillStyle = window.ENSO_HATCH(ctx);
    ctx.beginPath(); d3.geoPath(proj, ctx)(feat); ctx.fill();
  } else if (silenced.size && sub && sub.length) {
    ctx.fillStyle = window.ENSO_HATCH(ctx);
    for (const f of sub) if (silenced.has((f.properties || {}).name)) {
      ctx.beginPath(); d3.geoPath(proj, ctx)(f); ctx.fill();
    }
  }
  ctx.restore();
  const path = d3.geoPath(proj);
  if (sub && sub.length) svg.append("g").selectAll("path").data(sub).enter().append("path")
    .attr("d", path).attr("class", "rp-zr").append("title")
    .text(f => tip((f.properties || {}).name || "", key, sysSel.value, per.value, st));
  else if (st.loadAdmin) {                            // outlines arrive after the first paint
    st.loadAdmin().then(got => { if (got && cur === st) renderMap(st); }).catch(() => {});
  }
  if (st.world) svg.append("g").selectAll("path").data(st.world.features).enter().append("path")
    .attr("d", path).attr("class", f => "rp-zc" + (f === feat ? " rp-zc-sel" : ""));
  else svg.append("path").datum(feat).attr("d", path).attr("class", "rp-zc rp-zc-sel");
  if (dsScale) {
    DS.colorbar(document.getElementById("rp-ol-cb"), { title: rain ? "Rain" : `${d.label.replace(/ vs normal$/, "")}, difference from normal`,
      unit: rain ? "% of normal" : d.units, vmax, offset: rain ? 100 : 0, step: dsScale.step, near: dsScale.near,
      color: t => rampColor(cmap, tmap ? tmap(t) : t) });
  } else if (document.getElementById("rp-ol-cb-cap")) {
    document.getElementById("rp-ol-cb-cap").textContent = rain
      ? "Rain, % of normal (100 = normal)" : `${d.label.replace(/ vs normal$/, "")}, difference from normal (${d.units})`;
    paintColorbar(document.getElementById("rp-ol-cb-bar"), document.getElementById("rp-ol-cb-ticks"), cmap, vmax,
                   rain ? 100 : 0);
  }
  document.getElementById("rp-ol-mapnote").textContent =
    `${sysSel.options[sysSel.selectedIndex].text}, ${per.options[per.selectedIndex].text}: the average of the runs, `
    + "as % of normal (rain) or difference from normal, on the same normal as the observations; one degree cells, "
    + "corrected day by day against CHIRPS rainfall (observed) and ERA5 (reanalysis). Past skill, region by "
    + "region, is in the table." + (d.rain_based ? " Hatched: dry months." : "")
    + (wholeSilenced ? ` Hatched: no forecast for ${(st.cmp && st.cmp.label) || "this country"}.`
      : silenced.size ? ` Hatched regions: no forecast (${[...silenced].join(", ")}).` : "");
}

  window.ENSO_RFC = { render, renderMap, tip, ranges, tablePeriod, olSeason, olPast, recordText, notCovered, cells,
                      b64, niceMax, niceStep, fmtV, rampColor, fillCell, paintColorbar, esc, monthLong, monthShort };
})();
