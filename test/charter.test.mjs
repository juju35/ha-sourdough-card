import assert from "node:assert/strict";
import { test } from "node:test";
import * as csstree from "css-tree";
import { mod } from "./source.mjs";

const { SOURDOUGH_CSS, sourdoughScene } = mod;

test("all CSS rules parse cleanly with css-tree", () => {
  const errors = [];
  csstree.parse(SOURDOUGH_CSS, { onParseError: (err) => errors.push(err.message) });
  assert.deepEqual(errors, []);
});

test("charter: no filled buttons, 10 px tiles, 90 px banner, 40 px badge", () => {
  const ast = csstree.parse(SOURDOUGH_CSS);
  let buttonTransparent = false;
  let hoverTintOk = false;
  let tileRadiusOk = false;
  let bannerHeightOk = false;
  let badgeSizeOk = false;

  csstree.walk(ast, {
    visit: "Rule",
    enter(node) {
      const sel = csstree.generate(node.prelude);
      const block = csstree.generate(node.block);
      if (sel === "button" && block.includes("background:transparent")) buttonTransparent = true;
      if (sel === "button:hover" && block.includes("8%")) hoverTintOk = true;
      if (sel === ".tile" && block.includes("border-radius:10px")) tileRadiusOk = true;
      if (sel === ".banner" && block.includes("height:90px")) bannerHeightOk = true;
      if (sel === ".badge" && block.includes("width:40px") && block.includes("height:40px")) badgeSizeOk = true;
    },
  });

  assert.ok(buttonTransparent && hoverTintOk && tileRadiusOk && bannerHeightOk && badgeSizeOk);
});

test("the scene is drawn by day and by night, without round halos, and with ids of its own", () => {
  for (const night of [false, true]) {
    const state = { night, rise: 2.5, active: true, animate: true };
    const svg = sourdoughScene({ ...state, uid: "t1" });
    assert.ok(svg.includes('viewBox="0 0 520 90"') && svg.includes('id="t1sky"'));
    assert.ok(!svg.includes("radialGradient"));
    assert.ok(!/undefined|NaN|@/.test(svg));
    assert.ok(!sourdoughScene({ ...state, uid: "t2" }).includes('"t1'));
  }
});

test("the scene follows what the card knows", () => {
  const scene = (state) => sourdoughScene({ night: false, uid: "t1", rise: 2, active: true, animate: true, ...state });
  assert.notEqual(scene(), scene({ rise: 2.8 }));
  assert.equal(scene({ rise: 4 }), scene({ rise: 6 }), "the starter never leaves its jar");
  assert.ok(scene().includes("<animate") && !scene({ active: false }).includes("<animate") && !scene({ animate: false }).includes("<animate"));
});

test("the ground bar keeps one plain colour: the veil behind the title stops above it", () => {
  const veil = mod.SOURDOUGH_CSS.match(/\.banner \.scrim \{([^}]*)\}/)[1];
  assert.match(veil, /inset: 0 0 8px;/);
});
