// Data model, auto-discovery, and sourdough starter calculations.

const STAGES = ["fed", "rising", "peak", "falling", "fridge"];
const LAYOUTS = new Set(["jar", "bench", "journal"]);

const num = (v) => {
  if (v == null || v === "unavailable" || v === "unknown") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export function formatDuration(mins) {
  if (mins == null || !Number.isFinite(mins) || mins < 0) return "—";
  const m = Math.round(mins);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r} min`;
  return `${h} h ${String(r).padStart(2, "0")}`;
}

export function calcRiseFactor(currentHeight, initialHeight = 1) {
  if (!Number.isFinite(currentHeight) || !Number.isFinite(initialHeight) || initialHeight <= 0) return null;
  return Math.max(1, Math.round((currentHeight / initialHeight) * 10) / 10);
}

export function avgPeakMinutes(batches = []) {
  const vals = batches.map((b) => num(b.peak_minutes)).filter((v) => v != null && v > 0);
  if (!vals.length) return null;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

function isHiddenOrDiag(hass, entityId) {
  const reg = hass?.entities?.[entityId];
  if (!reg) return false;
  if (reg.hidden_by) return true;
  return reg.entity_category === "config" || reg.entity_category === "diagnostic";
}

export function discoverStarters(hass, config = {}, overrides = {}) {
  const explicit = Array.isArray(config.starters) ? config.starters : [];
  if (explicit.length) {
    return explicit.map((s, idx) => normalizeStarter(s, hass, idx, config, overrides));
  }

  const states = hass?.states || {};
  const ids = Array.isArray(config.entities)
    ? config.entities
    : Object.keys(states).filter((id) => {
        if (isHiddenOrDiag(hass, id)) return false;
        const st = states[id];
        const text = `${id} ${st?.attributes?.friendly_name || ""}`.toLowerCase();
        return /\b(sourdough|starter|levain|ferment|dough|pate)\b/.test(text);
      });

  const groups = new Map();
  for (const id of ids) {
    const st = states[id];
    if (!st) continue;
    const attrs = st.attributes || {};
    const reg = hass?.entities?.[id];
    const key = reg?.device_id || id.replace(/^(sensor|input_number|input_datetime)\./, "").replace(/_(rise|height|temperature|temp|ratio|fed|peak)$/, "");
    let g = groups.get(key);
    if (!g) {
      g = {
        id: key,
        name: (attrs.friendly_name || key).replace(/\s+(rise|height|temperature|temp|ratio)$/i, "").trim(),
        ratio: attrs.ratio || "1:2:2",
        flour: attrs.flour || "T65",
        stage: attrs.stage || null,
        rise: null,
        temperature: null,
        elapsed_minutes: num(attrs.elapsed_minutes),
        peak_minutes: num(attrs.peak_minutes),
        batches: Array.isArray(attrs.batches) ? attrs.batches : [],
      };
      groups.set(key, g);
    }
    const lower = `${id} ${attrs.friendly_name || ""} ${attrs.device_class || ""}`.toLowerCase();
    const val = num(st.state);
    if (lower.includes("temp") || attrs.device_class === "temperature") g.temperature = val;
    else if (val != null) g.rise = val >= 1 && val <= 6 ? val : calcRiseFactor(val, num(attrs.initial_height) ?? 1);
  }

  return [...groups.values()].map((g, idx) => normalizeStarter(g, hass, idx, config, overrides));
}

function normalizeStarter(raw, hass, idx, config, overrides) {
  const states = hass?.states || {};
  const id = raw.id || `starter-${idx}`;
  const ov = overrides[id] || {};
  const rState = raw.rise_entity ? states[raw.rise_entity] : null;
  const tState = raw.temperature_entity ? states[raw.temperature_entity] : null;

  const targetRise = num(raw.target_rise ?? config.target_rise) ?? 2.5;
  const rise = ov.rise ?? num(raw.rise) ?? (rState ? num(rState.state) : null) ?? 1.0;
  const temperature = num(raw.temperature) ?? (tState ? num(tState.state) : null);
  const elapsed = ov.elapsed_minutes ?? num(raw.elapsed_minutes) ?? 240;
  const feedLimit = (num(config.feed_interval_hours) ?? 12) * 60;

  let stage = STAGES.includes(ov.stage || raw.stage) ? ov.stage || raw.stage : "rising";
  if (!ov.stage && !raw.stage) {
    if (rise >= targetRise) stage = "peak";
    else if (rise <= 1.1 && elapsed < 60) stage = "fed";
  }

  const due = stage !== "fridge" && elapsed > feedLimit;
  const tone = due ? "alert" : stage === "peak" ? "ready" : stage === "fridge" ? "cold" : stage === "rising" || stage === "fed" ? "fermenting" : "idle";

  const batches = Array.isArray(raw.batches) && raw.batches.length
    ? raw.batches
    : [
        { label: "#15", rise, peak_minutes: elapsed },
        { label: "#14", rise: 2.6, peak_minutes: 280 },
        { label: "#13", rise: 2.5, peak_minutes: 310 },
      ];
  const curve = Array.isArray(raw.curve) && raw.curve.length ? raw.curve : buildRiseCurve(rise);

  return {
    id,
    name: raw.name || `Starter #${idx + 1}`,
    flour: raw.flour || "T65",
    ratio: raw.ratio || "1:2:2",
    stage,
    tone,
    rise: Math.round(rise * 10) / 10,
    targetRise,
    temperature,
    elapsedMinutes: elapsed,
    peakMinutes: num(raw.peak_minutes) ?? (stage === "peak" ? elapsed : avgPeakMinutes(batches)),
    avgPeakMinutes: avgPeakMinutes(batches),
    batches,
    curve,
    riseEntity: raw.rise_entity || null,
    feedEntity: raw.feed_entity || null,
  };
}

function buildRiseCurve(current) {
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    pts.push(Math.round((1 + (current - 1) * Math.sin((t * Math.PI) / 2)) * 100) / 100);
  }
  return pts;
}

export function starterSummary(starters) {
  if (!starters.length) return { tone: "idle", statusKey: "status_idle", primary: null };
  const alert = starters.find((s) => s.tone === "alert");
  const ready = starters.find((s) => s.tone === "ready");
  const fermenting = starters.find((s) => s.tone === "fermenting");
  const primary = alert || ready || fermenting || starters[0];
  const tone = primary.tone;
  const statusKey = tone === "alert" ? "status_due" : tone === "ready" ? "status_peak" : tone === "cold" ? "status_fridge" : "status_rising";
  return { tone, statusKey, primary };
}

export function normalizeConfig(config = {}) {
  return {
    layout: LAYOUTS.has(config.layout) ? config.layout : "jar",
    illustration: config.illustration !== false,
    illustration_theme: config.illustration_theme === "day" || config.illustration_theme === "night" ? config.illustration_theme : "auto",
    animations: config.animations !== false,
    show_curve: config.show_curve !== false,
    show_history: config.show_history !== false,
    target_rise: num(config.target_rise) ?? 2.5,
    feed_interval_hours: num(config.feed_interval_hours) ?? 12,
    zoom: config.zoom !== false,
    title: config.title || "",
    entities: config.entities,
    starters: config.starters,
  };
}
