import { sourdoughWords } from "./card.js";

export class SourdoughCardEditor extends HTMLElement {
  set hass(h) {
    this._hass = h;
    if (this.form) this.form.hass = h;
    if (this._lastLang !== h?.language) this.render();
  }

  setConfig(c) {
    this._config = c;
    this.render();
  }

  render() {
    if (!this._hass || !this._config) return;
    this._lastLang = this._hass.language;
    const t = sourdoughWords(this._hass);
    if (!this.form) {
      this.form = document.createElement("ha-form");
      this.append(this.form);
      this.form.addEventListener("value-changed", (e) =>
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: { ...this._config, ...e.detail.value } },
            bubbles: true,
            composed: true,
          }),
        ),
      );
    }
    this.form.hass = this._hass;
    this.form.data = {
      layout: "jar",
      illustration: true,
      illustration_theme: "auto",
      animations: true,
      show_curve: true,
      show_history: true,
      target_rise: 2.5,
      feed_interval_hours: 12,
      ...(this.mini ? { zoom: true } : {}),
      ...this._config,
    };
    this.form.computeLabel = (field) => t[`ed_${field.name}`] || t[field.name] || field.name;
    const select = (name, values, prefix = "") => ({
      name,
      selector: { select: { options: values.map((value) => ({ value, label: t[prefix + value] || value })) } },
    });
    this.form.schema = [
      { name: "title", selector: { text: {} } },
      select("layout", ["jar", "bench", "journal"], "layout_"),
      { name: "illustration", selector: { boolean: {} } },
      select("illustration_theme", ["auto", "day", "night"], "theme_"),
      { name: "animations", selector: { boolean: {} } },
      { name: "show_curve", selector: { boolean: {} } },
      { name: "show_history", selector: { boolean: {} } },
      { name: "target_rise", selector: { number: { min: 1.5, max: 4, step: 0.1 } } },
      { name: "feed_interval_hours", selector: { number: { min: 4, max: 48, step: 1 } } },
      ...(this.mini ? [{ name: "zoom", selector: { boolean: {} } }] : []),
    ];
  }
}
