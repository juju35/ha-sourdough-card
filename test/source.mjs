import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { bundle } from "../scripts/bundle.mjs";

export const source = bundle("src/index.js");
export const distCode = readFileSync(new URL("../dist/sourdough-card.js", import.meta.url), "utf8");

const file = new URL(`../report/assembled-${process.pid}.mjs`, import.meta.url);
mkdirSync(new URL(".", file), { recursive: true });
writeFileSync(
  file,
  `
const HTMLElement = class {};
const customElements = { define() {} };
const window = {};
const document = { addEventListener() {}, removeEventListener() {} };
${source}
export {
  formatDuration,
  calcRiseFactor,
  avgPeakMinutes,
  discoverStarters,
  starterSummary,
  normalizeConfig,
  sourdoughScene,
  SOURDOUGH_CSS,
  STRINGS,
  SourdoughCard,
  SourdoughMiniCard,
  SourdoughCardEditor,
};
`,
);
export const mod = await import(file.href);
