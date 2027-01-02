import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { formatDuration, calcRiseFactor, avgPeakMinutes, discoverStarters, starterSummary, normalizeConfig } = mod;

test("duration, rise factor, and average peak calculations", () => {
  assert.equal(formatDuration(255), "4 h 15");
  assert.equal(formatDuration(45), "45 min");
  assert.equal(calcRiseFactor(2.8, 1), 2.8);
  assert.equal(avgPeakMinutes([{ peak_minutes: 255 }, { peak_minutes: 285 }]), 270);
});

test("auto-discovers starter sensors and skips hidden/diagnostic entities", () => {
  const hass = {
    entities: {
      "sensor.sourdough_rise": { device_id: "sd1" },
      "sensor.sourdough_temperature": { device_id: "sd1" },
      "sensor.sourdough_diag": { device_id: "sd1", entity_category: "diagnostic" },
      "sensor.hidden_starter": { hidden_by: "user" },
    },
    states: {
      "sensor.sourdough_rise": { state: "2.8", attributes: { friendly_name: "Sourdough Rise" } },
      "sensor.sourdough_temperature": { state: "24.2", attributes: { friendly_name: "Sourdough Temp", device_class: "temperature" } },
      "sensor.sourdough_diag": { state: "100", attributes: {} },
      "sensor.hidden_starter": { state: "2.0", attributes: { friendly_name: "Hidden Starter" } },
    },
  };
  const starters = discoverStarters(hass, {});
  assert.equal(starters.length, 1);
  assert.equal(starters[0].rise, 2.8);
  assert.equal(starters[0].temperature, 24.2);
  assert.equal(starters[0].stage, "peak");
});

test("starterSummary and normalizeConfig defaults", () => {
  assert.equal(starterSummary([]).tone, "idle");
  assert.equal(starterSummary([{ tone: "ready" }]).statusKey, "status_peak");
  const cfg = normalizeConfig({ layout: "unknown", target_rise: 3.0 });
  assert.equal(cfg.layout, "jar");
  assert.equal(cfg.target_rise, 3.0);
});

test("the age follows the last feeding, and a car battery is not a starter", () => {
  const hass = {
    states: {
      "input_datetime.fed": { state: "x", attributes: { timestamp: Date.now() / 1000 - 3 * 3600 } },
      "sensor.levain_rise": { state: "2.1", attributes: {} },
      "sensor.b": { state: "12.6", attributes: { friendly_name: "Car starter battery", device_class: "voltage" } },
    },
  };
  assert.deepEqual(discoverStarters(hass, {}).map((s) => [s.rise, s.elapsedMinutes, s.ratio, s.batches.length]), [[2.1, null, "", 0]]);
  assert.equal(discoverStarters(hass, { starters: [{ name: "A", fed_entity: "input_datetime.fed" }] })[0].elapsedMinutes, 180);
});

test("editing the configuration invalidates discovery immediately", () => {
  const card = Object.create(mod.SourdoughCard.prototype);
  card._render = () => {};
  const hass = { entities: {}, states: {} };
  card.setConfig({});
  card.hass = hass;
  const before = card._watched();
  card.setConfig({ title: "Updated" });
  card.hass = hass;
  assert.deepEqual(card._watched(), before);
  assert.ok(card._foundAt > 0);
});

test("a time-only helper is not a feeding timestamp in 1970", () => {
  const fed_entity = "input_datetime.feed";
  const config = { starters: [{ fed_entity }] };
  for (const helper of [
    { state: "09:00:00", attributes: { has_date: false, timestamp: 32400 } },
    { state: "unavailable", attributes: { timestamp: 32400 } },
  ]) {
    const [starter] = discoverStarters({ states: { [fed_entity]: helper } }, config);
    assert.equal(starter.elapsedMinutes, null);
    assert.equal(starter.canFeed, false);
  }
});
