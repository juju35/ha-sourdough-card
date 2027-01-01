// The last 24 hours of a sensor, read from Home Assistant's history and shared by the cards of the page. Asked again
// every 10 minutes, while a curve is shown.
const DAY_MS = 86_400_000;
const HISTORY_TTL = 600_000;
const BUCKETS = 96; // one point every quarter of an hour

// entity → { at, points: [[ms, value]] | null, pending }
const histories = new Map();

export function dayHistory(hass, id, changed) {
  const known = histories.get(id);
  const now = Date.now();
  const due = !known || (!known.pending && now - known.at >= HISTORY_TTL);
  if (due && typeof hass?.callWS === "function") readHistory(hass, id, now).then(changed);
  return known?.points ?? null;
}

async function readHistory(hass, id, now) {
  const before = histories.get(id)?.points ?? null;
  histories.set(id, { at: now, points: before, pending: true });
  let points = before;
  try {
    const answer = await hass.callWS({
      type: "history/history_during_period",
      start_time: new Date(now - DAY_MS).toISOString(),
      end_time: new Date(now).toISOString(),
      entity_ids: [id],
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: false,
    });
    // The last value of each quarter of an hour.
    const buckets = new Map();
    for (const row of answer?.[id] ?? []) {
      const t = (row.lu ?? row.lc) * 1000;
      const value = row.s === "" ? Number.NaN : Number(row.s);
      if (Number.isFinite(value)) buckets.set(Math.floor(((t - now + DAY_MS) / DAY_MS) * BUCKETS), [t, value]);
    }
    points = [...buckets.values()];
  } catch (_err) {
    // No recorder: no curve.
  }
  histories.set(id, { at: now, points, pending: false });
}
