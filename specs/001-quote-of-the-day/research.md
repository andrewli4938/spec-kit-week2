# Research: Quote of the Day

The user fixed the main choices: plain HTML/CSS/JavaScript, no backend, favorites in
`localStorage`. This file records the decisions that remained.

## 1. Script loading

- **Decision**: Native ES modules, served over HTTP by any static file server.
- **Rationale**: Explicit imports with no build step, and tests can import the same files.
- **Trade-off**: Browsers generally block module scripts on `file://`, so double-clicking
  `index.html` will not work. Local use needs `npm start`.
- **Alternatives considered**: Classic scripts work from `file://` but rely on shared globals and
  are harder to test. A bundler adds a build step the project does not need.

## 2. Choosing a different quote

- **Decision**: Remove the current quote from the candidates, then pick one uniformly.
- **Rationale**: Guarantees no immediate repeat (FR-004) with a single random draw.
- **Alternatives considered**: Redrawing until different has no fixed bound. A shuffled deck also
  avoids longer-range repeats, which the spec does not ask for.

## 3. What to store

- **Decision**: A JSON array of quote ids under `quote-of-the-day:favorites`, oldest first.
- **Rationale**: Quote text stays in one place, and ids survive reordering or text corrections.
- **Alternatives considered**: Storing full quotes duplicates data that can go stale. Storing array
  positions breaks when the collection changes.

## 4. Storage failures

- **Decision**: Wrap every storage access, including reading the `localStorage` property itself,
  which can throw. After any access failure, keep favorites in memory for the rest of the visit
  and show a notice.
- **Rationale**: Meets FR-010. Staying in memory after a failed write prevents a later read from
  discarding the visitor's newer changes.
- **Corrupted data**: Unreadable content or unknown ids are ignored without a notice, as the spec's
  edge case requires, because storage itself still works. The next change overwrites them.
- **Alternatives considered**: A trial write at startup would detect a full quota earlier, but adds
  a write on every load for a rare case.

## 5. Multiple tabs

- **Decision**: Re-read storage immediately before each add or remove.
- **Rationale**: Otherwise a tab holding an old list could erase favorites added in another tab.
  Explicit `add` and `remove` operations also apply what the visitor saw, where a toggle on
  refreshed data could do the opposite.
- **Alternatives considered**: Live updates through the `storage` event are unnecessary, since the
  spec only requires tabs to agree by the next reload.

## 6. Testing

- **Decision**: `node --test` with built-in coverage, plus jsdom for page behavior.
- **Rationale**: Adds one test dependency and runs quickly. A reload is simulated by starting a new
  page with the same storage.
- **Limits**: jsdom does not do layout or real persistence. Narrow screens, browser restarts, and
  timing are checked manually with the quickstart.
- **Alternatives considered**: Playwright covers real browsers but requires browser downloads, which
  is heavy for one page. Vitest and Jest add dependencies without a needed capability.

## 7. Accessibility

- **Decision**: Native buttons; `aria-pressed` on the favorite control with a constant label; a
  polite live region for the quote; native `<details>` for the favorites list.
- **Rationale**: Native elements provide keyboard support without custom code (FR-011).
- **Focus**: Removing a list entry deletes the focused button, so focus moves to the next entry's
  button, or the previous one if it was last, or the list's summary if the list is now empty.

## 8. Quote sources

- **Decision**: Use short public-domain quotes and proverbs, checking each attribution against a
  source during implementation. Proverbs with no known author use "Unknown".
- **Rationale**: Meets the spec's licensing assumption; popular quotes are often misattributed.
