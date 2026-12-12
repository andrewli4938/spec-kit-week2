# Quickstart: Quote of the Day

These commands work once the feature is implemented.

## Prerequisites

- Node.js 24 and npm
- Python 3, used only as a local static file server
- A current browser

## Setup and run

```bash
npm ci
npm start
```

`npm start` runs `python3 -m http.server 8000 --bind 127.0.0.1 --directory src`.
Open <http://localhost:8000>. Opening `index.html` directly from disk will not work; see
[research.md section 1](./research.md#1-script-loading).

## Automated checks

```bash
npm test         # All tests, with the 80% line coverage threshold
npm run check    # Lint, format check, and tests; the same command CI runs
```

Expected: both exit with code 0 and no test is skipped.

## Manual validation

| # | Steps | Expected |
|---|-------|----------|
| 1 | Open the page, then reload several times | One quote with an author each time; quotes vary |
| 2 | Press "New quote" 20 times | The quote changes on every press with no visible delay |
| 3 | Favorite two quotes and reload | Both are in the favorites list |
| 4 | Quit and reopen the browser (not a private window) | Both are still there |
| 5 | Remove one favorite and reload | Only the other remains |
| 6 | Remove the last favorite | The empty message appears |
| 7 | In developer tools, set `quote-of-the-day:favorites` to `not json` and reload | The page works with an empty list and no error |
| 8 | Block site data for `localhost` in browser settings and reload | Quotes and favoriting work, and the storage notice appears |
| 9 | Open two tabs, favorite a different quote in each, and reload both | Both tabs list both favorites |
| 10 | Complete steps 2, 3, and 5 using only the keyboard | Every control is reachable with visible focus |
| 11 | Set the viewport to 320 px wide and view the longest quote | No horizontal scrolling or cut-off text |
| 12 | With the page open, go offline and press "New quote" | Quotes still change |
| 13 | Record a page load in the developer tools performance panel | The quote appears within 1 second |

The discoverability target in SC-005 needs a short test with real users and is not covered here.

Expected behavior is defined in the [UI contract](./contracts/ui-contract.md) and
[data model](./data-model.md).
