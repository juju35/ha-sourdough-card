# CLAUDE.md

Guide for working on `ha-sourdough-card`, aligned with `juju35/homeassistant-projects` (`docs/NEW-PROJECT.md`).

## Commits & Git

- Conventional Commits in English, imperative, lower case, max 72 chars (`commitlint.config.cjs`).
- Author identity: `juju35 <julienstephan29@gmail.com>`. Never force-push.
- Bump version only when shipped code, translations, or assets change (CI, tests, README, docs: no bump).

## Local Checks

```bash
npm run check
npm test
npx jscpd .
```

## Architecture

- ES modules in `src/sourdough/`, assembled by `scripts/bundle.mjs`, split by language via `scripts/i18n-split.mjs`, and minified by `scripts/minify.mjs`.
- `dist/` is never committed.
- All 22 languages live in `src/sourdough/i18n/<lang>.js` and must stay in sync with `en.js`.
- Use **Marketplace** wording in user-facing docs, never HACS.
- Answer issues in the reporter's language.
