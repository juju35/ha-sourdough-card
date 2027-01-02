# Changelog

## 1.0.2 - 2027-01-02

### Fixes
- After a change in the editor, the card no longer stays empty for a few seconds
- A helper without a date or without a time is no longer read as a feeding: `fed_entity` needs both

## 1.0.1 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

## 1.0.0 - 2026-12-31

### Features
- **Sourdough card (`custom:sourdough-card`)** with three layouts: jar and rise (`jar`), baker's bench (`bench`), baker's journal (`journal`).
- **Sourdough Mini card (`custom:sourdough-mini-card`)**: the illustrated header alone, and a button that unfolds the full card; a click anywhere else folds it back.
- **The starter that needs a look comes first**: to feed, at its peak, rising, then in the fridge.
- **Fed in one tap**, written in a date helper, and the rise noted by hand when there is no sensor.
- **Real readings only**: the curve is the history of your sensor; without one, no curve is drawn.
- **Visual editor** for both cards, light and dark themes, 22 languages.
- **A header that follows the starter**: it rises in its jar from the red band that marks its start, and bubbles while it works.
