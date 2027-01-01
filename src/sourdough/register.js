import { pickerDefine } from "../card-picker.js";
import { SourdoughCard } from "./card.js";
import { SourdoughCardEditor } from "./editor.js";
import { SourdoughMiniCard } from "./mini.js";

const SOURDOUGH_CARD_VERSION = "__VERSION__";

pickerDefine("sourdough-card-editor", SourdoughCardEditor);
for (const [type, Card] of [
  ["sourdough-card", SourdoughCard],
  ["sourdough-mini-card", SourdoughMiniCard],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: SOURDOUGH_CARD_VERSION,
    name: type === "sourdough-card" ? "Sourdough" : "Sourdough Mini",
    preview: true,
    description: "Log starter feeds, mark the rise in the jar and compare time to peak across batches",
    documentationURL: "https://github.com/juju35/ha-sourdough-card",
  });
}

console.info(`%c HA-SOURDOUGH-CARD %c v${SOURDOUGH_CARD_VERSION} `, "background:#b45309;color:#fff;font-weight:700", "");
