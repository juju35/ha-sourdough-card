# ha-sourdough-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-sourdough-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-sourdough-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-sourdough-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-sourdough-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-sourdough-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-sourdough-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-sourdough-card)](https://github.com/juju35/ha-sourdough-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-sourdough-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/images/icon.svg" alt="Sourdough Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-sourdough-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Lovelace card for a sourdough starter in Home Assistant: feeds, rise in the jar and time to peak across batches.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-sourdough-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| Sourdough | `custom:sourdough-card` | The illustrated header, then one of three layouts: `jar`, `bench`, `journal` |
| Sourdough Mini | `custom:sourdough-mini-card` | The header alone; a button unfolds the full card |

## Features

- **The starter that needs a look comes first**: to feed, at its peak, rising, then in the fridge
- **Fed in one tap**, written in a date helper, and the rise noted by hand when there is no sensor
- **Real readings only**: the curve is the history of your sensor; without one, no curve is drawn
- Visual editor for both cards
- Light and dark themes, `prefers-reduced-motion` honoured (everything stays still)
- 22 languages, those of Home Assistant; English is used for the others
- **A header that follows the starter**: it rises in its jar from the red band that marks its start, and bubbles while it works
- No external dependency: the scenes and the icons are drawn in SVG

### Sourdough

- **Jar and rise (`jar`)**: Rise, time to peak and ratio of the starter that needs a look, with the curve of its rise since it was fed.
- **Baker's bench (`bench`)**: Every starter side by side, with its stage, its temperature and the time since it was fed.
- **Baker's journal (`journal`)**: The four stages from fed to falling, and the past batches compared.

### Sourdough Mini

- The same header, alone, 90 px high
- A detail button that unfolds the full card, and folds it back, as does a click anywhere else

## Supported integrations

| Integration | What the cards read |
|---|---|
| [Date and time helper](https://www.home-assistant.io/integrations/input_datetime/) or any `timestamp` sensor | When the starter was last fed; a helper is written by the **Feed** button |
| [Number helper](https://www.home-assistant.io/integrations/input_number/) (`input_number`) or `number`, or any sensor of the height | Rise of the starter; a helper is written by the **×1.5**, **×2** and **×3** buttons |
| Any temperature sensor | Temperature of the jar, in its own unit |

## Prerequisites

- Home Assistant 2024.8.0 or newer.
- No sensor is required: a starter can be written by hand, or followed with two helpers (a date and time, and a number from 1 to 6).

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-sourdough-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-sourdough-card` — Category: **Dashboard** (Lovelace)
3. Open **Sourdough Card** and click **Install**
4. Restart Home Assistant

### Manual

1. Download `sourdough-card.js` (and `sourdough-card.i18n.*.js` for non-English languages) from the [latest release](https://github.com/juju35/ha-sourdough-card/releases).
2. Copy the files into `/config/www/community/ha-sourdough-card/`.
3. Add `/local/community/ha-sourdough-card/sourdough-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both cards have a visual editor. The options marked **YAML only** below are written in the code editor.

### Minimal

```yaml
type: custom:sourdough-card
```

### Full example

```yaml
type: custom:sourdough-card
layout: jar
starters:
  - name: Wheat Starter
    flour: T65
    ratio: "1:2:2"
    fed_entity: input_datetime.wheat_starter_fed
    rise_entity: input_number.wheat_starter_rise
    temperature_entity: sensor.wheat_starter_temperature
    batches:
      - label: Saturday loaf
        peak_minutes: 255
        rise: 2.7
      - label: Pizza dough
        peak_minutes: 285
        rise: 2.5
  - name: Rye Starter
    flour: T130
    ratio: "1:3:3"
    rise: 1.9
    temperature: 23.5
    elapsed_minutes: 160
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Sourdough` | Title of the card |
| `layout` | both | `jar` | `jar`, `bench` or `journal` |
| `target_rise` | both | `2.5` | Rise that counts as the peak |
| `feed_interval_hours` | both | `12` | Hours after which a starter has to be fed |
| `show_curve` | both | `true` | The curve of the rise |
| `show_history` | both | `true` | The past batches |
| `animations` | both | `true` | The bubbles of the jar. `false` stops everything that moves in this card, its transitions too |
| `starters` | both | Auto | **YAML only.** The starters (see below) |
| `entities` | both | Auto | **YAML only.** The only entities to look at, when the ones found are not the right ones. Not used with `starters` |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |

### Keys of a starter (`starters`)

| Key | Default | Description |
|---|---|---|
| `name` | — | Name |
| `flour`, `ratio` | — | Shown as written |
| `fed_entity` | — | When it was last fed: an `input_datetime` with both a date and a time, or a `timestamp` sensor |
| `rise_entity` | — | Its rise, from 1 to 6; or its height, with an `initial_height` attribute on the sensor |
| `temperature_entity` | — | Its temperature |
| `target_rise` | that of the card | Rise at its peak |
| `stage` | Auto | `fed`, `rising`, `peak`, `falling` or `fridge`; a starter in the fridge is never due |
| `peak_minutes` | average of the batches | Time to peak |
| `batches` | — | Past batches: `label`, `peak_minutes` and `rise` |
| `elapsed_minutes`, `rise`, `temperature` | — | Values written by hand, without an entity |

## Screenshots

### Animations

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/animation.gif" alt="Sourdough, animated, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/animation-dark.gif" alt="Sourdough, animated, dark" width="380"> |

### Sourdough

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/jar.png" alt="Sourdough, jar and rise, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/jar-dark.png" alt="Sourdough, jar and rise, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/bench.png" alt="Sourdough, baker's bench, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/bench-dark.png" alt="Sourdough, baker's bench, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/journal.png" alt="Sourdough, baker's journal, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/journal-dark.png" alt="Sourdough, baker's journal, dark" width="380"> |

### Sourdough Mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/mini.png" alt="Sourdough Mini, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-sourdough-card/main/screenshots/mini-dark.png" alt="Sourdough Mini, dark" width="380"> |

## How it works

Without `starters`, the entities whose name holds « sourdough » or « levain » are gathered by device, or by the start of their name. The curve is read from the history of Home Assistant, at most every 10 minutes and only while the card is on the screen.

The card is redrawn only when something it shows has changed: the other updates of Home Assistant cost nothing, and the page never scrolls by itself.

## Development

```bash
npm ci
npm run build
npm run check
npm test
```

The screenshots are rendered by the **Screenshots** workflow (`npm run screenshots`): do not commit them by hand.

### Releasing

1. Bump `version` in `package.json` and run `npm install` for `package-lock.json`
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-sourdough-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`)

## Translations

The card follows the language of Home Assistant across 22 languages (English is bundled; other languages are loaded on demand):

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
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
