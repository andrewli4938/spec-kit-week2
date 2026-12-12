# Implementation Plan: Quote of the Day

**Branch**: `001-quote-of-the-day` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-quote-of-the-day/spec.md`

## Summary

A single static page shows one random quote from a built-in list, swaps it on "New quote", and lets
visitors keep favorites across reloads. It is plain HTML, CSS, and JavaScript (native ES modules)
with no backend, build step, or runtime dependencies. Favorites are stored in `localStorage` as a
list of quote ids, with an in-memory fallback when storage is unavailable.

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript (ES2022, native ES modules); Node.js 24 for tooling only

**Primary Dependencies**: None at runtime. Development only: ESLint, Prettier, jsdom

**Storage**: Browser `localStorage`, one key holding a JSON array of quote ids

**Testing**: Node's built-in test runner (`node --test`) with built-in coverage; jsdom for page tests

**Target Platform**: Current versions of Chrome, Edge, Firefox, and Safari, desktop and mobile

**Project Type**: Static single-page web app

**Performance Goals**: Quote visible within 1 s of opening; new quote within 200 ms of a press

**Constraints**: No backend and no external requests; usable from 320 px wide; keyboard operable

**Scale/Scope**: One page, at least 20 quotes, one visitor per browser

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / standard | How the plan meets it | Pre-research | Post-design |
|----------------------|-----------------------|--------------|-------------|
| I. Code Quality | ESLint and Prettier run by `npm run check`; storage failures handled explicitly | PASS | PASS |
| II. Test-First | Each module's tests are written, and seen failing, before its code | PASS | PASS |
| III. Coverage | Unit tests for modules, integration tests for page and storage; 80% line threshold enforced; randomness and storage injected so tests are deterministic | PASS | PASS |
| IV. Simplicity | No framework, bundler, or runtime dependency; small modules with one-way imports | PASS | PASS |
| V. Documentation | JSDoc on exported functions; README created with the feature | PASS | PASS |
| Automated checks | GitHub Actions runs the same `npm run check` as local development | PASS | PASS |
| Reproducibility | `package-lock.json` committed; `npm ci` in CI | PASS | PASS |
| Security hygiene | Stored data validated on read; quotes rendered as text, never as HTML | PASS | PASS |

**Type checking**: Not applicable. The constitution requires it where the language supports static
types, and plain JavaScript does not. JSDoc documents the interfaces.

**Development dependencies** (justification required by Principle IV; all are actively maintained
and none ships to visitors):

| Package | License | Purpose | Why not built in |
|---------|---------|---------|------------------|
| `eslint` (with `@eslint/js`, `globals`) | MIT | Linting | Node has no linter |
| `prettier` | MIT | Formatting | Node has no formatter |
| `jsdom` | MIT | Page tests without a browser | Node has no DOM |

`jsdom` is pinned to 29.1.1 because versions 30 and later need Node 24.15 or newer.

## Project Structure

### Documentation (this feature)

```text
specs/001-quote-of-the-day/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-contract.md   # Page controls, module interfaces, storage format
└── tasks.md             # Created later by /speckit-tasks
```

### Source Code (repository root)

```text
src/                     # The complete deployable site
├── index.html           # Page markup
├── styles.css           # Layout and visual states
├── quotes.js            # Built-in quote collection (data only)
├── random-quote.js      # Random selection that avoids the current quote
├── favorites.js         # Favorites store: validation, persistence, fallback
├── app.js               # Connects the page to the modules above
└── main.js              # Starts the app with the real document and localStorage

tests/
├── fake-storage.js       # In-memory localStorage stand-in shared by the tests
├── unit/
│   ├── quotes.test.js
│   ├── random-quote.test.js
│   └── favorites.test.js
└── integration/
    └── app.test.js      # Loads the real index.html in jsdom

.github/workflows/ci.yml
.gitignore
eslint.config.js
package.json
package-lock.json
README.md
```

**Structure Decision**: A single project. `src/` can be deployed as is to any static host.
`app.js` receives its document, storage, and random source as arguments so it can be tested;
`main.js` only supplies the real ones and is checked through the [quickstart](./quickstart.md).

## Complexity Tracking

| Deviation | Why kept | Simpler alternative rejected because |
|-----------|----------|--------------------------------------|
| Dark theme in `src/styles.css`, not requested in the spec (Principle IV) | Follows the visitor's system setting, using one block of color values and no script | A light theme only would save one CSS block but show a bright page to visitors who chose dark mode |
