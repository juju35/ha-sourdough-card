import { SOURDOUGH_ICONS, sourdoughScene, svgPath, zoomButton } from "./scene.js";
import { SOURDOUGH_CSS } from "./styles.js";
import { discoverStarters, formatDuration, normalizeConfig, starterSummary } from "./model.js";
import { STRINGS } from "./i18n/strings.js";

export const sourdoughWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;

export class SourdoughCard extends HTMLElement {
  static getStubConfig() {
    return {
      layout: "jar",
      starters: [
        { name: "Levain T65", flour: "T65", ratio: "1:2:2", rise: 2.8, target_rise: 2.5, temperature: 24.2, elapsed_minutes: 255, stage: "peak" },
      ],
    };
  }

  static getConfigElement() {
    return document.createElement("sourdough-card-editor");
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `sd${++uidSeq}`;
    this._content = null;
    this._overrides = {};
    this._openFolds = new Set();
    this.open = false;
    this._onOutside = (ev) => {
      if (this._openFolds.size && !ev.composedPath().includes(this)) {
        this._openFolds.clear();
        this._render();
      }
    };
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._content = null;
    this._hassSig = null;
    this._starterIds = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  _starterSources(h) {
    const cfg = this._config;
    if (Array.isArray(cfg.starters) && cfg.starters.length) {
      return cfg.starters.flatMap((s) => (s ? [s.rise_entity, s.temperature_entity].filter(Boolean) : []));
    }
    if (Array.isArray(cfg.entities) && cfg.entities.length) return cfg.entities;
    const now = Date.now();
    if (!this._starterIds || this._starterReg !== h?.entities || now - this._starterAt >= 5000) {
      this._starterReg = h?.entities;
      this._starterAt = now;
      this._starterIds = Object.keys(h?.states || {}).filter((id) => /(sourdough|starter|levain|ferment|dough|pate)/i.test(id));
    }
    return this._starterIds;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const ids = this._starterSources(hass);
    const sig = [hass?.language, Boolean(hass?.themes?.darkMode), ...ids.map((id) => hass?.states?.[id])];
    if (this._hassSig && sig.length === this._hassSig.length && sig.every((v, i) => v === this._hassSig[i])) return;
    this._hassSig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  connectedCallback() {
    document.addEventListener("click", this._onOutside);
    this._timer = setInterval(() => this._render(), 60_000);
    this._render();
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._onOutside);
    clearInterval(this._timer);
    this._timer = null;
  }

  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false;
    this._content = content;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${SOURDOUGH_CSS}</style><ha-card class="${className}">${html}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => this._onClick(ev));
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }

  _onClick(ev) {
    const zoom = ev.target.closest(".zoom");
    if (zoom) {
      ev.stopPropagation();
      this.open = !this.open;
      this._render();
      if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
      return;
    }
    const fold = ev.target.closest("[data-fold]");
    if (fold) {
      const k = fold.dataset.fold;
      if (this._openFolds.has(k)) this._openFolds.delete(k);
      else this._openFolds.add(k);
      this._render();
      return;
    }
    const mark = ev.target.closest("[data-rise]");
    if (mark) {
      const id = mark.dataset.id;
      const val = Number(mark.dataset.rise);
      this._overrides[id] = { ...(this._overrides[id] || {}), rise: val, stage: val >= this._config.target_rise ? "peak" : "rising" };
      this._render();
      return;
    }
    const feed = ev.target.closest("[data-feed]");
    if (feed) {
      const id = feed.dataset.feed;
      this._overrides[id] = { rise: 1.0, elapsed_minutes: 0, stage: "fed" };
      this._render();
    }
  }

  _t(key, vars) {
    const w = sourdoughWords(this._hass);
    let str = w[key] ?? STRINGS.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    return str;
  }

  _curveSvg(starter) {
    const pts = starter.curve
      .map((v, i) => {
        const x = 6 + (i / Math.max(1, starter.curve.length - 1)) * 448;
        const y = 66 - ((v - 1) / Math.max(1, starter.targetRise)) * 54;
        return `${x.toFixed(1)},${Math.max(8, y).toFixed(1)}`;
      })
      .join(" ");
    const last = pts.split(" ").pop().split(",");
    return `<svg class="curve-svg" viewBox="0 0 460 76" aria-hidden="true">
      <path d="M6 66 C90 62, 180 32, 290 14 C350 12, 410 18, 454 24" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="4 3"/>
      <polyline points="${pts}" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="3.2" fill="var(--c)"/>
    </svg>`;
  }

  _jarBody(primary, cfg) {
    if (!primary) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const kpis = `<div class="kpis">
      <div class="tile"><div class="kpi-label">${esc(this._t("rise"))}</div><div class="kpi-val" style="color:var(--c)">×${primary.rise.toFixed(1)}</div><div class="kpi-sub">${esc(this._t("target"))} ×${primary.targetRise.toFixed(1)}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("time_to_peak"))}</div><div class="kpi-val">${esc(formatDuration(primary.peakMinutes))}</div><div class="kpi-sub">${esc(this._t("avg"))} ${esc(formatDuration(primary.avgPeakMinutes))}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("ratio"))}</div><div class="kpi-val">${esc(primary.ratio)}</div><div class="kpi-sub">${esc(primary.flour)}</div></div>
    </div>`;
    const curve = cfg.show_curve
      ? `<div class="tile"><div class="curve-head"><strong>${esc(this._t("rise_curve"))}</strong><span style="color:var(--muted)">${esc(this._t("current_vs_prev"))}</span></div>${this._curveSvg(primary)}</div>`
      : "";
    const actions = `<div class="actions">
      <span class="kpi-label">${esc(this._t("mark_rise"))}</span>
      <div class="btn-row">
        <button type="button" data-id="${esc(primary.id)}" data-rise="1.5">×1.5</button>
        <button type="button" data-id="${esc(primary.id)}" data-rise="2">×2</button>
        <button type="button" data-id="${esc(primary.id)}" data-rise="3">×3</button>
        <button type="button" data-feed="${esc(primary.id)}">+ ${esc(this._t("feed"))}</button>
      </div>
    </div>`;
    return `${kpis}${curve}${actions}`;
  }

  _benchBody(starters, primary, cfg) {
    if (!starters.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const grid = `<div class="grid">${starters
      .map(
        (s) => `<div class="tile tone-${s.tone}">
          <div class="kv"><strong>${esc(s.name)}</strong><span class="sbadge">×${s.rise.toFixed(1)}</span></div>
          <div class="kpi-sub" style="color:var(--c)">${esc(this._t(`stage_${s.stage}`))} · ${esc(formatDuration(s.elapsedMinutes))}</div>
          <div class="kpi-sub">${esc(s.ratio)}${s.temperature != null ? ` · ${s.temperature.toFixed(1)} °C` : ""}</div>
        </div>`,
      )
      .join("")}</div>`;
    const hist =
      cfg.show_history && primary?.batches?.length
        ? `<div class="tile">${primary.batches
            .map((b) => `<div class="kv"><span>${esc(b.label)} (×${Number(b.rise).toFixed(1)})</span><strong>${esc(formatDuration(b.peak_minutes))}</strong></div>`)
            .join("")}</div>`
        : "";
    return `${grid}${hist}`;
  }

  _journalBody(primary, cfg) {
    if (!primary) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const cur = primary.stage;
    const stages = `<div class="tile">
      <div class="curve-head"><strong>${esc(this._t("feed_stages"))}</strong><span style="color:var(--c)">${esc(this._t(`stage_${cur}`))}</span></div>
      <div class="stages">
        <span class="done">✓ ${esc(this._t("stage_fed"))}</span>
        <span class="${cur === "rising" ? "cur" : "done"}">${cur === "rising" ? "•" : "✓"} ${esc(this._t("stage_rising"))}</span>
        <span class="${cur === "peak" ? "cur" : ""}">${cur === "peak" ? "●" : ""} ${esc(this._t("stage_peak"))}</span>
        <span>${esc(this._t("stage_falling"))}</span>
      </div>
    </div>`;
    const open = this._openFolds.has("history");
    const hist =
      cfg.show_history && primary.batches?.length
        ? `<button type="button" class="fold-btn" data-fold="history" aria-expanded="${open}"><span>${esc(this._t("peak_comparison"))}</span>${svgPath(SOURDOUGH_ICONS.chevron)}</button>
           ${
             open
               ? `<div class="tile">${primary.batches
                   .map((b) => `<div class="kv"><span>${esc(b.label)} (×${Number(b.rise).toFixed(1)})</span><strong>${esc(formatDuration(b.peak_minutes))}</strong></div>`)
                   .join("")}</div>`
               : ""
           }`
        : "";
    return `${stages}${hist}`;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const starters = discoverStarters(hass, cfg, this._overrides);
    const summary = starterSummary(starters);
    const primary = summary.primary;

    const title = cfg.title || this._t("card_title");
    const sub = primary
      ? `${this._t("fed_ago", { time: formatDuration(primary.elapsedMinutes) })}${primary.temperature != null ? ` · ${primary.temperature.toFixed(1)} °C` : ""}`
      : this._t("empty");
    const pillTxt = primary && summary.tone === "ready" ? `${this._t(summary.statusKey)} ×${primary.rise.toFixed(1)}` : this._t(summary.statusKey);

    const header = `<header class="banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${summary.tone}">
      ${cfg.illustration ? `${sourdoughScene({ layout: cfg.layout, night, rise: primary?.rise ?? 1.5, tone: summary.tone, animate: cfg.animations, uid: this._uid })}<div class="scrim"></div>` : ""}
      <div class="head">
        <div class="badge">${svgPath(SOURDOUGH_ICONS.jar)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}
    </header>`;

    let body = "";
    if (!this.mini || this.open) {
      const inner =
        cfg.layout === "bench"
          ? this._benchBody(starters, primary, cfg)
          : cfg.layout === "journal"
            ? this._journalBody(primary, cfg)
            : this._jarBody(primary, cfg);
      body = `<div class="body">${inner}</div>`;
    }

    const cls = `${dark ? "dark" : ""} tone-${summary.tone}`.trim();
    this._fill(cls, `${header}${body}`);
  }
}
