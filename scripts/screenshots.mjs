// Generates light + dark screenshots and the GIF of the animation (needs ffmpeg) for ha-sourdough-card (run in CI by the Screenshots workflow).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

// The example of the README, with the states of its entities.
const MOCK_CFG = {
  "starters": [
    {
      "name": "Wheat Starter",
      "flour": "T65",
      "ratio": "1:2:2",
      "fed_entity": "input_datetime.wheat_starter_fed",
      "rise_entity": "input_number.wheat_starter_rise",
      "temperature_entity": "sensor.wheat_starter_temperature",
      "batches": [
        {
          "label": "Saturday loaf",
          "peak_minutes": 255,
          "rise": 2.7
        },
        {
          "label": "Pizza dough",
          "peak_minutes": 285,
          "rise": 2.5
        }
      ]
    },
    {
      "name": "Rye Starter",
      "flour": "T130",
      "ratio": "1:3:3",
      "rise": 1.9,
      "temperature": 23.5,
      "elapsed_minutes": 160
    }
  ]
};
const MOCK_STATES = {
  "input_datetime.wheat_starter_fed": {
    "state": "2027-01-02 05:45:00",
    "attributes": {
      "timestamp": Date.parse("2027-01-02T05:45:00") / 1000
    }
  },
  "input_number.wheat_starter_rise": {
    "state": "2.8",
    "attributes": {}
  },
  "sensor.wheat_starter_temperature": {
    "state": "24.2",
    "attributes": {
      "unit_of_measurement": "°C"
    }
  }
};

mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--disable-partial-raster"],
});

try {
  const page = await browser.newPage({ viewport: { width: 460, height: 800 } });
  await page.route("https://sourdough.test/**", (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (file.startsWith("sourdough-card")) {
      return route.fulfill({ path: `dist/${file}`, contentType: "text/javascript; charset=utf-8" });
    }
    return route.fulfill({
      contentType: "text/html",
      body: `<meta charset="utf-8"><style>
        body { margin: 0; padding: 16px; background: var(--bg, #eef1f5); }
        ha-card { border-radius: 14px; background: var(--card-background-color, #fff); box-shadow: 0 2px 10px rgba(0,0,0,.12); }
      </style><div id="root"></div><script src="/sourdough-card.js"></script>`,
    });
  });

  // The captures do not follow the calendar.
  await page.clock.setFixedTime(new Date("2027-01-02T10:00:00"));
  await page.goto("https://sourdough.test/");
  await page.evaluate(() => {
    customElements.define(
      "ha-card",
      class extends HTMLElement {
        connectedCallback() {
          if (this.shadowRoot) return;
          const root = this.attachShadow({ mode: "open" });
          queueMicrotask(() => root.append(document.createElement("slot")));
        }
      },
    );
  });

  const mount = ({ tag, config, dark }) =>
    page.evaluate(
      async ({ tag, config, dark, states }) => {
        document.body.style.setProperty("--bg", dark ? "#11151b" : "#eef1f5");
        document.body.style.setProperty("--card-background-color", dark ? "#1c2128" : "#ffffff");
        document.body.style.setProperty("--primary-text-color", dark ? "#e6ebf2" : "#1c222b");
        document.body.style.setProperty("--secondary-text-color", dark ? "#9aa6b5" : "#5a6577");
        const el = document.createElement(tag);
        el.setConfig(config);
        const hass = {
          language: "en",
          states,
          themes: { darkMode: dark },
          // The readings of the sensor since the start, one every 5 minutes.
          callWS: async () => {
            const points = 51;
            const rows = Array.from({ length: points + 1 }, (_, i) => {
              const x = i / points;
              return { s: String(1 + 1.8 * Math.min(1, x / 0.9) ** 1.6), lu: Date.now() / 1000 - (points - i) * 300 };
            });
            return { "input_number.wheat_starter_rise": rows };
          },
        };
        el.hass = hass;
        document.getElementById("root").replaceChildren(el);
        await new Promise((r) => setTimeout(r, 80));
        const freeze = (root) => {
          for (const anim of root.getAnimations()) {
            anim.pause();
            anim.currentTime = 0;
          }
          for (const node of root.querySelectorAll("*")) if (node.shadowRoot) freeze(node.shadowRoot);
        };
        freeze(document);
      },
      { tag, config, dark, states: MOCK_STATES },
    );

  const shots = [
    ["jar", "sourdough-card", { ...MOCK_CFG, layout: "jar" }],
    ["bench", "sourdough-card", { ...MOCK_CFG, layout: "bench" }],
    ["journal", "sourdough-card", { ...MOCK_CFG, layout: "journal" }],
    ["mini", "sourdough-mini-card", { ...MOCK_CFG, layout: "jar" }],
  ];

  for (const [name, tag, config] of shots) {
    for (const dark of [false, true]) {
      await mount({ tag, config, dark });

      const out = `screenshots/${name}${dark ? "-dark" : ""}.png`;
      const pixels = await page.locator(tag).screenshot({ animations: "disabled" });
      if (!existsSync(out) || !readFileSync(out).equals(pixels)) writeFileSync(out, pixels);
    }
  }

  // The animation, stepped frame by frame over one cycle: it loops cleanly whatever the speed of the machine.
  const FPS = 10;
  const PERIOD = 2.2;
  for (const dark of [false, true]) {
    await mount({ tag: "sourdough-card", config: { ...MOCK_CFG, layout: "jar" }, dark });
    const dir = mkdtempSync(join(tmpdir(), "frames-"));
    for (let i = 0; i < Math.round(FPS * PERIOD); i++) {
      await page.evaluate((at) => {
        for (const svg of document.querySelector("#root > *").shadowRoot.querySelectorAll("svg")) {
          svg.pauseAnimations();
          svg.setCurrentTime(at);
        }
      }, 3 * PERIOD + i / FPS);
      await page.locator("sourdough-card").screenshot({ path: join(dir, `${String(i).padStart(3, "0")}.png`) });
    }
    const gif = join(dir, "out.gif");
    const palette = "split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4";
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "%03d.png"), "-vf", palette, "-fflags", "+bitexact", "-flags", "+bitexact", "-loop", "0", gif]);
    const out = `screenshots/animation${dark ? "-dark" : ""}.gif`;
    const frames = (file) => execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-pix_fmt", "rgba", "-f", "framemd5", "-"], { encoding: "utf8" });
    if (!existsSync(out) || frames(out) !== frames(gif)) writeFileSync(out, readFileSync(gif));
    rmSync(dir, { recursive: true });
  }
  await page.close();
} finally {
  await browser.close();
}
