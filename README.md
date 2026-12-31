<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/images/icon.svg" alt="Sourdough Card" width="128" height="128">
</p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-sourdough-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<h1 align="center">Sourdough Card</h1>

<p align="center">
  Lovelace card for a sourdough starter in Home Assistant: feeds, rise in the jar and time to peak across batches.
</p>

<p align="center">
  <a href="https://github.com/juju35/ha-sourdough-card/releases"><img src="https://img.shields.io/github/v/release/juju35/ha-sourdough-card?style=flat-square" alt="Release"></a>
  <a href="https://github.com/juju35/ha-sourdough-card/blob/main/LICENSE"><img src="https://img.shields.io/github/license/juju35/ha-sourdough-card?style=flat-square" alt="License"></a>
  <a href="https://github.com/juju35/ha-sourdough-card/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/juju35/ha-sourdough-card/validate.yml?branch=main&label=validate&style=flat-square" alt="Validate"></a>
  <a href="https://github.com/juju35/ha-sourdough-card/actions/workflows/hacs.yml"><img src="https://img.shields.io/github/actions/workflow/status/juju35/ha-sourdough-card/hacs.yml?branch=main&label=Marketplace&style=flat-square" alt="Marketplace"></a>
  <a href="https://buymeacoffee.com/julienstep9"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=flat-square&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee"></a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-sourdough-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>
</p>

| Card | Type | What it shows |
|---|---|---|
| Sourdough | `custom:sourdough-card` | Full starter card with 3 layouts (`jar`, `bench`, `journal`), rise factor, time to peak and batch history |
| Sourdough Mini | `custom:sourdough-mini-card` | Compact 90 px illustrated header with status pill and detail button to open the full card |

## Features

### Jar & rise (`layout: jar`)
- **Illustrated jar header**: graduated jar with live starter height, rising bubbles and rubber band mark on a wooden counter.
- **Rise & peak metrics**: current rise factor (`×2.8`), time to peak against average, feeding ratio and quick rise/feed buttons.

### Baker's bench (`layout: bench`)
- **Illustrated bench header**: two starter jars and proofing banneton on a stone baker's bench.
- **Multi-starter grid**: calm tiles for each starter (wheat, rye, stiff starter) plus recent peak timings.

### Baker's journal (`layout: journal`)
- **Illustrated loaf header**: scored sourdough boule and starter jar on an oak table.
- **Feed stages & comparison**: stage progress (`Fed` → `Rising` → `Peak` → `Falling`) with foldable peak comparison across batches.

### Mini card (`custom:sourdough-mini-card`)
- Compact 90 px illustrated banner stopping on the ground bar, with a top-right detail button (`mdi:arrow-expand` / `mdi:arrow-collapse`) to toggle the full card.

## Prerequisites

- Home Assistant `2024.8.0` or newer.
- Starter sensors (`sourdough`, `starter`, `levain`) or explicit `starters` entries in YAML.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-sourdough-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:
1. Open **Settings → Marketplace** in Home Assistant.
2. Open the top-right menu → **Custom repositories**.
3. Add `https://github.com/juju35/ha-sourdough-card` as **Dashboard** (`plugin`).
4. Search for **Sourdough Card**, click **Install** and restart Home Assistant.

### Manual

1. Download `sourdough-card.js` (and `sourdough-card.i18n.*.js` for non-English languages) from the [latest release](https://github.com/juju35/ha-sourdough-card/releases).
2. Copy the files into `/config/www/community/ha-sourdough-card/`.
3. Add `/local/community/ha-sourdough-card/sourdough-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both `custom:sourdough-card` and `custom:sourdough-mini-card` include a full visual editor. Lists (`entities`, `starters`) are configured in YAML only.

### YAML example

```yaml
type: custom:sourdough-card
layout: jar
target_rise: 2.5
feed_interval_hours: 12
starters:
  - name: Wheat Starter T65
    flour: T65
    ratio: "1:2:2"
    rise_entity: sensor.sourdough_rise
    temperature_entity: sensor.sourdough_temperature
```

### Options

| Option | Type | Default | Editor | Description |
|---|---|---|---|---|
| `title` | string | Auto | both | Custom header title |
| `layout` | string | `jar` | both | Card layout: `jar`, `bench` or `journal` |
| `illustration` | boolean | `true` | both | Show the 90 px illustrated header |
| `illustration_theme` | string | `auto` | both | `auto` (follows HA theme), `day` or `night` |
| `animations` | boolean | `true` | both | Enable rising bubble animations |
| `show_curve` | boolean | `true` | both | Show the rise curve |
| `show_history` | boolean | `true` | both | Show peak history comparison |
| `target_rise` | number | `2.5` | both | Target rise factor |
| `feed_interval_hours` | number | `12` | both | Hours before feed reminder alert |
| `zoom` | boolean | `true` | mini | Show the detail button on `custom:sourdough-mini-card` |
| `entities` | list | Auto | YAML only | Explicit sensor entity IDs |
| `starters` | list | — | YAML only | Explicit starter definitions |

## Screenshots

| Light | Dark |
|---|---|
| <img src="screenshots/jar.png" alt="Jar layout (light)" width="380"> | <img src="screenshots/jar-dark.png" alt="Jar layout (dark)" width="380"> |
| <img src="screenshots/bench.png" alt="Bench layout (light)" width="380"> | <img src="screenshots/bench-dark.png" alt="Bench layout (dark)" width="380"> |
| <img src="screenshots/journal.png" alt="Journal layout (light)" width="380"> | <img src="screenshots/journal-dark.png" alt="Journal layout (dark)" width="380"> |
| <img src="screenshots/mini.png" alt="Mini card (light)" width="380"> | <img src="screenshots/mini-dark.png" alt="Mini card (dark)" width="380"> |

## How it works

The card discovers starter height/rise and temperature sensors automatically while skipping hidden, config and diagnostic entities. Rise factors, time-to-peak averages and feed reminders are computed locally and rendered across the 3 layouts with day/night illustrated headers.

## Development

```bash
npm install
npm run check
npm test
```

Frontend modules live in `src/sourdough/`, assembled by `scripts/bundle.mjs`, split by language via `scripts/i18n-split.mjs` and minified with `scripts/minify.mjs` (`esbuild`).

### Releasing

1. Update the version in `package.json`, run `npm install` and add the `## X.Y.Z - YYYY-MM-DD` section to `CHANGELOG.md`.
2. Merge the bump PR into `main`.
3. Run the **Release** workflow manually (`Actions → Release → Run workflow`).

## Translations

The card follows the language of Home Assistant across 22 languages (English is bundled; other languages are loaded on demand):

| Language | Code |
|---|---|
| French | `fr` |
| English | `en` |
| German | `de` |
| Spanish | `es` |
| Italian | `it` |
| Dutch | `nl` |
| Portuguese | `pt` |
| Polish | `pl` |
| Serbian (Cyrillic) | `sr` |
| Serbian (Latin) | `sr-Latn` |
| Romanian | `ro` |
| Danish | `da` |
| Swedish | `sv` |
| Bulgarian | `bg` |
| Russian | `ru` |
| Ukrainian | `uk` |
| Hungarian | `hu` |
| Slovak | `sk` |
| Czech | `cs` |
| Slovenian | `sl` |
| Latvian | `lv` |
| Greek | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-sourdough-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
