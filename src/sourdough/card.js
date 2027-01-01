import { CardBase, esc } from "./base.js";
import { dayHistory } from "./history.js";
import { SOURDOUGH_ICONS, sourdoughScene, svgPath, zoomButton } from "./scene.js";
import { SOURDOUGH_CSS } from "./styles.js";
import { discoverStarters, findStarters, formatDuration, normalizeConfig, starterSummary } from "./model.js";

// The points of the history of a sensor, drawn over their own span.
const curvePoints = (points, x, y) => {
  const from = points[0][0];
  const span = Math.max(1, points.at(-1)[0] - from);
  return points.map(([t, v]) => `${x((t - from) / span).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
};

export class SourdoughCard extends CardBase {
  static prefix = "sd";
  static css = SOURDOUGH_CSS;
  static ticks = true;

  static getStubConfig() {
    return {
      layout: "jar",
      starters: [
        { name: "Levain T65", flour: "T65", ratio: "1:2:2", rise: 2.8, target_rise: 2.5, temperature: 24.2, elapsed_minutes: 255 },
      ],
    };
  }

  static getConfigElement() {
    return document.createElement("sourdough-card-editor");
  }

  _normalize(config) {
    return normalizeConfig(config);
  }

  _found_() {
    const cfg = this._config;
    return cfg.starters.length ? cfg.starters : this._discover((hass) => findStarters(hass, cfg.entities));
  }

  _watched() {
    return this._found_().flatMap((s) => [s.rise_entity, s.temperature_entity, s.fed_entity].filter(Boolean));
  }

  // The rise and the feeding are written in the helpers that keep them.
  _act(target) {
    const { feed, rise, id } = target.closest("[data-feed], [data-rise]")?.dataset ?? {};
    const starter = this._starters.find((s) => s.id === (feed ?? id));
    if (!starter) return;
    const setRise = (value) => this._hass.callService(starter.riseEntity.split(".")[0], "set_value", { value }, { entity_id: starter.riseEntity });
    if (feed != null) {
      this._hass.callService("input_datetime", "set_datetime", { timestamp: Math.floor(Date.now() / 1000) }, { entity_id: starter.fedEntity });
      if (starter.canSetRise) setRise(1);
    } else setRise(Number(rise));
  }

  _rise(v) {
    return v == null ? "—" : `×${v.toFixed(1)}`;
  }

  _temp(s) {
    return s.temperature == null ? "" : `${s.temperature.toFixed(1)} ${s.tempUnit}`;
  }

  _batches(s) {
    return `<div class="tile">${s.batches
      .map((b) => `<div class="kv"><span>${esc(b.label)}${b.rise == null ? "" : ` (×${Number(b.rise).toFixed(1)})`}</span><strong>${esc(formatDuration(b.peak_minutes))}</strong></div>`)
      .join("")}</div>`;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  // The readings since the last feeding; nothing is drawn without them.
  _curve(starter) {
    const stored = starter.riseEntity && this._visible ? dayHistory(this._hass, starter.riseEntity, () => this._render()) : null;
    const since = starter.elapsedMinutes == null ? 0 : Date.now() - starter.elapsedMinutes * 60_000;
    const points = (stored ?? []).filter(([t]) => t >= since);
    if (points.length < 2) return "";
    const top = Math.max(starter.targetRise, ...points.map((p) => p[1]));
    const y = (v) => 66 - ((v - 1) / Math.max(0.5, top - 1)) * 56;
    const line = curvePoints(points, (x) => 6 + x * 448, y);
    const [cx, cy] = line.split(" ").at(-1).split(",");
    const target = y(starter.targetRise).toFixed(1);
    return `<div class="tile"><div class="curve-head"><strong>${esc(this._t("rise_curve"))}</strong><span style="color:var(--muted)">${esc(this._t("target"))} ${this._rise(starter.targetRise)}</span></div>
      <svg class="curve-svg" viewBox="0 0 460 76" aria-hidden="true">
        <line x1="6" y1="${target}" x2="454" y2="${target}" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="4 3"/>
        <polyline points="${line}" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${cx}" cy="${cy}" r="3.2" fill="var(--c)"/>
      </svg></div>`;
  }

  _jarBody(primary, cfg) {
    if (!primary) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const kpis = `<div class="kpis">
      <div class="tile"><div class="kpi-label">${esc(this._t("rise"))}</div><div class="kpi-val" style="color:var(--c)">${this._rise(primary.rise)}</div><div class="kpi-sub">${esc(this._t("target"))} ${this._rise(primary.targetRise)}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("time_to_peak"))}</div><div class="kpi-val">${esc(formatDuration(primary.peakMinutes))}</div><div class="kpi-sub">${esc(this._t("avg"))} ${esc(formatDuration(primary.avgPeakMinutes))}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("ratio"))}</div><div class="kpi-val">${esc(primary.ratio || "—")}</div><div class="kpi-sub">${esc(primary.flour) || "&nbsp;"}</div></div>
    </div>`;
    const curve = cfg.show_curve ? this._curve(primary) : "";
    const id = esc(primary.id);
    const rises = primary.canSetRise ? [1.5, 2, 3].map((v) => `<button type="button" data-id="${id}" data-rise="${v}">×${v}</button>`).join("") : "";
    const feed = primary.canFeed ? `<button type="button" data-feed="${id}">+ ${esc(this._t("feed"))}</button>` : "";
    const actions = rises || feed ? `<div class="actions"><span class="kpi-label">${rises ? esc(this._t("mark_rise")) : ""}</span><div class="btn-row">${rises}${feed}</div></div>` : "";
    return `${kpis}${curve}${actions}`;
  }

  _benchBody(starters, primary, cfg) {
    if (!starters.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const grid = `<div class="grid">${starters
      .map(
        (s) => `<div class="tile tone-${s.tone}">
          <div class="kv"><strong>${esc(s.name)}</strong><span class="sbadge">${this._rise(s.rise)}</span></div>
          <div class="kpi-sub" style="color:var(--c)">${esc([s.stage && this._t(`stage_${s.stage}`), s.elapsedMinutes != null && formatDuration(s.elapsedMinutes)].filter(Boolean).join(" · ") || "—")}</div>
          <div class="kpi-sub">${esc([s.ratio, this._temp(s)].filter(Boolean).join(" · ")) || "&nbsp;"}</div>
        </div>`,
      )
      .join("")}</div>`;
    const hist = cfg.show_history && primary.batches.length ? this._batches(primary) : "";
    return `${grid}${hist}`;
  }

  _journalBody(primary, cfg) {
    if (!primary) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const cur = primary.stage;
    const order = ["fed", "rising", "peak", "falling"];
    const at = order.indexOf(cur);
    const step = (stage, i) => `<span class="${at < 0 || i > at ? "" : i < at ? "done" : "cur"}">${i < at ? "✓ " : i === at ? "• " : ""}${esc(this._t(`stage_${stage}`))}</span>`;
    const stages = `<div class="tile">
      <div class="curve-head"><strong>${esc(this._t("feed_stages"))}</strong><span style="color:var(--c)">${cur ? esc(this._t(`stage_${cur}`)) : "—"}</span></div>
      <div class="stages">${order.map(step).join("")}</div>
    </div>`;
    const open = this._openFolds.has("history");
    const hist =
      cfg.show_history && primary.batches.length
        ? `<button type="button" class="fold-btn" data-fold="history" aria-expanded="${open}"><span>${esc(this._t("peak_comparison"))}</span>${svgPath(SOURDOUGH_ICONS.chevron)}</button>
           ${
             open
               ? this._batches(primary)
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
    const starters = discoverStarters(hass, cfg, this._found_());
    this._starters = starters;
    const summary = starterSummary(starters);
    const primary = summary.primary;

    const title = cfg.title || this._t("card_title");
    const sub = primary
      ? [primary.elapsedMinutes != null && this._t("fed_ago", { time: formatDuration(primary.elapsedMinutes) }), this._temp(primary)].filter(Boolean).join(" · ") || primary.name
      : this._t("empty");
    const pillTxt = primary && summary.tone === "ready" ? `${this._t(summary.statusKey)} ${this._rise(primary.rise)}` : this._t(summary.statusKey);

    const look = `banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${summary.tone}`;
    const art = cfg.illustration ? `${sourdoughScene({ night, uid: this._uid, rise: primary?.rise ?? 1, active: ["fermenting", "ready"].includes(summary.tone), animate: this._animate })}<div class="scrim"></div>` : "";
    const head = `<div class="head">
        <div class="badge">${svgPath(SOURDOUGH_ICONS.jar)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}`;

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
    this._fill(cls, { look, art, head, body });
  }
}
