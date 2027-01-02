// Data model, auto-discovery, and sourdough starter calculations. What neither a sensor nor the options give stays null.

const STAGES = ["fed", "rising", "peak", "falling", "fridge"];
const LAYOUTS = new Set(["jar", "bench", "journal"]);

const num = (v) => {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const rows = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);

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

const STARTER = /(^|[^a-z])(sourdough|levain)([^a-z]|$)/;
const KIND = /_(rise|height|temperature|temp|fed|feeding|last_fed)$/;

// What an entity of a starter gives, from its domain, its device class and its name.
function roleOf(id, st) {
  const attrs = st.attributes || {};
  const text = `${id} ${attrs.friendly_name || ""}`.toLowerCase();
  if (id.startsWith("input_datetime.") || attrs.device_class === "timestamp") return "fed_entity";
  if (attrs.device_class === "temperature" || /temp/.test(text)) return "temperature_entity";
  if (attrs.device_class && attrs.device_class !== "distance") return null;
  return num(st.state) == null && !/rise|height/.test(text) ? null : "rise_entity";
}

// The starters found from the sensors: the entities of a same device, or of a same name.
export function findStarters(hass, entities) {
  const states = hass?.states || {};
  const given = Array.isArray(entities) && entities.length ? entities : null;
  const ids = (given || Object.keys(states)).filter((id) => {
    if (!states[id]) return false;
    if (given) return true;
    if (!/^(sensor|input_number|number|input_datetime)\./.test(id)) return false;
    const reg = hass.entities?.[id];
    if (reg?.hidden || reg?.hidden_by || reg?.entity_category) return false;
    return STARTER.test(`${id} ${states[id].attributes?.friendly_name || ""}`.toLowerCase());
  });
  const groups = new Map();
  for (const id of ids) {
    const role = roleOf(id, states[id]);
    if (!role) continue;
    const key = hass.entities?.[id]?.device_id || id.replace(/^\w+\./, "").replace(KIND, "");
    const name = (states[id].attributes?.friendly_name || key).replace(/\s+(rise|height|temperature|temp|last fed|fed)$/i, "").trim();
    if (!groups.has(key)) groups.set(key, { id: key, name });
    groups.get(key)[role] ??= id;
  }
  return [...groups.values()];
}

export function discoverStarters(hass, config = {}, found = null) {
  const written = rows(config.starters);
  const raw = found ?? (written.length ? written : findStarters(hass, config.entities));
  return raw.map((s, idx) => normalizeStarter(s, hass, idx, config));
}

// A rise factor, or a height measured against the one after the feeding.
function readRise(st) {
  const v = num(st?.state);
  const initial = num(st?.attributes?.initial_height);
  if (v == null) return null;
  if (initial != null) return calcRiseFactor(v, initial);
  return v >= 1 && v <= 6 ? v : null;
}

const available = (st) => Boolean(st && !["unknown", "unavailable"].includes(st.state));

const fedAt = (st) => {
  if (!available(st) || st.attributes?.has_date === false || st.attributes?.has_time === false) return null;
  const t = num(st?.attributes?.timestamp) != null ? st.attributes.timestamp * 1000 : Date.parse(st?.state);
  return Number.isFinite(t) ? t : null;
};

function normalizeStarter(raw, hass, idx, config) {
  const stateOf = (id) => (id ? hass?.states?.[id] : null);
  const tState = stateOf(raw.temperature_entity);
  const fed = fedAt(stateOf(raw.fed_entity));
  const targetRise = num(raw.target_rise) ?? num(config.target_rise) ?? 2.5;
  const rise = raw.rise_entity ? readRise(stateOf(raw.rise_entity)) : num(raw.rise);
  const elapsed = raw.fed_entity ? (fed == null ? null : Math.max(0, Math.floor((Date.now() - fed) / 60_000))) : num(raw.elapsed_minutes);
  const feedLimit = (num(config.feed_interval_hours) ?? 12) * 60;

  let stage = STAGES.includes(raw.stage) ? raw.stage : null;
  if (!stage && rise != null) stage = rise >= targetRise ? "peak" : rise <= 1.1 && elapsed != null && elapsed < 60 ? "fed" : "rising";

  const due = stage !== "fridge" && elapsed != null && elapsed > feedLimit;
  const tone = due ? "alert" : stage === "peak" ? "ready" : stage === "fridge" ? "cold" : stage === "rising" || stage === "fed" ? "fermenting" : "idle";
  const batches = rows(raw.batches);
  const average = avgPeakMinutes(batches);

  return {
    id: String(raw.id || `starter-${idx}`),
    name: raw.name || `Starter #${idx + 1}`,
    flour: raw.flour || "",
    ratio: raw.ratio || "",
    stage,
    tone,
    rise: rise == null ? null : Math.round(rise * 10) / 10,
    targetRise,
    temperature: raw.temperature_entity ? num(tState?.state) : num(raw.temperature),
    tempUnit: tState?.attributes?.unit_of_measurement || hass?.config?.unit_system?.temperature || "°C",
    elapsedMinutes: elapsed,
    peakMinutes: num(raw.peak_minutes) ?? average,
    avgPeakMinutes: average,
    batches,
    riseEntity: raw.rise_entity || null,
    fedEntity: raw.fed_entity || null,
    canSetRise: /^(input_number|number)\./.test(raw.rise_entity || "") && available(stateOf(raw.rise_entity)),
    canFeed: /^input_datetime\./.test(raw.fed_entity || "") && available(stateOf(raw.fed_entity)) && stateOf(raw.fed_entity).attributes?.has_date !== false && stateOf(raw.fed_entity).attributes?.has_time !== false,
  };
}

const STATUS = { alert: "status_due", ready: "status_peak", cold: "status_fridge", fermenting: "status_rising", idle: "status_idle" };

export function starterSummary(starters) {
  for (const tone of ["alert", "ready", "fermenting", "cold", "idle"]) {
    const primary = starters.find((s) => s.tone === tone);
    if (primary) return { tone, statusKey: STATUS[tone], primary };
  }
  return { tone: "idle", statusKey: "status_idle", primary: null };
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
    starters: rows(config.starters),
  };
}
