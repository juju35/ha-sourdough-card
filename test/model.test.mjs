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
