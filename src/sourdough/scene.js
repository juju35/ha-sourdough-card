// The illustrated header (90 px, by day and by night) and the icons.
import { clip, cloud, disc, line, oval, parquet, place, rect, rnd, round, sceneSvg, shadow, shape, srand, times, tree } from "./scene-kit.js";

export const SOURDOUGH_ICONS = {
  jar: "M12,2C17.5,2 22,5.36 22,9.5C22,11.19 21.26,12.75 20,14V22H4V14C2.74,12.75 2,11.19 2,9.5C2,5.36 6.5,2 12,2M8,18H12V14H8V18Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
  chevron: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? SOURDOUGH_ICONS.collapse : SOURDOUGH_ICONS.expand)}</button>`;
}

// The jar on the kitchen worktop. `rise`: the height of the starter, measured from the red band that marks its start;
// `active`: bubbles go up while it works.
const drawSourdough = ({ night, rise, active, animate }) => {
  srand(221);
  const pane = (x, y, w, h, view, frame = "#f4efe4", edge = "#c9bfa8") => rect(x - 3, y - 3, w + 6, h + 6, frame, 1) +
    rect(x, y, w, h, "#bfe3f2") + clip(`@w${x}`, `M${x} ${y}h${w}v${h}h${-w}Z`, view) + rect(x + w / 2 - 1, y, 2, h, frame) +
    rect(x, y + h * 0.45, w, 1.6, frame) + rect(x - 5, y + h + 2, w + 10, 3, frame, 0.6) + line(`M${x - 5} ${y + h + 5}h${w + 10}M${x} ${y}v${h}`, edge, 0.6);
  const turned = (x, base, pts, c, hi, sh, extra = "") => {
  const side = (s) => pts.map(([r, h]) => [x + s * r, base - h]);
  const smooth = (q) => q.slice(1).map((p, i) => { const a = q[i], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; return i ? `Q${round(a[0])} ${round(a[1])} ${round(m[0])} ${round(m[1])}` : `L${round(m[0])} ${round(m[1])}`; }).join("") +
    `L${round(q.at(-1)[0])} ${round(q.at(-1)[1])}`;
  const l = side(-1), r = side(1).reverse();
  const inner = (k0, k1) => { const a = pts.map(([q, h]) => [x + q * k0, base - h]), b = pts.map(([q, h]) => [x +
    q * k1, base - h]).reverse(); return `M${round(a[0][0])} ${round(a[0][1])}${smooth(a)}L${round(b[0][0])} ${round(b[0][1])}${smooth(b)}Z`; };
  return shape(`M${round(l[0][0])} ${round(l[0][1])}${smooth(l)}L${round(r[0][0])} ${round(r[0][1])}${smooth(r)}Z`, c, extra) +
    shape(inner(0.42, 1), sh) + shape(inner(-0.72, -0.44), hi);
};
  const bubbles = (x0, x1, y0, y1, k) => times(k, () => { const x = rnd(x0, x1), y = rnd(y0, y1), r = rnd(0.6, 1.9); return oval(x, y, r, r * 0.8, "#d3b47c") +
    oval(x + r * 0.2, y + r * 0.25, r * 0.6, r * 0.45, "#f6e7c2"); });
  const mug = (x) => place(x, 82, shadow(0, 0, 11) + line("M-4-18L-9-38M0-18L1-41M4-18L9-36", "#b98a58", 1.7) +
    oval(-9.4, -40, 2.6, 4, "#c99c68", 'transform="rotate(-14 -9.4 -40)"') + oval(1, -44, 3, 4.4, "#a8713f") +
    shape("M7-41l5-1.6 1 7-4.4.8Z", "#c99c68") + turned(0, 0, [[8, 0], [10, 4], [9.6, 14], [9, 21]], "#4f86a3", "#9cc6da", "#386780") +
    line("M-9.4-8H9.4M-9.6-12H9.6", "#f4ead0", 0.9));
  const sack = (x) => place(x, 82, shadow(0, 0, 17) + shape("M-15 0Q-18-14-14-30L-10-33H11L14-30Q18-14 15 0Z", "#e9dcc0") +
    shape("M6-33H11L14-30Q18-14 15 0H8Q12-16 6-33Z", "#cdbb95") + shape("M-14-30Q-16-37-9-38Q0-35 9-38Q16-36 14-30Q0-26-14-30Z", "#f6edd8") +
    line("M-13-30Q0-27 13-30", "#a8713f", 1.4) + rect(-10, -22, 20, 15, "#c27a2c", 1) + line("M0-9V-19M0-17l-3-2M0-17l3-2M0-14l-3.4-2M0-14l3.4-2M0-11l-3.4-2M0-11l3.4-2", "#fbeecb", 0.9));
  const tile = (x0, y0, x1, y1, w, h, a, l) => rect(x0, y0, x1 - x0, y1 - y0, a) + times(Math.ceil((y1 - y0) / h), (j) => line(`M${x0} ${round(y0 + j * h)}H${x1}`, l, 0.6) +
    line(times(Math.ceil((x1 - x0) / w), (i) => `M${round(x0 + i * w + (j % 2) * w * 0.5)} ${round(y0 + j * h)}v${h}`), l, 0.6));
  const top = -Math.min(50, 17.5 + (Math.max(1, rise) - 1) * 15);
  const up = [-11, -4, 3, 9, 13].map((x, i) => disc(x, -8 - (i % 3) * 3, 1.5 - (i % 2) * 0.4, "#fffaf0", 'opacity=".8"').replace("/>", `>${animate ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${round(top + 17)}" dur="3s" begin="-${i * 0.6}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="3s" begin="-${i * 0.6}s" repeatCount="indefinite"/>` : ""}</circle>`)).join("");
  const dough = shape(`M-18 ${top}q6-4 13-1.6t13-.4T18 ${top}V-5Q18-1.6 14-1.6H-14Q-18-1.6-18-5Z`, "#eed9aa") +
    shape(`M8 ${top - 2}Q14 ${top - 3} 18 ${top}V-5Q18-1.6 14-1.6H8Z`, "#d9bf8a", 'opacity=".6"') + bubbles(-15, 15, top +
    3, -5, Math.round(-top * 0.8)) + shape(`M-18 ${top}q6-4 13-1.6t13-.4T18 ${top}Q10 ${top + 2} 0 ${top + 1}T-18 ${top}Z`, "#fbf0d4");
  const jar = (x, s) => place(x, 82, shadow(0, 0, 24, 0.3) + rect(-20, -56, 40, 56, "#dcebf1", 6, 'opacity=".75"') +
    dough + rect(-20.6, -19, 41.2, 2.6, "#d23b2e", 1) + rect(-20.6, -19, 41.2, 0.8, "#f08a7c", 0.4) + rect(-17.4, -52, 2.6, 46, "#ffffff", 1.3, 'opacity=".75"') +
    line("M15-50V-10", "#a9c3cf", 0.8) + rect(-20, -56, 40, 56, "none", 6, 'stroke="#9db6c2" stroke-width="1"') +
    rect(-18, -60, 36, 5, "#cfe0e8", 2) + rect(-18, -60, 36, 1.5, "#ffffff", 0.8) + shape("M-19-60Q-20-67-10-67.6H10Q20-67 19-60Z", "#c04a42") +
    times(6, (i) => shape(`M${-18 + i * 6.4}-60L${-16 + i * 5.6}-67.4h2.4L${-15 + i * 6.4}-60Z`, "#f4ead0")) +
    rect(-19.6, -61.4, 39.2, 1.8, "#a8713f", 0.9) + shape("M16-60.6l6 3-2 1.4 3 4", "none", 'stroke="#a8713f" stroke-width="1"'), s);
  return {
    sky: ["#f2e6d0", "#f8efdf"],
    back: tile(0, 2, 520, 82, 18, 8, "#eef0ea", "#d5dad2"),
    front: `<g class="wide">${pane(344, 6, 52, 44, cloud(376, 18, 0.55) + shape("M344 44Q360 34 376 39T398 35V52H344Z", "#8cb870") + tree(385, 50, 24)) + place(356, 53, turned(0, 0, [[4, 0], [5, 3], [5.6, 7]], "#c2703f", "#e39a6c", "#9a5430") + [-4, -1.5, 1.5, 4].map((d) => line(`M0-7Q${d}-12 ${d * 1.6}-${14 - Math.abs(d)}`, "#5f9a48", 1.5)).join("")) + sack(326)}</g>` +
      jar(436, 1.02) + `<g class="wide">${mug(394)}</g>` + place(486, 82, shadow(0, 0, 19) + rect(-18, -5, 36, 5, "#7f8b94", 1.6) +
      rect(-18, -5, 36, 1.2, "#c3ccd2", 0.6) + rect(-8, -3.8, 16, 2.8, "#1f2a33", 0.5) + line("M-5-2.4H5", "#7fe0b0", 0.9) +
      shape("M-15-18H15L11-5.4H-11Z", "#dbe7ec") + shape("M8-18H15L11-5.4H6Z", "#b6c8d1") + shape("M-13.6-18Q-6-27 2-24T13.6-18Z", "#fbf5e6") +
      rect(-16, -19.4, 32, 2, "#f2f8fa", 1) + line("M4-22L16-37", "#b98a58", 2)),
    ground: parquet("#c79a66", "#b98a56", "#8d6438"),
    glow: (night ? `<g class="wide">${disc(360, 15, 3.6, "#f3ecc8")}</g>` + shape("M420 0h32l26 82h-84Z", "#ffd98a", 'opacity=".14"') +
      `<g opacity=".5">${jar(436, 1.02)}</g>` : "") + (active ? place(436, 82, up, 1.02) : ""),
    indoors: true,
  };
};

export const sourdoughScene = (state) => sceneSvg(drawSourdough, state);
