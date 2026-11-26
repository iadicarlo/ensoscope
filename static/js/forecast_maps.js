/* forecast_maps.js - Multi-model SSTA forecast renderer
 *
 * Uses the same D3 orthographic globe engine as map_explorer.js, adapted
 * for the forecast tile schema (sparse {ri, ci, v, va} + per_centre).
 */
"use strict";

const DATA_BASE = "data/forecast_maps/";

// Monthly data-build cache-buster. Bump whenever the served forecast_maps tiles
// (ssta_manifest, ssta/pixel tiles, precip series) are regenerated, so a fresh
// forecast vintage is never masked by a stale browser/CDN copy. Kept in sync
// with app.js DATA_VERSION. Static basemaps (ne_*.geojson) never change and are
// left unversioned, matching the app.js / map_explorer.js convention.
const DATA_VERSION = "20261126a";
function _dv(url) {
  return url + (url.indexOf("?") === -1 ? "?" : "&") + "v=" + DATA_VERSION;
}

// Per-centre colour palette (keep in sync with app.js)
const CENTRE_COLOR = {
  seas5:   "#1f77b4",
  mf9:     "#d62728",
  ncep2:   "#2ca02c",
  dwd21:   "#ff7f0e",
  dwd22:   "#ff7f0e",
  cmcc35:  "#9467bd",
  cmcc4:   "#9467bd",
  ukmo604: "#8c564b",
  ukmo610: "#8c564b",
  jma3:    "#e377c2",
  jma4:    "#e377c2",
  eccc5:   "#7f7f7f",
  bom2:    "#17becf",
  xro:     "#111111",
  xro_iod: "#111111",
};
const CENTRE_SHORT = {
  seas5: "SEAS5", mf9: "MF9", ncep2: "NCEP", dwd21: "DWD", dwd22: "DWD",
  cmcc35: "CMCC", cmcc4: "CMCC", ukmo604: "UKMO", ukmo610: "UKMO",
  jma3: "JMA", jma4: "JMA", eccc5: "ECCC", bom2: "BOM",
  xro: "XRO", xro_iod: "XRO-IOD",
};

// Inlined RdBu_r colour map (matches map_explorer's CMAPS.RdBu_r)
const CMAP_RDBU_R = [
  [0,    [33, 102, 172]],
  [0.1,  [67, 147, 195]],
  [0.25, [146, 197, 222]],
  [0.4,  [209, 229, 240]],
  [0.5,  [247, 247, 247]],
  [0.6,  [253, 219, 199]],
  [0.75, [244, 165, 130]],
  [0.9,  [214, 96, 77]],
  [1,    [178, 24, 43]],
];

function interpolateColor(cmap, t) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < cmap.length; i++) {
    if (t <= cmap[i][0]) {
      const [t0, c0] = cmap[i-1];
      const [t1, c1] = cmap[i];
      const f = (t - t0) / (t1 - t0);
      return [
        Math.round(c0[0] + f*(c1[0]-c0[0])),
        Math.round(c0[1] + f*(c1[1]-c0[1])),
        Math.round(c0[2] + f*(c1[2]-c0[2])),
      ];
    }
  }
  return cmap[cmap.length-1][1];
}

// ── State ────────────────────────────────────────────────────────────────────

// Variable registry: each variable has a tile-file prefix, colour range,
// cmap, units label, and for daily precip the inner field key inside the tile.
const VARIABLES = {
  "ssta": {
    filePrefix:  "ssta_L",
    manifestName: "ssta_manifest",
    vmin: -3, vmax: 3, cmap: "RdBu_r",
    units: "sigma", label: "Sea surface temperature against normal",
    tileStyle: "sparse",
  },
  "pr_total_mm": {
    filePrefix:   "daily_pr_L",
    manifestName: "daily_pr_manifest",
    vmin: 0, vmax: 600, cmap: "Blues",
    units: "mm/month", label: "Monthly precip total",
    tileStyle: "dense-daily",
    innerKey: "pr_total_mm",
  },
  "rx1day_mm": {
    filePrefix:   "daily_pr_L",
    manifestName: "daily_pr_manifest",
    vmin: 0, vmax: 80, cmap: "Blues",
    units: "mm/day", label: "RX1DAY",
    tileStyle: "dense-daily",
    innerKey: "rx1day_mm",
  },
  "rx10day_mm": {
    filePrefix:   "daily_pr_L",
    manifestName: "daily_pr_manifest",
    vmin: 0, vmax: 300, cmap: "Blues",
    units: "mm / 10-day", label: "RX10DAY (max rolling 10-day precip)",
    tileStyle: "dense-daily",
    innerKey: "rx10day_mm",
  },
  "cdd_days": {
    filePrefix:   "daily_pr_L",
    manifestName: "daily_pr_manifest",
    vmin: 0, vmax: 30, cmap: "Oranges",
    units: "days", label: "CDD (max consecutive dry days)",
    tileStyle: "dense-daily",
    innerKey: "cdd_days",
  },
};

const CMAPS = {
  "RdBu_r": CMAP_RDBU_R,
  // Rain: brown dry, green-blue wet, as on every other rainfall map of the site.
  "BrBG":   [[0,[140,81,10]],[0.25,[216,179,101]],[0.5,[245,245,245]],[0.75,[90,180,172]],[1,[1,102,94]]],
  "BrBG_r": [[0,[1,102,94]],[0.25,[90,180,172]],[0.5,[245,245,245]],[0.75,[216,179,101]],[1,[140,81,10]]],
  // Blues and the drought ramp are the shared ones of ramps.js (design system 2.8, checklist item 19): this page
  // once had its own "Blues" (a green ramp) and "Oranges"
};

// ── Regional forecast maps (build_region_forecast.py) ────────────────────────
// Each index forecast from daily SEAS5 and Météo-France System 9 fields, corrected day by day
// against CHIRPS (rain) and ERA5 (reanalysis), shown as the average of the runs against the
// site's normal (rain: % of normal, 100 = normal; otherwise the difference), in every cell
// (Isma, 17 Oct 2026: skill is in the tables); dots where the two models disagree on the sign; rain in dry
// months is grey. These replace the uncorrected April 2026 daily-precip maps.
const FC_CMAP = { pr_total: "BrBG", rx10day: "BrBG", dry_days: "BrBG_r", cdd: "BrBG_r" };
let _fcManifest = null, _fcGrid = null;
const _SSTA_LEAD_OPTIONS = [];
function _isFc(v) { return VARIABLES[v] && VARIABLES[v].tileStyle === "fcmap"; }

async function _loadFcManifest() {
  // Only when the SST manifest says an outlook is published for this same month.
  if (!_manifest || _manifest.outlook !== `${_tag.slice(0, 4)}-${_tag.slice(4, 6)}`) return;
  try {
    const r = await fetch(_dv(DATA_BASE + `fcmap_manifest_${_tag}.json`), {cache: "no-cache"});
    if (!r.ok) return;
    _fcManifest = await r.json();
    const g = await fetch(_dv(DATA_BASE + `fcmap_grid_${_tag}.json`), {cache: "no-cache"});
    _fcGrid = g.ok ? await g.json() : null;
  } catch (_) { _fcManifest = null; }
  if (!_fcManifest || !_fcGrid) { _fcManifest = null; return; }
  // The subtitle describes the outlook only once its maps are actually served.
  const note = document.getElementById("fm-outlook-note");
  if (note) {
    note.innerHTML = "The <strong>Forecast</strong> entries in the variable menu are the regional forecast: rain, "
      + "dry days, dry spells, heavy rain, maximum temperature, heat-stress days and warm nights from the daily "
      + "fields of ECMWF SEAS5 and Météo-France System 9, corrected day by day against CHIRPS rainfall (observed) "
      + "and ERA5 (reanalysis), and shown as the average of the runs, as % of normal (rain) or difference from "
      + "normal, on the same normal as the observations. Colours show the forecast everywhere; how well each "
      + "model did in its past forecasts (" + (_fcManifest.hindcast || "1993-2025") + "), region by region, is "
      + "in the table under All regions, map and table, on <a href=\"country.html\">Your country</a>. Dots: the models disagree "
      + "on the sign of the change from normal. Hatched: dry months for the rain indices.";
  }
  const sel = document.getElementById("fm-variable");
  for (const ix of _fcManifest.indices) {
    VARIABLES[`fc_${ix.key}`] = { tileStyle: "fcmap", fcKey: ix.key, cmap: FC_CMAP[ix.key] || "RdBu_r",
                                  units: ix.key === "pr_total" ? "% of normal" : ix.units,
                                  label: ix.label, vmin: -1, vmax: 1 };
    const o = document.createElement("option");
    o.value = `fc_${ix.key}`;
    o.textContent = `Forecast: ${ix.label.replace(/ vs normal$/, "")}`;
    sel.appendChild(o);
  }
}

function _b64bytes(s) {
  const raw = atob(s), b = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
  return b;
}

/** Decoded per-cell values of one fcmap field: null where no data. */
function _fcField(f) {
  const b = _b64bytes(f.data);
  return Array.from(b, x => x === 0 ? null : f.lo + (x - 1) / 254 * (f.hi - f.lo));
}

/** Lead and centre menus follow the variable: months and periods with SEAS5, MF9 or both
 *  for the outlook, lead months and the multi-model average for SST. */
function _syncMenus() {
  const lead = document.getElementById("fm-lead"), cen = document.getElementById("fm-centre");
  if (!_SSTA_LEAD_OPTIONS.length) {
    [...lead.options].forEach(o => _SSTA_LEAD_OPTIONS.push([o.value, o.textContent]));
    _SSTA_CENTRES.push(...[...cen.options].map(o => [o.value, o.textContent]));
  }
  const cenLabel = document.querySelector('label[for="fm-centre"]');
  if (cenLabel && !cenLabel.dataset.orig) cenLabel.dataset.orig = cenLabel.textContent;
  if (cenLabel) cenLabel.textContent = "Forecast model";
  if (_isFc(_variable)) {
    lead.innerHTML = _fcManifest.periods.map(p => `<option value="${p.id}">${p.label}`
      + `${p.id[0] === "N" ? ` (next ${p.id.slice(1)} months)` : ""}</option>`).join("");
    if (!_fcManifest.periods.some(p => p.id === String(_lead))) _lead = "N6";
    lead.value = String(_lead);
    cen.innerHTML = `<option value="__multi">Both models (average of the two)</option>`
      + Object.entries(_fcManifest.sources).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
    if (!["__multi", ...Object.keys(_fcManifest.sources)].includes(_centre)) _centre = "__multi";
    cen.value = _centre;
  } else {
    lead.innerHTML = _SSTA_LEAD_OPTIONS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
    if (!_SSTA_LEAD_OPTIONS.some(([v]) => v === String(_lead))) _lead = 1;
    lead.value = String(_lead);
    cen.innerHTML = _SSTA_CENTRES.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
    if (!_SSTA_CENTRES.some(([v]) => v === _centre)) _centre = "__multi";
    cen.value = _centre;
  }
}
const _SSTA_CENTRES = [];

let _tag = null;
let _manifest = null;
let _tiles = {};          // `${var}_L${lead}` → JSON
let _variable = "ssta";
let _lead = 1;
let _centre = "__multi";
let _showStippling = true;   // robustness stippling on low sign-agreement cells

let _projection, _pathGen, _canvas, _ctx, _svg, _W, _H;
let _projectionKind = "orthographic";  // "orthographic" | "robinson" | "naturalEarth"
let _countriesGeoJSON = null;
let _landMaskGrid = null;   // array of arrays [ri][ci] → true if land

// Build a d3 projection by name with sensible defaults for the current canvas.
// Orthographic = globe (rotatable, back-face culling); Robinson = flat world
// map (no globe; skip culling in _renderSparse when kind !== "orthographic").
/** The map's centre longitude: the Pacific for sea surface temperature, Africa and Asia for the land variables
 *  (CTO, 26 Nov 2026: the rain view opened on the empty Pacific). */
function _centreLon() { return _variable === "ssta" ? 150 : 40; }

function _buildProjection(kind) {
  let p;
  if (kind === "robinson") {
    if (typeof d3.geoRobinson === "function") {
      p = d3.geoRobinson();
    } else {
      // d3-geo-projection isn't loaded - fall back to the built-in equalEarth
      // which ships with vanilla d3-geo (similar flat-world look).
      p = d3.geoEqualEarth();
      kind = "equalEarth";
    }
    p.scale(_W / 5.1).translate([_W / 2, _H / 2]).rotate([-_centreLon(), 0]);
  } else if (kind === "naturalEarth" && typeof d3.geoNaturalEarth1 === "function") {
    p = d3.geoNaturalEarth1().scale(_W / 5.8).translate([_W / 2, _H / 2]).rotate([-_centreLon(), 0]);
  } else {
    // orthographic (globe), default
    p = d3.geoOrthographic()
          .scale(_W / 2 - 10)
          .translate([_W / 2, _H / 2])
          .clipAngle(90)
          .rotate([-_centreLon(), -5]);
    kind = "orthographic";
  }
  _projectionKind = kind;
  return p;
}

// ── Data loading ─────────────────────────────────────────────────────────────

async function discoverTarget() {
  const candidates = new Set();
  const now = new Date();
  for (let d = 0; d < 6; d++) {
    const m = new Date(now.getFullYear(), now.getMonth() - d, 1);
    candidates.add(`${m.getFullYear()}${String(m.getMonth()+1).padStart(2,"0")}`);
  }
  candidates.add("202604");
  for (const tag of candidates) {
    try {
      const r = await fetch(_dv(DATA_BASE + `ssta_manifest_${tag}.json`), {cache:"no-cache"});
      if (r.ok) {
        console.log("forecast_maps: manifest", tag);
        return tag;
      }
    } catch (_) {}
  }
  return null;
}

async function loadTile(variable, lead) {
  const key = `${variable}_L${lead}`;
  if (_tiles[key]) return _tiles[key];
  const spec = VARIABLES[variable];
  const url = spec.tileStyle === "fcmap"
    ? DATA_BASE + `fcmap_${spec.fcKey}_${lead}_${_tag}.json`
    : DATA_BASE + `${spec.filePrefix}${lead}_${_tag}.json`;
  const r = await fetch(_dv(url), {cache:"no-cache"});
  if (!r.ok) throw new Error(`tile ${key} ${r.status}`);
  const j = await r.json();
  _tiles[key] = j;
  return j;
}

async function _loadCountriesGeoJSON() {
  if (_countriesGeoJSON) return _countriesGeoJSON;
  try {
    const r = await fetch("data/maps/ne_110m_countries.geojson", {cache:"no-cache"});
    _countriesGeoJSON = await r.json();
  } catch (e) {
    console.warn("no country geojson", e);
    _countriesGeoJSON = null;
  }
  return _countriesGeoJSON;
}

// Point-in-polygon ray-cast (ring: array of [lon, lat])
function _pointInRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
function _pointInPolygon(x, y, poly) {
  // poly = [outer ring, hole1, hole2, ...]
  if (!_pointInRing(x, y, poly[0])) return false;
  for (let k = 1; k < poly.length; k++) {
    if (_pointInRing(x, y, poly[k])) return false;
  }
  return true;
}
function _pointOnLand(lon, lat) {
  if (!_countriesGeoJSON) return false;
  // Normalise longitude to [-180, 180] since GeoJSON uses that convention
  const x = lon > 180 ? lon - 360 : lon;
  for (const f of _countriesGeoJSON.features) {
    const g = f.geometry;
    if (!g) continue;
    if (g.type === "Polygon") {
      if (_pointInPolygon(x, lat, g.coordinates)) return true;
    } else if (g.type === "MultiPolygon") {
      for (const p of g.coordinates) {
        if (_pointInPolygon(x, lat, p)) return true;
      }
    }
  }
  return false;
}

function _buildLandMaskGrid(lats, lons) {
  // Cache key must include the actual lat/lon axes, not just their lengths -
  // SSTA ships [0.5..359.5] while daily_pr ships [-179.5..179.5], both 180×360.
  const key = `${lats[0]},${lats[lats.length-1]}|${lons[0]},${lons[lons.length-1]}|${lats.length}x${lons.length}`;
  if (_landMaskGrid && _landMaskGrid.key === key) {
    return _landMaskGrid.grid;
  }
  console.log("forecast_maps: building land mask grid…", key);
  const t0 = performance.now();
  const grid = new Uint8Array(lats.length * lons.length);
  for (let r = 0; r < lats.length; r++) {
    for (let c = 0; c < lons.length; c++) {
      grid[r * lons.length + c] = _pointOnLand(lons[c], lats[r]) ? 1 : 0;
    }
  }
  _landMaskGrid = {key, grid};
  console.log(`forecast_maps: land mask built in ${((performance.now() - t0)/1000).toFixed(1)}s`);
  return grid;
}

// ── Canvas cell rendering (sparse + orthographic) ────────────────────────────

// Anomaly layers (the SST field and the regional forecast) draw on the shared
// continuous anomaly ramps of ramps.js (near-white middle); the legacy absolute
// daily-precipitation layers keep their own sequential ramps.
function _cmapFor(spec) {
  const anomaly = spec.tileStyle === "fcmap" || _variable === "ssta";
  const shared = { Oranges: "YlOrBr", Blues: "Blues" }[spec.cmap];
  return anomaly ? window.ENSO_RAMPS[window.ENSO_ANOMALY(spec.cmap, "continuous")]
    : (shared && window.ENSO_RAMPS[shared]) || CMAPS[spec.cmap] || CMAP_RDBU_R;
}

function _renderData() {
  _ctx.clearRect(0, 0, _W, _H);
  const key = `${_variable}_L${_lead}`;
  const tile = _tiles[key];
  if (!tile) {
    console.warn("forecast_maps: tile not loaded", key);
    return;
  }
  const spec = VARIABLES[_variable];
  const cmap = _cmapFor(spec);
  const vmin = spec.vmin, vmax = spec.vmax;
  _dsFrame();                                       // the headline and tiles follow the tile the map draws

  if (spec.tileStyle === "sparse") {
    // SSTA schema: tile = {lats, lons, ri, ci, v, va, scale, per_centre}
    const { lats, lons, ri, ci, v, va, scale, per_centre } = tile;
    if (_centre !== "__multi" && per_centre && per_centre[_centre]) {
      const pc = per_centre[_centre];
      return _renderSparse(pc.ri, pc.ci, pc.v, null, lats, lons, scale, vmin, vmax, cmap);
    }
    _renderSparse(ri, ci, v, va, lats, lons, scale, vmin, vmax, cmap);
  } else if (spec.tileStyle === "fcmap") {
    const lats = _fcGrid.lats, lons = _fcGrid.lons, gri = _fcGrid.ri, gci = _fcGrid.ci;
    const rain = !!tile.rain;
    const systems = _centre === "__multi" ? Object.keys(tile.per_centre) : [_centre];
    // Isma, 17 Oct 2026: the forecast in every cell (the average of the chosen models' averages),
    // skill or not, lean or not; skill is in the tables. Dots where the two models disagree on the
    // sign of the change from normal: the SST stipple rule with two centres. Dry months: grey.
    const ref = rain ? 100 : 0;
    const fields = systems.map(s => _fcField(tile.per_centre[s].anom));
    const dry = tile.rain_based && tile.dry ? _fcField(tile.dry) : null;
    const ri = [], ci = [], v = [], va = [], gr = [], gc = [], gv = [];
    for (let i = 0; i < gri.length; i++) {
      const have = fields.map(f => f[i]).filter(x => x !== null);
      if (!have.length) continue;
      if (dry && dry[i] !== null && dry[i] > 0.5) { gr.push(gri[i]); gc.push(gci[i]); gv.push(0); continue; }
      ri.push(gri[i]); ci.push(gci[i]);
      v.push(have.reduce((t, x) => t + x, 0) / have.length);
      // va as in the SST tiles: % of centres agreeing with the sign; -1 = nothing to compare
      va.push(have.length < 2 ? -1 : ((have[0] - ref) * (have[1] - ref) < 0 ? 50 : 100));
    }
    _renderSparse(gr, gc, gv, null, lats, lons, 1, -1, 1, "HATCH");   // dry months: the no-data look
    _renderSparse(ri, ci, v, va, lats, lons, 1, spec.vmin, spec.vmax, cmap, _fcTmap(tile));
  } else if (spec.tileStyle === "dense-daily") {
    // Daily precip tile: tile.{pr_total_mm|rx1day_mm} = {multi_model_median, per_centre_mean}
    const inner = tile[spec.innerKey];
    if (!inner) { console.warn("forecast_maps: missing field", spec.innerKey); return; }
    const field2d = (_centre === "__multi")
      ? inner.multi_model_median
      : (inner.per_centre_mean || {})[_centre];
    if (!field2d) return;
    const lats = tile.grid.lat;
    const lons = tile.grid.lon;
    // Convert dense to sparse-ish (drop NaN), reuse _renderSparse with scale=1
    const ri = [], ci = [], v = [];
    for (let r = 0; r < lats.length; r++) {
      for (let c = 0; c < lons.length; c++) {
        const vv = field2d[r][c];
        if (vv === null || vv === undefined || isNaN(vv)) continue;
        if (vv === 0) continue;   // skip zero precip to keep canvas lean
        ri.push(r); ci.push(c); v.push(vv);
      }
    }
    _renderSparse(ri, ci, v, null, lats, lons, 1, vmin, vmax, cmap);
  }
}

let _hatch = null;
function _renderSparse(ri, ci, v, va, lats, lons, scale, vmin, vmax, cmap, tmap) {
  // Shrink cells slightly (factor < 1) to avoid coastal overdraw on land.
  const dlat = lats.length > 1 ? Math.abs(lats[1] - lats[0]) : 1.0;
  const dlon = lons.length > 1 ? Math.abs(lons[1] - lons[0]) : 1.0;
  const SHRINK = 0.92;
  const hlat = dlat * SHRINK / 2;
  const hlon = dlon * SHRINK / 2;
  const opacity = 0.90;

  // Widest a genuine cell can project to, with a generous allowance for
  // projection distortion. A cell straddling the antimeridian seam has one
  // corner wrapped to the far side and spans the whole map, so it lands far
  // above this and gets dropped below.
  const maxCellPx = Math.max(24, _projection.scale() * dlon * Math.PI / 180 * 20);

  const [λ0, φ0] = _projection.rotate().map(d => -d * Math.PI / 180);
  const landGrid = _buildLandMaskGrid(lats, lons);
  const nLon = lons.length;

  // Ocean variables (ssta) skip land cells; land variables (precip) skip ocean.
  const keepOnLand = (_variable !== "ssta");

  // Back-face culling only applies to globe-style projections (orthographic).
  // Robinson / equalEarth / naturalEarth1 render everything flat; skipping
  // would erroneously drop half the world on the far side of the rotation.
  const cullBackFace = (_projectionKind === "orthographic");

  let nDrawn = 0, nMasked = 0, nBack = 0;
  for (let idx = 0; idx < ri.length; idx++) {
    const r = ri[idx], c = ci[idx];
    // Land/ocean mask - skip cells on the wrong side
    const onLand = !!landGrid[r * nLon + c];
    if (keepOnLand ? !onLand : onLand) { nMasked++; continue; }

    const lon = lons[c], lat = lats[r];
    const λ = lon * Math.PI / 180;
    const φ = lat * Math.PI / 180;
    if (cullBackFace) {
      const dot = Math.sin(φ0)*Math.sin(φ) + Math.cos(φ0)*Math.cos(φ)*Math.cos(λ - λ0);
      if (dot < 0) { nBack++; continue; }
    }

    const val = v[idx] / scale;
    const t0 = (val - vmin) / (vmax - vmin);
    const t = tmap ? tmap(t0) : t0;                        // tmap: the class of a stepped scale (ds.js stepT)
    const [R, G, B] = cmap === "HATCH" ? [0, 0, 0] : interpolateColor(cmap, t);

    const corners = [
      [lon - hlon, lat - hlat],
      [lon + hlon, lat - hlat],
      [lon + hlon, lat + hlat],
      [lon - hlon, lat + hlat],
    ].map(pt => _projection(pt));
    if (corners.some(p => !p)) continue;

    // Drop antimeridian-wrapped cells: they smear into full-width colour bars
    // that sweep across the map as you drag it (reported by MSF, 2026-07-21).
    const xs = corners.map(p => p[0]);
    if (Math.max(...xs) - Math.min(...xs) > maxCellPx) continue;

    _ctx.beginPath();
    _ctx.moveTo(corners[0][0], corners[0][1]);
    for (let k = 1; k < corners.length; k++) _ctx.lineTo(corners[k][0], corners[k][1]);
    _ctx.closePath();
    _ctx.fillStyle = cmap === "HATCH" ? (_hatch || (_hatch = window.ENSO_HATCH(_ctx))) : `rgba(${R},${G},${B},${opacity})`;
    _ctx.fill();
    nDrawn++;
  }
  console.log(`forecast_maps: drew=${nDrawn} skipMasked=${nMasked} skipBack=${nBack}`);

  // Robustness stippling: va[idx] is the percentage of contributing centres
  // that agree on the SIGN of the anomaly (-1 = missing / single-centre view).
  // Cells below the agreement threshold are not robust, so overlay a stipple dot
  // rather than let them read as confident colour - the same low-agreement
  // convention the teleconnection map uses (OPERATIONS section 5). The exact
  // fraction is carried in the tile meta (stipple_threshold_frac, 0.667 for the
  // 2-model mix), so the threshold follows the data instead of being hardcoded.
  if (_showStippling && va && va.length === ri.length) {
    const tile = _tiles[`${_variable}_L${_lead}`];
    const meta = (tile && tile.meta) || {};
    const threshFrac = (typeof meta.stipple_threshold_frac === "number")
      ? meta.stipple_threshold_frac : 0.667;
    const dotR = Math.max(0.8, Math.min(2.0, _projection.scale() / 600));
    _ctx.fillStyle = "rgba(40,40,40,0.55)";
    let nStipple = 0;
    for (let idx = 0; idx < ri.length; idx++) {
      const agree = va[idx];
      if (agree < 0 || agree / 100 >= threshFrac) continue;   // -1 = missing, skip
      const r = ri[idx], c = ci[idx];
      const onLand = !!landGrid[r * nLon + c];
      if (keepOnLand ? !onLand : onLand) continue;            // same mask as colour pass
      const lon = lons[c], lat = lats[r];
      if (cullBackFace) {
        const lam = lon * Math.PI / 180, phi = lat * Math.PI / 180;
        const dot = Math.sin(φ0)*Math.sin(phi) + Math.cos(φ0)*Math.cos(phi)*Math.cos(lam - λ0);
        if (dot < 0) continue;
      }
      const p = _projection([lon, lat]);
      if (!p) continue;
      _ctx.beginPath();
      _ctx.arc(p[0], p[1], dotR, 0, 2 * Math.PI);
      _ctx.fill();
      nStipple++;
    }
    console.log(`forecast_maps: stippled=${nStipple} (sign-agreement < ${(threshFrac*100).toFixed(1)}%)`);
  }
}

// Line colours from the CSS tokens (style.css), as in the paper figures.
const _tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

function _renderSVG() {
  _svg.selectAll("*").remove();
  // Globe outline (ocean fill - NO FILL so canvas beneath shows through)
  _svg.append("path")
    .datum({type:"Sphere"})
    .attr("d", _pathGen)
    .attr("fill", "none")
    .attr("stroke", _tok("--axis"))
    .attr("stroke-width", 0.6);
  // Graticule
  const gr = d3.geoGraticule().step([30, 30])();
  _svg.append("path")
    .datum(gr)
    .attr("d", _pathGen)
    .attr("fill", "none")
    .attr("stroke", _tok("--grid"))
    .attr("stroke-width", 0.5);
  // Country borders - transparent fill so the click has a wide hit target
  if (_countriesGeoJSON) {
    _svg.append("g")
      .selectAll("path")
      .data(_countriesGeoJSON.features)
      .join("path")
      .attr("d", _pathGen)
      .attr("fill", "rgba(255,255,255,0.01)")
      .attr("stroke", _tok("--ink"))
      .attr("stroke-opacity", 0.4)
      .attr("stroke-width", 0.5)
      .attr("class", "fm-country-path")
      .style("cursor", "pointer");
  }

  // Sub-national regions for the currently-drilled country, if any
  if (_activeCountry && _regionsGeoJSON) {
    const subset = _regionsGeoJSON.features.filter(f => {
      const p = f.properties || {};
      return (p.admin || p.ADMIN) === _activeCountry;
    });
    if (subset.length) {
      _svg.append("g")
        .selectAll("path")
        .data(subset)
        .join("path")
        .attr("d", _pathGen)
        .attr("fill", "rgba(255,255,255,0.01)")
        .attr("stroke", _tok("--ink"))
        .attr("stroke-opacity", 0.55)
        .attr("stroke-dasharray", "2 1.6")
        .attr("stroke-width", 0.6)
        .attr("class", "fm-region-path")
        .style("cursor", "pointer");

      // Highlight the active country outline more strongly
      const activeFeat = _countriesGeoJSON.features.find(f => {
        const n = (f.properties||{}).name || (f.properties||{}).NAME;
        return n === _activeCountry;
      });
      if (activeFeat) {
        _svg.append("path")
          .datum(activeFeat)
          .attr("d", _pathGen)
          .attr("fill", "none")
          .attr("stroke", _tok("--ink"))
          .attr("stroke-width", 1.5);
      }
    }
  }
}

function _redraw() {
  _renderData();
  _renderSVG();
  _updateStippleLegend();
}

// Show the robustness-stipple legend only when the current view actually has
// sign-agreement data to stipple (multi-model SSTA). Single-centre views and
// variables without a `va` array draw no dots, so the legend is hidden.
function _updateStippleLegend() {
  const el = document.getElementById("fm-stipple-legend");
  if (!el) return;
  const tile = _tiles[`${_variable}_L${_lead}`];
  const hasAgreement = _showStippling && _centre === "__multi" && tile
    && (_isFc(_variable) ? !!tile.per_centre : Array.isArray(tile.va) && tile.va.length > 0);
  el.innerHTML = window.ENSO_DS.keyHtml([{ glyphHtml: `<svg class="fm-dots" width="30" height="14" aria-hidden="true">`
    + [6, 15, 24].map(x => `<circle cx="${x}" cy="7" r="1.3" fill="rgba(40,40,40,0.7)"></circle>`).join("") + `</svg>`,
    label: "Dots: the models disagree on the sign of the anomaly." }]);
  el.hidden = !hasAgreement;
}

// ── Colourbar ────────────────────────────────────────────────────────────────

/** The clicked cell in words: each model's value and the cell's flags (Isma, 17 Oct 2026: the
 *  record and past-range flags go in the tooltip, not the map). Null off the grid or in dry months. */
function _fcCellInfo(lon, lat) {
  const tile = _tiles[`${_variable}_L${_lead}`];
  if (!tile || !_fcGrid) return null;
  let best = -1, bd = 1e9;
  for (let i = 0; i < _fcGrid.ri.length; i++) {
    const d = Math.abs(_fcGrid.lats[_fcGrid.ri[i]] - lat) + Math.abs(_fcGrid.lons[_fcGrid.ci[i]] - lon);
    if (d < bd) { bd = d; best = i; }
  }
  if (best < 0 || bd > 1.0) return null;
  const dry = tile.rain_based && tile.dry ? _fcField(tile.dry) : null;
  if (dry && dry[best] !== null && dry[best] > 0.5) return "This cell: dry months: little rain falls then.";
  const unit = tile.rain ? "% of normal" : (VARIABLES[_variable].units || "");
  const parts = [];
  // the record flag only where both models have 9 in 10 runs past the record on the same side
  const bs = Object.values(tile.per_centre).map(pc => pc.beyond ? _fcField(pc.beyond)[best] : null)
    .map(b => (b === null ? 0 : Math.round(b)));
  const joint = bs.length === 2 && bs[0] !== 0 && bs[0] === bs[1];
  // a start year as the period's season: 1997 -> "1997-98" for November to April
  const season = y => {
    const p = tile.period, init = +String(_fcManifest.init).slice(0, 4);
    if (y === null || y === undefined || !p) return "";
    const a = y + (+p.months[0].slice(0, 4) - init), b = y + (+p.months[p.months.length - 1].slice(0, 4) - init);
    return a === b ? `${a}` : `${a}-${String(b).slice(2)}`;
  };
  let within = null;
  for (const [s, pc] of Object.entries(tile.per_centre)) {
    const v = _fcField(pc.anom)[best];
    if (v === null) continue;
    const printed = _fcPrint(v, tile.rain, unit, (pc.anom.hi - pc.anom.lo) / 508);
    const name = (_fcManifest.sources || {})[s] || s;
    const flags = [];
    // rain past this cell's record since 1982: the record, never the number (build_region_forecast.past_cells)
    const past = tile.rain && pc.past ? pc.past[String(best)] : null;
    if (joint && !past) flags.push("beyond the record since 1982 on this cell");
    const x = pc.extrap ? _fcField(pc.extrap)[best] : null;
    if (x !== null && x > 0.5) flags.push("beyond the model's past range; treat as indicative");
    const val = past
      ? `${past[0] > 0 ? "above" : "below"} the record since 1982 (${past[1]}%${season(past[2]) ? ", " + season(past[2]) : ""})`
      : printed.text;
    if (!past && printed.within !== null && (within === null || printed.within > within.n)) {
      within = { n: printed.within, dp: printed.dp };
    }
    parts.push(`${name} ${val}` + (flags.length ? ` (${flags.join("; ")})` : ""));
  }
  if (!parts.length) return null;
  const bound = within === null ? "" : ` Map values are rounded to within \u00b1${within.n.toFixed(within.dp)}`
    + `${tile.rain ? "%" : "\u00a0" + unit}.`;
  return `This cell: ${parts.join("; ")}.${bound}`;
}

/** A forecast cell's change from normal as the hover prints it, no finer than its 8-bit store holds (20 Nov 2026;
 *  value = lo + (b - 1) / 254 * (hi - lo), the byte rounded to nearest, so half a step, qhalf = (hi - lo) / 508,
 *  each way): rain in whole % of normal, maximum temperature to one decimal, days and mm whole, as the forecast
 *  sentences print them. within: where the step is coarser than the printed unit, the bound on the printed number
 *  (the store's half step plus the printing's half unit, rounded up to the printed unit); else null. */
function _fcPrint(v, rain, unit, qhalf) {
  const res = !rain && unit === "°C" ? 0.1 : 1, dp = res < 1 ? 1 : 0;
  let t = (+v).toFixed(dp);
  if (+t === 0) t = (0).toFixed(dp);
  else if (!rain && +t > 0) t = "+" + t;
  const text = rain ? `${t}${unit}` : `${t}\u00a0${unit}`;
  const within = Number.isFinite(qhalf) && 2 * qhalf > res + 1e-9
    ? Math.ceil((qhalf + res / 2) / res - 1e-9) * res : null;
  return { text, within, dp };
}

/** The class map of the design system's stepped scale for an outlook tile (ds.js stepT), or null. */
function _fcTmap(tile) {
  const DS = window.ENSO_DS, spec = VARIABLES[_variable];
  const sc = DS && tile && spec && DS.scale(spec.fcKey, ((tile.period || {}).months || [1]).length);
  if (!sc || !sc.step) return null;
  const ramp = window.ENSO_ANOMALY(spec.cmap, "continuous");
  return t => DS.stepT(t, sc, ramp);
}

/** Colour range for an outlook tile: the design system's fixed scale per variable (ds.js SCALES; rain 25 to 175 %
 *  of normal); without ds.js, rain 25 to 175 and the rest symmetric at
 *  the 98th percentile of the skilful cells, so one outlier does not wash the map out. */
function _fcRange(tile) {
  // the design system's one fixed scale per variable (ds.js SCALES), the same as Your country's map
  const sc = window.ENSO_DS && tile && VARIABLES[_variable] && window.ENSO_DS.scale(VARIABLES[_variable].fcKey,
    ((tile.period || {}).months || [1]).length);
  if (sc) return [sc.offset - sc.vmax, sc.offset + sc.vmax];
  if (tile.rain) return [25, 175];
  const vals = [];
  for (const s of Object.keys(tile.per_centre)) {
    const a = _fcField(tile.per_centre[s].anom);
    a.forEach(x => { if (x !== null) vals.push(Math.abs(x)); });
  }
  vals.sort((p, q) => p - q);
  const top = vals.length ? vals[Math.floor(0.98 * (vals.length - 1))] : 1;
  const nice = [0.5, 1, 2, 3, 5, 10, 15, 20, 30, 50, 100].find(x => x >= top) || top;
  return [-nice, nice];
}

// the glossary's lean words (G6), as on Your country
const FM_LEAN = { pr_total: ["wetter", "drier"], rx10day: ["heavier downpours", "lighter downpours"],
  cdd: ["longer dry spells", "shorter dry spells"], dry_days: ["more dry days", "fewer dry days"], tmax: ["warmer", "cooler"],
  heat_days: ["more heat-stress days", "fewer heat-stress days"], utci_strong_days: ["more such days", "fewer such days"],
  utci_vstrong_days: ["more such days", "fewer such days"], utci_extreme_days: ["more such days", "fewer such days"],
  night_tropical: ["more such nights", "fewer such nights"], night_equatorial: ["more such nights", "fewer such nights"],
  night_torrid: ["more such nights", "fewer such nights"] };
const FM_NAME = { seas5: "SEAS5", mf9: "Météo-France" };

/** The design system's frame for the map shown (headline with its one figure, four tiles), computed from the same
 *  served tile the map draws, area-weighted by the cosine of latitude. Outlook maps: the share of the land with a
 *  forecast where each model leans; sea surface temperature: the Niño 3.4 box and the tropical ocean. */
function _dsFrame() {
  const DS = window.ENSO_DS, spec = VARIABLES[_variable], tile = _tiles[`${_variable}_L${_lead}`];
  if (!DS || !tile || !spec) return;
  const pct = x => `${Math.round(100 * x)}%`;
  const w = lat => Math.cos(lat * Math.PI / 180);
  // the headline is the page title (once per page): the static title steps aside
  const head = o => { DS.headline(document.getElementById("ds-head"), o); const h = document.getElementById("fm-h1"); if (h) h.hidden = true; };
  if (spec.tileStyle === "fcmap" && _fcGrid && tile.per_centre) {
    const lats = _fcGrid.lats, gri = _fcGrid.ri;
    const dry = tile.rain_based && tile.dry ? _fcField(tile.dry) : null;
    const words = FM_LEAN[spec.fcKey] || ["upper third", "lower third"];
    const per = Object.keys(tile.per_centre).filter(c => tile.per_centre[c].lean).map(c => {
      const lean = _fcField(tile.per_centre[c].lean), skill = tile.per_centre[c].skill ? _fcField(tile.per_centre[c].skill) : null;
      const anom = _fcField(tile.per_centre[c].anom);
      let tot = 0, any = 0, up = 0, lo = 0, sk = 0;
      for (let i = 0; i < gri.length; i++) {
        if (anom[i] === null || (dry && dry[i] !== null && dry[i] > 0.5)) continue;
        const wt = w(lats[gri[i]]); tot += wt;
        if (lean[i] > 0.5) { up += wt; any += wt; } else if (lean[i] < -0.5) { lo += wt; any += wt; }
        if (skill && skill[i] > 0.5) sk += wt;
      }
      return tot ? { model: FM_NAME[c] || c, any: any / tot, up: up / tot, lo: lo / tot, sk: skill ? sk / tot : null } : null;
    }).filter(Boolean);
    if (!per.length) return;
    const vals = k => per.map(m => ({ model: m.model, value: pct(m[k]) }));
    const period = (tile.period || {}).label || "";
    const name = spec.label.replace(/ vs normal$/, "");
    head({ h1: true, kicker: `Forecast map · ${per.map(m => m.model).join(" and ")}`,
      text: [`${name}, ${period}: each model leans one way over `, { b: DS.range(vals("any")).text }, " of the land it covers."],
      models: vals("any"), sub: ["A lean: at least half of a model's runs in one third and a past record of picking that third out (glossary). Dry months are left out."] });
    // where the two models disagree on the sign (the map's dots), from the two averages
    let dis = null;
    if (per.length === 2) {
      const ref = tile.rain ? 100 : 0, a = Object.keys(tile.per_centre).map(c => _fcField(tile.per_centre[c].anom));
      let tot = 0, d = 0;
      for (let i = 0; i < gri.length; i++) {
        if (a[0][i] === null || a[1][i] === null || (dry && dry[i] !== null && dry[i] > 0.5)) continue;
        const wt = w(lats[gri[i]]); tot += wt;
        if ((a[0][i] - ref) * (a[1][i] - ref) < 0) d += wt;
      }
      dis = tot ? d / tot : null;
    }
    DS.tiles(document.getElementById("ds-tiles"), [
      { label: `Leans ${words[0]}`, values: vals("up"), what: "share of the land", period, source: "forecast" },
      { label: `Leans ${words[1]}`, values: vals("lo"), what: "share of the land", period, source: "forecast" },
      dis !== null && { label: "Models disagree on the sign", value: pct(dis), what: "share of the land (the dots)", period, source: "forecast" },
      per.every(m => m.sk !== null) && { label: "Skill shown", values: vals("sk"), what: "share of the land", period, source: "past forecasts" },
    ]);
    return;
  }
  if (spec.tileStyle === "sparse" && tile.per_centre) {
    const { lats, lons, scale } = tile;
    const per = Object.keys(tile.per_centre).map(c => {
      const pc = tile.per_centre[c];
      let n34 = 0, n34w = 0, trop = 0, warm = 0, cool = 0;
      for (let k = 0; k < pc.v.length; k++) {
        const la = lats[pc.ri[k]], lo = (lons[pc.ci[k]] + 360) % 360, v = pc.v[k] / scale, wt = w(la);
        if (Math.abs(la) <= 5 && lo >= 190 && lo <= 240) { n34 += v * wt; n34w += wt; }
        if (Math.abs(la) <= 20) { trop += wt; if (v >= 1) warm += wt; if (v <= -1) cool += wt; }
      }
      return { model: FM_NAME[c] || c, n34: n34w ? n34 / n34w : null, warm: trop ? warm / trop : null, cool: trop ? cool / trop : null };
    }).filter(m => m.n34 !== null);
    if (!per.length) return;
    const sg = v => `${v > 0 ? "+" : v < 0 ? "\u2212" : ""}${Math.abs(v).toFixed(1)}`;
    const month = document.getElementById("fm-lead") ? document.getElementById("fm-lead").selectedOptions[0].textContent : "";
    const n34 = per.map(m => ({ model: m.model, value: sg(m.n34) }));
    const r = DS.range(n34, 0);
    head({ h1: true, kicker: `Forecast map · ${per.map(m => m.model).join(" and ")}`,
      text: r.disagree ? [`Sea surface temperature against normal, ${month}: the Niño 3.4 box is either side of normal.`]
                       : [`Sea surface temperature against normal, ${month}: the Niño 3.4 box at `, { b: `${r.text} σ` }, "."],
      models: n34, sub: ["Each model's average over the Niño 3.4 box (5°S to 5°N, 170°W to 120°W), in standard deviations of the map's own field (note 1), so not the strip's observed index."] });
    DS.tiles(document.getElementById("ds-tiles"), [
      { label: "Tropical ocean warm", values: per.map(m => ({ model: m.model, value: pct(m.warm) })), what: "share of 20°S to 20°N at +1 σ or more", period: month, source: "forecast" },
      { label: "Tropical ocean cool", values: per.map(m => ({ model: m.model, value: pct(m.cool) })), what: "share of 20°S to 20°N at \u22121 σ or less", period: month, source: "forecast" },
      (() => {                                       // the map's dots: where the models do not agree on the sign
        if (!Array.isArray(tile.va) || !tile.va.length) return null;
        let tot = 0, ag = 0;
        tile.va.forEach((a, k) => { if (a < 0) return; const wt = w(lats[tile.ri[k]]); tot += wt; if (a >= 100) ag += wt; });
        return tot ? { label: "Models agree on the sign", value: pct(ag / tot), what: "share of the ocean shown", period: month, source: "forecast" } : null;
      })(),
    ]);
  }
}

function renderColorbar(vmin, vmax, units) {
  const spec = VARIABLES[_variable];
  if (spec.tileStyle === "fcmap") {
    const tile = _tiles[`${_variable}_L${_lead}`];
    if (tile) {
      [vmin, vmax] = _fcRange(tile);
      spec.vmin = vmin; spec.vmax = vmax;
      const p = tile.period || {};
      tile.meta = { units: spec.units, label: `${spec.label.replace(/ vs normal$/, "")}, ${p.label || ""}`
        + `${(p.id || "")[0] === "N" ? ` (next ${p.id.slice(1)} months)` : ""}: average of the runs, `
        + (tile.rain ? "% of normal (100 = normal)" : `difference from normal (${spec.units})`)
        + ". Colours show the forecast everywhere; how well each model did in the past is in the table under "
        + "All regions, map and table, on Your country. Dots: the models disagree on the sign."
        + (tile.rain_based ? " Hatched: dry months." : "") };
    }
  }
  const cmap = _cmapFor(spec);
  // Read the units + label from the tile meta rather than the static registry:
  // the SSTA field is a variance-adjusted sigma, not K, and the meta label is
  // stamped with the valid month, so reading from the data keeps the colourbar
  // correct and never stale. Fall back to the registry when no tile is loaded.
  const tile = _tiles[`${_variable}_L${_lead}`];
  const meta = (tile && tile.meta) || {};
  const uUnits = meta.units || units || spec.units || "";
  // the shared colour bar (ds.js): a short title with the unit; the long explanation in the note under it
  const rain = !!(tile && tile.rain);
  let short = spec.tileStyle === "fcmap" && tile
    ? `${spec.label.replace(/ vs normal$/, "")}, ${(tile.period || {}).label || ""}`
    : _variable === "ssta" ? `Sea surface temperature against normal${String(meta.label || "").split(" - ")[1] ? ", " + String(meta.label).split(" - ")[1] : ""}`
    : spec.label;
  const unit = _variable === "ssta" ? "standard deviations" : rain ? "% of normal" : uUnits;
  const plain = vmin >= 0;                       // a count or total: a plain range, not around zero
  const tmap = spec.tileStyle === "fcmap" && tile ? _fcTmap(tile) : null;
  const sc = tmap && window.ENSO_DS.scale(spec.fcKey, ((tile.period || {}).months || [1]).length);
  window.ENSO_DS.colorbar(document.getElementById("fm-colorbar-wrap"), plain
    ? { title: short, unit, min: vmin, max: vmax, color: t => interpolateColor(cmap, t) }
    : { title: short, unit, vmax: (vmax - vmin) / 2, offset: (vmax + vmin) / 2, step: sc ? sc.step : undefined, near: sc ? sc.near : undefined,
        color: t => interpolateColor(cmap, tmap ? tmap(t) : t) });
  _dsFrame();
  const note = document.getElementById("fm-cb-note");
  if (note) {
    // the dots are said once, in their key
    const long = spec.tileStyle === "fcmap" && meta.label
      ? meta.label.slice(meta.label.indexOf(": ") + 2).replace(/ Dots: [^.]*\./, "") : "";
    note.textContent = long ? long[0].toUpperCase() + long.slice(1) : "";
    note.hidden = !long;
  }
}

// ── Init ─────────────────────────────────────────────────────────────────────

const FM_KEYS = ["var", "lead", "model", "country"];
const FM_SPEC = { var: "str", lead: "str", model: "str", country: "str" };
let _fmCountry = null;

function _writeFmLink() {
  if (window.ENSO_LINK) window.ENSO_LINK.write({ var: _variable, lead: _lead, model: _centre, country: _fmCountry }, FM_KEYS);
}

/** Turn the globe to a country (its served region outlines, the replay's own) and fit it in the view. */
async function _turnToCountry(id) {
  if (!/^[a-z_]+$/.test(id)) return;
  const idx = await fetch("data/replay/index.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!idx || !(idx.countries || []).some(c => c.id === id)) { _fmCountry = null; return; }   // never guessed
  const base = (window.ENSOSCOPE_DATA_BASE || "").replace(/\/+$/, "");
  const v = window.ENSOSCOPE_DATA_VERSION || "";
  const r = await fetch(`${base ? base + "/" : ""}data/replay/regions/${id}/_bounds.json${v ? "?v=" + v : ""}`);
  if (!r.ok) throw new Error(`${id}: ${r.status}`);
  const fc = await r.json();
  const [cx, cy] = d3.geoCentroid(fc);
  const [[w, s], [e, n]] = d3.geoBounds(fc);
  const span = Math.max(Math.abs(e - w), Math.abs(n - s), 8) * Math.PI / 180;
  if (_projectionKind === "orthographic") _projection.rotate([-cx, -cy]);
  // the country with its neighbours around it: about a third of the view
  _projection.scale(Math.max(100, Math.min(_W * 5, 0.4 * Math.min(_W, _H) / Math.sin(Math.min(3 * span, 2.6) / 2))));
  _redraw();
}

async function init() {
  const container = document.getElementById("fm-map");
  if (!container) return;
  _W = container.clientWidth  || 900;
  _H = container.clientHeight || 500;

  _canvas = document.createElement("canvas");
  _canvas.width = _W; _canvas.height = _H;
  _canvas.style.cssText = "position:absolute;top:0;left:0;pointer-events:none;";
  container.appendChild(_canvas);
  _ctx = _canvas.getContext("2d");

  _svg = d3.select("#fm-map")
    .append("svg")
    .attr("width", _W)
    .attr("height", _H)
    .style("position", "absolute")
    .style("top", "0")
    .style("left", "0");

  _projectionKind = "orthographic";
  _projection = _buildProjection(_projectionKind);
  _pathGen = d3.geoPath(_projection);

  await _loadCountriesGeoJSON();
  _renderSVG();

  // Drag to rotate
  const drag = d3.drag()
    .on("start", () => { container.style.cursor = "grabbing"; })
    .on("drag", event => {
      const [λ, φ] = _projection.rotate();
      const sens = 0.3 / (_projection.scale() / (_W / 2));
      _projection.rotate([λ + event.dx * sens, φ - event.dy * sens]);
      _redraw();
    })
    .on("end", () => { container.style.cursor = "grab"; });
  _svg.call(drag);
  container.style.cursor = "grab";
  _svg.on("wheel", event => {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.12 : 0.89;
    const s = Math.max(100, Math.min(_W * 5, _projection.scale() * factor));
    _projection.scale(s);
    _redraw();
  });

  // Discover tag, load manifest
  const metaEl = document.getElementById("fm-meta");
  _tag = await discoverTarget();
  if (!_tag) {
    metaEl.innerHTML = `<span style="color:#c62828">No forecast maps available.</span>`;
    return;
  }
  const mR = await fetch(_dv(DATA_BASE + `ssta_manifest_${_tag}.json`), {cache:"no-cache"});
  _manifest = await mR.json();
  const yy = _tag.slice(0,4), mm = _tag.slice(4,6);
  // the issue month is the stamp's and the models are named in the model menu: said once per page (2.7)
  metaEl.innerHTML = "";
  metaEl.hidden = true;

  // Label the lead dropdown from the manifest's per-lead valid month when present
  // (the build writes valid_months), falling back to L1 = init month. Either way
  // the labels follow the data and never go stale after a rebuild.
  const _MONTHS = ["January","February","March","April","May","June",
                   "July","August","September","October","November","December"];
  const _vm = _manifest.valid_months || {};
  const _iy = parseInt(yy, 10), _im = parseInt(mm, 10);
  const _leadSel = document.getElementById("fm-lead");
  if (_leadSel) {
    [..._leadSel.options].forEach(o => {
      const L = parseInt(o.value, 10);
      let yr, mo;  // mo is 1..12
      if (_vm[L]) { const p = String(_vm[L]).split("-"); yr = +p[0]; mo = +p[1]; }
      else { const tot = (_iy * 12 + (_im - 1)) + (L - 1); yr = Math.floor(tot / 12); mo = (tot % 12) + 1; }
      o.textContent = `${_MONTHS[mo - 1].slice(0, 3)} ${yr} (L${L})`;   // the design system's month label
    });
  }

  // Populate centre dropdown
  const sel = document.getElementById("fm-centre");
  for (const c of _manifest.centres_included) {
    const opt = document.createElement("option");
    opt.value = c; opt.textContent = ({ seas5: "SEAS5", mf9: "Météo-France" })[c] || c.toUpperCase();
    sel.appendChild(opt);
  }

  await _loadFcManifest();
  // a shared link (Isma, 18 Nov 2026): ?var=&lead=&model=&country= reopen the same map; a name the page
  // does not offer is ignored, never guessed
  const link = window.ENSO_LINK ? window.ENSO_LINK.fromQuery(location.search, FM_SPEC) : {};
  if (link.var && VARIABLES[link.var]) {
    _variable = link.var;
    const vs = document.getElementById("fm-variable");
    if (vs && [...vs.options].some(o => o.value === link.var)) vs.value = link.var;
  }
  if (link.lead) _lead = _isFc(_variable) ? link.lead : parseInt(link.lead, 10);
  if (link.model) _centre = link.model;
  _fmCountry = link.country || null;
  _syncMenus();
  if (_variable !== "ssta" && !_fmCountry) {          // a land variable from the link: the map opens on land
    _projection = _buildProjection(_projectionKind);
    _pathGen = d3.geoPath(_projection);
  }
  if (_isFc(_variable)) await loadTile(_variable, _lead).catch(err => console.warn(err));
  if (_fmCountry) await _turnToCountry(_fmCountry).catch(err => console.warn("no country outline", err));
  // Copy link beside the line under the title, as on Your country (the headline is redrawn with every choice, the
  // stamp line under it is not)
  const stampEl = document.getElementById("ds-stamp");
  const head = stampEl || document.querySelector(".page-head .page-title");
  if (head && window.ENSO_LINK) window.ENSO_LINK.copyButton(head, stampEl ? {} : { after: true });
  _writeFmLink();

  // Preload all SSTA leads for default variable (a linked regional forecast map loads its one period above)
  if (!_isFc(_variable)) await preloadVariable(_variable);

  const spec = VARIABLES[_variable];
  renderColorbar(spec.vmin, spec.vmax, spec.units);

  for (const id of ["fm-lead", "fm-centre", "fm-variable"])
    document.getElementById(id).addEventListener("change", () => setTimeout(_writeFmLink, 0));
  document.getElementById("fm-lead").addEventListener("change", async e => {
    _lead = _isFc(_variable) ? e.target.value : parseInt(e.target.value, 10);
    if (_isFc(_variable)) await loadTile(_variable, _lead).catch(err => console.warn(err));
    const s = VARIABLES[_variable];
    renderColorbar(s.vmin, s.vmax, s.units);   // keep the meta caption's month in sync
    _redraw();
  });
  document.getElementById("fm-centre").addEventListener("change", e => {
    _centre = e.target.value;
    _redraw();
  });
  document.getElementById("fm-variable").addEventListener("change", async e => {
    const wasSea = _variable === "ssta";
    _variable = e.target.value;
    _syncMenus();
    // sea to land or back: the map turns to the new centre, unless a country is chosen (it keeps that view)
    if (wasSea !== (_variable === "ssta") && !_fmCountry) {
      _projection = _buildProjection(_projectionKind);
      _pathGen = d3.geoPath(_projection);
      _renderSVG();
    }
    if (_isFc(_variable)) await loadTile(_variable, _lead).catch(err => console.warn(err));
    else await preloadVariable(_variable);
    const s = VARIABLES[_variable];
    renderColorbar(s.vmin, s.vmax, s.units);
    _redraw();
  });
  const projSel = document.getElementById("fm-projection");
  if (projSel) {
    projSel.addEventListener("change", e => {
      const newKind = e.target.value || "orthographic";
      _projection = _buildProjection(newKind);
      _pathGen = d3.geoPath(_projection);
      _renderSVG();
      _redraw();
    });
  }

  _redraw();
}

async function preloadVariable(variable) {
  const leads = _manifest.leads_available;
  await Promise.all(leads.map(L =>
    loadTile(variable, L).catch(e => console.warn("tile load failed", variable, L, e))
  ));
}

document.addEventListener("DOMContentLoaded", init);


// ── Map clicks ───────────────────────────────────────────────────────────────
// The country, region and pixel drill-down charted the April 2026 daily-precipitation
// layers, which the regional forecast replaced; it was retired on 19 Oct 2026 (the data
// files stay). _renderSVG still reads these two, so they remain, always empty.
let _regionsGeoJSON = null;
let _activeCountry = null;

function _flashMapToast(msg) {
  let t = document.getElementById("fm-toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "fm-toast";
    t.style.cssText = "position:fixed;bottom:1rem;right:1rem;background:rgba(20,30,50,0.92);" +
                       "color:#fff;padding:0.6rem 1rem;border-radius:6px;font-size:0.82rem;" +
                       "max-width:420px;z-index:9000;box-shadow:0 4px 14px rgba(0,0,0,0.35)";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(t._hideT);
  t._hideT = setTimeout(() => { t.style.display = "none"; }, 5000);
}

(function setupCountryClickHooks() {
  const interval = setInterval(() => {
    if (_countriesGeoJSON && _svg) {
      clearInterval(interval);
      _attachCountryClicks();
    }
  }, 250);
})();

function _attachCountryClicks() {
  if (_attachCountryClicks.done) return;
  _attachCountryClicks.done = true;
  // A click on a regional forecast map says what that cell holds and where the region
  // detail is; on the SST map a click does nothing.
  _svg.on("click", (event) => {
    if (!_isFc(_variable)) return;
    const rect = _svg.node().getBoundingClientRect();
    const ll = _projection.invert([event.clientX - rect.left, event.clientY - rect.top]);
    if (!ll) return;
    const info = _fcCellInfo(ll[0], ll[1]);
    _flashMapToast((info ? info + " " : "") + "Region by region detail for this forecast: Your country, "
                   + "under All regions, map and table.");
  });
}
